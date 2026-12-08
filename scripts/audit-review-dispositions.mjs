#!/usr/bin/env node
/**
 * Review-disposition audit (issue #180).
 *
 * MANUAL AUDIT STEP — NOT a CI gate. Nothing in CI or the delivery workflow
 * blocks on this script; it is an on-demand reporting tool that checks whether
 * merged PRs carry the review dispositions required by
 * docs/delivery-workflow.md ("Disposition: APPROVE at exact head <sha>", or a
 * recorded disposition for mechanical commits made after the APPROVE head).
 *
 * What it does:
 *   1. Lists every merged PR: `gh pr list --state merged --limit 200`.
 *   2. For each PR, fetches issue comments and the head SHA via the gh API.
 *   3. Parses the disposition comments and classifies each PR:
 *        (a) exact-head   — a comment records "APPROVE/PASS at [exact head] <sha>",
 *                           "APPROVE-approved head <sha>", or "content verified at
 *                           <sha>", and <sha> matches the PR's headRefOid.
 *        (b) post-approve — a comment records a disposition for a mechanical
 *                           commit made after the APPROVE head (mechanical
 *                           rebase, publish flip, record commit, hotfix), so
 *                           the merged head moved past the reviewed SHA with a
 *                           recorded disposition; or records content verified at a
 *                           SHA whose head was mechanically merged onto it.
 *        (c) pre-convention — merged before the disposition convention landed
 *                           (PR #159, 2026-12-07T09:17:43Z) with no parseable
 *                           current-format disposition. Historical record only:
 *                           merged PRs #12-#139 predate the convention.
 *        (d) FLAGGED      — a post-convention PR with no parseable review
 *                           disposition: a genuine violation to investigate.
 *   4. Prints a table (PR number, title, head sha, verdict class, reviewed
 *      sha) and exits non-zero when any PR is FLAGGED.
 *
 * Usage:
 *   node scripts/audit-review-dispositions.mjs [--limit <n>]
 *
 * Requirements:
 *   - The gh CLI, authenticated (`gh auth status`), run inside the repository.
 *   - The repository remote must resolve for gh (SSH remotes are rewritten to
 *     HTTPS by gh for API calls).
 *
 * Scope notes:
 *   - The convention cutoff is PR #159's merge time (2026-12-07T09:17:43Z):
 *     the first merged PR under the current convention. PRs numbered
 *     #140-#158 are issues, not PRs, so the pre-convention merged PRs are
 *     exactly #12-#139. A PR merged at or after the cutoff without a
 *     parseable disposition is FLAGGED.
 *   - Only current-format disposition wording is parsed: "APPROVE/PASS at
 *     [exact head] <sha>", "APPROVE-approved head <sha>", "content verified
 *     at <sha>" with a mechanical record, and post-APPROVE/post-verdict
 *     mechanical records. Older-format review records (such as "APPROVE
 *     final integration head <sha>" or "Decision: APPROVE" with a separate
 *     "Exact head: <sha>" line) are not current-format dispositions:
 *     pre-cutoff merges carrying them are pre-convention, post-cutoff merges
 *     carrying them are FLAGGED.
 *   - Comments from bots (login ending in "[bot]") are ignored.
 *   - An exact-head match always wins over a post-APPROVE signal, so a
 *     pre-review rebase note on an exact-head disposition stays (a).
 *   - The non-zero exit on FLAGGED is an audit signal for the manual review,
 *     never a merge blocker.
 */

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SHA_PATTERN = '[0-9a-f]{7,40}';
const VERDICT_AT_RE = new RegExp(`\\b(?:APPROVE|PASS) at (?:exact head )?(${SHA_PATTERN})\\b`, 'gi');
const APPROVE_APPROVED_HEAD_RE = new RegExp(`APPROVE-approved head (${SHA_PATTERN})\\b`, 'gi');
const VERIFIED_AT_RE = new RegExp(`\\bverified at (${SHA_PATTERN})\\b`, 'gi');
const POST_APPROVE_RE = /post-APPROVE|post-verdict/i;
const MECHANICAL_RE = /\bmechanical\b|rebas(?:e|ed|es|ing)?|\brevert(?:s|ed)?\b/i;
const TITLE_WIDTH = 64;

// The disposition convention landed with PR #159, merged 2026-12-07T09:17:43Z:
// the first merged PR of the post-gap sequence (#140-#158 are issues, not PRs)
// whose record uses the current "Disposition: APPROVE at exact head <sha>" form,
// and every merged PR from #159 onward carries such a record. Merged PRs before
// this cutoff (#12-#139) predate the convention and carry no current-format
// disposition; they are classified pre-convention, not flagged.
const PRE_CONVENTION_CUTOFF = new Date('2026-12-07T09:17:43Z');

/** True when the PR merged before the disposition convention landed. */
export function isPreConvention(pr) {
	if (!pr?.mergedAt) return false;
	return new Date(pr.mergedAt) < PRE_CONVENTION_CUTOFF;
}

/** Collect lowercase SHAs matched by `re` across comment bodies, deduplicated. */
export function collectShas(bodies, re) {
	const shas = [];
	for (const body of bodies) {
		for (const match of body.matchAll(re)) {
			const sha = match[1].toLowerCase();
			if (!shas.includes(sha)) shas.push(sha);
		}
	}
	return shas;
}

function shasMatch(headRefOid, sha) {
	if (!headRefOid || !sha) return false;
	const head = headRefOid.toLowerCase();
	return head.startsWith(sha) || sha.startsWith(head);
}

