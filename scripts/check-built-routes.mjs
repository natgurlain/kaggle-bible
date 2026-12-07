// Browser-free acceptance substitute (issue #150). Audits the built dist/
// statically against the statically-verifiable part of the local acceptance
// checklist in docs/pilot-reader-validation.md and prints a pass/fail table.
//
// This is a manual acceptance step run after `pnpm build`; it is not wired
// into CI. It does NOT replace the browser checks and does not fill acceptance
// receipt columns 3-4: visual overflow at 1280x900/390x844, keyboard-only
// focus order, live search/filter behavior across a reload, and opening cited
// external sources still require a real browser session. See the
// "Browser-free substitute protocol" section of docs/pilot-reader-validation.md
// for the exact scope and the residual list.
import { access, readFile, readdir } from 'node:fs/promises';
import { constants } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { catalogGuideMatchesRecord } from '../src/content/catalog-policy.js';
import { filterPublicContent, filterPublicGuides } from '../src/content/publication-policy.js';
import { findDeadAnchors, findDeadInternalLinks, findInternalLinkHrefs, resolveInternalLink } from './check-content.mjs';

const scriptPath = fileURLToPath(import.meta.url);
const defaultRoot = path.resolve(path.dirname(scriptPath), '..');

const recordDefinitions = [
	['competitions', 'src/content/competitions', '.md'],
	['practices', 'src/content/practices', '.md'],
	['solutions', 'src/content/solutions', '.yaml'],
	['sources', 'src/content/sources', '.yaml'],
];

const INTERACTIVE_ROLES = new Set([
	'button', 'link', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'tab',
	'switch', 'checkbox', 'radio', 'textbox', 'combobox', 'listbox', 'slider', 'searchbox',
]);
const NATIVE_INTERACTIVE_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea', 'summary']);

async function walk(directory) {
	try {
		const children = await readdir(directory, { withFileTypes: true });
		const nested = await Promise.all(children.map(async (child) => {
			const target = path.join(directory, child.name);
			return child.isDirectory() ? walk(target) : [target];
		}));
		return nested.flat();
	} catch (error) {
		if (error.code === 'ENOENT') return [];
		throw error;
	}
}

function parseRecord(source, extension) {
	if (extension !== '.md') return { data: parse(source), body: '' };
	const frontmatter = source.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
	if (!frontmatter) throw new Error('missing YAML frontmatter');
	return { data: parse(frontmatter[1]), body: source.slice(frontmatter[0].length).trim() };
}

// Loads the editorial records the audit needs for identity and publication
// state. Mirrors check-content.mjs parsing without re-running its gates.
async function loadRecords(root) {
	const entries = { competitions: [], practices: [] };
	const collections = { solutions: new Map(), sources: new Map(), practices: new Map() };
	for (const [collection, directory, extension] of recordDefinitions) {
		const files = (await walk(path.join(root, directory))).filter((file) => file.endsWith(extension)).sort();
		for (const file of files) {
			const relativeFile = path.relative(root, file).split(path.sep).join('/');
			const source = await readFile(file, 'utf8');
			const { data, body } = parseRecord(source, extension);
			const entry = { collection, file: relativeFile, data, body };
			if (collection === 'competitions' || collection === 'practices') entries[collection].push(entry);
			if (collection === 'solutions') collections.solutions.set(data.id, entry);
			if (collection === 'sources') collections.sources.set(data.id, entry);
			if (collection === 'practices') collections.practices.set(data.id, entry);
		}
	}
	return { entries, collections };
}

