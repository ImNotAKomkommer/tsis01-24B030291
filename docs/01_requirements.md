# Requirements baseline

## Audience and goals

- Course instructors need to assess the student's work, verify the evidence and reach all three language versions.
- Classmates need to understand the student's education, learning and interests on a phone or desktop.
- Prospective collaborators need to see the student's contribution to a project, learn about future plans and find an approved contact method.

## Scope and constraints

Build an original, single-page portfolio for Yegor Gorokvodatskiy with eight sections and complete Kazakh, Russian and English content. Use static HTML, CSS and JavaScript with separate translation data. Publish the contents of `src/` over HTTPS on a free InfinityFree subdomain. Keep the course-named GitHub repository public for course testing. The assessed work is individual, and the student is responsible for the factual claims, AI-assisted decisions and submitted code.

The submission guide sets the deadline at **6 December 2026, 23:59 UTC+5**. Keep the course filenames, UTF-8 text, template CSV headers and stable IDs. The public portfolio uses approved content from the [inventory](02_content_privacy.md). The required repository name and submission records carry the student ID for course identification.

Exclude authentication, databases, analytics, contact forms, sensitive personal material, paid hosting and domains, paid AI subscriptions and additional locales. The course allows optional authentication. This portfolio uses public content throughout.

## Audit against the course specifications

| Source | Baseline after audit |
| --- | --- |
| Assignment slides 5–13 and 34–35 | FR-02–FR-07 cover introduction, education, completed subjects or documented learning, interests, shareable activities and achievements, projects, plans, contact and privacy. Student approval and evidence govern what can be published. |
| Assignment slides 18–23 and submission guide pp. 2–3 | The [requirements register](requirements.csv) retains its schema and existing IDs and now has 8 FRs, 7 NFRs, 6 stories and 12 Given/When/Then criteria. Two iterations, a three-language inventory, a sitemap, desktop and mobile wireframes, two editable UML-style diagrams and design trade-offs are documented. |
| Assignment slides 24–29 and submission guide pp. 2–3 | FR-01, FR-08 and NFR-01–NFR-03 specify browser markers, locale metadata, correct rendering of Kazakh and Cyrillic, accessible operation and the 375 px check. The test plan maps every AC and includes automated checks, a second browser and manual testing with another person. |
| Assignment slides 30–33, 43–53 and submission guide pp. 1–4 | The release plan includes HTTPS deployment and hosted checks, a tagged commit, submission evidence, six real AI exchanges and the required review decisions, five supervision checkpoints and a reflection. These activities require evidence as they occur. |

The CSV is the source for requirement and acceptance wording. It links every acceptance criterion to its user story through `parent`. The plan below also lists related FRs and NFRs so that checks covering multiple requirements remain traceable.

## Risks

| Risk | Mitigation |
| --- | --- |
| Incomplete or inaccurate personal content | Ask the student to confirm subject or learning descriptions, interests, shareable activities and achievements, project wording and a future goal. Check all three locales against the same source before release. |
| Kazakh or Russian text displays incorrectly or causes overflow | Use UTF-8 and system font fallbacks. Exercise longer strings on a 375 px viewport and verify glyphs on the public site. |
| Personal data, credentials or copyrighted material leak | Review the deployable bundle and public repository changes before publication. Keep reference PDFs local and track permissions in the inventory and license register. |
| Translation data fails | Keep a readable English HTML baseline, validate locale data before applying it and retain the last complete locale if a switch fails. |
| Hosting activation, upload or certificate issue delays launch | Reserve time for the free subdomain and HTTPS setup. Check the uploaded files in a real browser and retain the tagged source for recovery. |
| AI evidence or teacher feedback goes missing | Preserve real exchanges and attributable changes as they happen. Enter actual feedback and resulting edits in [the checkpoint log](08_checkpoints.md) when available. |

## Prioritized backlog and iterations

All CSV rows retain the template's high priority because they describe release requirements. This order records the dependencies for the two planned iterations. The first usable prototype and subsequent local quality checks are recorded. The remaining release and manual checks are tracked in the [current testing record](04_testing.md#remaining-tests).

| Order | Iteration | Work and exit criteria |
| --- | --- | --- |
| 1 | 1 | Review the requirements and privacy boundary, collect missing content and request the requirements checkpoint. Record any actual feedback and resulting changes. |
| 2 | 1 | Review the sitemap, wireframes, components and language approach at the design checkpoint. Save the exact initial implementation prompt and first usable output in `docs/evidence/` when implementation starts. |
| 3 | 1 | Build the semantic prototype, all eight section anchors, the three locale controls, core content and the readable failure state. Review the working prototype and record real findings at the prototype checkpoint. |
| 4 | 2 | Finish approved projects, plans, contact and privacy copy. Check all locales, refine keyboard and mobile use and verify content against the inventory. |
| 5 | 2 | Execute the mapped tests and manual user test. Record results and any fixes, then run the agentic code review and verify its findings. Record the quality checkpoint when held. |
| 6 | 2 | Deploy to InfinityFree and run hosted checks. Tag the tested release, capture the launch evidence, finish the reflection and prepare the five submission files and Microsoft Forms response. Record the launch checkpoint when held. |

