# Phase 9 hosted acceptance evidence

The student reported uploading the Phase 8 candidate to InfinityFree `htdocs`. On 2026-12-06 the [runner](check.cjs) verified the public site against the frozen manifest using Playwright and fresh browser contexts. It left certificate validation enabled and made read-only requests to the portfolio and the GitHub profile.

| Evidence | Scope |
| --- | --- |
| [Results](results.json) | Local and hosted sizes and hashes, both browsers' default and cache-busted HTTP responses, bootstrap and application traffic, locale and viewport assertions, and contact destinations. |
| [Run log](run.log) | All 12 browser and viewport runs passed. Exact hosted parity failed on the favicon in both browsers. |
| [Initial attempt](initial-run.log) | The first checker version treated Firefox's normal 304 on reload as a failure. The corrected checker verified the HTML bytes with a separate no-store fetch and completed the Firefox matrix. |
| [Screenshots](screenshots/) | Full-page renders in all three locales at 375 and 1440 px in Chromium and Firefox. |
| [Frozen manifest](../phase8/deployment-manifest.json) | Expected deployed file names, lengths and SHA-256 hashes. |

The hosting protection bootstrap used `/aes.js` and led to `/?i=1`. The runner waited for the real introduction section, then used in-browser `fetch` with `cache: "no-store"`. It read the five direct paths and checked `/` against the frozen HTML. It repeated the five direct requests with a unique query parameter per browser. MIME type, final origin, protection signatures, PNG signature, length and SHA-256 identify the responses. The same 304-byte favicon appeared even on both cache-busted requests. A Firefox quirks-mode warning occurred during the protection bootstrap. Neither browser reported application console warnings or errors, page errors, failed requests, insecure requests or 4xx/5xx responses in the tested matrix.

The hosted test used six viewports from 320 to 1440 px. The 375 and 1440 px cases included all eight anchor activations by pointer and keyboard for each locale. The mailto recipient was checked in the browser only. The report contains no native draft or independent-participant results.

## Reproduce

Use the existing [Playwright tool setup](../phase4/README.md#reproduce-on-windows). Run from the repository root and choose a new output directory each time.

```powershell
$env:TSIS_PLAYWRIGHT = Join-Path $env:TEMP 'tsis-phase4-tools/node_modules/playwright'
$env:TSIS_CHROMIUM_EXE = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase9-hosted-02'
node docs/evidence/phase9/check.cjs
```

The runner exits with code 1 when parity, browser behavior or application diagnostics fail. This run exited with code 1 because of the favicon mismatch. T-12 remains pending for the matching deployment. [Deployment record](../../06_deployment.md)
