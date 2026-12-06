---
id: 10
date: 2026-12-06
tool: OpenAI Codex
model: GPT-6
stage: final hosted acceptance testing
---
## Prompt summary

Verify the InfinityFree upload against the frozen manifest in Chromium and Firefox, test the live portfolio, and update the release record using observed results.

## Exact prompt

```text
PHASE 9 — FINAL HOSTED ACCEPTANCE TESTING

The student has manually uploaded the final Phase 8
release candidate to InfinityFree htdocs.

Public URL:
https://imnotakomkommer.gamer.free/

Read AGENTS.md, both assignment reference PDFs,
the test register, deployment documentation,
Phase 8 evidence and deployment manifest.

Do not modify website source files.

HOSTED SOURCE PARITY

1. Use real Chromium and Firefox browser sessions
   with certificate validation enabled.

2. Retrieve all five hosted website files.

3. Calculate their SHA-256 hashes and compare them
   against:
   docs/evidence/phase8/deployment-manifest.json

4. Confirm that the local source also matches
   the frozen deployment manifest.

5. Record actual HTTP statuses, file sizes,
   expected hashes and observed hashes.

6. Account for browser caching and distinguish
   hosting protection responses from actual files.

HOSTED ACCEPTANCE TESTING

Verify in Chromium and Firefox:

- Trusted HTTPS.
- English default language.
- English default after reload.
- All three languages.
- All eight required content sections.
- All required navigation links.
- Desktop and mobile layouts.
- Navigation word wrapping.
- Horizontal overflow.
- Keyboard navigation and visible focus.
- Localized metadata and accessibility labels.
- Approved localization terminology.
- GitHub destination.
- Email link recipient.
- Localized privacy statements.
- Absence of student ID and exposed credentials.
- Browser console and network errors.

Use the actual assignment requirements to determine
whether T-12 can be marked PASS.

Verify the email link recipient programmatically,
but distinguish this from observing the recipient
inside a native email application.

Do not fabricate native email observations or
independent-user feedback.

CURL LIMITATION

The previous curl HEAD, GET and forced TLS 1.2
requests failed with Schannel error 56.

The cause remains unconfirmed.

Do not troubleshoot curl further.
Use the previously successful browser-based method.

EVIDENCE

Save actual screenshots, logs, hash comparisons
and reproducible verification scripts under:

docs/evidence/phase9/

Update:
- docs/tests.csv
- docs/04_testing.md
- docs/05_ai_review.md
- docs/06_deployment.md
- submission.json
- Relevant submission text files

Preserve historical failures and previous evidence.

Record the exact prompt and complete response in
ai/exchange-10.md.

Do not mark T-14 or T-15 passed without genuine
tagged-release or independent-user evidence.

Do not commit, push or create a release tag.

Report:
- Hosted file parity results.
- Hosted browser test results.
- T-12 status.
- Remaining manual tests.
- Remaining submission requirements.
- Whether the website is ready for final release.
```

## Complete response

**Final release remains blocked by favicon parity. T-12 is pending.**

**File parity.** All five local files match the frozen manifest. Chromium and Firefox received HTTP 200 for all five hosted files. The HTML, CSS, JavaScript, and translation catalog matched byte for byte. The manifest expects a **220-byte** favicon. The hosted `favicon.png` still returned the older **304-byte** PNG in fresh browser sessions with cache-busted requests. Verify `htdocs/favicon.png` against the manifest, then rerun the hosted checker.

**Hosted browser checks passed.** With certificate validation enabled, both browsers passed all 36 language and viewport combinations from 320 to 1440 px. English loaded by default and returned after reload. All eight sections, navigation links, keyboard focus, localized metadata and accessibility labels, approved terminology, and privacy statements passed. There was no horizontal overflow or application console or network error. GitHub returned HTTP 200, and the published email recipient was verified programmatically. The served files contained no student ID or recognized credential signatures.

**Remaining checks.** T-07 still needs recipient confirmation in a native email draft. T-14 needs a fresh tagged checkout, and T-15 needs an independent-user session.

**Remaining submission work.** The report, AI evidence PDF, presentation, student reflection, and any authentic supervision records are still outstanding. The final tag, commit SHA, and submission form also remain pending.

The full hashes, statuses, browser logs, 12 screenshots, and reproducible checker are in `docs/evidence/phase9/`. The test register records six passes and one parity failure. The exact exchange is in `ai/exchange-10.md`. Website source and Git history are unchanged.

## Output used

- The [hosted checker and evidence](../docs/evidence/phase9/README.md), [test register](../docs/tests.csv), [testing record](../docs/04_testing.md#phase-9-hosted-acceptance), and [deployment record](../docs/06_deployment.md#phase-9-acceptance-after-the-student-upload).
- The review and submission records now reflect the verified deployment status and open release checks.

## Problems found

The hosted favicon still returned the older bytes in both browsers, including with a unique query string. The initial verification script treated normal Firefox cache revalidation as a failure. The corrected script explicitly verified the corresponding bytes with a no-store browser request. The earlier curl observation remains unchanged.

## Changes made

Added read-only browser verification and saved the actual results, logs and screenshots. Appended T-82 through T-88 and left full T-12 pending on exact parity. Updated the review, deployment, testing and submission records. The five deployed-source files remained unmodified.

## Verification sources

- Read the assignment and submission requirements, repository instructions, test register, deployment record and Phase 8 evidence.
- Compared local and hosted lengths and SHA-256 against the frozen manifest. Both Playwright engines used certificate validation. Hosting protection traffic was identified separately. [Per-browser results](../docs/evidence/phase9/results.json)
- Ran the desktop and mobile checks in both browsers. Preserved the first-run diagnostic and final results and screenshots. [Reproduction and evidence](../docs/evidence/phase9/README.md)
