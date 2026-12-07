import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { auditBuiltRoutes, formatAuditTable, interactiveRoleViolations, positiveTabindexValues } from './check-built-routes.mjs';

test('formatAuditTable renders a pass/fail table with header and evidence columns', () => {
	const table = formatAuditTable([
		{ bullet: '24 (static part)', check: 'Filter-state persistence wiring', status: 'PASS', details: 'location.search ×8, URLSearchParams ×6' },
		{ bullet: '25 (static part)', check: 'Catalog↔guide identity', status: 'FAIL', details: 'catalog row "31017" does not match guide record "x"' },
	]);
	const lines = table.split('\n');
	assert.equal(lines[0], '| Checklist bullet | Static substitute | Result | Evidence |');
	assert.equal(lines[1], '| --- | --- | --- | --- |');
	assert.equal(lines.length, 4);
	assert.match(lines[2], /^\| 24 \(static part\) \| Filter-state persistence wiring \| PASS \| location\.search ×8, URLSearchParams ×6 \|$/);
	assert.match(lines[3], /^\| 25 \(static part\) \| Catalog↔guide identity \| FAIL \| catalog row "31017" does not match guide record "x" \|$/);
	assert.ok(table.includes('PASS'));
	assert.ok(table.includes('FAIL'));
});

test('positiveTabindexValues reports only positive tabindex values', () => {
	assert.deepEqual(positiveTabindexValues('<main tabindex="-1"><div tabindex="0"><span tabindex="3">x</span>'), [3]);
	assert.deepEqual(positiveTabindexValues('<button tabindex="12">x</button>'), [12]);
	// The setAttribute form used by bundled scripts is covered too.
	assert.deepEqual(positiveTabindexValues("el.setAttribute('tabindex', 4)"), [4]);
	assert.deepEqual(positiveTabindexValues('<p>no tabindex here</p>'), []);
});

test('interactiveRoleViolations flags interactive ARIA roles on non-native elements', () => {
	assert.deepEqual(interactiveRoleViolations('<div role="button">x</div>'), [{ tag: 'div', role: 'button' }]);
	assert.deepEqual(interactiveRoleViolations('<span role="link" tabindex="0">x</span>'), [{ tag: 'span', role: 'link' }]);
	// Native elements may carry the same roles, and non-interactive roles are fine.
	assert.deepEqual(interactiveRoleViolations('<button role="button">x</button>'), []);
	assert.deepEqual(interactiveRoleViolations('<a role="link" href="/x/">x</a>'), []);
	assert.deepEqual(interactiveRoleViolations('<p role="status">x</p><section role="region">y</section>'), []);
});

test('auditBuiltRoutes fails cleanly when the build output is missing', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'check-built-routes-'));
	try {
		const result = await auditBuiltRoutes(root);
		assert.equal(result.ok, false);
		assert.equal(result.rows.length, 1);
		assert.equal(result.rows[0].status, 'FAIL');
		assert.match(result.rows[0].details, /build output is missing/);
		assert.equal(formatAuditTable(result.rows).includes('| FAIL |'), true);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});