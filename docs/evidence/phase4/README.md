# Phase 4 test evidence

The [formal run](run-2026-12-06/run.log) tested the committed brass-and-graphite candidate over loopback HTTP on Windows. It used Playwright 1.65.2 with Chrome 158.0.8127.108 and Firefox 159.0. The candidate commit and protected file hashes are listed in [the recorded results](run-2026-12-06/results.json).

- [Browser events](run-2026-12-06/browser-events.json) includes navigation and resource responses, failed requests, console warnings and errors, and page exceptions grouped by browser, case and scenario.
- [Screenshots](run-2026-12-06/screenshots/) includes both browsers, all three languages at 375 px and 1440 px, and both reproductions of the 320 px Russian label defect.
- [Test cases](cases.cjs), [runner](run.cjs), and [register audit](write-register.py) reproduce the automated cases and CSV mapping.
- [Independent user checklist](independent-user-checklist.md) is for the pending participant session.

## Reproduce on Windows

Run the local server from the repository root. Loopback binding confines the preview to this computer.

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory src
```

In a second shell, use Node.js and install Playwright outside the website. The recorded run used installed Chrome and Playwright-managed Firefox. Set the Chrome executable to its location on your computer. If you use Playwright-managed Chromium, install it with the same CLI and omit `TSIS_CHROMIUM_EXE`.

```powershell
npm.cmd install --prefix "$env:TEMP/tsis-phase4-tools" --no-save --ignore-scripts playwright@1.65.2
node "$env:TEMP/tsis-phase4-tools/node_modules/playwright/cli.js" install firefox
$env:TSIS_PLAYWRIGHT = Join-Path $env:TEMP 'tsis-phase4-tools/node_modules/playwright'
$env:TSIS_CHROMIUM_EXE = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
$env:TSIS_RUN_OUT = Join-Path $env:TEMP 'tsis-phase4-new-run'
node docs/evidence/phase4/run.cjs
```

Use a new output directory for each run. The runner writes a log and machine-readable outcomes even when an assertion fails. Exit code 1 indicates an observed failure and exit code 2 indicates a setup or integrity problem. The recorded run was executed into a temporary output directory and its files were copied into the repository evidence folder byte for byte. The GitHub test follows the public link in a clean browser context. The email link test checks the destination without opening a native email client.

To verify the delivered CSV against the recorded results, run the command below. The optional `--write` flag repopulates the register from those results.

```powershell
python -X utf8 docs/evidence/phase4/write-register.py docs/evidence/phase4/run-2026-12-06/results.json --fix 'T-20=D-01. Shorten the Russian header label with student approval or let the link span the row at narrow widths.'
```
