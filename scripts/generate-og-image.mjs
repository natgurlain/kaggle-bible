// Renders Open Graph / X card PNGs (1200x630).
// Default mode updates public/og-image.png:
//   node scripts/generate-og-image.mjs
// Dist mode generates per-page PNGs for every published guide and practice:
//   node scripts/generate-og-image.mjs --dist
import { mkdir, readFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';

const FONT_STACK = 'Helvetica Neue, Helvetica, Arial, DejaVu Sans, sans-serif';
const LEVEL_LABELS = {
	1: 'Catalog',
	2: 'Evidence map',
	3: 'Full guide',
};

function escapeXml(value) {
	return String(value ?? '')
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function wrapText(text, maxChars, maxLines) {
	const words = String(text ?? '').trim().replace(/\s+/g, ' ').split(' ').filter(Boolean);
	if (words.length === 0) return [];
	const lines = [];
	let current = '';
	let truncated = false;

	for (let i = 0; i < words.length; i++) {
		const word = words[i];
		const candidate = current ? `${current} ${word}` : word;
		if (candidate.length <= maxChars) {
			current = candidate;
			continue;
		}
		if (lines.length === maxLines - 1) {
			truncated = true;
			break;
		}
		if (current) {
			lines.push(current);
			current = word.length > maxChars ? word.slice(0, maxChars - 1) : word;
		} else {
			lines.push(word.slice(0, maxChars - 1) + '…');
			current = '';
		}
	}

	if (current) lines.push(current);
	if (truncated && lines.length > 0) {
		const lastIdx = lines.length - 1;
		const trimmed = lines[lastIdx].length >= maxChars
			? lines[lastIdx].slice(0, maxChars - 1).trimEnd()
			: lines[lastIdx].replace(/[.,;:\s]+$/, '');
		lines[lastIdx] = `${trimmed}…`;
	}
	return lines.slice(0, maxLines);
}

function defaultSiteSvg() {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#17121f"/>
      <stop offset="1" stop-color="#241a36"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="80" y="96" width="12" height="150" rx="6" fill="#b69cff"/>
  <text x="124" y="170" font-family="${FONT_STACK}" font-size="88" font-weight="700" fill="#f4f1fa">Kaggle Bible</text>
  <text x="124" y="236" font-family="${FONT_STACK}" font-size="40" fill="#cfc7de">Learn from what Kaggle competitors actually tried.</text>
  <g font-family="${FONT_STACK}" font-size="28" fill="#f4f1fa">
    <rect x="124" y="320" width="350" height="64" rx="32" fill="#2f2545" stroke="#b69cff" stroke-opacity="0.5"/>
    <text x="299" y="361" text-anchor="middle">Evidence-backed guides</text>
    <rect x="494" y="320" width="250" height="64" rx="32" fill="#2f2545" stroke="#b69cff" stroke-opacity="0.5"/>
    <text x="619" y="361" text-anchor="middle">Best practices</text>
    <rect x="764" y="320" width="380" height="64" rx="32" fill="#2f2545" stroke="#b69cff" stroke-opacity="0.5"/>
    <text x="954" y="361" text-anchor="middle">Validation · ablations · limits</text>
  </g>
  <text x="124" y="470" font-family="${FONT_STACK}" font-size="30" fill="#a99fbb">Validation · features · models · compute · what transfers</text>
  <text x="124" y="550" font-family="${FONT_STACK}" font-size="30" font-weight="700" fill="#b69cff">kaggle-bible.vercel.app</text>
</svg>`;
}

function formatCardTitle(title) {
	const clean = String(title ?? '').trim();
	const colonIdx = clean.indexOf(': ');
	if (clean.length > 68 && colonIdx >= 10) {
		return clean.slice(0, colonIdx);
	}
	return clean;
}

function cardSvg({ badge, title, summary, metaLine }) {
	const displayTitle = formatCardTitle(title);
	const titleLines = wrapText(displayTitle, 32, 2);
	const titleFontSize = titleLines.length > 1 || displayTitle.length > 26 ? 52 : 62;
	const titleStartY = 198;
	const titleLineHeight = Math.round(titleFontSize * 1.18);
	const summaryStartY = titleStartY + titleLines.length * titleLineHeight + 28;
	const summaryLines = wrapText(summary, 58, 3);
	const safeBadge = escapeXml(badge);
	const badgeWidth = Math.min(540, Math.max(200, badge.length * 14 + 48));
	const safeMeta = escapeXml(wrapText(metaLine, 62, 1)[0] ?? '');

	const titleNodes = titleLines
		.map(
			(line, idx) =>
				`<text x="88" y="${titleStartY + idx * titleLineHeight}" font-family="${FONT_STACK}" font-size="${titleFontSize}" font-weight="700" fill="#f4f1fa">${escapeXml(line)}</text>`,
		)
		.join('\n  ');

	const summaryNodes = summaryLines
		.map(
			(line, idx) =>
				`<text x="88" y="${summaryStartY + idx * 42}" font-family="${FONT_STACK}" font-size="29" fill="#cfc7de">${escapeXml(line)}</text>`,
		)
		.join('\n  ');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#17121f"/>
      <stop offset="1" stop-color="#271c3b"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="0" y="0" width="14" height="630" fill="#b69cff"/>
  <rect x="88" y="64" width="${badgeWidth}" height="46" rx="23" fill="#2f2545" stroke="#b69cff" stroke-opacity="0.65"/>
  <text x="${88 + Math.round(badgeWidth / 2)}" y="95" text-anchor="middle" font-family="${FONT_STACK}" font-size="22" font-weight="700" fill="#e6dcff">${safeBadge}</text>
  <text x="1112" y="96" text-anchor="end" font-family="${FONT_STACK}" font-size="24" font-weight="700" fill="#b69cff">Kaggle Bible</text>
  ${titleNodes}
  ${summaryNodes}
  <line x1="88" y1="516" x2="1112" y2="516" stroke="#463861" stroke-width="2"/>
  <text x="88" y="562" font-family="${FONT_STACK}" font-size="24" fill="#c3b7d8">${safeMeta}</text>
  <text x="1112" y="562" text-anchor="end" font-family="${FONT_STACK}" font-size="24" font-weight="700" fill="#b69cff">kaggle-bible.vercel.app</text>
</svg>`;
}

function humanize(value) {
	return String(value ?? '').replaceAll('-', ' ');
}

function formatSentenceCase(value) {
	const text = humanize(value).trim();
	return text ? text[0].toUpperCase() + text.slice(1) : '';
}

async function readPublishedMarkdown(directory) {
	const files = (await readdir(directory)).filter((name) => name.endsWith('.md')).sort();
	const records = [];
	for (const name of files) {
		const raw = await readFile(path.join(directory, name), 'utf8');
		const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
		if (!match) continue;
		const data = parse(match[1]);
		if (data?.status === 'published' && data.slug) {
			records.push(data);
		}
	}
	return records;
}

async function writeWithConcurrency(items, concurrency, fn) {
	let index = 0;
	const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
		while (index < items.length) {
			const current = items[index++];
			await fn(current);
		}
	});
	await Promise.all(workers);
}

