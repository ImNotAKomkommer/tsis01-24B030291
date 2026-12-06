# TSIS #01 final submission checklist

The course submission guide requires a public repository with the five files below and one Microsoft Forms response via the TSIS assignment in MS Teams. The submission deadline is 6 December 2026 at 23:59 UTC+5. The form identifies the graded commit by its full 40-character SHA.

## Working record audit

| Artifact | Current status and remaining work |
| --- | --- |
| Requirements | The audience, goals, scope, risk register, prioritized backlog and two iterations are documented. The CSV has 8 FRs, 7 NFRs, 6 stories and 12 Given/When/Then criteria with executed mappings. [Requirements](../docs/01_requirements.md) · [CSV](../docs/requirements.csv) |
| Content and ethics | The three-language inventory, privacy classifications, permissions and ethics assessment are documented. Phase 8 student terminology approval is now implemented. [Content and privacy](../docs/02_content_privacy.md) · [Licenses](../LICENSES.md) |
| Design and diagrams | Architecture, language switching, storage and trade-offs are documented. The three Mermaid sources parsed successfully in Phase 8, and both wireframes are present. Include legible rendered diagrams in the report and preserve the editable source. [Design](../docs/03_design.md) |
| Implementation and evidence | The Phase 3 prompt and first usable output are preserved. The release candidate passed the local browser checks. Keep the working source, screenshots and historical evidence in the repository. [First output](../docs/evidence/first-output/) · [Current evidence](../docs/evidence/phase8/) |
| Testing | Local traceability covers all 12 criteria. Final native contact and privacy T-07, hosted matrix T-12, independent user T-15 and fresh tagged checkout T-14 remain pending. [Testing](../docs/04_testing.md#remaining-tests) |
| AI workflow | Nine genuine exchanges cover the required phases. The review record has seven Accepted, one Corrected and one Rejected student decisions and records separate implementation and verification outcomes. [Decisions](../docs/05_ai_review.md) · [Exchanges](../ai/) |
| Deployment | Browser HTTPS passed. Final upload, file parity, hosted checks, launch date and final release SHA remain pending. [Deployment](../docs/06_deployment.md) |
| Reflection and supervision | The student still needs to write the 400–600 word reflection. The five supervision headings exist without verified records. Add actual dates, teacher feedback and resulting changes if genuine checkpoint evidence exists. [Reflection](../docs/07_reflection.md) · [Checkpoints](../docs/08_checkpoints.md) |
| Repository instructions and metadata | The public repository, README preview command and required files were inspected. The verified public URL and current limitations are populated. A safe project link for the vibe-coding platform has not been supplied. A pre-existing Git console transcript is tracked at the root and is outside the guide's required structure. [README](../README.md) · [Agent instructions](../AGENTS.md) · [Metadata](../submission.json) |

## Five required files

- [ ] **`01_Report.pdf` · missing.** Export from the working records. Include the requirements and backlog, ethics, design decisions and diagrams, traceability, executed and pending test results, defect corrections, review outcomes and final launch evidence. Include the student's 400–600 word reflection and accurately report supervision status. Check that the test counts and statuses agree with the CSV and that every diagram and screenshot is readable.
- [ ] **`02_Source.txt` · prepared.** Verify the public GitHub URL and the source layout, README, agent instructions, editable diagrams and license register at the graded commit. Provide the student's actual HTTPS vibe-platform project link if available. If the workflow has no separate shareable project, clarify the course expectation and keep the tool name accurate. [Source text](02_Source.txt)
- [ ] **`03_AI_Evidence.pdf` · missing.** Export at least six genuine exchanges covering planning, implementation, testing, debugging, refactoring and review. For each, preserve the exact prompt, complete response, tool, model when visible, date, output used, problems, changes and verification sources. Include the student's evaluation with at least three Accepted, one Corrected and one Rejected decision. Keep the PDF consistent with the Markdown exchanges and the review table.
- [ ] **`04_Demo.txt` · prepared.** After verified deployment and release tagging, record the final HTTPS URL, `v1.0` commit identifier, that test credentials are unnecessary, and only the remaining actual limitations. [Demo text](04_Demo.txt)
- [ ] **`05_presentation.pptx` · missing.** Cover the development history from prompt to prototype, localized portfolio features, architecture and design decisions, concrete challenges and their verified corrections, testing and hosted status, and the report summary. Prepare a short demonstration of mobile navigation and switching among the three languages.

## Release and form

1. Upload the five manifest files to `htdocs`. Recheck exact browser SHA-256 parity and run the full post-upload matrix in Chromium and Firefox. Record the release date and capture actual hosted evidence.
2. Verify the native email draft recipient without sending mail, review privacy in every locale and complete a separate participant session. Enter observed results in the register.
3. Export and inspect all five submission files. Finish the root `submission.json` using the existing schema with the exact group `Tue, 13 - 16`, verified URLs, platform, supported languages and current limitations. Keep the assignment PDFs local.
4. After authorizing the final commit, tag it `v1.0` and verify a fresh checkout using the README command. Confirm the tag is pushed and resolves to the intended SHA with `git rev-parse v1.0`.
5. Submit the student ID, full name, group, website and repository HTTPS URLs, full tag SHA, and vibe-coding platform name through the Microsoft Forms link in MS Teams. This site has no login. The course guide keeps `submission.json` in the repository root.