Assignment slide 49 defines the sequence as requirements, design, prototype, quality and launch. The [checkpoint log](08_checkpoints.md) is the record for actual dates, teacher feedback and changes. This plan provides no evidence that a checkpoint took place.

## Acceptance-test plan

These are the baseline test cases. [The formal testing record](04_testing.md#requirements-traceability) maps the baseline and additional Phase 4 cases, including pending manual and hosted work. Run the implemented site locally with `python -m http.server 8000 --directory src` and exercise the deployed URL separately. Record the executed steps, expected and actual outcomes, date, evidence, any fix and a ruling of `PASS` or `FAIL` in [the test register](tests.csv). Keep the original failure evidence when retesting a fix.

| Planned test | AC | Related requirements | Check |
| --- | --- | --- | --- |
| T-01 | AC-01 | FR-01, NFR-02–NFR-03 | At desktop width activate Kazakh and inspect copy, metadata, HTML language, focus and section position. |
| T-02 | AC-01 | FR-01, NFR-02–NFR-03 | At 375 px activate Russian and check the same language and focus conditions. |
| T-03 | AC-01 | FR-01, NFR-02–NFR-03 | Activate English from another locale, then repeat all three transitions at both widths. Review locale messages against the inventory. |
| T-04 | AC-02 | FR-02 | Compare the introduction and education facts in all three locales with the approved inventory. |
| T-05 | AC-03 | FR-03–FR-04 | Verify learning and activities copy in all three locales against student-approved facts. |
| T-06 | AC-04 | FR-05–FR-06 | Verify contribution, status and confirmed plans against the inventory and open any approved project links. |
| T-07 | AC-05 | FR-07 | Open the GitHub link, verify the email destination and open a draft without sending. Review the privacy text in each locale. |
| T-08 | AC-06 | FR-08, NFR-01–NFR-02 | Activate all eight header anchors, check fragments and measure overflow at 375 px and 1440 px in all locales. |
| T-09 | AC-07 | NFR-03 | Inspect UTF-8, viewport, title, headings, landmarks and image alt attributes. Check tab order, focus, skip link and contrast. |
| T-10 | AC-08 | FR-01, NFR-05 | Block the locale request, supply a malformed or incomplete catalog in a local test copy and disable JavaScript in a separate run. Check readable fallback, error and retry where applicable, and that no partial switch occurs. |
| T-11 | AC-09 | NFR-04–NFR-05 | Inspect source, Git changes, clean-session storage and network for prohibited content, credentials or application tracking. Confirm the release has no form or authentication. |
| T-12 | AC-10 | NFR-02–NFR-03, NFR-05 | Open the public HTTPS site with Chromium and Firefox at desktop and mobile widths. Check all locales, glyphs, anchors, assets, essential links and the absence of mixed content. |
| T-13 | AC-11 | NFR-06 | Compare the cold-load resource list with the uncompressed file sizes and record the total in bytes. |
| T-14 | AC-12 | NFR-07 | In a fresh checkout of the release tag, run the documented preview command and inspect separate source files. |
| T-15 | AC-06 | FR-08, NFR-01–NFR-02 | Ask another person to find education, change language and reach contact on a phone or at 375 px. Observe completion and record their feedback without unnecessary personal details. |

The form and authentication checks are scope checks because the portfolio uses email and GitHub links. Document actual browser versions, viewport sizes, defects, corrections and participant feedback in [the testing record](04_testing.md).

## Release evidence

Preserve at least six real AI exchanges across planning, implementation, testing, debugging, refactoring and review. In [the agentic review record](05_ai_review.md), document at least three accepted suggestions, one corrected suggestion and one rejected suggestion with reasons and evidence. The student checks each material finding.

Capture the hosted HTTPS URL, tested commit, launch date, screenshots and hosting limitations in [the deployment record](06_deployment.md). Finish the [400–600 word reflection](07_reflection.md). Build `01_Report.pdf` and `03_AI_Evidence.pdf` from the working sources and include `02_Source.txt`, `04_Demo.txt` and `05_presentation.pptx` in `submission/`. Fill the root `submission.json` using its existing schema before tagging the final commit `v1.0` and pushing the tag. Submit the verified URLs, platform, required student metadata and the full 40-character SHA for `v1.0` through the MS Teams assignment's Microsoft Forms link. The site has no test login.
