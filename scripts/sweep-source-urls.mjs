#!/usr/bin/env node
// Source URL accessibility sweep (issue #185).
//
// Classifies every URL in src/content/sources/*.yaml for non-browser clients:
//
//   reachable        HTTP 2xx with a content marker (JSON payload, or a body
//                    with substantive visible text) on direct fetch.
//   dual-path        direct fetch is bot-gated (CAPTCHA/Cloudflare shell, 403)
//                    or rate-limited, but the r.jina.ai rendering proxy returns
//                    the full content. Per the #168 convention such a source
//                    stays `accessible` with a dual-path access note.
//   render-blocked   both the direct fetch and the proxy fallback are gated.
//   rate-limited     HTTP 429/503 (archive.org rates transiently) on direct
//                    fetch; the fallback result is recorded in the detail.
//   dead             HTTP 404/410, DNS failure, or connection failure after
//                    retries. Historical evidence is retained per
//                    docs/editorial-workflow.md; this class only labels the
//                    access problem.
//   error            any other HTTP status, reported as-is.
//   not-swept        the run was time-boxed before this URL was processed.
//
// Method: direct curl first (default non-browser curl user agent, redirects
// followed, ~1.2 s per-host pacing, retries on transient failures), then
// https://r.jina.ai/<url> as the fallback for gated/rate-limited/unconfirmed
// results with ~12 s pacing and one retry. Budget note (~190 URLs): the gated
// subset is swept fully; when --time-box-min is given, URLs not reached before
// the budget expire are reported as not-swept instead of being skipped
// silently.
//
// Usage:
//   node scripts/sweep-source-urls.mjs                       # full run, writes docs/source-access-sweep.md
//   node scripts/sweep-source-urls.mjs --time-box-min 20     # budgeted run
//   node scripts/sweep-source-urls.mjs --skip-jina           # direct classification only
//   node scripts/sweep-source-urls.mjs --only siim.org       # URL substring filter (testing)
//   node scripts/sweep-source-urls.mjs --out FILE --json FILE
//
// This script performs read-only GET requests against the recorded URLs; it
// never downloads competition datasets and never flips access_status values.

import { execFile } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { parse } from 'yaml';

const execFileAsync = promisify(execFile);
const scriptPath = fileURLToPath(import.meta.url);
const root = path.resolve(path.dirname(scriptPath), '..');
const sourcesDir = path.join(root, 'src', 'content', 'sources');

const DIRECT_HOST_PACING_MS = 1200;
const DIRECT_GLOBAL_PACING_MS = 250;
const JINA_PACING_MS = 12_000;
const DIRECT_RETRIES = 2;
const JINA_RETRIES = 1;
const RETRY_BACKOFF_MS = 3_000;
const RATE_LIMIT_RETRY_MS = 8_000;

const SHELL_PATTERN = /(recaptcha|grecaptcha|hcaptcha|turnstile|just a moment|challenge-platform|cf-chl|cloudflare|bot management|attention required|unusual traffic)/i;
const GATE_DETAIL_PATTERN = /(recaptcha|hcaptcha|turnstile|just a moment|cloudflare|challenge)/i;

function parseArgs(argv) {
	const args = { out: path.join(root, 'docs', 'source-access-sweep.md'), json: null, timeBoxMin: null, skipJina: false, only: null, limit: null };
	for (let index = 0; index < argv.length; index += 1) {
		const arg = argv[index];
		if (arg === '--out') args.out = argv[++index];
		else if (arg === '--json') args.json = argv[++index];
		else if (arg === '--time-box-min') args.timeBoxMin = Number(argv[++index]);
		else if (arg === '--skip-jina') args.skipJina = true;
		else if (arg === '--only') args.only = argv[++index];
		else if (arg === '--limit') args.limit = Number(argv[++index]);
		else throw new Error(`unknown argument: ${arg}`);
	}
	return args;
}

