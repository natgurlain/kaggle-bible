import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyPullRequest } from './audit-review-dispositions.mjs';

// Fixture regression test for the review-disposition parser (issue #180).
// Canned gh-API-shaped comments mirroring the dispositions recorded on merged
// PRs: exact-head APPROVE, post-APPROVE mechanical records, and missing
// records.

function comment(login, body) {
	return { user: { login }, body };
}

function botComment(body) {
	return comment('vercel[bot]', body);
}

test('classifies an exact-head APPROVE disposition as exact-head', () => {
	const pr = {
		number: 175,
		title: 'Product: connect catalog search with Pagefind full-text search',
		headRefOid: 'bccc0fb8b57fabcb2323cc7685b02816f7749fd0',
	};
	const comments = [
		botComment('The latest updates on your projects.'),
		comment(
			'natgurlain',
			'Disposition: APPROVE at exact head bccc0fb. Non-blockings recorded: (1) empty state + cross-link exist only after JS runs (pre-existing catalog pattern; disclosed).',
		),
	];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'exact-head');
	assert.equal(result.reviewedSha, 'bccc0fb');
});

test('exact-head wins over a rebase note in the same disposition (#161 shape)', () => {
	const pr = {
		number: 161,
		title: 'Tests: learning-events allowlist derivation drift guard',
		headRefOid: '891de718e9126b9b6f54b94c831345a8887f6505',
	};
	const comments = [
		comment(
			'natgurlain',
			'Disposition: APPROVE at exact head 891de71 (supersedes REQUEST_CHANGES at b9b03ce). Non-blockings recorded: rebase resolution keeps #164\'s qwen4 sentence byte-identical.',
		),
	];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'exact-head');
	assert.equal(result.reviewedSha, '891de71');
});

test('classifies a mechanical post-verdict record as post-approve (#169 shape)', () => {
	const pr = {
		number: 169,
		title: 'Fill reader-pilot acceptance receipt at 1d4243e',
		headRefOid: '7c4ad6a211fac8ca28386c6e1b13328bbbaa9494',
	};
	const comments = [
		comment(
			'natgurlain',
			'Disposition: mechanical post-verdict record of the APPROVE at 1d4243e (review-acceptance-149, qwen4-35b-a3b route per PR #164 policy). Docs-only; gates green; CI green at head.',
		),
	];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'post-approve');
	assert.equal(result.reviewedSha, '1d4243e');
});

test('classifies a mechanical rebase after the APPROVE head as post-approve (#165 shape)', () => {
	const pr = {
		number: 165,
		title: 'check-content: reverse catalog + overlay/record consistency gates',
		headRefOid: '9e9f715bb664a60dccb2290dfaa129c05defdb92',
	};
	const comments = [
		comment(
			'natgurlain',
			'Disposition: content APPROVE at ec9d288; head rebased onto main (9e9f715) as a mechanical union resolution of the adjacent hunks with #162. Intermediate broken commits replaced by the clean rebase via force-with-lease.',
		),
	];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'post-approve');
	assert.equal(result.reviewedSha, 'ec9d288');
});

test('classifies a publish flip on top of the APPROVE-approved head as post-approve (#125 shape)', () => {
	const pr = {
		number: 125,
		title: 'Add L2 evidence map for Birdsong recognition',
		headRefOid: 'a76c05b2ca0dbe54e3f9a3078c568f7cc2d2b7ac',
	};
	const comments = [
		comment(
			'natgurlain',
			'Disposition for post-APPROVE commit a76c05b: mechanical publish flip (guide+solutions published with review-birdsong receipt 2026-12-06, overlay row 19596, guide-card count 14->15) on top of the APPROVE-approved head 96e75ed; content untouched.',
		),
	];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'post-approve');
	assert.equal(result.reviewedSha, '96e75ed');
});

test('flags a PR with no comments', () => {
	const pr = { number: 139, title: 'Sync catalog', headRefOid: 'e0356de3a30c5f8c07248842d7edc5cc19ab340c' };
	const result = classifyPullRequest(pr, []);
	assert.equal(result.verdict, 'flagged');
	assert.equal(result.reviewedSha, null);
});

test('flags a PR whose only comments are from bots', () => {
	const pr = { number: 130, title: 'Draft IEEE-CIS', headRefOid: 'ace95f6088a764ce328ff4a8d44995c8ad03869f' };
	const comments = [botComment('The latest updates on your projects.')];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'flagged');
	assert.equal(result.reviewedSha, null);
});

test('flags the older APPROVE-final-integration-head wording (pre-convention record)', () => {
	const pr = {
		number: 100,
		title: 'Make epic acceptance self-contained',
		headRefOid: '428d533216874d8ff786ea893a85729460a673ac',
	};
	const comments = [
		comment('natgurlain', 'GPT-6 Luna (gpt-6-luna), Max: APPROVE final integration head 428d533216874d8ff786ea893a85729460a673ac.'),
	];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'flagged');
	assert.equal(result.reviewedSha, null);
});