/**
 * Classify one PR from gh-API-shaped inputs.
 *
 * @param {{ number: number, title: string, headRefOid: string, mergedAt?: string }} pr
 * @param {Array<{ user?: { login?: string }, body?: string }>} comments
 * @returns {{ verdict: 'exact-head' | 'post-approve' | 'pre-convention' | 'flagged', reviewedSha: string | null }}
 */
export function classifyPullRequest(pr, comments) {
	const humanBodies = (comments ?? [])
		.filter((comment) => !(comment?.user?.login ?? '').endsWith('[bot]'))
		.map((comment) => String(comment?.body ?? ''));

	const verdictShas = collectShas(humanBodies, VERDICT_AT_RE);
	const approvedHeadShas = collectShas(humanBodies, APPROVE_APPROVED_HEAD_RE);
	const verifiedShas = collectShas(humanBodies, VERIFIED_AT_RE);

	// (a) exact-head match: a recorded reviewed sha (APPROVE/PASS at, APPROVE-approved
	// head, or content verified at) is the merged head.
	for (const sha of [...verdictShas, ...approvedHeadShas, ...verifiedShas]) {
		if (shasMatch(pr.headRefOid, sha)) {
			return { verdict: 'exact-head', reviewedSha: sha };
		}
	}

	// (b) recorded post-APPROVE disposition: a comment explains a mechanical
	// commit (rebase/flip/record/hotfix) after the APPROVE head, or records
	// content verified at a sha whose head was mechanically merged onto it.
	const hasPostApproveRecord = humanBodies.some(
		(body) => POST_APPROVE_RE.test(body) || (/APPROVE/i.test(body) && MECHANICAL_RE.test(body)),
	);
	const hasVerifiedMechanicalRecord =
		verifiedShas.length > 0 &&
		humanBodies.some((body) => VERIFIED_AT_RE.test(body) && MECHANICAL_RE.test(body));
	if (hasPostApproveRecord || hasVerifiedMechanicalRecord) {
		return {
			verdict: 'post-approve',
			reviewedSha: verdictShas[0] ?? approvedHeadShas[0] ?? verifiedShas[0] ?? null,
		};
	}

	// (c) pre-convention: merged before the disposition convention landed with
	// no parseable current-format disposition. Historical record, not a violation.
	if (isPreConvention(pr)) {
		return { verdict: 'pre-convention', reviewedSha: null };
	}

	// (d) no parseable review disposition on a post-convention PR: a genuine
	// violation to investigate.
	return { verdict: 'flagged', reviewedSha: null };
}

function gh(args) {
	return execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function truncateTitle(title) {
	const clean = String(title ?? '').replace(/\s+/g, ' ').trim();
	return clean.length > TITLE_WIDTH ? `${clean.slice(0, TITLE_WIDTH - 1)}…` : clean;
}

function printTable(rows) {
	const header = ['PR', 'HEAD', 'VERDICT', 'REVIEWED', 'TITLE'].map((column, index) =>
		column.padEnd(index === 4 ? TITLE_WIDTH : [5, 8, 12, 9][index]),
	);
	process.stdout.write(`${header.join('  ')}\n`);
	process.stdout.write(`${'-'.repeat(header.reduce((sum, column) => sum + column.length + 2, 0))}\n`);
	for (const row of rows) {
		const cells = [
			`#${row.number}`.padEnd(5),
			row.headRefOid.slice(0, 7).padEnd(8),
			row.verdict.padEnd(12),
			(row.reviewedSha ?? '—').padEnd(9),
			truncateTitle(row.title),
		];
		process.stdout.write(`${cells.join('  ')}\n`);
	}
}

function main(argv) {
	const limitIndex = argv.indexOf('--limit');
	const limit = limitIndex >= 0 && argv[limitIndex + 1] ? argv[limitIndex + 1] : '200';

	const repo = gh(['repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner']).trim();
	const pulls = JSON.parse(
		gh(['pr', 'list', '--state', 'merged', '--limit', limit, '--json', 'number,title,headRefOid,mergedAt']),
	);

	const rows = [];
	for (const pull of pulls) {
		const comments = JSON.parse(gh(['api', '--paginate', `repos/${repo}/issues/${pull.number}/comments`]));
		rows.push({ ...pull, ...classifyPullRequest(pull, comments) });
	}
	rows.sort((a, b) => a.number - b.number);

	printTable(rows);

	const counts = {
		'exact-head': rows.filter((row) => row.verdict === 'exact-head').length,
		'post-approve': rows.filter((row) => row.verdict === 'post-approve').length,
		'pre-convention': rows.filter((row) => row.verdict === 'pre-convention').length,
		flagged: rows.filter((row) => row.verdict === 'flagged').length,
	};
	process.stdout.write(
		`\nMerged PRs audited: ${rows.length} — exact-head: ${counts['exact-head']}, ` +
			`post-approve: ${counts['post-approve']}, pre-convention: ${counts['pre-convention']}, ` +
			`FLAGGED: ${counts.flagged}\n`,
	);

	if (counts.flagged > 0) {
		process.stdout.write(
			'FLAGGED PRs are post-convention merges with no parseable review disposition.\n' +
				'This exit code is an audit signal for the manual review, never a merge blocker.\n',
		);
		process.exitCode = 1;
	}
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
	main(process.argv.slice(2));
}