export function positiveTabindexValues(text) {
	const values = [];
	// Markup attribute form (tabindex="3") plus the setAttribute form found in
	// bundled scripts (setAttribute('tabindex', 3)).
	for (const match of String(text ?? '').matchAll(/\btabindex\s*=\s*["']?\s*(\d+)\s*["']?|\btabindex["']?\s*,\s*["']?\s*(\d+)/g)) {
		const value = Number(match[1] ?? match[2]);
		if (value > 0) values.push(value);
	}
	return values;
}

export function interactiveRoleViolations(html) {
	const violations = [];
	for (const match of String(html ?? '').matchAll(/<([a-zA-Z][\w-]*)[^>]*\brole="([^"]+)"/g)) {
		const [, tag, role] = match;
		if (INTERACTIVE_ROLES.has(role) && !NATIVE_INTERACTIVE_TAGS.has(tag.toLowerCase())) {
			violations.push({ tag, role });
		}
	}
	return violations;
}

export function formatAuditTable(rows) {
	const lines = [
		'| Checklist bullet | Static substitute | Result | Evidence |',
		'| --- | --- | --- | --- |',
	];
	for (const row of rows) {
		lines.push(`| ${row.bullet} | ${row.check} | ${row.status} | ${row.details} |`);
	}
	return lines.join('\n');
}

function routeExists(filePath) {
	return access(filePath, constants.R_OK).then(() => true, (error) => {
		if (error.code !== 'ENOENT') throw error;
		return false;
	});
}

// Audit row: filter-state persistence wiring (checklist bullet 24, static part).
// The catalog page must read and write filter state through the URL in its
// built scripts; live behavior across a reload remains a browser check.
async function auditFilterStateWiring(dist) {
	const catalogPage = path.join(dist, 'competitions', 'index.html');
	let pageHtml;
	try {
		pageHtml = await readFile(catalogPage, 'utf8');
	} catch (error) {
		if (error.code !== 'ENOENT') throw error;
		return { status: 'FAIL', details: 'dist/competitions/index.html is missing; run pnpm build first' };
	}
	const scriptCorpus = [pageHtml];
	for (const match of pageHtml.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)) {
		const assetPath = match[1].startsWith('/') ? path.join(dist, match[1]) : null;
		if (assetPath) {
			try {
				scriptCorpus.push(await readFile(assetPath, 'utf8'));
			} catch {
				// A missing referenced bundle is reported by the internal-link audit.
			}
		}
	}
	const corpus = scriptCorpus.join('\n');
	const searchReads = (corpus.match(/location\.search/g) ?? []).length;
	const paramUses = (corpus.match(/URLSearchParams/g) ?? []).length;
	if (!searchReads || !paramUses) {
		return { status: 'FAIL', details: `catalog page scripts lack URL filter persistence wiring (location.search ×${searchReads}, URLSearchParams ×${paramUses})` };
	}
	return {
		status: 'PASS',
		details: `built catalog page scripts wire URL filter persistence: location.search ×${searchReads}, URLSearchParams ×${paramUses} (inline head script + module bundle)`,
	};
}

// Audit row: catalog<->guide identity (checklist bullet 25, static part).
// Mirrors the CHECK_BUILT_CONTENT identity gates: every catalog row with a
// guide_slug satisfies catalogGuideMatchesRecord against its guide record and
// built route, and every public guide has a matching catalog row.
async function auditCatalogGuideIdentity(dist, catalog, entries, publicGuideIds) {
	const problems = [];
	let checkedRows = 0;
	for (const row of catalog) {
		if (!row?.guide_slug) continue;
		checkedRows += 1;
		const guide = entries.competitions.find((entry) => entry.data.slug === row.guide_slug);
		if (!guide || !publicGuideIds.has(guide.data.id)) {
			problems.push(`catalog guide_slug "${row.guide_slug}" does not point to a published, reviewed guide record`);
			continue;
		}
		if (!catalogGuideMatchesRecord(row, guide.data)) {
			problems.push(`catalog row "${row.id}" / "${row.slug}" does not match guide record "${guide.data.slug}" (Meta Kaggle id ${guide.data.meta_kaggle_id ?? 'unknown'})`);
		}
		if (!await routeExists(path.join(dist, 'competitions', guide.data.slug, 'index.html'))) {
			problems.push(`catalog guide_slug "${row.guide_slug}" has no built route at dist/competitions/${guide.data.slug}/index.html`);
		}
	}
	let matchedGuides = 0;
	for (const guide of entries.competitions) {
		if (!publicGuideIds.has(guide.data.id)) continue;
		if (catalog.some((row) => catalogGuideMatchesRecord(row, guide.data))) matchedGuides += 1;
		else problems.push(`published guide "${guide.data.slug}" (${guide.data.id}) has no catalog row matching its Meta Kaggle identity`);
	}
	const guideRoutes = entries.competitions.filter((entry) => publicGuideIds.has(entry.data.id)).length;
	if (problems.length) return { status: 'FAIL', details: problems.join('; ') };
	return {
		status: 'PASS',
		details: `${checkedRows}/${checkedRows} catalog guide_slug rows satisfy catalogGuideMatchesRecord; ${matchedGuides}/${guideRoutes} public guides have a matching catalog row; all guide routes built`,
	};
}

