import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyPullRequest, isPreConvention } from './audit-review-dispositions.mjs';

// Fixture regression test for the review-disposition parser (issues #180, #224).
// Canned gh-API-shaped comments mirroring the dispositions recorded on merged
// PRs: exact-head APPROVE/PASS, post-APPROVE mechanical records, content-verified
// mechanical merges, pre-convention history (merged before PR #159 landed the
// convention on 2026-12-07T09:17:43Z), and missing records.

// Cutoff instant: PR #159's merge time, the convention's landing point.
const CUTOFF = '2026-12-07T09:17:43Z';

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
		mergedAt: '2026-12-07T12:03:47Z',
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
		mergedAt: '2026-12-07T09:58:54Z',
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
		mergedAt: '2026-12-07T10:08:25Z',
	};
	const comments = [
		comment(
			'natgurlain',
			'Disposition: mechanical post-verdict record of the APPROVE at 1d4243e (review-acceptance-149, qwen4-35b-a3b route per PR #164 policy). Docs-only; gates green at head.',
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
		mergedAt: '2026-12-07T09:55:02Z',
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
		mergedAt: '2026-12-06T18:31:20Z',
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

test('classifies a PASS-at-exact-head disposition as exact-head (#200 shape)', () => {
	const pr = {
		number: 200,
		title: 'Inventory nits: empty host_name column + placeholder-era row',
		headRefOid: 'f6bdc99e0f8315c182b40d0ffcafc774b67bda9e',
		mergedAt: '2026-12-07T13:49:08Z',
	};
	const comments = [
		comment(
			'natgurlain',
			'Disposition: PASS at exact head f6bdc99. Non-blockings recorded: (1) source snapshot v2322 not on this machine so the HostName-empty claim could not be re-verified from source (all repo-side consequences verified); (2) local Python/Node versions differ from CI (gates passed regardless).',
		),
	];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'exact-head');
	assert.equal(result.reviewedSha, 'f6bdc99');
});

test('classifies a content-verified mechanical merge as post-approve (#196 shape)', () => {
	const pr = {
		number: 196,
		title: 'Surface catalog snapshot freshness',
		headRefOid: '1730f668f8ca790a9a34f2c3bbb55dde2bbcccff',
		mergedAt: '2026-12-07T13:01:28Z',
	};
	const comments = [
		comment(
			'natgurlain',
			'Disposition: content verified at 56e4849 (reviewer REQUEST_CHANGES solely for the merge conflict); head merged onto main (1730f66) as mechanical union resolution of the check-content.test import line (13 names); reviewer\'s remediation path (rebase + gates + merge) followed; gates green at the merged head.',
		),
	];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'post-approve');
	assert.equal(result.reviewedSha, '56e4849');
});

test('classifies a pre-convention PR with no comments as pre-convention (#139 shape)', () => {
	const pr = {
		number: 139,
		title: 'Sync catalog for happywhale + siimacr; fix overlay row 20270 quoting',
		headRefOid: 'e0356de3a30c5f8c07248842d7edc5cc19ab340c',
		mergedAt: '2026-12-06T23:25:13Z',
	};
	const result = classifyPullRequest(pr, []);
	assert.equal(result.verdict, 'pre-convention');
	assert.equal(result.reviewedSha, null);
});

test('classifies the older APPROVE-final-integration-head wording as pre-convention (#100 shape)', () => {
	const pr = {
		number: 100,
		title: 'Make epic acceptance self-contained',
		headRefOid: '428d533216874d8ff786ea893a85729460a673ac',
		mergedAt: '2026-10-02T16:34:12Z',
	};
	const comments = [
		comment('natgurlain', 'GPT-6 Luna (gpt-6-luna), Max: APPROVE final integration head 428d533216874d8ff786ea893a85729460a673ac.'),
	];
	const result = classifyPullRequest(pr, comments);
	// The older format is not a current-format disposition, and the merge
	// predates the convention, so the PR is pre-convention — not flagged.
	assert.equal(result.verdict, 'pre-convention');
	assert.equal(result.reviewedSha, null);
});

test('flags a post-convention PR with no comments', () => {
	const pr = { number: 219, title: 'Sync catalog', headRefOid: 'e0356de3a30c5f8c07248842d7edc5cc19ab340c', mergedAt: '2026-12-08T10:00:00Z' };
	const result = classifyPullRequest(pr, []);
	assert.equal(result.verdict, 'flagged');
	assert.equal(result.reviewedSha, null);
});

test('flags a post-convention PR whose only comments are from bots', () => {
	const pr = { number: 220, title: 'Draft IEEE-CIS', headRefOid: 'ace95f6088a764ce328ff4a8d44995c8ad03869f', mergedAt: '2026-12-08T10:00:00Z' };
	const comments = [botComment('The latest updates on your projects.')];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'flagged');
	assert.equal(result.reviewedSha, null);
});

test('flags the older APPROVE-final-integration-head wording on a post-convention PR', () => {
	const pr = {
		number: 221,
		title: 'Older-format record after the convention',
		headRefOid: '428d533216874d8ff786ea893a85729460a673ac',
		mergedAt: '2026-12-08T10:00:00Z',
	};
	const comments = [
		comment('natgurlain', 'GPT-6 Luna (gpt-6-luna), Max: APPROVE final integration head 428d533216874d8ff786ea893a85729460a673ac.'),
	];
	const result = classifyPullRequest(pr, comments);
	assert.equal(result.verdict, 'flagged');
	assert.equal(result.reviewedSha, null);
});

test('the convention cutoff is exclusive: a merge at the cutoff is post-convention (#159 shape)', () => {
	const pr = {
		number: 159,
		title: 'CI guardrails: catalog freshness, strict overlay, index assertion',
		headRefOid: 'a8da37a8f714f9151f3445b27ba6e6d7a34f6d32',
		mergedAt: CUTOFF,
	};
	const result = classifyPullRequest(pr, []);
	assert.equal(result.verdict, 'flagged');
});

test('isPreConvention applies the PR #159 cutoff exclusively', () => {
	assert.equal(isPreConvention({ mergedAt: '2026-12-06T23:25:13Z' }), true); // #139, pre-cutoff
	assert.equal(isPreConvention({ mergedAt: CUTOFF }), false); // #159 itself, at the cutoff
	assert.equal(isPreConvention({ mergedAt: '2026-12-07T09:17:44Z' }), false); // one second after
	assert.equal(isPreConvention({}), false); // no mergedAt: never classified pre-convention
});