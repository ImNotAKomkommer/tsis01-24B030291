# Phase 6 refactoring evidence

The local candidate was based on `2974def54fc245b97744134347d3d381465d3228`. The browser tests used Playwright 1.65.2, Chrome 158.0.8127.108 as Chromium and Firefox 159.0.

| Evidence | Scope |
| --- | --- |
| [Header before](header-before/results.json) and [screenshots](header-before/screenshots/) | Original name wrapping and browser-only Firefox sizing probe |
| [Header after](header-after/results.json) and [screenshots](header-after/screenshots/) | Checked-in base plus the working-tree fix, tested at 320, 375, 768, 1024 and 1440 px in all three languages |
| [Mobile navigation retest](mobile/run.log) | Existing Phase 5 checks at 320 and 375 px, including keyboard focus and the long-label case |
| [Regression results](regression/results.json) and [log](regression/run.log) | Existing suite with the public GitHub check recorded as an external observation |
| [Catalog audit](catalog-audit.log) | Required keys, value completeness and repeated strings with separate UI meanings |

## Reproduction

Use the [Phase 4 browser tool setup](../phase4/README.md#reproduce-on-windows), then start the local preview with `python -m http.server 8000 --bind 127.0.0.1 --directory src`. Set `TSIS_PLAYWRIGHT` and `TSIS_CHROMIUM_EXE` as in that setup. Use a different output directory for each command.

```powershell
$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase6-header-before-01'
node docs/evidence/phase6/header-check.cjs before

$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase6-header-after-01'
node docs/evidence/phase6/header-check.cjs after

$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase6-mobile-01'
node docs/evidence/phase5/run.cjs after

$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase6-regression-01'
node docs/evidence/phase5/run.cjs regression

python -X utf8 docs/evidence/phase6/catalog-audit.py
```

The first command was run on the original source. The remaining commands were run after the CSS and JavaScript changes. The saved browser evidence is copied from those run directories. The [deployment record](../../06_deployment.md) documents the separate read-only public-domain checks.
