# Submission document sources and validation

The report, AI evidence and presentation use the 6 December 2026 test register. Its 87 executed rows contain 82 PASS and five FAIL across the recorded phases. The register maps all 12 acceptance criteria. The Phase 8 count of 6,726 counts browser, language and width combinations. Phase 9 used 36 hosted combinations.

## Evidence used

- [Manual observations](manual-observations.md) record the student’s native email confirmation and the independent participant's desktop session. T-07 and T-90 passed. The phone or 375 px participant check remains open under T-15.
- [Browser probe](hosted-parity-probe.json) preserves the actual HTTPS responses after the reported favicon replacement. All five requests succeeded in each browser. Four SHA-256 values matched. Both engines received a 304-byte favicon. T-89 failed and T-12 remains open.
- [Original prototype capture](phase3-original-chrome-1440.png) is the saved Phase 3 Chrome capture recovered from the local test output. The documents also use [Phase 9 screenshots](../phase9/screenshots/), [translation recovery captures](../phase7b/targeted/screenshots/) and the [student’s HTTPS captures](../deployment/).

## Rebuilding the exports

The [editable generators](build/) read the repository CSV, metadata, Markdown, Mermaid diagrams and original screenshots. They use Python with Pillow and PyMuPDF, plus Node.js with Playwright, Chromium, Mermaid and PptxGenJS as document-generation tools. The PowerPoint uses editable text and shapes. Set `TSIS_PLAYWRIGHT`, `TSIS_MERMAID`, `TSIS_CHROMIUM_EXE` and `TSIS_PPTXGENJS` for installations outside the normal module search path. Use a fresh output directory and generate each artifact independently.

From the repository root, the following PowerShell example writes intermediate files to a new temporary directory.

```powershell
$build = 'docs/evidence/phase10a/build'
$work = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
python -B -X utf8 "$build/report.py" "$work/report.html"
node "$build/render.cjs" "$work/report.html" "$work/01_Report.pdf"

python -B -X utf8 "$build/ai-evidence.py" "$work/archive.html"
node "$build/render.cjs" "$work/archive.html" "$work/03_AI_Evidence.pdf"

python -B -X utf8 "$build/deck-assets.py" "$work/assets"
node "$build/deck.cjs" "$work/assets" "$work/draft.pptx"
python -B -X utf8 "$build/package-deck.py" "$work/draft.pptx" "$work/05_presentation.pptx"
python -B -X utf8 "$build/deck-preview.py" "$work/05_presentation.pptx" "$work/slides.html"
node "$build/render-deck.cjs" "$work/slides.html" "$work/previews"
```

After placing the two PDFs in `submission/`, run `python -B -X utf8 docs/evidence/phase10a/build/validate-pdfs.py "$work/renders" --attach`. This embeds the eleven original texts in the AI evidence PDF when needed. The validator also opens the two local reference PDFs.

## Validation performed

| File | Checks and results |
| --- | --- |
| 01_Report.pdf | All 12 pages opened and rendered. The export included all 12 acceptance criterion IDs, the updated test totals, repository diagrams, UI captures and the reflection outline. The text-bound and replacement-character checks passed. |
| 03_AI_Evidence.pdf | All 39 pages opened and rendered. Visible text matched the ten exchange files and the original prompt after normalizing layout whitespace and Unicode. The eleven embedded originals matched the source bytes exactly. |
| 05_presentation.pptx | All eight slides opened as an Open XML package. Relationship, package, geometry, font and slide-count checks passed. The notes contain 300 seconds of speaking cues. Browser previews reconstructed from the saved slide geometry rendered with decoded images and no text overflow. Native PowerPoint playback remains unverified. |

The two course PDFs specify the presentation topics and a short demonstration. Eight slides and five minutes are the chosen speaking plan. The report still needs the student-authored reflection. [Submission checklist](../../../submission/README.md)
