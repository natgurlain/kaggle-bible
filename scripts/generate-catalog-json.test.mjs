import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import {
	CATALOG_FIELDS,
	OUTPUT_FIELDS,
	buildCatalogRows,
	generateCatalogJson,
	parseCsv,
	parseCsvRecords,
	parseEditorialOverlay,
} from './generate-catalog-json.mjs';

const execFileAsync = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('parseCsv handles RFC 4180 quoted commas, escaped quotes, embedded newlines, CRLF, and NUL bytes', () => {
	const sample = [
		'a,b,c',
		'"hello, world","say ""hi""","line1\nline2"',
		'"win\r\nnewline",plain,',
		'nul\0byte,"",last\n',
	].join('\n');
	assert.deepEqual(parseCsv(sample), [
		['a', 'b', 'c'],
		['hello, world', 'say "hi"', 'line1\nline2'],
		['win\r\nnewline', 'plain', ''],
		['nulbyte', '', 'last'],
	]);
});

test('parseCsv rejects unterminated quotes', () => {
	assert.throws(() => parseCsv('a,b\n"unterminated,field'), /Unterminated quoted field/);
});

test('parseCsv and parseCsvRecords match Python csv.DictReader on blank lines, CRLF/CR, and EOF without newline', () => {
	const raw = '\na,b\r\n\r\n1,2\r\r"",4\n\n5,6';
	assert.deepEqual(parseCsv(raw), [
		[],
		['a', 'b'],
		[],
		['1', '2'],
		[],
		['', '4'],
		[],
		['5', '6'],
	]);
	assert.deepEqual(parseCsv('a\n""\n\n'), [['a'], [''], []]);
	const parsed = parseCsvRecords(raw);
	assert.deepEqual(parsed.fieldnames, ['a', 'b']);
	assert.deepEqual(
		parsed.rows.map((entry) => entry.record),
		[
			{ a: '1', b: '2' },
			{ a: '', b: '4' },
			{ a: '5', b: '6' },
		],
	);
});

test('CLI rejects missing flag values with a non-zero exit', async () => {
	const script = path.join(root, 'scripts', 'generate-catalog-json.mjs');
	for (const flag of ['--inventory', '--editorial-overlay', '--output']) {
		await assert.rejects(
			execFileAsync(process.execPath, [script, flag]),
			(error) => error.code !== 0 && String(error.stderr).includes(`${flag} requires a value`),
		);
	}
});

test('buildCatalogRows falls back empty title to slug and merges editorial overlay', () => {
	const header = OUTPUT_FIELDS.join(',');
	const values = OUTPUT_FIELDS.map((field) => {
		if (field === 'id') return '42';
		if (field === 'slug') return 'sample-comp';
		if (field === 'title') return '   ';
		if (field === 'total_teams') return '999';
		if (field === 'has_public_notebooks') return 'True';
		return '';
	});
	const overlay = parseEditorialOverlay(
		'id,completeness_level,editorial_status,priority,work_order,learning_path_stage,guide_slug,reviewed_by,reviewed_at,notes\n' +
		'42,2,published,path,1,beginner,sample-comp,GPT-6 Luna Max,2026-09-23,note\n',
	);
	const rows = buildCatalogRows(`${header}\n${values.join(',')}\n`, overlay);
	assert.equal(rows.length, 1);
	assert.deepEqual(Object.keys(rows[0]), CATALOG_FIELDS);
	assert.equal(rows[0].title, 'sample-comp');
	assert.equal(rows[0].completeness_label, 'evidence-map');
	assert.equal(rows[0].total_teams, '999');
	assert.equal(rows[0].has_public_notebooks, 'True');
});

test('generate-catalog-json.mjs matches build_competition_inventory.py --catalog-only row-for-row and key-for-key', async () => {
	const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'kb-catalog-parity-'));
	try {
		const pyOut = path.join(tmpDir, 'py-catalog.json');
		const jsOut = path.join(tmpDir, 'js-catalog.json');
		const inventoryPath = path.join(root, 'data', 'competition-inventory.csv');
		const overlayPath = path.join(root, 'data', 'competition-editorial.csv');

		await execFileAsync('python3', [
			path.join(root, 'scripts', 'build_competition_inventory.py'),
			'--existing-inventory', inventoryPath,
			'--editorial-overlay', overlayPath,
			'--catalog-only',
			'--catalog-json-output', pyOut,
		]);
		await generateCatalogJson({
			inventoryPath,
			editorialOverlayPath: overlayPath,
			outputPath: jsOut,
		});

		const [pyRaw, jsRaw] = await Promise.all([readFile(pyOut, 'utf8'), readFile(jsOut, 'utf8')]);
		const pyRows = JSON.parse(pyRaw);
		const jsRows = JSON.parse(jsRaw);

		assert.equal(jsRows.length, pyRows.length);
		assert.deepEqual(jsRows, pyRows);
		assert.deepEqual(Object.keys(jsRows[0]), Object.keys(pyRows[0]));
		assert.deepEqual(Object.keys(jsRows[0]), CATALOG_FIELDS);
		for (let i = 0; i < pyRows.length; i += 1) {
			assert.deepEqual(Object.keys(jsRows[i]), Object.keys(pyRows[i]), `key order mismatch at row ${i}`);
		}
		assert.ok(jsRows.every((row) => typeof row.title === 'string' && row.title.trim().length > 0), 'every catalog row must have a non-empty title');
	} finally {
		await rm(tmpDir, { recursive: true, force: true });
	}
});