async function generateDistCards() {
	const outDir = 'dist/og';
	await rm(outDir, { recursive: true, force: true });
	await mkdir(outDir, { recursive: true });
	const [guides, practices] = await Promise.all([
		readPublishedMarkdown('src/content/competitions'),
		readPublishedMarkdown('src/content/practices'),
	]);

	const tasks = [
		...guides.map((guide) => {
			const level = guide.kaggle_bible_completeness_level;
			const levelLabel = LEVEL_LABELS[level] ?? 'Guide';
			const modalities = Array.isArray(guide.modalities) && guide.modalities.length > 0
				? guide.modalities.map(formatSentenceCase).join(', ')
				: 'Competition guide';
			const primaryMetric = Array.isArray(guide.metrics) && guide.metrics[0]
				? `${guide.metrics[0].name} (${guide.metrics[0].direction})`
				: '';
			const metaLine = primaryMetric ? `${modalities} · Metric: ${primaryMetric}` : modalities;
			return {
				slug: guide.slug,
				svg: cardSvg({
					badge: `Level ${level} · ${levelLabel}`,
					title: guide.title,
					summary: guide.short_summary ?? guide.summary,
					metaLine,
				}),
			};
		}),
		...practices.map((practice) => {
			const topic = formatSentenceCase(practice.topic);
			const scope = formatSentenceCase(practice.evidence_scope);
			return {
				slug: practice.slug,
				svg: cardSvg({
					badge: `Best practice · ${topic}`,
					title: practice.title,
					summary: practice.short_summary ?? practice.summary,
					metaLine: `${scope} practice`,
				}),
			};
		}),
	];

	await writeWithConcurrency(tasks, 6, async ({ slug, svg }) => {
		if (!/^[a-z0-9-]+$/.test(slug)) {
			throw new Error(`Invalid OG image slug "${slug}": expected /^[a-z0-9-]+$/`);
		}
		const target = path.join(outDir, `${slug}.png`);
		await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(target);
	});

	console.log(`Wrote ${tasks.length} OG image(s) to ${outDir}/ (${guides.length} guides, ${practices.length} practices)`);
}

if (process.argv.includes('--dist')) {
	await generateDistCards();
} else {
	await sharp(Buffer.from(defaultSiteSvg())).png({ compressionLevel: 9 }).toFile('public/og-image.png');
	console.log('Wrote public/og-image.png');
}
