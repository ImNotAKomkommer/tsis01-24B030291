# TSIS #01 final submission checklist

The course submission guide requires a public repository with the five files below and one Microsoft Forms response via the TSIS assignment in MS Teams. The submission deadline is 6 December 2026 at 23:59 UTC+5. The form identifies the graded commit by its full 40-character SHA.

## Working record audit

| Artifact | Current status and remaining work |
| --- | --- |
| Requirements | The audience, goals, scope, risk register, prioritized backlog and two iterations are documented. The CSV has 8 FRs, 7 NFRs, 6 stories and 12 Given/When/Then criteria with executed mappings. [Requirements](../docs/01_requirements.md) · [CSV](../docs/requirements.csv) |
| Content and ethics | The three-language inventory, privacy classifications, permissions and ethics assessment are documented. Phase 8 student terminology approval is now implemented. [Content and privacy](../docs/02_content_privacy.md) · [Licenses](../LICENSES.md) |
| Design and diagrams | Architecture, language switching, storage and trade-offs are documented. The three Mermaid sources parsed successfully in Phase 8, and both wireframes are present. Include legible rendered diagrams in the report and preserve the editable source. [Design](../docs/03_design.md) |
| Implementation and evidence | The Phase 3 prompt and first usable output are preserved. The local browser checks and Phase 9 hosted functionality passed. [First output](../docs/evidence/first-output/) · [Hosted evidence](../docs/evidence/phase9/) |
| Testing | Executed traceability covers all 12 criteria. T-07 passed for the native email recipient and T-90 passed with an independent desktop participant. Hosted parity T-12, independent mobile T-15 and fresh tagged checkout T-14 remain pending. [Testing](../docs/04_testing.md#remaining-tests) |
| AI workflow | Ten genuine exchanges cover the required phases. The review record has seven Accepted, one Corrected and one Rejected student decisions with implementation and verification outcomes. [Decisions](../docs/05_ai_review.md) · [Exchanges](../ai/) |
| Deployment | The student uploaded the candidate. Phase 9 passed hosted behavior. The latest full run reached InfinityFree’s 403 page in both engines. Final parity, accepted launch date and release SHA remain open. [Deployment](../docs/06_deployment.md) |
| Reflection and supervision | The student's approved 506-word reflection is included in the report. The five supervision headings exist without verified records. Add actual dates, teacher feedback and resulting changes if genuine checkpoint evidence exists. [Reflection](../docs/07_reflection.md) · [Checkpoints](../docs/08_checkpoints.md) |
| Repository instructions and metadata | The public repository, README preview command and required files were inspected. The verified public URL and current limitations are populated. A safe project link for the vibe-coding platform has not been supplied. A pre-existing Git console transcript is tracked at the root and is outside the guide's required structure. [README](../README.md) · [Agent instructions](../AGENTS.md) · [Metadata](../submission.json) |

## Five required files

- [ ] **[01_Report.pdf](01_Report.pdf) · 13 pages.** Includes requirements, architecture, diagrams, traceability, test outcomes, defect corrections, review decisions and deployment evidence. Includes the approved reflection. Refresh the launch status after successful hosted acceptance.
- [ ] **`02_Source.txt` · prepared.** Verify the public GitHub URL and the source layout, README, agent instructions, editable diagrams and license register at the graded commit. Provide the student's actual HTTPS vibe-platform project link if available. If the workflow has no separate shareable project, clarify the course expectation and keep the tool name accurate. [Source text](02_Source.txt)
- [x] **[03_AI_Evidence.pdf](03_AI_Evidence.pdf) · 39 pages.** Includes the original prompt, prototype evidence, ten complete exchange records, and the seven Accepted, one Corrected and one Rejected decisions. The eleven original Markdown texts are embedded as attachments.
- [ ] **`04_Demo.txt` · prepared.** After verified deployment and release tagging, record the final HTTPS URL, `v1.0` commit identifier, that test credentials are unnecessary, and only the remaining actual limitations. [Demo text](04_Demo.txt)
- [x] **[05_presentation.pptx](05_presentation.pptx) · 8 slides.** Includes prototype and hosted captures, an editable architecture diagram, test and deployment outcomes, and speaker notes with a five-minute plan and a short demonstration.

## Release and form

1. Restore access to the portfolio and confirm the exact frozen favicon is served from `htdocs/favicon.png`. Recheck browser SHA-256 parity for all five files and rerun the hosted acceptance matrix in Chromium and Firefox. Record the accepted release date.
2. Complete the independent participant's phone or 375 px check. The desktop tasks and native draft recipient have recorded results.
3. Refresh the five deliverables and root `submission.json` against final evidence. Include actual supervision records if available. Keep the assignment PDFs local.
4. Follow the [manual release and fresh-checkout commands](../docs/evidence/phase10b/release-commands.md). After authorizing the final commit, tag it `v1.0` and verify a fresh checkout using the README command. Confirm the tag is pushed and resolves to the intended SHA with `git rev-parse v1.0`.
5. Submit the student ID, full name, group, website and repository HTTPS URLs, full tag SHA, and vibe-coding platform name through the Microsoft Forms link in MS Teams. This site has no login. The course guide keeps `submission.json` in the repository root.
