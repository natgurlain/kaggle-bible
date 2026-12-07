import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateReference, hasTicketStateDisposition, parseTicketReferences } from './check-ticket-links.mjs';

test('parseTicketReferences extracts Closes/Refs/Fixes/Resolves issue chains', () => {
	assert.deepEqual(parseTicketReferences('Closes #152 — connect catalog structured search with Pagefind full-text search.'), [
		{ keyword: 'closes', number: 152 },
	]);
	assert.deepEqual(parseTicketReferences('Refs #140\n\n## Changes\n\n1. gate'), [
		{ keyword: 'refs', number: 140 },
	]);
	assert.deepEqual(parseTicketReferences('Refs #63, #67, #70, #71, #72;'), [
		{ keyword: 'refs', number: 63 },
		{ keyword: 'refs', number: 67 },
		{ keyword: 'refs', number: 70 },
		{ keyword: 'refs', number: 71 },
		{ keyword: 'refs', number: 72 },
	]);
	assert.deepEqual(parseTicketReferences('Refs #8 and #9;'), [
		{ keyword: 'refs', number: 8 },
		{ keyword: 'refs', number: 9 },
	]);
	assert.deepEqual(parseTicketReferences('Closes #64;Closes #65;Closes #66;'), [
		{ keyword: 'closes', number: 64 },
		{ keyword: 'closes', number: 65 },
		{ keyword: 'closes', number: 66 },
	]);
	assert.deepEqual(parseTicketReferences('Refs #159. Gates: check-content/check-exercises 0, TEST_EXIT=0.'), [
		{ keyword: 'refs', number: 159 },
	]);
	assert.deepEqual(parseTicketReferences('Fixes #12 and #13'), [
		{ keyword: 'fixes', number: 12 },
		{ keyword: 'fixes', number: 13 },
	]);
	assert.deepEqual(parseTicketReferences('closes: #7'), [{ keyword: 'closes', number: 7 }]);
});

test('parseTicketReferences ignores prose mentions, placeholders, and word-boundary traps', () => {
	assert.deepEqual(parseTicketReferences('Issue #155 (debt: targeted contradiction triage — non-render-resolvable items).'), []);
	assert.deepEqual(parseTicketReferences('Link the issue with Refs #<issue> and state the checks.'), []);
	assert.deepEqual(parseTicketReferences('the sweep closes the gap (#12 sources)'), []);
	assert.deepEqual(parseTicketReferences('prefix #3 and prefixes #4 are unrelated words'), []);
	assert.deepEqual(parseTicketReferences(''), []);
	assert.deepEqual(parseTicketReferences(null), []);
});

test('hasTicketStateDisposition matches the documented marker only', () => {
	assert.equal(hasTicketStateDisposition([{ body: 'Disposition (ticket-state): closing as delivered — PR #159 delivered all four acceptance items.' }]), true);
	assert.equal(hasTicketStateDisposition([{ body: 'Disposition (ticket-state) — 2026-12-07: this issue stays OPEN (partial delivery).' }]), true);
	assert.equal(hasTicketStateDisposition([{ body: '   Disposition (ticket-state): stays open until the milestones entry lands.' }]), true);
	assert.equal(hasTicketStateDisposition([{ body: 'Disposition: APPROVE at exact head a8da37a. Non-blockings recorded: ...' }]), false);
	assert.equal(hasTicketStateDisposition([{ body: 'Refs #146 addressed by the sweep; two sources still-gapped.' }]), false);
	assert.equal(hasTicketStateDisposition([{ body: null }, { body: 'Disposition (ticket-state): residual scope listed below.' }]), true);
	assert.equal(hasTicketStateDisposition([]), false);
	assert.equal(hasTicketStateDisposition(null), false);
});

test('evaluateReference fails references that target a pull request', () => {
	const verdict = evaluateReference({ keyword: 'refs', number: 159, merged: true, target: { kind: 'pull_request', state: 'closed' } });
	assert.equal(verdict.level, 'fail');
	assert.match(verdict.reason, /targets pull request #159, not an issue/);
});

test('evaluateReference accepts a refs-to-PR reference with a recorded correction comment', () => {
	const verdict = evaluateReference({
		keyword: 'refs',
		number: 159,
		merged: true,
		target: { kind: 'pull_request', state: 'closed' },
		dispositionOnPr: true,
	});
	assert.equal(verdict.level, 'ok');
	assert.match(verdict.reason, /records the correction/);
});

test('evaluateReference fails a merged PR referencing an open issue without disposition', () => {
	const verdict = evaluateReference({ keyword: 'refs', number: 143, merged: true, target: { kind: 'issue', state: 'open' } });
	assert.equal(verdict.level, 'fail');
	assert.match(verdict.reason, /still open, with no ticket-state disposition comment/);
});

test('evaluateReference flags a closing reference that did not close the issue', () => {
	const verdict = evaluateReference({ keyword: 'closes', number: 999, merged: true, target: { kind: 'issue', state: 'open' } });
	assert.equal(verdict.level, 'fail');
	assert.match(verdict.reason, /closing reference did not close the issue/);
});

test('evaluateReference accepts merged PRs against closed issues and dispositioned open issues', () => {
	assert.equal(evaluateReference({ keyword: 'closes', number: 141, merged: true, target: { kind: 'issue', state: 'closed' } }).level, 'ok');
	assert.equal(
		evaluateReference({ keyword: 'refs', number: 146, merged: true, target: { kind: 'issue', state: 'open' }, dispositionOnIssue: true }).level,
		'ok',
	);
	assert.equal(
		evaluateReference({ keyword: 'refs', number: 143, merged: true, target: { kind: 'issue', state: 'open' }, dispositionOnPr: true }).level,
		'ok',
	);
});

test('evaluateReference leaves open PRs and unresolvable targets non-blocking', () => {
	const openVerdict = evaluateReference({ keyword: 'closes', number: 152, merged: false, target: { kind: 'issue', state: 'open' } });
	assert.equal(openVerdict.level, 'ok');
	const openPrTargetVerdict = evaluateReference({ keyword: 'refs', number: 159, merged: false, target: { kind: 'pull_request', state: 'closed' } });
	assert.equal(openPrTargetVerdict.level, 'fail');
	const missingVerdict = evaluateReference({ keyword: 'refs', number: 999999, merged: true, target: null });
	assert.equal(missingVerdict.level, 'warn');
	assert.match(missingVerdict.reason, /could not be resolved/);
});