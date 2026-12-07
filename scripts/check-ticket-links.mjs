// Ticket-reference enforcement (docs/delivery-workflow.md, "Ticket references: Closes vs Refs").
//
// Rules:
// - Closes/Refs/Fixes/Resolves references must target an ISSUE, never a pull request.
//   A mis-targeted reference may stand only when a ticket-state disposition comment
//   on the PR records the correction and the intended target.
// - A merged PR whose referenced issue is still open must have a ticket-state
//   disposition comment (marker: "Disposition (ticket-state)") on the issue or the
//   PR recording why the issue stays open.
// - Merged PRs with no ticket reference are warn-only (content PRs from before the
//   convention predate it); the check never fails on them.
// - The check needs gh authentication; without it, it warns and passes.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const KEYWORD_ALTERNATIVES = 'closing|closes|closed|close|references|reference|refs|ref|fixed|fixes|fix|resolved|resolves|resolve';

export const DISPOSITION_MARKER = /^\s*Disposition \(ticket-state\)/;

export function parseTicketReferences(body) {
	if (typeof body !== 'string' || !body.trim()) return [];
	const pattern = new RegExp(
		`\\b(?:${KEYWORD_ALTERNATIVES})\\b\\s*:?\\s*((?:#\\d+)(?:\\s*(?:,|and|;)\\s*#\\d+)*)`,
		'gi',
	);
	const references = [];
	for (const match of body.matchAll(pattern)) {
		const keyword = match[0].match(/^[A-Za-z]+/)[0].toLowerCase();
		for (const numberMatch of match[1].matchAll(/#(\d+)/g)) {
			references.push({ keyword, number: Number(numberMatch[1]) });
		}
	}
	return references;
}

export function hasTicketStateDisposition(comments) {
	if (!Array.isArray(comments)) return false;
	return comments.some((comment) => DISPOSITION_MARKER.test(typeof comment?.body === 'string' ? comment.body : ''));
}

export function evaluateReference({ keyword, number, merged, target, dispositionOnPr = false, dispositionOnIssue = false }) {
	if (target === null || target === undefined) {
		return { level: 'warn', reason: `#${number} could not be resolved (missing or not accessible); verify the reference manually` };
	}
	if (target.kind === 'pull_request') {
		if (dispositionOnPr || dispositionOnIssue) {
			return { level: 'ok', reason: `#${number} is a pull request, not an issue; a ticket-state disposition comment records the correction and the intended target` };
		}
		return {
			level: 'fail',
			reason: `${keyword} #${number} targets pull request #${number}, not an issue; post a "Disposition (ticket-state):" comment on the PR noting the mis-link and the intended target`,
		};
	}
	if (!merged) {
		return { level: 'ok', reason: `open PR references issue #${number} (${keyword}); delivery state is recorded when the PR merges` };
	}
	if (target.state === 'closed') {
		return { level: 'ok', reason: `issue #${number} is closed; delivery state is consistent` };
	}
	if (dispositionOnIssue || dispositionOnPr) {
		return { level: 'ok', reason: `issue #${number} stays open with a ticket-state disposition comment recorded` };
	}
	const closingNote = keyword.startsWith('clos') ? ' The closing reference did not close the issue — verify the link or record why it stays open.' : '';
	return {
		level: 'fail',
		reason: `merged PR references issue #${number} (${keyword}) which is still open, with no ticket-state disposition comment recording why it stays open; post a "Disposition (ticket-state):" comment on the issue or the PR.${closingNote}`,
	};
}

function gh(args) {
	return execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
}

function resolveRepo() {
	const repoArg = process.argv.find((arg) => arg.startsWith('--repo='));
	if (repoArg) return repoArg.slice('--repo='.length);
	if (process.env.GITHUB_REPOSITORY) return process.env.GITHUB_REPOSITORY;
	try {
		const url = execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim();
		const match = url.match(/(?:^https?:\/\/github\.com\/|^git@github\.com:)([^/]+\/[^/.]+?)(?:\.git)?\/?$/);
		if (match) return match[1];
	} catch {
		// fall through to the warning below
	}
	return null;
}

function ghAuthenticated() {
	try {
		execFileSync('gh', ['auth', 'status'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
		return true;
	} catch {
		return false;
	}
}

function main() {
	const repo = resolveRepo();
	if (!repo) {
		console.warn('ticket-link check: no GitHub repository resolved (git origin or GITHUB_REPOSITORY); warning only, not a gate failure.');
		return 0;
	}
	if (!ghAuthenticated()) {
		console.warn(`ticket-link check: gh is unavailable or unauthenticated for ${repo}; warning only, not a gate failure.`);
		return 0;
	}

	const mergedPullRequests = JSON.parse(gh(['pr', 'list', '--state', 'merged', '--limit', '300', '--json', 'number,title,body', '--repo', repo]));
	const openPullRequests = JSON.parse(gh(['pr', 'list', '--state', 'open', '--limit', '100', '--json', 'number,title,body', '--repo', repo]));

	const targetCache = new Map();
	const dispositionCache = new Map();
	const resolveTarget = (number) => {
		if (targetCache.has(number)) return targetCache.get(number);
		let target = null;
		try {
			const data = JSON.parse(gh(['api', `repos/${repo}/issues/${number}`]));
			target = data.pull_request
				? { kind: 'pull_request', state: data.state }
				: { kind: 'issue', state: data.state };
		} catch {
			target = null;
		}
		targetCache.set(number, target);
		return target;
	};
	const hasDisposition = (number) => {
		if (dispositionCache.has(number)) return dispositionCache.get(number);
		let disposition = false;
		try {
			const bodies = JSON.parse(gh(['api', `repos/${repo}/issues/${number}/comments`, '--jq', '[.[] | .body]']));
			disposition = hasTicketStateDisposition(bodies.map((body) => ({ body })));
		} catch {
			disposition = false;
		}
		dispositionCache.set(number, disposition);
		return disposition;
	};

	const findings = [];
	const unlinkedMerged = [];
	const mergedNumbers = new Set(mergedPullRequests.map((pullRequest) => pullRequest.number));
	for (const pullRequest of [...mergedPullRequests, ...openPullRequests]) {
		const merged = mergedNumbers.has(pullRequest.number);
		const references = parseTicketReferences(pullRequest.body);
		if (references.length === 0) {
			if (merged) unlinkedMerged.push(pullRequest.number);
			continue;
		}
		for (const reference of references) {
			const target = resolveTarget(reference.number);
			const issueOpenAndMerged = merged && target?.kind === 'issue' && target.state === 'open';
			const needsPrComments = target?.kind === 'pull_request' || issueOpenAndMerged;
			const verdict = evaluateReference({
				keyword: reference.keyword,
				number: reference.number,
				merged,
				target,
				dispositionOnPr: needsPrComments && hasDisposition(pullRequest.number),
				dispositionOnIssue: issueOpenAndMerged && hasDisposition(reference.number),
			});
			if (verdict.level !== 'ok') {
				findings.push({ level: verdict.level, number: pullRequest.number, reason: verdict.reason });
			}
		}
	}

	for (const finding of findings) {
		const line = `${finding.level === 'fail' ? 'FAIL' : 'WARN'} PR #${finding.number}: ${finding.reason}`;
		if (finding.level === 'fail') process.stderr.write(`${line}\n`);
		else console.warn(line);
	}
	if (unlinkedMerged.length) {
		console.warn(`warn-only: ${unlinkedMerged.length} merged PRs carry no Closes/Refs/Fixes/Resolves reference (the convention postdates them): ${unlinkedMerged.join(', ')}`);
	}

	const failures = findings.filter((finding) => finding.level === 'fail').length;
	const warnings = findings.length - failures;
	if (failures) {
		process.stderr.write(`ticket-link check failed: ${failures} blocking finding(s), ${warnings} warning(s).\n`);
		return 1;
	}
	console.log(`ticket-link check passed: ${mergedPullRequests.length} merged + ${openPullRequests.length} open PRs scanned, ${warnings} warning(s), 0 blocking findings.`);
	return 0;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
	process.exitCode = main();
}