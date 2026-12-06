# Phase 5 defect evidence

The Phase 5 run used Python 3.14.3 for the loopback preview, Node.js 24.13.1 and Playwright 1.65.2 with Chromium 158.0.8127.108 and Firefox 159.0. The base commit was `d5a69e70071c107c89c420e4bcb3910df6f81291`. The after and regression runs used the corrected stylesheet in the working tree.

| Stage | Evidence |
| --- | --- |
| Before | [Layout measurements and file hashes](before/results.json), [run log](before/run.log), [Chromium screenshot](before/screenshots/chromium-ru-320.png), [Firefox screenshot](before/screenshots/firefox-ru-320.png) |
| After | [Layout and keyboard results](after/results.json), [run log](after/run.log), [Chromium screenshot](after/screenshots/chromium-ru-320.png), [Firefox screenshot](after/screenshots/firefox-ru-320.png) |
| Regression | [Case results](regression/results.json), [run log](regression/run.log), [browser events](regression/browser-events.json), [screenshots](regression/screenshots/) |

The before mode captured the original issue before modifying the stylesheet. The after mode tests 320 and 375 px in all three languages and verifies visible focus, keyboard navigation and overflow. The regression mode runs the existing [Phase 4 cases](../phase4/cases.cjs). The case that opens the public GitHub profile is retained as an ungraded observation. Local results are graded. Hosting and manual checks are outside these runs.

## Commands

The server was started from the repository root.

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory src
```

Use the [Phase 4 test-tool setup](../phase4/README.md#reproduce-on-windows). The commands below ran in a second shell. Point the Chromium variable at your installed Chrome if its location differs. The before command was run with the original stylesheet. After editing, the last two commands generated the retest and suite results.

```powershell
$env:TSIS_PLAYWRIGHT = Join-Path $env:TEMP 'tsis-phase4-tools/node_modules/playwright'
$env:TSIS_CHROMIUM_EXE = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase5-before-01'
node docs/evidence/phase5/run.cjs before

$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase5-after-01'
node docs/evidence/phase5/run.cjs after

$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase5-regression-01'
node docs/evidence/phase5/run.cjs regression
```

Use a new directory for a later run. The evidence folders here contain the recorded outputs copied from the temporary run directories. To verify the appended register rows against the preserved Phase 4 rows and the recorded Phase 5 results, run `python -X utf8 docs/evidence/phase5/write-retests.py`. The `--write` flag appends the new rows only when the register still contains just the Phase 4 baseline.
