# Local acceptance checklist

This checklist replaces the reader-session study. Acceptance is self-contained: it uses the checked-in content, project scripts, a local build, and the qwen4-35b-a3b high-effort subagent review. No recruited participant, human sign-off, hosted preview, paid service, or third-party test service is required. Do not fabricate user-study outcomes or describe these checks as proof of user comprehension.

## Repeatable checks

Run from the exact ticket or epic commit being accepted. Record the commit SHA and complete outputs in the PR or epic issue.

```sh
pnpm test:content
python3 -m unittest scripts/test_build_competition_inventory.py
pnpm check-content
ASTRO_TELEMETRY_DISABLED=1 pnpm check
ASTRO_TELEMETRY_DISABLED=1 pnpm build
CHECK_BUILT_CONTENT=1 pnpm check-content
node scripts/check-built-routes.mjs
```

All commands must pass. The built-content check verifies that draft records are excluded from public routes and discovery cards, catalog guide links resolve to the matching competition identity, and references are valid. Candidate runner code, notebooks and environment files may still be public static assets at anonymous download paths while their records remain drafts. Private inputs and raw execution outputs must stay outside public assets and the built site. The last command, `node scripts/check-built-routes.mjs`, is the browser-free dist audit from the "Browser-free substitute protocol" below: a manual acceptance step run after the build, not a CI gate. It prints a pass/fail table and exits non-zero on any failing row. If a check finds an issue, fix it and rerun the complete sequence on the new head.

## Local browser acceptance

Serve the built site locally with `pnpm preview`; do not use a hosted preview. Check the catalog and each published pilot route at 1280 × 900 and 390 × 844 CSS pixels at 100% zoom.

- Search and filters return the expected pilot entries, preserve filter state across reload, and do not reveal unpublished content.
- Each published catalog card opens the guide whose competition ID and slug match the card. Direct guide URLs load after refresh.
- Follow at least one material claim reference to its evidence card, then open the cited source. Confirm the recorded locator is precise enough to find the cited passage; report inaccessible sources as limitations, not as a successful trace.
- Follow each practice evidence link to the matching claim and guide.
- Use keyboard-only navigation through search, filters, guide links, claim references, and source links. Focus stays visible and ordered; no keyboard trap occurs.
- At both widths, controls and content remain usable without page-level horizontal overflow, clipping, or overlap.
- Confirm no unpublished guide or practice has a public detail route.

Record outcomes as pass/fail with page, viewport, and the exact local commit. Fix release-blocking failures and repeat the affected checks. The qwen4-35b-a3b high-effort subagent reviews the exact final PR head; any later commit requires a fresh review.

## Browser-free substitute protocol

Issue #150 adds `scripts/check-built-routes.mjs`, a manual acceptance step that runs after `pnpm build` and is deliberately not wired into CI gates. It audits the built `dist/` statically, prints a pass/fail table mirroring the statically verifiable part of the checklist bullets above, and exits non-zero on any failing row. What it verifies, bullet by bullet:

- Bullet 24 (static part): filter-state persistence wiring. The built catalog page's inline and bundled scripts read `location.search` and construct `URLSearchParams`, i.e., filter state is read from and written to the URL.
- Bullet 25 (static part): catalog↔guide identity. Every built catalog row carrying a `guide_slug` satisfies `catalogGuideMatchesRecord` against its guide record and has a built route at `dist/competitions/<slug>/index.html`; every publicly publishable guide has a catalog row matching its Meta Kaggle identity.
- Bullets 26–27 (static part): claim-reference and source-link resolution. Every same-page fragment link, including `claim-reference` links, resolves to an id present on its page (reusing `check-content`'s dead-anchor scan); every internal link, including cross-page fragments, resolves to a built file (reusing `check-content`'s cross-route link-gate helpers, issue #166); every external cited-source link is a well-formed absolute http(s) URL.
- Bullet 28 (static part): focusable controls. No positive `tabindex` in built HTML or scripts, no interactive ARIA role on a non-native element, and the catalog page keeps native filter controls, noscript fallbacks, and server-rendered guide cards.
- Bullet 30 (static part): draft exclusion. No route exists in `dist/` for a competition or practice record that is not publicly publishable, and every public record's route exists.

Residual items that still require a real browser session; no equivalence is claimed, and acceptance receipt columns 3–4 stay Pending until a browser session is recorded:

- Visual overflow, clipping, and overlap at 1280×900 and 390×844 CSS pixels (bullet 29) — nothing static substitutes for rendered layout.
- Keyboard-only focus order through live controls, visible focus, and absence of keyboard traps (the behavioral part of bullet 28).
- Live search/filter behavior across an actual reload, including the archive fetch, pagination, and popstate restoration (the behavioral part of bullet 24).
- Opening cited external sources and judging whether the recorded locator is precise enough to find the cited passage (the behavioral part of bullet 26); inaccessible sources are reported as limitations, not as a successful trace.

## Acceptance receipt

| Commit SHA | Automated checks | Local routes and viewports | Keyboard and evidence trace | qwen4-35b-a3b high-effort exact-head verdict |
| --- | --- | --- | --- | --- |
| 1d4243e44384030c5bbf5e33536dedf3776e04bf | PASS ×6 at 1d4243e (2026-12-07): pnpm test:content 90/90; python3 -m unittest scripts/test_build_competition_inventory.py 10/10 OK; pnpm check-content 280 records + 8 published projects/8 receipts/3 actual-data (incl. overlay-consistency gate); ASTRO_TELEMETRY_DISABLED=1 pnpm check 0 errors/0 warnings/50 files; ASTRO_TELEMETRY_DISABLED=1 pnpm build 44 pages; CHECK_BUILT_CONTENT=1 pnpm check-content PASS. Local Node v24.23.0 (CI pin 22.20.0; engines >=22.18.0, PR #161); pnpm 9.14.2. | Pending — requires a local browser session (pnpm preview) at 1280×900 and 390×844; not simulated. | Pending — requires a local browser session (keyboard-only focus order, external-source trace); not simulated. | APPROVE at 1d4243e — exact-head review by subagent review-acceptance-149 (DeepSeek Harness, route qwen4-35b-a3b per PR #164 policy; delegated by lead). Headless substitutes pass: catalog↔guide identity 20/20; draft exclusion; claim refs 2115/2115; internal links 1375/1375 (round-1 dead ../solutions links fixed); no positive tabindex; URL filter persistence unit-tested + wired. Browser-only items remain Pending in columns 3-4; no equivalence claimed. |

Acceptance column 5 is satisfied only by an exact-head verdict from the named qwen4-35b-a3b route at the reviewed commit, with the reviewer identity recorded; a simulated verdict does not satisfy it. Receipts recorded before this amendment keep their historical deviation strings (`policy-named Claude Sonnet unavailable`) as history and are not rewritten.

## Optional learner pilot, separate from release acceptance

[learner-pilot-protocol.md](learner-pilot-protocol.md) provides a streamlined 1-page opt-in feedback playbook for 5 informal 30-minute sessions (opt-in notes kept outside Git, no browser-event tracking, fixture vs. actual-data labeling, and three sanity questions). The previous long-form #69 protocol and its facilitator fixture rehearsal receipt are retained in Git history at commit `8fe3b1b` (along with the expanded blank forms in `templates/session-record.md` and `templates/session-aggregate.md`). Neither document replaces this local acceptance checklist or adds recruitment/human sign-off as a release gate, and no participant findings or learning gains are claimed.
