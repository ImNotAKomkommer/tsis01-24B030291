---
id: 7
date: 2026-12-06
tool: OpenAI Codex
model: GPT-6
stage: agentic review
---
## Prompt summary

Review the current static portfolio and its evidence against the assignment, identify and reproduce concrete problems where practical, and leave the student to make review decisions.

## Exact prompt

```text
PHASE 7 — INDEPENDENT AGENTIC CODE REVIEW

Act as a critical senior software engineer reviewing
the portfolio for release readiness.

Read:
- Both assignment reference PDFs.
- AGENTS.md and README.md.
- All website source files.
- All requirements and design documentation.
- requirements.csv and tests.csv.
- Previous AI exchanges and testing evidence.
- submission.json and repository structure.

Perform a read-only review before making corrections.

REVIEW AREAS

1. Functional requirements and acceptance criteria.
2. Compliance with automated grading markers.
3. HTML semantics and accessibility.
4. Responsive design and browser compatibility.
5. JavaScript correctness and error handling.
6. Translation completeness and consistency.
7. Security and privacy.
8. Performance and maintainability.
9. InfinityFree deployment compatibility.
10. Repository and submission format compliance.
11. Accuracy and integrity of engineering evidence.

For every finding provide:
- Finding ID.
- Severity.
- Affected file and line.
- Description.
- Proposed correction.
- Reasoning.
- Expected benefit.
- Verification method.

Inspect actual code rather than relying solely on
previous summaries.

Provide at least five substantive review suggestions
where justified. Distinguish genuine defects from
optional improvements and architectural trade-offs.

The assignment requires at least:
- 3 accepted suggestions.
- 1 corrected suggestion.
- 1 rejected suggestion.

Do not fabricate suggestions or assign decisions
on behalf of the student merely to meet these counts.
The student will evaluate the findings.

Prepare docs/05_ai_review.md using the exact required
table columns:

ID | Suggestion | Decision | Reason | Evidence

Leave undecided findings explicitly pending.

Record the exact prompt and complete response in
ai/exchange-07.md as agentic review.

Check that the earlier AI exchanges are complete
and accurately preserved.

Do not modify website source files.
Do not fabricate tests or supervision checkpoints.
Do not commit automatically.

Finish with a release-readiness assessment and
a prioritized list of actual remaining blockers.
```

## Complete response

**Release is blocked on hosted verification and the submission package.** I recorded nine findings in `docs/05_ai_review.md`, with severity, file and line references, proposed corrections, expected benefits, and verification steps. All nine decisions are pending student evaluation.

Two issues reproduced in both Chromium and Firefox:

- **R-05:** Russian and Kazakh navigation words still split at some widths between 433 and 600 px. The earlier 320 px correction remains intact.
- **R-06:** A stalled translation request leaves English visible but provides no loading or retry feedback while the request is pending. Russian loaded when the held response was released.

**Remaining blockers, in priority order**

1. Establish working InfinityFree HTTPS, publish the candidate, and run hosted test T-12. The hostname resolved locally, but the HTTPS probe returned no HTTP response.
2. Complete the independent-user session, native email draft check, terminology approval, and genuine student review decisions.
3. Finish the reflection and missing submission files, replace placeholder URLs, and create and verify `v1.0` against the exact commit SHA for the form.

All six earlier AI exchanges matched their original saved text. The current source matched the Phase 6 regression evidence, and all 12 acceptance criteria retained executed mappings. Only `docs/05_ai_review.md` and `ai/exchange-07.md` changed. Both are uncommitted.

## Output used

The [agentic review](../docs/05_ai_review.md) records nine pending findings with their scope, severity, evidence, proposed actions and verification methods.

## Problems found

Public HTTPS did not return a response. The final release metadata, tag, exports, reflection and some acceptance evidence remain outstanding. Local Chromium and Firefox probes reproduced intermediate-width navigation word splitting and a stalled catalog request without user feedback. The historic register commands currently fail against later project state, although the recorded source and test evidence still match their respective runs.

## Changes made

Added the review observations and recommendations to the review document and captured this exact prompt and complete response. The review used read-only repository, source, browser, network and evidence checks before writing those documents. All decisions remain pending.

## Verification sources

- Read both course PDFs, checked the requirements, design and tests registers, and inspected the current HTML, CSS, JavaScript and translations. The candidate matched the [Phase 6 regression evidence](../docs/evidence/phase6/regression/results.json).
- Ran focused loopback Playwright probes at 375, 433, 480, 600, 704 and 768 px, with a held catalog response and a separate no-script session. The [review observations](../docs/05_ai_review.md#fresh-read-only-observations) record the factual outcomes.
- Checked actual source links, filename cases, exact grading markers, credential signatures in reachable history, public repository visibility and presence of the release tag. The public DNS and HTTPS probe results are recorded in the review.
- Compared all six earlier exchange files with their original stored prompt and response records. Verified that the source, historical evidence, checkpoint log and earlier exchanges remained unchanged.
