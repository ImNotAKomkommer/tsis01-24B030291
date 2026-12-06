---
id: 4
date: 2026-12-06
tool: OpenAI Codex
model: GPT-6
stage: testing
---
## Prompt summary

Formally test the refined portfolio against the acceptance criteria, preserve the measured browser evidence, document pending manual and release cases, and leave the website source and earlier evidence intact.

## Exact prompt

```text
PHASE 4 — FORMAL TESTING AND REQUIREMENTS TRACEABILITY

Read both assignment PDFs, AGENTS.md, the requirements,
design documentation, testing documentation and all
current website source files.

The refined brass-and-graphite portfolio is now the
candidate for formal testing.

OBJECTIVES

1. Audit requirements.csv and tests.csv.
   Preserve the exact required CSV schemas and IDs.
   Ensure every acceptance criterion has a mapped test.

2. Execute at least 15 meaningful tests covering:
   - All eight mandatory content sections.
   - Navigation and anchor links.
   - English, Russian and Kazakh language switching.
   - HTML lang, title and translated metadata.
   - Translation completeness.
   - Desktop and mobile layouts.
   - Horizontal overflow at 375px.
   - Keyboard navigation and visible focus.
   - Accessibility and contrast.
   - Reduced-motion behavior.
   - Contact and professional links.
   - Translation-loading failure and recovery.
   - Browser compatibility.
   - Privacy and security.

3. Use actual browser automation.
   Test Chromium and Firefox where available.
   Install development-only testing tools if necessary,
   but do not introduce website runtime dependencies.

4. Test additional viewport widths:
   320px, 375px, 768px, 1024px and 1440px.

5. Inspect the browser console for errors, missing
   resources, failed requests and unexpected behavior.

6. Review English, Russian and Kazakh translations
   for missing keys, inconsistent terminology and
   misleading content. Report uncertain translations
   for student verification.

7. Save actual screenshots, reproducible test scripts
   and test logs in docs/evidence/.
   Include screenshots of all three languages on
   desktop and mobile.

8. Populate docs/tests.csv with actual observations,
   PASS/FAIL results, dates and evidence paths.
   Do not invent results for unexecuted tests.
   Document pending tests separately.

9. Update docs/04_testing.md with:
   - Test environment and methodology.
   - Requirements traceability.
   - Executed test results.
   - Discovered defects and severity.
   - Security and dependability assessment.
   - Remaining manual and hosted-site tests.

10. Prepare a short independent user testing checklist.

11. Preserve this exact prompt and complete response
    in ai/exchange-04.md, classified as testing.

CONSTRAINTS

- Do not modify website source files during this phase.
- Preserve the initial prompt and first-output snapshot.
- Preserve all earlier AI exchanges.
- Do not fabricate teacher checkpoints, independent
  user feedback or deployment verification.
- Do not commit automatically.

FINAL RESPONSE

Report:
- Total executed, passed, failed and pending tests.
- Acceptance criteria coverage.
- Browser and viewport coverage.
- Discovered defects and their severity.
- Evidence file locations.
- Recommended corrections for the debugging phase.
```

## Complete response

**Phase 4 executed 21 tests. 20 passed, 1 failed, and 5 remain pending.** All 12 acceptance criteria have executed test mappings in `docs/tests.csv`. Contact, hosted HTTPS, and tagged-release checks still need evidence beyond the local tests.

**Browser coverage.** Chromium 158 and Firefox 159 tested English, Russian, and Kazakh at 320, 375, 768, 1024, and 1440 px. All 30 combinations passed the horizontal overflow checks. Routine console and network checks were clean, and the deliberately blocked or invalid translation catalog recovered on retry.

**Low-severity defect.** At 320 px, both browsers split the Russian Privacy label before its final letter. The link still works. In the debugging phase, let that link span the navigation row at narrow widths or use a shorter label with student approval. Retest at 320 and 375 px. The testing record also flags Kazakh and Russian terminology for student review.

**Evidence.** `docs/evidence/phase4/` contains the reproducible scripts and independent-user checklist. Its `run-2026-12-06/` folder contains the logs, 12 full-page screenshots, and 2 defect screenshots. Traceability and the five pending cases are in `docs/04_testing.md`. The exact exchange is in `ai/exchange-04.md`.

Hash checks confirmed the website source, initial prompt, first-output snapshot, and earlier exchanges were preserved. All Phase 4 changes are uncommitted.

## Output used

The [test register](../docs/tests.csv) contains the 21 executed rows from the real suite run. The [testing record](../docs/04_testing.md) gives the acceptance mappings, pending cases, terminology review and security findings. [The Phase 4 evidence](../docs/evidence/phase4/README.md) contains the scripts, output and participant checklist.

## Problems found

The browser suite reproduced the Russian Privacy label's mid-word break at 320 px in both engines. All other executed cases passed. Visual comparison also showed a harmless difference in the desktop header name wrapping in Firefox. The student still needs to review several localized terms and complete the native mail, independent-user and release checks.

## Changes made

Added the Playwright suite and CSV audit script under the evidence folder, captured the browser outputs, populated the CSV and updated the test and traceability documentation. Installed testing tools outside the repository. The site candidate and the original engineering evidence were verified by hash. No teacher checkpoint, independent user result, deployment, or repository commit was claimed.

## Verification sources

- Re-read the 54-slide assignment deck and four-page submission guide and compared the schema requirements with the repository files.
- Served the candidate with `python -m http.server 8000 --bind 127.0.0.1 --directory src`. Ran `node docs/evidence/phase4/run.cjs` with test-only Playwright and two local engine builds. The [run log](../docs/evidence/phase4/run-2026-12-06/run.log) records the outcomes and commit.
- [Browser events](../docs/evidence/phase4/run-2026-12-06/browser-events.json) distinguish routine traffic, injected faults and the real public GitHub link navigation.
- Audited the exact CSV header, preserved requirement IDs, case IDs, acceptance coverage and evidence paths with [the register script](../docs/evidence/phase4/write-register.py). Compared the copied evidence files with the run output.
