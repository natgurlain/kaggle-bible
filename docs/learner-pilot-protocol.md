# Opt-in learner feedback playbook (5 informal 30-minute sessions)

> [!NOTE]
> The previous long-form protocol draft (including its facilitator fixture rehearsal receipt) is preserved in Git history at commit `8fe3b1b` for reference. No learner sessions have been conducted or published under this playbook.

This playbook guides **5 informal, opt-in 30-minute feedback sessions** to find confusing wording, broken setup steps, and missing links in Kaggle Bible's published guides and starter exercises. It is a lightweight usability check — not a controlled study, release gate, or claim of measured learning gains.

## Ground rules

- **Opt-in only:** ask before taking notes; participants may skip any step or stop at any time.
- **Privacy by default:** keep raw notes outside Git in a local folder. Record no names, emails, Kaggle usernames, credentials, screenshots of accounts, or restricted competition rows. Summarize only anonymized themes (and delete raw notes within 30 days of summarizing).
- **No hidden tracking:** rely on conversation and shared terminal/notebook outputs only. Do not collect browser events from [learning-events.md](learning-events.md).
- **Honest labeling:** always record whether the session used a **generated teaching fixture** or **authorized actual data** — never mix the two in a summary.

## 30-minute agenda

| Time | Activity | What to watch |
| --- | --- | --- |
| 0–3 min | Quick check-in | Confirm opt-in notes, 30-minute cap, and prior experience (e.g., beginner / intermediate). Pick one starter project or guide (default: Titanic). |
| 3–18 min | Hands-on walkthrough | Ask the learner to find prerequisites, follow the setup/run steps (or read one L2/L3 guide), and think aloud. Note exact friction points and whether you had to step in with hints. |
| 18–26 min | Three quick sanity questions | Ask without coaching first: (1) *Which rows train vs. validate the comparison, and why keep the split fixed?* (2) *What is one concrete way this setup could leak information?* (3) *What does this local score prove — and what does it not prove?* |
| 26–30 min | Wrap-up | Ask for the single most confusing line and the single most useful link. Note whether the learner would recommend the page to a peer. |

## One-paragraph summary template (per session, kept outside Git)

```text
Session: #1–5 | Date: YYYY-MM-DD | Scope: fixture / actual-data / guide-only
Item tried: <slug> | Finished baseline+change?: yes / partial / no (assisted?: yes/no)
Top friction point: <exact step, command, or heading>
Sanity-check takeaway (split / leakage / limits): <1–2 paraphrased lines>
Suggested fix (ticketable?): <one concrete doc/code change>
```

## After 5 sessions

Group recurring friction points by count (e.g., "3/5 missed the `public/exercises/*-environment.txt` pin"), open one focused GitHub issue per actionable fix, and delete raw session notes. Report findings plainly as observations from 5 informal conversations — never as population rates or proof of comprehension.
