#!/usr/bin/env node
/**
 * Generate public/data/competition-catalog.json from the tracked inventory CSV
 * and sparse editorial overlay CSV using zero external dependencies.
 *
 * Mirrors `python3 scripts/build_competition_inventory.py --catalog-only`.
 */

import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const LEVEL_LABELS = {
	1: 'catalog',
	2: 'evidence-map',
	3: 'full-guide',
};

export const OUTPUT_FIELDS = [
	'id',
	'slug',
	'title',
	'subtitle',
	'competition_url',
	'category',
	'enabled_at',
	'deadline_at',
	'record_state',
	'metric_abbreviation',
	'metric_name',
	'metric_direction',
	'has_leaderboard',
	'has_public_notebooks',
	'final_leaderboard_verified',
	'reward_type',
	'reward_quantity',
	'num_prizes',
	'max_team_size',
	'total_teams',
	'total_competitors',
	'total_submissions',
	'competition_type_id',
	'completeness_level',
	'completeness_label',
	'editorial_status',
	'priority',
	'work_order',
	'learning_path_stage',
	'guide_slug',
	'reviewed_by',
	'reviewed_at',
	'notes',
];

export const CATALOG_FIELDS = [
	'id',
	'slug',
	'title',
	'subtitle',
	'competition_url',
	'category',
	'enabled_at',
	'deadline_at',
	'record_state',
	'metric_abbreviation',
	'metric_name',
	'metric_direction',
	'has_public_notebooks',
	'reward_type',
	'reward_quantity',
	'num_prizes',
	'total_teams',
	'completeness_level',
	'completeness_label',
	'editorial_status',
	'priority',
	'work_order',
	'learning_path_stage',
	'guide_slug',
	'reviewed_by',
	'reviewed_at',
];

export const EDITORIAL_FIELDS = [
	'completeness_level',
	'editorial_status',
	'priority',
	'work_order',
	'learning_path_stage',
	'guide_slug',
	'reviewed_by',
	'reviewed_at',
	'notes',
];

export const EDITORIAL_STATUSES = new Set([
	'unstarted',
	'queued',
	'in-progress',
	'blocked',
	'in-review',
	'published',
]);

const EDITORIAL_DEFAULTS = {
	completeness_level: '1',
	completeness_label: LEVEL_LABELS['1'],
	editorial_status: 'unstarted',
	priority: '',
	work_order: '',
	learning_path_stage: '',
	guide_slug: '',
	reviewed_by: '',
	reviewed_at: '',
	notes: '',
};

/**
 * RFC 4180 CSV parser returning an array of rows (arrays of string fields).
 * Strips NUL bytes like build_competition_inventory.py's source_lines().
 * Preserves CR/LF inside quoted fields to match Python's csv.DictReader.
 */
export function parseCsv(input) {
	const text = String(input).replaceAll('\0', '');
	const rows = [];
	let row = [];
	let field = '';
	let inQuotes = false;
	let fieldStarted = false;

	for (let i = 0; i < text.length; i += 1) {
		const ch = text[i];

		if (inQuotes) {
			if (ch === '"') {
				if (text[i + 1] === '"') {
					field += '"';
					i += 1;
				} else {
					inQuotes = false;
				}
			} else {
				field += ch;
			}
			continue;
		}

		if (ch === '"' && !fieldStarted) {
			inQuotes = true;
			fieldStarted = true;
		} else if (ch === ',') {
			row.push(field);
			field = '';
			fieldStarted = false;
		} else if (ch === '\r') {
			if (text[i + 1] === '\n') i += 1;
			if (row.length === 0 && !fieldStarted) {
				rows.push([]);
			} else {
				row.push(field);
				rows.push(row);
			}
			row = [];
			field = '';
			fieldStarted = false;
		} else if (ch === '\n') {
			if (row.length === 0 && !fieldStarted) {
				rows.push([]);
			} else {
				row.push(field);
				rows.push(row);
			}
			row = [];
			field = '';
			fieldStarted = false;
		} else {
			field += ch;
			fieldStarted = true;
		}
	}

	if (inQuotes) {
		throw new Error('Unterminated quoted field in CSV input');
	}

	if (fieldStarted || field.length > 0 || row.length > 0) {
		row.push(field);
		rows.push(row);
	}

	return rows;
}

export function parseCsvRecords(input) {
	const matrix = parseCsv(input);
	let headerIndex = 0;
	while (headerIndex < matrix.length && matrix[headerIndex].length === 0) {
		headerIndex += 1;
	}
	if (headerIndex >= matrix.length) return { fieldnames: [], rows: [] };
	const fieldnames = matrix[headerIndex];
	const rows = [];
	for (let r = headerIndex + 1; r < matrix.length; r += 1) {
		const values = matrix[r];
		if (values.length === 0) continue;
		const record = {};
		for (let c = 0; c < fieldnames.length; c += 1) {
			record[fieldnames[c]] = values[c] ?? '';
		}
		const extraCount = Math.max(0, values.length - fieldnames.length);
		rows.push({ record, extraCount });
	}
	return { fieldnames, rows };
}

