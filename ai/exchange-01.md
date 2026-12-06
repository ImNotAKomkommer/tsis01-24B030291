---
id: 1
date: 2026-12-06
tool: OpenAI Codex
model: GPT-6
stage: planning
---
## Prompt summary

Audit the Phase 2 baseline against both local course PDFs. Complete the privacy inventory, software design, editable diagrams, wireframes and static deployment plan. Preserve the real planning exchange and leave implementation and commits for later.

## Exact prompt

```text
Read reference/assignment.pdf and reference/submission-guide.pdf completely before making changes. These PDFs are the authoritative assignment specifications.

Also inspect README.md, AGENTS.md, docs/01_requirements.md, docs/requirements.csv and the existing repository structure.

Project:
- Yegor Gorokvodatskiy
- KBTU, Information Systems
- Previous school: No. 32
- Student ID: 24B030291 (submission metadata only)
- Group: Tue, 13 - 16
- GitHub: ImNotAKomkommer
- Public contact: y_gorokhvodatskiuy@kbtu.kz

TASK: Complete Phase 2 documentation before implementing the website.

1. Audit and correct existing requirements against both PDFs. Preserve the exact filenames, CSV headers and ID conventions. Ensure at least 8 FR, 6 NFR, 6 user stories with Given/When/Then acceptance criteria, and 2 planned iterations.

2. Complete docs/02_content_privacy.md with a three-language content inventory, privacy classification, ownership/licensing and ethical risk assessment. Do not invent achievements.

3. Complete docs/03_design.md with architecture, navigation, language switching, storage approach and at least 2 documented design decisions with trade-offs.

4. Create editable Mermaid diagrams in docs/diagrams/: sitemap.mmd, use-case.mmd, components.mmd.

5. Create low-fidelity desktop and mobile wireframes in docs/diagrams/ using editable Markdown or SVG.

6. Plan a static HTML/CSS/JavaScript implementation for InfinityFree. Ensure the planned site covers all eight mandatory data-section markers and the exact language selector data-testid attributes.

7. Add reference/ to .gitignore. Keep the assignment PDFs local, out of the public repository.

8. Record this genuine AI exchange in the appropriate ai/exchange-NN.md with the exact prompt and complete response, tool, model, date, changes and verification. Never fabricate teacher checkpoints or executed tests.

9. Do not implement the site or commit changes yet.

At the end, report modified files, requirement coverage, unresolved issues and anything requiring student verification.
```

## Complete response

Completed Phase 2 documentation in the working tree. All changes are uncommitted, and website implementation is still pending.

**Requirement coverage.** The audited baseline preserves the CSV header and existing IDs. It has 8 functional requirements, 7 non-functional requirements, 6 user stories, 12 Given/When/Then acceptance criteria, and 2 planned iterations. The 15 planned tests cover every criterion. The InfinityFree design specifies all eight section markers and all three language test IDs. It uses English on first load and resets to English on reload.

**Files changed**

- `docs/01_requirements.md` and `docs/requirements.csv`
- `docs/02_content_privacy.md`, `docs/03_design.md`, and `LICENSES.md`
- `docs/diagrams/` includes `sitemap.mmd`, `use-case.mmd`, `components.mmd`, `wireframe-desktop.md`, and `wireframe-mobile.md`
- `.gitignore` and `ai/exchange-01.md`

**Verified.** The documentation checks passed, all three Mermaid sources parsed, and Git confirmed both reference PDFs are untracked and ignored. The planning exchange preserves the prompt and response verbatim, including the submission metadata supplied in the prompt. Website tests, teacher checkpoints, and deployment still require evidence.

**Student verification.** Supply or approve a completed subject or documented learning item, at least one genuine interest or hobby, any shareable activities or achievements, and a real study or career goal. Confirm the project contribution and status, review the Kazakh, Russian, and English wording, and verify the university email and GitHub profile before publication.

## Output used

- The requirements audit and 15-case plan in `docs/01_requirements.md` and the updated criteria in `docs/requirements.csv`.
- The three-language inventory, privacy classification, licensing record and design in `docs/02_content_privacy.md`, `LICENSES.md` and `docs/03_design.md`.
- The three editable Mermaid sources and two Markdown wireframes in `docs/diagrams/`.
- The root ignore rule for the local PDFs and this planning exchange.

## Problems found

The initial baseline met the item-count thresholds. It left interests, the completed-subject or learning-portfolio distinction, several exact browser contracts, and release test traceability underspecified. The student brief supplied no completed-subject list, extracurricular or achievement claims, interests, or future goals. Those entries require student confirmation. The first documentation checker used non-ASCII literals in a PowerShell pipeline and misread them. Reading the saved UTF-8 files with Unicode escapes in the checker resolved the false failure.

## Changes made

Preserved template paths, the requirements CSV header and existing ID relationships. Added criteria and planned cases for accessibility, fallback, privacy, hosted checks, payload size and source separation. Documented the release boundaries, proposed content and remaining approvals. Chose a single page, direct language buttons and in-memory locale state. Recorded this exchange under the existing planning ID. The model family was identified as GPT-6. A more specific variant was unavailable.

## Verification sources

- Read all 54 pages of the local assignment deck and all four pages of the submission guide. PyMuPDF extracted the text and rendered 58 pages. The embedded screenshots and image-only slides were inspected separately.
- `python -X utf8 "$env:TEMP/tsis-phase2-verify.py"` passed. The temporary documentation checker compared the CSV against the original tracked version, validated counts, ID relationships, Given/When/Then wording and 15 planned test mappings, and checked UTF-8, markers, wireframe alignment, local links and unchanged implementation and evidence files.
- `node "$env:TEMP/tsis-phase2-mermaid.cjs"` passed. The temporary script called `mermaid.parse` on all three editable sources.
- `git -c core.whitespace=cr-at-eol diff --check` passed with the original CRLF convention preserved in the requirements CSV.
- `git check-ignore -v -- reference/assignment.pdf reference/submission-guide.pdf` identified the `/reference/` rule for both files. `git ls-files -- reference` returned no entries. `git status --short --branch` showed working-tree changes only.
- This was documentation verification. The site has yet to be implemented and the test register and checkpoint log retain their template state.