// Audit row: claim-reference and source-link resolution (checklist bullets
// 26-27, static part). Reuses check-content's helpers: findDeadAnchors owns
// same-page fragments, and findInternalLinkHrefs/findDeadInternalLinks/
// resolveInternalLink own cross-route internal resolution (the issue #166
// gate helpers). Cross-page fragment ids are additionally checked against the
// target page. External cited-source links are checked for well-formedness
// only — they are not opened, and locator precision is not judged.
async function auditLinkResolution(root, dist, htmlPages) {
	const problems = [];
	const idByPage = new Map();
	for (const { file, content } of htmlPages) {
		idByPage.set(file, new Set([...content.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1])));
	}

	let claimRefs = 0;
	let fragments = 0;
	let deadFragments = 0;
	let internalLinks = 0;
	let deadInternalLinks = 0;
	let crossPageFragments = 0;
	let crossPageResolved = 0;
	let externalLinks = 0;
	let externalMalformed = 0;

	for (const { file, content } of htmlPages) {
		const route = path.relative(dist, file).split(path.sep).join('/');
		const deadAnchors = [...new Set(findDeadAnchors(content))];
		const deadSet = new Set(deadAnchors);
		if (deadAnchors.length) {
			problems.push(`${route}: dead same-page anchor(s) ${deadAnchors.map((anchor) => `#${anchor}`).join(', ')}`);
		}
		// The claim-reference class is only emitted on same-page #evidence-*
		// anchor links by the claim-reference-links renderer; their resolution
		// is governed by the dead-anchor scan above.
		claimRefs += (content.match(/class="[^"]*\bclaim-reference\b[^"]*"/g) ?? []).length;

		// Cross-route internal resolution uses the shared issue #166 gate
		// helpers so this audit and CHECK_BUILT_CONTENT agree on what resolves.
		const deadInternal = await findDeadInternalLinks(root, file, content);
		internalLinks += findInternalLinkHrefs(content).length;
		deadInternalLinks += deadInternal.length;
		for (const { href, expected } of deadInternal) {
			problems.push(expected
				? `${route}: dead internal link "${href}"; expected ${expected}`
				: `${route}: internal link "${href}" resolves outside the built site`);
		}

		for (const match of content.matchAll(/href=(?:"([^"]*)"|'([^']*)')/g)) {
			const href = match[1] ?? match[2] ?? '';
			if (!href) continue;

			if (href.startsWith('#')) {
				if (href === '#') continue; // top-of-page link, not an anchor target
				fragments += 1;
				if (deadSet.has(href.slice(1))) deadFragments += 1;
				continue;
			}
			if (/^(?:mailto:|tel:|data:|javascript:)/i.test(href) || href.startsWith('//')) continue;

			if (/^https?:\/\//i.test(href)) {
				externalLinks += 1;
				try {
					const url = new URL(href);
					if (url.protocol !== 'http:' && url.protocol !== 'https:') {
						externalMalformed += 1;
						problems.push(`${route}: external source link "${href}" is not http(s)`);
					}
				} catch {
					externalMalformed += 1;
					problems.push(`${route}: malformed external source link "${href}"`);
				}
				continue;
			}

			// Cross-page fragments: target-file resolution is already covered by
			// the dead-internal-link scan above; additionally the target page
			// must carry the fragment id. resolveInternalLink covers file,
			// directory-route, and extensionless .html targets.
			const [pathAndQuery, fragment] = href.split('#');
			if (!fragment || !pathAndQuery.split('?')[0]) continue;
			crossPageFragments += 1;
			const resolved = resolveInternalLink(root, file, href);
			const targetIds = resolved
				? [resolved, path.join(resolved, 'index.html'), `${resolved}.html`]
					.map((candidate) => idByPage.get(candidate)).find((ids) => ids !== undefined)
				: undefined;
			if (targetIds?.has(fragment)) crossPageResolved += 1;
			else if (targetIds) problems.push(`${route}: cross-page fragment "${href}" has no id "${fragment}" on the target page`);
			else problems.push(`${route}: cross-page fragment "${href}" does not target an HTML page`);
		}
	}

	if (problems.length) {
		return { status: 'FAIL', details: problems.slice(0, 10).join('; ') + (problems.length > 10 ? ` (+${problems.length - 10} more)` : '') };
	}
	return {
		status: 'PASS',
		details: `${claimRefs} claim references on-page; ${fragments - deadFragments}/${fragments} same-page fragment links resolve; ${internalLinks - deadInternalLinks}/${internalLinks} unique internal hrefs resolve per page (cross-route gate helpers); ${crossPageResolved}/${crossPageFragments} cross-page fragment ids present on target pages; ${externalLinks} external source links well-formed (not opened)`,
	};
}