export function parseEditorialOverlay(csvText) {
	const { fieldnames, rows } = parseCsvRecords(csvText);
	const fieldSet = new Set(fieldnames);
	const required = ['id', ...EDITORIAL_FIELDS];
	const missing = required.filter((field) => !fieldSet.has(field)).sort();
	if (missing.length > 0) {
		throw new Error(`Editorial overlay is missing columns: ${JSON.stringify(missing)}`);
	}
	const overlay = new Map();
	for (const { record, extraCount } of rows) {
		const competitionId = (record.id ?? '').trim();
		if (!competitionId) {
			throw new Error('Every editorial overlay row needs an id');
		}
		if (extraCount > 0) {
			throw new Error(
				`Editorial overlay row for ${competitionId} has ${extraCount} extra field(s) beyond the ${fieldnames.length} header columns`,
			);
		}
		if (overlay.has(competitionId)) {
			throw new Error(`Duplicate editorial overlay Id: ${competitionId}`);
		}
		const level = (record.completeness_level ?? '').trim();
		const status = (record.editorial_status ?? '').trim();
		if (!Object.hasOwn(LEVEL_LABELS, level)) {
			throw new Error(`Invalid completeness level for ${competitionId}: ${JSON.stringify(level)}`);
		}
		if (!EDITORIAL_STATUSES.has(status)) {
			throw new Error(`Invalid editorial status for ${competitionId}: ${JSON.stringify(status)}`);
		}
		const workOrder = (record.work_order ?? '').trim();
		if (workOrder && !/^[0-9]+$/.test(workOrder)) {
			throw new Error(`Invalid work order for ${competitionId}: ${JSON.stringify(workOrder)}`);
		}
		const entry = {};
		for (const field of EDITORIAL_FIELDS) {
			entry[field] = (record[field] ?? '').trim();
		}
		overlay.set(competitionId, entry);
	}
	return overlay;
}

export function buildCatalogRows(inventoryCsvText, editorialOverlay = new Map()) {
	const { fieldnames, rows } = parseCsvRecords(inventoryCsvText);
	const fieldSet = new Set(fieldnames);
	const missing = OUTPUT_FIELDS.filter((field) => !fieldSet.has(field)).sort();
	if (missing.length > 0) {
		throw new Error(`Existing inventory is missing columns: ${JSON.stringify(missing)}`);
	}

	const catalogRows = [];
	const seenIds = new Set();
	const seenSlugs = new Set();

	for (const { record } of rows) {
		const row = {};
		for (const field of OUTPUT_FIELDS) {
			row[field] = record[field] ?? '';
		}
		if (!row.id || !row.slug) {
			throw new Error('Every existing inventory record needs Id and Slug');
		}
		if (seenIds.has(row.id)) {
			throw new Error(`Duplicate competition Id: ${row.id}`);
		}
		if (seenSlugs.has(row.slug)) {
			throw new Error(`Duplicate competition Slug: ${row.slug}`);
		}
		Object.assign(row, EDITORIAL_DEFAULTS);
		const overlayEntry = editorialOverlay.get(row.id);
		if (overlayEntry) {
			Object.assign(row, overlayEntry);
			row.completeness_label = LEVEL_LABELS[row.completeness_level];
		}
		seenIds.add(row.id);
		seenSlugs.add(row.slug);

		const catalogRow = {};
		for (const field of CATALOG_FIELDS) {
			if (field === 'title') {
				catalogRow.title = row.title.trim() ? row.title : row.slug.trim();
			} else {
				catalogRow[field] = row[field];
			}
		}
		catalogRows.push(catalogRow);
	}

	const unknownIds = [];
	for (const id of editorialOverlay.keys()) {
		if (!seenIds.has(id)) unknownIds.push(id);
	}
	if (unknownIds.length > 0) {
		unknownIds.sort();
		throw new Error(`Editorial overlay refers to unknown competition IDs: ${JSON.stringify(unknownIds.slice(0, 5))}`);
	}

	return catalogRows;
}

export async function generateCatalogJson({
	inventoryPath = path.join(root, 'data', 'competition-inventory.csv'),
	editorialOverlayPath = path.join(root, 'data', 'competition-editorial.csv'),
	outputPath = path.join(root, 'public', 'data', 'competition-catalog.json'),
} = {}) {
	const [inventoryText, overlayText] = await Promise.all([
		readFile(inventoryPath, 'utf8'),
		editorialOverlayPath ? readFile(editorialOverlayPath, 'utf8') : Promise.resolve(null),
	]);
	const overlay = overlayText !== null ? parseEditorialOverlay(overlayText) : new Map();
	const catalogRows = buildCatalogRows(inventoryText, overlay);
	const dir = path.dirname(outputPath);
	await mkdir(dir, { recursive: true });
	const tmpPath = path.join(dir, `.${path.basename(outputPath)}.${process.pid}.${Date.now()}.tmp`);
	try {
		await writeFile(tmpPath, `${JSON.stringify(catalogRows)}\n`, 'utf8');
		await rename(tmpPath, outputPath);
	} catch (error) {
		await unlink(tmpPath).catch(() => {});
		throw error;
	}
	return catalogRows;
}

function requireCliValue(argv, index, flag) {
	if (index + 1 >= argv.length || !argv[index + 1]) {
		throw new Error(`${flag} requires a value`);
	}
	return argv[index + 1];
}

function parseCliArgs(argv) {
	const options = {};
	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === '--inventory') {
			options.inventoryPath = requireCliValue(argv, i, arg);
			i += 1;
		} else if (arg === '--editorial-overlay') {
			options.editorialOverlayPath = requireCliValue(argv, i, arg);
			i += 1;
		} else if (arg === '--output') {
			options.outputPath = requireCliValue(argv, i, arg);
			i += 1;
		} else {
			throw new Error(`Unknown argument: ${arg}`);
		}
	}
	return options;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const options = parseCliArgs(process.argv.slice(2));
	const outputPath = options.outputPath ?? path.join(root, 'public', 'data', 'competition-catalog.json');
	const rows = await generateCatalogJson({ ...options, outputPath });
	const displayPath = path.relative(root, outputPath) || outputPath;
	console.log(`Wrote ${rows.length.toLocaleString('en-US')} catalog records to ${displayPath}`);
}
