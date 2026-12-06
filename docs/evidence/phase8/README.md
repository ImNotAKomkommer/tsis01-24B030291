# Phase 8 release evidence

The 2026-12-06 runs used Playwright 1.65.2, Node.js 24.13.1, Chromium 158.0.8127.108 and Firefox 159.0. The Phase 8 working tree was based on `e1717f14fcbc6497336c0c61fb93a2f2757b6b44`. The local runs served the current files over loopback HTTP. The hosted probe used HTTPS with certificate validation enabled.

| Evidence | Observed scope |
| --- | --- |
| [Local regression](regression/results.json), [log](regression/run.log), [browser events](regression/browser-events.json), [screenshots](regression/screenshots/) | 20 passing local cases. Public GitHub response observed separately. |
| [Targeted verification](targeted/results.json), [log](targeted/run.log), [screenshots](targeted/screenshots/) | 6,726 viewport combinations, four stalled requests with retry, and four overlapping-selection or cancellation cases. |
| [Hosted parity probe](hosted-parity-probe.json) | Both engines received HTTP 200 for all five hosted files and detected five mismatched file hashes. |
| [History log](history.log) | The saved test evidence matched immutable snapshots. Original Phase 4 and Phase 5 verification scripts passed from the corresponding archives. |
| [Initial sandbox attempt](sandbox-regression-attempt.log) | Firefox tabs crashed on browser setup. This runtime limitation was resolved in the subsequent run. |

## Browser commands

Run the preview from the repository root.

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory src
```

Use the [Phase 4 Playwright setup](../phase4/README.md#reproduce-on-windows) and a fresh evidence directory for each command. The following commands produced the local runs.

```powershell
$env:TSIS_PLAYWRIGHT = Join-Path $env:TEMP 'tsis-phase4-tools/node_modules/playwright'
$env:TSIS_CHROMIUM_EXE = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase8-regression-02'
node docs/evidence/phase5/run.cjs regression

$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase8-targeted-02'
node docs/evidence/phase7b/check.cjs
```

The following read-only hosted probe uses the configured Chrome and Firefox binaries. It writes a new report to `$env:TEMP/tsis-hosted-parity-01.json`; copy it to a new evidence path to retain any historical run.

```powershell
node docs/evidence/deployment/check-parity.cjs
```

On the uploaded release, compare the report against the manifest and check the five HTTP responses and `candidateMatches` in each browser. A successful probe exit alone only indicates the probe ran. Complete the hosted matrix in T-12 after parity. [Deployment instructions](../../06_deployment.md#final-candidate-upload)

## Source audit and manifest

```powershell
python -X utf8 docs/evidence/phase8/verify-source.py
```

The script checks exact section and language markers, link and local resource targets, UTF-8, the 63 catalog keys, the approved copy changes, common credential patterns and the absence of the student ID in the five deployable files. It prints the manifest with exact bytes and SHA-256. [Saved manifest](deployment-manifest.json)

## Verify historical snapshots

```powershell
python -X utf8 docs/evidence/phase8/verify-history.py
```

The verifier uses `git show <commit>:<path>` for immutable source and report comparisons. It runs the original Phase 4 and Phase 5 verifiers in temporary `git archive` copies of their corresponding commits. The Phase 5 script resolves the original Phase 4 CSV from the read-only source Git directory. This preserves both historical scripts and the active test register.

| Git commit | Verified scope |
| --- | --- |
| `55aa9c388024ccb560d7de6740f79b4550ae6870` | First tracked copy of the Phase 3 first-output files and initial prompt. Also the refined Phase 3B source tested in Phase 4. No separate commit of the initial Phase 3 live source was identified. |
| `d5a69e70071c107c89c420e4bcb3910df6f81291` | Phase 4 evidence and 21-row register, including T-20 FAIL. This source is the Phase 5 before candidate. |
| `2974def54fc245b97744134347d3d381465d3228` | Phase 5 corrected source, all saved Phase 5 evidence and the 22 appended retest rows. Also the Phase 6 before source. |
| `9d7b10c33674deb52466e52eb91eda79ce4e6393` | Phase 6 source, both header probes, mobile retest and full regression evidence. |
| `f609130a3dbaaa56293728360e769082f2dbcf0b` | Phase 7B source and stored tests and hosting evidence, plus the first eight exchanges. |

The [historical log](history.log) records the exact original counts and results. These checks verify the preserved bytes and registers against their recorded snapshots.