async function loadSources() {
	const files = (await readdir(sourcesDir)).filter((file) => file.endsWith('.yaml')).sort();
	const records = [];
	for (const file of files) {
		const data = parse(await readFile(path.join(sourcesDir, file), 'utf8'));
		if (!data || typeof data.url !== 'string' || !data.url.trim()) continue;
		records.push({ id: data.id ?? path.basename(file, '.yaml'), file, url: data.url.trim(), access_status: data.access_status ?? null });
	}
	return records;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function visibleText(html) {
	return String(html ?? '')
		.replace(/<(script|style|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

function curlFetch(url, { timeoutSeconds }) {
	return new Promise((resolve) => {
		execFile('curl', [
			'-sSL',
			'--max-time', String(timeoutSeconds),
			'--retry', '0',
			'-o', '-',
			'-w', '\n__SWEEP_META__%{http_code}\t%{size_download}\t%{content_type}\t%{url_effective}',
			url,
		], { maxBuffer: 64 * 1024 * 1024, timeout: (timeoutSeconds + 10) * 1000 }, (error, stdout, stderr) => {
			if (error && typeof stdout !== 'string') {
				resolve({ exit: error.code ?? 1, status: 0, body: '', contentType: '', finalUrl: url, stderr: String(stderr || error.message) });
				return;
			}
			const text = String(stdout ?? '');
			const markerIndex = text.lastIndexOf('\n__SWEEP_META__');
			if (markerIndex < 0) {
				resolve({ exit: error ? (error.code ?? 1) : 1, status: 0, body: text, contentType: '', finalUrl: url, stderr: String(stderr || '') });
				return;
			}
			const body = text.slice(0, markerIndex);
			const [statusText, sizeText, contentType, finalUrl] = text.slice(markerIndex + '\n__SWEEP_META__'.length).split('\t');
			resolve({
				exit: error ? (error.code ?? 1) : 0,
				status: Number(statusText) || 0,
				body,
				contentType: contentType ?? '',
				finalUrl: finalUrl ?? url,
				size: Number(sizeText) || Buffer.byteLength(body),
				stderr: String(stderr || ''),
			});
		});
	});
}

function timeoutSecondsFor(url) {
	try {
		if (new URL(url).hostname.endsWith('archive.org')) return 45;
	} catch { /* fall through */ }
	return 30;
}

async function fetchDirect(url, gate) {
	const timeout = timeoutSecondsFor(url);
	let last = null;
	for (let attempt = 0; attempt <= DIRECT_RETRIES; attempt += 1) {
		if (attempt > 0) await sleep(RETRY_BACKOFF_MS);
		await gate();
		const result = await curlFetch(url, { timeoutSeconds: timeout });
		last = result;
		const transient = result.exit !== 0 || result.status === 0 || result.status >= 500;
		const rateLimited = result.status === 429 || result.status === 503;
		if (!transient && !rateLimited) return result;
		if (rateLimited) await sleep(RATE_LIMIT_RETRY_MS);
	}
	return last;
}

function classifyDirect(url, result) {
	if (result.exit !== 0 || result.status === 0) {
		return { class: 'dead', detail: `network error (curl exit ${result.exit ?? 'unknown'})${result.stderr ? `: ${result.stderr.split('\n')[0].slice(0, 80)}` : ''}` };
	}
	const { status, body } = result;
	if (status === 404 || status === 410) return { class: 'dead', detail: `HTTP ${status}` };
	if (status === 403) {
		const gate = GATE_DETAIL_PATTERN.exec(body) ?? GATE_DETAIL_PATTERN.exec(result.finalUrl);
		return { class: 'render-blocked', detail: `HTTP 403${gate ? ` (${gate[1].toLowerCase()} gate)` : ' (plain 403, bot-gated)'}` };
	}
	if (status === 429 || status === 503) return { class: 'rate-limited', detail: `HTTP ${status}` };
	if (status >= 200 && status < 300) {
		const visible = visibleText(body);
		const jsonLike = /json/i.test(result.contentType) || /^[\s[{]/.test(body.slice(0, 64));
		const shell = SHELL_PATTERN.test(body) && visible.length < 500;
		if (shell) {
			const gate = SHELL_PATTERN.exec(body);
			return { class: 'render-blocked', detail: `HTTP 200 shell (${gate[1].toLowerCase()}, ${visible.length} chars visible)` };
		}
		if (jsonLike) return { class: 'reachable', detail: `HTTP 200 JSON payload (${Buffer.byteLength(body)} bytes)` };
		if (Buffer.byteLength(body) >= 10_000 || visible.length >= 400) {
			return { class: 'reachable', detail: `HTTP 200, ${visible.length} chars visible` };
		}
		return { class: 'unconfirmed', detail: `HTTP 200 but no content marker (${visible.length} chars visible)` };
	}
	return { class: 'error', detail: `HTTP ${status}` };
}

function classifyProxy(body, status) {
	if (status === 429) return { ok: false, detail: 'proxy rate-limited (HTTP 429)' };
	if (status === 401 || status === 402) return { ok: false, detail: `proxy unavailable (HTTP ${status}, quota/auth)` };
	if (status !== 200) return { ok: false, detail: `proxy HTTP ${status}` };
	const marker = body.indexOf('Markdown Content:');
	const content = marker >= 0 ? body.slice(marker + 'Markdown Content:'.length) : body;
	const cleaned = visibleText(content);
	if (cleaned.length >= 400) return { ok: true, detail: `proxy 200, ${cleaned.length} chars of rendered content` };
	if (SHELL_PATTERN.test(body)) return { ok: false, detail: 'proxy returned a gate shell' };
	return { ok: false, detail: `proxy 200 but thin content (${cleaned.length} chars)` };
}

async function fetchProxy(url, pacingGate) {
	let last = null;
	for (let attempt = 0; attempt <= JINA_RETRIES; attempt += 1) {
		await pacingGate();
		const result = await curlFetch(`https://r.jina.ai/${url}`, { timeoutSeconds: 60 });
		last = result;
		const retryable = result.exit !== 0 || result.status === 0 || result.status >= 500 || result.status === 429;
		if (!retryable) return result;
		if (attempt < JINA_RETRIES) await sleep(RETRY_BACKOFF_MS);
	}
	return last;
}

function buildReport(rows, { startedAt, finishedAt, args, totals }) {
	const date = new Date().toISOString().slice(0, 10);
	const classOrder = ['reachable', 'dual-path', 'render-blocked', 'rate-limited', 'dead', 'error', 'unconfirmed', 'not-swept'];
	const lines = [];
	lines.push('# Source URL access sweep');
	lines.push('');
	lines.push(`Sweep date: ${date} (run ${startedAt.toISOString()} → ${finishedAt.toISOString()}).`);
	lines.push('');
	lines.push('## Method');
	lines.push('');
	lines.push('- Scope: every `url` in `src/content/sources/*.yaml` (deduplicated; records sharing a URL are grouped).');
	lines.push('- Direct phase: `curl -sSL` with the default non-browser curl user agent, redirects followed, per-host pacing ~1.2 s, up to 2 retries on network errors/5xx and one delayed retry on 429/503.');
	lines.push('- Fallback phase: `https://r.jina.ai/<url>` rendering proxy for gated, rate-limited, and unconfirmed direct results, ~12 s pacing, one retry.');
	if (args.skipJina) lines.push('- Fallback phase skipped for this run (`--skip-jina`).');
	if (args.timeBoxMin) lines.push(`- Time box: ${args.timeBoxMin} minutes; URLs beyond the budget are reported as not-swept.`);
	lines.push('- Classification: reachable = 2xx with a content marker (JSON payload or ≥400 visible chars / ≥10 KB body); render-blocked = CAPTCHA/Cloudflare shell or 403 for non-browser clients; rate-limited = 429/503; dead = 404/410 or network failure; dual-path = direct gated but proxy returns full content.');
	lines.push('- This sweep is advisory: it labels access problems without deleting historical evidence or rewriting claims (docs/content-model.md, docs/editorial-workflow.md).');
	lines.push('');
	lines.push('## Results by class');
	lines.push('');
	lines.push('| Class | URLs |');
	lines.push('| --- | --- |');
	for (const className of classOrder) {
		if (totals[className]) lines.push(`| ${className} | ${totals[className]} |`);
	}
	lines.push(`| **total** | **${totals.total}** |`);
	lines.push('');
	lines.push('## Per-URL classification');
	lines.push('');
	lines.push('| Source record | URL | Direct | Fallback (r.jina.ai) | Class | Record access_status |');
	lines.push('| --- | --- | --- | --- | --- | --- |');
	const sorted = [...rows].sort((a, b) => {
		const orderA = classOrder.indexOf(a.finalClass);
		const orderB = classOrder.indexOf(b.finalClass);
		if (orderA !== orderB) return orderA - orderB;
		return (a.records?.[0]?.id ?? '').localeCompare(b.records?.[0]?.id ?? '');
	});
	for (const row of sorted) {
		const ids = row.records.map((record) => record.id).join(', ');
		const url = row.url.length > 90 ? `${row.url.slice(0, 87)}...` : row.url;
		lines.push(`| ${ids} | ${url.replace(/\|/g, '\\|')} | ${row.direct} | ${row.fallback} | **${row.finalClass}** | ${row.accessStatus ?? '—'} |`);
	}
	lines.push('');
	lines.push('## Actions taken from this sweep');
	lines.push('');
	lines.push('Render-blocked and dead sources carry a dated `access_note` in their source record stating the gate and the fallback used. Dual-path sources keep `access_status: accessible` per the #168 convention (direct 403 with a working rendering proxy is an access limitation, not unavailability). Dead sources retain their bibliographic record; a Wayback mirror is registered where one exists. See `docs/source-access-sweep.md` follow-up and the `access_note` fields in `src/content/sources/`.');
	lines.push('');
	return lines.join('\n');
}

async function main() {
	const args = parseArgs(process.argv.slice(2));
	const startedAt = new Date();
	const sourceRecords = await loadSources();
	const byUrl = new Map();
	for (const record of sourceRecords) {
		if (args.only && !record.url.includes(args.only)) continue;
		if (!byUrl.has(record.url)) byUrl.set(record.url, []);
		byUrl.get(record.url).push(record);
	}
	let urls = [...byUrl.keys()];
	if (args.limit) urls = urls.slice(0, args.limit);
	urls.sort();

	const hostPacing = new Map();
	const lastHostRequest = new Map();
	async function hostGate(url) {
		let host;
		try { host = new URL(url).hostname; } catch { host = url; }
		const now = Date.now();
		const last = lastHostRequest.get(host) ?? 0;
		const wait = Math.max(0, last + DIRECT_HOST_PACING_MS - now);
		if (wait > 0) await sleep(wait);
		lastHostRequest.set(host, Date.now());
	}

	let lastDirectRequest = 0;
	async function directPacing() {
		const wait = Math.max(0, lastDirectRequest + DIRECT_GLOBAL_PACING_MS - Date.now());
		if (wait > 0) await sleep(wait);
		lastDirectRequest = Date.now();
	}

	const rows = [];
	const totals = { total: urls.length };
	const bump = (name) => { totals[name] = (totals[name] ?? 0) + 1; };

	let lastProxyRequest = 0;
	let proxyAbortReason = null;
	let consecutiveProxyFailures = 0;
	async function proxyPacing() {
		if (proxyAbortReason) throw new Error('proxy-abort');
		const wait = Math.max(0, lastProxyRequest + JINA_PACING_MS - Date.now());
		if (wait > 0) await sleep(wait);
		lastProxyRequest = Date.now();
	}

	for (const [index, url] of urls.entries()) {
		const timeExpired = args.timeBoxMin && Date.now() - startedAt.getTime() > args.timeBoxMin * 60_000;
		if (timeExpired && index > 0) {
			// Mark the remainder as not swept rather than skipping silently.
			for (const rest of urls.slice(index)) {
				rows.push({ url: rest, records: byUrl.get(rest), direct: 'not attempted (time-box)', fallback: '—', finalClass: 'not-swept', accessStatus: byUrl.get(rest)[0]?.access_status ?? null });
			}
			break;
		}
		const records = byUrl.get(url);
		const accessStatus = records[0]?.access_status ?? null;
		process.stderr.write(`[${index + 1}/${urls.length}] ${url}\n`);
		const direct = await fetchDirect(url, async () => { await directPacing(); await hostGate(url); });
		const directClass = classifyDirect(url, direct);
		let fallbackText = '—';
		let finalClass = directClass.class;

		const needsFallback = !args.skipJina && ['render-blocked', 'rate-limited', 'unconfirmed'].includes(directClass.class);
		if (needsFallback && !proxyAbortReason) {
			try {
				const proxy = await fetchProxy(url, proxyPacing);
				const proxyClass = classifyProxy(proxy.body, proxy.status);
				fallbackText = proxyClass.detail;
				consecutiveProxyFailures = proxyClass.ok ? 0 : consecutiveProxyFailures + 1;
				if (!proxyClass.ok && consecutiveProxyFailures >= 3 && (proxy.status === 401 || proxy.status === 402 || proxy.status === 429)) {
					proxyAbortReason = `proxy quota/auth responses (${proxyClass.detail}); remaining fallback attempts aborted`;
				}
				if (directClass.class === 'render-blocked' && proxyClass.ok) finalClass = 'dual-path';
				else if (directClass.class === 'rate-limited') finalClass = proxyClass.ok ? 'dual-path' : 'rate-limited';
				else if (directClass.class === 'unconfirmed') finalClass = proxyClass.ok ? 'reachable' : 'unconfirmed';
			} catch (error) {
				if (String(error.message).includes('proxy-abort')) {
					fallbackText = `not attempted (${proxyAbortReason})`;
				} else {
					fallbackText = `proxy fetch failed: ${String(error.message).slice(0, 80)}`;
				}
			}
		} else if (needsFallback && proxyAbortReason) {
			fallbackText = `not attempted (${proxyAbortReason})`;
		}

		rows.push({ url, records, direct: directClass.detail, fallback: fallbackText, finalClass, accessStatus });
		bump(finalClass);
	}

	const finishedAt = new Date();
	const report = buildReport(rows, { startedAt, finishedAt, args, totals });
	await writeFile(args.out, report + '\n', 'utf8');
	if (args.json) {
		await writeFile(args.json, JSON.stringify({ startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString(), totals, rows: rows.map(({ records, ...rest }) => ({ ...rest, source_ids: records.map((record) => record.id) })) }, null, 2) + '\n', 'utf8');
	}
	process.stdout.write(`Sweep complete: ${totals.total} URLs. ${Object.entries(totals).filter(([key]) => key !== 'total').map(([key, value]) => `${key}: ${value}`).join(', ')}\nReport: ${path.relative(root, args.out)}\n`);
}

main().catch((error) => {
	process.stderr.write(`sweep failed: ${error.message}\n`);
	process.exitCode = 1;
});