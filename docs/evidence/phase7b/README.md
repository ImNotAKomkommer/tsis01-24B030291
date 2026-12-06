# Phase 7B test evidence

The runs took place on 2026-12-06 with Node.js 24.13.1, Playwright 1.65.2, Chromium 158.0.8127.108 and Firefox 159.0. The server served the Phase 7B working tree over loopback HTTP.

| Run | Evidence |
| --- | --- |
| Targeted | [Script](check.cjs), [results](targeted/results.json), [log](targeted/run.log), [screenshots](targeted/screenshots/) |
| Full existing regression | [Runner](../phase5/run.cjs), [cases](../phase4/cases.cjs), [results](regression/results.json), [log](regression/run.log), [browser events](regression/browser-events.json), [screenshots](regression/screenshots/) |

The targeted run checked all eight navigation labels at each integer width from 320 to 1440 px in the three locales and both browsers. It also stalled response headers and the JSON body on the loopback fixture, measured the aborts, retried and tested overlapping choices. For the intermediate-width baseline, see the [read-only R-05 review](../../05_ai_review.md#r-05--low--confirmed-responsive-defect). For the stalled-request baseline, see [R-06](../../05_ai_review.md#r-06--medium--confirmed-resilience-gap). The targeted screenshots show the menu at 480 px and the loading and timeout states.

The full regression reused the Phase 4 cases. T-21 now checks the English loading fallback when the candidate declares it. Stored Phase 4 evidence remains intact. The local total was 20 passed cases. T-26 is an ungraded external observation.

## Reproduce

From the repository root, start the preview.

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory src
```

Use the [Phase 4 Playwright setup](../phase4/README.md#reproduce-on-windows). Run the following from a second shell with fresh output directories.

```powershell
$env:TSIS_PLAYWRIGHT = Join-Path $env:TEMP 'tsis-phase4-tools/node_modules/playwright'
$env:TSIS_CHROMIUM_EXE = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase7b-targeted-01'
node docs/evidence/phase7b/check.cjs

$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase7b-regression-01'
node docs/evidence/phase5/run.cjs regression
```