// Audit row: focusable controls (checklist bullet 28, static part). No positive
// tabindex, no interactive ARIA roles on non-native elements, and the catalog
// page keeps native filter controls, noscript fallbacks, and server-rendered
// guide cards. Behavioral keyboard focus order remains a browser check.
async function auditFocusableControls(dist, htmlPages, scriptFiles) {
	const problems = [];
	let positiveTabindexes = 0;
	for (const { file, content } of [...htmlPages, ...scriptFiles]) {
		const positives = positiveTabindexValues(content);
		if (positives.length) {
			positiveTabindexes += positives.length;
			problems.push(`${path.relative(dist, file).split(path.sep).join('/')}: positive tabindex (${positives.join(', ')})`);
		}
	}
	let roleViolations = 0;
	for (const { file, content } of htmlPages) {
		const violations = interactiveRoleViolations(content);
		if (violations.length) {
			roleViolations += violations.length;
			problems.push(`${path.relative(dist, file).split(path.sep).join('/')}: interactive role on non-native element (${violations.map(({ tag, role }) => `${tag}[role=${role}]`).join(', ')})`);
		}
	}

	let catalogHtml = '';
	try {
		catalogHtml = await readFile(path.join(dist, 'competitions', 'index.html'), 'utf8');
	} catch (error) {
		if (error.code !== 'ENOENT') throw error;
		problems.push('dist/competitions/index.html is missing');
	}
	const requiredControls = [
		[/<input[^>]*id="query"[^>]*type="search"/, 'search input #query'],
		[/<select[^>]*id="category"/, 'category select'],
		[/<select[^>]*id="state"/, 'state select'],
		[/<select[^>]*id="level"/, 'level select'],
	];
	for (const [pattern, label] of requiredControls) {
		if (!pattern.test(catalogHtml)) problems.push(`catalog page is missing native control ${label}`);
	}
	const noscriptCount = (catalogHtml.match(/<noscript/g) ?? []).length;
	const cardCount = (catalogHtml.match(/class="library-card/g) ?? []).length;
	if (!noscriptCount) problems.push('catalog page has no noscript fallback');
	if (!cardCount) problems.push('catalog page has no server-rendered guide cards for the noscript fallback');

	if (problems.length) return { status: 'FAIL', details: problems.slice(0, 10).join('; ') + (problems.length > 10 ? ` (+${problems.length - 10} more)` : '') };
	return {
		status: 'PASS',
		details: `0 positive tabindex across ${htmlPages.length} HTML pages and ${scriptFiles.length} scripts; 0 interactive roles on non-native elements; catalog page: ${requiredControls.length} native filter controls, ${noscriptCount} noscript fallbacks, ${cardCount} server-rendered guide cards`,
	};
}

// Audit row: draft exclusion (checklist bullet 30, static part). No built route
// exists for a competition or practice record that is not publicly publishable,
// and every public record's route exists.
async function auditDraftExclusion(dist, entries, publicGuideIds, publicPracticeIds) {
	const problems = [];
	let publicGuideRoutes = 0;
	let publicPracticeRoutes = 0;
	for (const entry of entries.competitions) {
		if (publicGuideIds.has(entry.data.id)) {
			if (await routeExists(path.join(dist, 'competitions', entry.data.slug, 'index.html'))) publicGuideRoutes += 1;
			else problems.push(`${entry.file} (${entry.data.id}): published guide has no built route`);
			continue;
		}
		for (const slug of [entry.data.slug, entry.data.kaggle_slug].filter(Boolean)) {
			if (await routeExists(path.join(dist, 'competitions', slug, 'index.html'))) {
				problems.push(`${entry.file} (${entry.data.id}): non-public competition has a guide route at dist/competitions/${slug}/index.html`);
			}
		}
	}
	for (const entry of entries.practices) {
		const route = path.join(dist, 'practices', entry.data.slug, 'index.html');
		const exists = await routeExists(route);
		if (publicPracticeIds.has(entry.data.id)) {
			if (exists) publicPracticeRoutes += 1;
			else problems.push(`${entry.file} (${entry.data.id}): published practice has no built route`);
		} else if (exists) {
			problems.push(`${entry.file} (${entry.data.id}): non-public practice has a detail route at dist/practices/${entry.data.slug}/index.html`);
		}
	}
	if (problems.length) return { status: 'FAIL', details: problems.slice(0, 10).join('; ') + (problems.length > 10 ? ` (+${problems.length - 10} more)` : '') };
	return {
		status: 'PASS',
		details: `0 non-public guide or practice routes; ${publicGuideRoutes} public guide routes and ${publicPracticeRoutes} public practice routes all map to publicly publishable records`,
	};
}

export async function auditBuiltRoutes(root = defaultRoot) {
	const dist = path.join(root, 'dist');
	try {
		await access(dist, constants.R_OK);
	} catch {
		return {
			rows: [{ bullet: '—', check: 'dist audit', status: 'FAIL', details: 'dist: build output is missing; run pnpm build before this audit' }],
			ok: false,
		};
	}

	let catalog;
	try {
		catalog = JSON.parse(await readFile(path.join(dist, 'data', 'competition-catalog.json'), 'utf8'));
		if (!Array.isArray(catalog)) throw new Error('expected a JSON array');
	} catch (error) {
		return {
			rows: [{ bullet: '—', check: 'dist audit', status: 'FAIL', details: `dist/data/competition-catalog.json: required catalog asset is missing or invalid (${error.message})` }],
			ok: false,
		};
	}

	const { entries, collections } = await loadRecords(root);
	const policyContext = { sources: collections.sources, solutions: collections.solutions, practices: collections.practices };
	const publicGuideIds = new Set(filterPublicGuides(entries.competitions, policyContext).map((entry) => entry.data.id));
	const publicPracticeIds = new Set(filterPublicContent(entries.practices, policyContext).map((entry) => entry.data.id));

	const allFiles = await walk(dist);
	const htmlPages = [];
	const scriptFiles = [];
	for (const file of allFiles.sort()) {
		const relative = path.relative(dist, file);
		if (relative.split(path.sep)[0] === 'pagefind') continue; // search-index artifacts, not routes
		if (/\.html$/i.test(file)) htmlPages.push({ file, content: await readFile(file, 'utf8') });
		else if (/\.(?:js|mjs)$/i.test(file)) scriptFiles.push({ file, content: await readFile(file, 'utf8') });
	}

	const rows = [
		{ bullet: '24 (static part)', check: 'Filter-state persistence wiring in built catalog scripts', ...(await auditFilterStateWiring(dist)) },
		{ bullet: '25 (static part)', check: 'Catalog↔guide identity (catalogGuideMatchesRecord) and guide routes', ...(await auditCatalogGuideIdentity(dist, catalog, entries, publicGuideIds)) },
		{ bullet: '26–27 (static part)', check: 'Claim-reference and source-link resolution (fragments + internal links)', ...(await auditLinkResolution(root, dist, htmlPages)) },
		{ bullet: '28 (static part)', check: 'Focusable controls: no positive tabindex, native controls, noscript fallbacks', ...(await auditFocusableControls(dist, htmlPages, scriptFiles)) },
		{ bullet: '30 (static part)', check: 'Draft exclusion: no unpublished guide/practice public routes in dist', ...(await auditDraftExclusion(dist, entries, publicGuideIds, publicPracticeIds)) },
	];
	return { rows, ok: rows.every((row) => row.status === 'PASS'), htmlPageCount: htmlPages.length };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
	const result = await auditBuiltRoutes();
	process.stdout.write('Browser-free dist audit (scripts/check-built-routes.mjs)\n');
	process.stdout.write(`Root: ${defaultRoot}\n`);
	if (result.htmlPageCount) process.stdout.write(`Audited ${result.htmlPageCount} built HTML pages (pagefind search artifacts excluded)\n\n`);
	process.stdout.write(`${formatAuditTable(result.rows)}\n\n`);
	process.stdout.write('Note: checklist bullet 29 (visual overflow/clipping at 1280×900 and 390×844) has no static substitute. ');
	process.stdout.write('Residual browser-only items and the full scope are documented in docs/pilot-reader-validation.md under "Browser-free substitute protocol". ');
	process.stdout.write('A passing audit does not fill acceptance receipt columns 3-4.\n');
	if (!result.ok) {
		process.stderr.write(`Built-route audit FAILED: ${result.rows.filter((row) => row.status === 'FAIL').length} failing row(s).\n`);
		process.exitCode = 1;
	} else {
		process.stdout.write(`Result: PASS (${result.rows.length}/${result.rows.length} static rows)\n`);
	}
}