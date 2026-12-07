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
```

All commands must pass. The built-content check verifies that draft records are excluded from public routes and discovery cards, catalog guide links resolve to the matching competition identity, and references are valid. Candidate runner code, notebooks and environment files may still be public static assets at anonymous download paths while their records remain drafts. Private inputs and raw execution outputs must stay outside public assets and the built site. If a check finds an issue, fix it and rerun the complete sequence on the new head.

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

## Acceptance receipt

| Commit SHA | Automated checks | Local routes and viewports | Keyboard and evidence trace | qwen4-35b-a3b high-effort exact-head verdict |
| --- | --- | --- | --- | --- |
| 1d4243e44384030c5bbf5e33536dedf3776e04bf | PASS ×6 at 1d4243e (2026-12-07): pnpm test:content 90/90; python3 -m unittest scripts/test_build_competition_inventory.py 10/10 OK; pnpm check-content 280 records + 8 published projects/8 receipts/3 actual-data (incl. overlay-consistency gate); ASTRO_TELEMETRY_DISABLED=1 pnpm check 0 errors/0 warnings/50 files; ASTRO_TELEMETRY_DISABLED=1 pnpm build 44 pages; CHECK_BUILT_CONTENT=1 pnpm check-content PASS. Local Node v24.23.0 (CI pin 22.20.0; engines >=22.18.0, PR #161); pnpm 9.14.2. | Pending — requires a local browser session (pnpm preview) at 1280×900 and 390×844; not simulated. | Pending — requires a local browser session (keyboard-only focus order, external-source trace); not simulated. | APPROVE at 1d4243e — exact-head review by subagent review-acceptance-149 (DeepSeek Harness, route qwen4-35b-a3b per PR #164 policy; delegated by lead). Headless substitutes pass: catalog↔guide identity 20/20; draft exclusion; claim refs 2115/2115; internal links 1375/1375 (round-1 dead ../solutions links fixed); no positive tabindex; URL filter persistence unit-tested + wired. Browser-only items remain Pending in columns 3-4; no equivalence claimed. |

Acceptance column 5 is satisfied only by an exact-head verdict from the named qwen4-35b-a3b route at the reviewed commit, with the reviewer identity recorded; a simulated verdict does not satisfy it. Receipts recorded before this amendment keep their historical deviation strings (`policy-named Claude Sonnet unavailable`) as history and are not rewritten.

## Optional learner pilot, separate from release acceptance

[#69's learner-pilot protocol](learner-pilot-protocol.md) prepares 5–10 voluntary sessions with manual artifact checks, setup-failure logging, consent, minimal coded notes outside Git, and a frozen comprehension rubric. It does not replace this local acceptance checklist or add recruitment/human sign-off as a release gate. Its fixture facilitator rehearsal is software/protocol evidence only; no participant findings or learning gains are claimed. Real sessions require separate authorization and the applicable actual-data package. Reconcile the protocol with the landed #64 contract and obtain qwen4-35b-a3b high-effort exact-head review before integration.
