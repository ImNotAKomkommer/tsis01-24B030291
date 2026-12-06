# AI workflow and agentic review

## Context given to the agent

Reviewed candidate `9d7b10c33674deb52466e52eb91eda79ce4e6393` on 2026-12-06. The read-only review began with both assignment PDFs, the repository instructions, the five deployable files, the requirements and design documents, the registers, previous exchanges, archived test evidence and the submission files. Before writing this document, the review checked source and archived evidence hashes, register schemas, requirement mappings and evidence paths.

### Candidate checks

| Review area | Verified or observed |
| --- | --- |
| Functional requirements and grading | The register has 8 FRs, 7 NFRs, 6 stories and 12 ACs. All 12 AC IDs have executed mappings and all 43 CSV evidence paths exist. The HTML has the exact three locale test IDs, eight section values and valid fragment destinations. The always-visible language controls do not require a mobile menu marker. |
| Semantics and accessibility | Source uses a main landmark, labelled sections, a skip link, native buttons and anchors, a focus-visible style and reduced-motion rules. The illustration is decorative CSS and there are no HTML content images. Local cross-browser contrast, focus and keyboard evidence is recorded. The independent user check still needs a participant. |
| Responsive design and browser compatibility | Current source hashes match the [Phase 6 regression evidence](evidence/phase6/regression/results.json), which records 20 local passes in Chromium and Firefox. The Phase 4 failure for D-01 at 320 px remains recorded and was retested successfully. Fresh review probes found a distinct wrapping defect in the intermediate-width grid. |
| JavaScript and translations | The loader checks HTTP status and requires every locale's bound strings. It updates headings, language, metadata and accessible labels with text or fixed attributes. The catalog audit found 62 nonempty keys in each language and no duplicate keys. A successful load is cached in memory, malformed responses can be retried, and the last overlapping selection wins. A pending request has no application-managed deadline. |
| Security and privacy | Local source has no forms, frames, authentication, runtime dependencies or private student ID in the deployable files. The contact scheme is mailto and the public profile link is HTTPS. A targeted scan of 102 Git history text blobs found no matches for the tested PEM, GitHub token and AWS key signatures. The original PDFs are ignored. Hosted browser and network behavior still require verification. |
| Performance and deployment compatibility | Phase 6 measured 24,620 bytes on cold load against the 500,000-byte budget. The source is five static assets with relative local resource URLs and no build or server runtime. It is suitable for the intended static document root. Public HTTPS remains a separate release gate. |
| Repository and submission | GitHub reported the repository is public. The six phase commits are present and the required repository names and schemas reviewed are in place. No local or remote `v1.0` tag was returned. The final metadata, exports and submission are incomplete. |
| Engineering evidence | Earlier exchanges 01 through 06 have filled metadata, prompts, replies, actions and verification sections, and matched the original saved transcripts exactly. They cover planning, implementation, prototype refinement, testing, debugging and refactoring. [Exchange 07](../ai/exchange-07.md) records this review. The test register retains the historical D-01 failure and passing rerun. The supervision log only contains headings. No checkpoint outcome can be verified from it. |

### Fresh read-only observations

- Loaded the unchanged site via `python -m http.server 8000 --bind 127.0.0.1 --directory src`. Playwright 1.65.2 used Chromium 158.0.8127.108 and Firefox 159.0. To check label layout, it switched each locale at 375, 433, 480, 600, 704 and 768 px and counted the text line boxes. There was no horizontal overflow in these samples.
- In both engines, Russian «Конфиденциальность» broke across two lines at 433, 480 and 600 px. Kazakh «Қызығушылықтар» broke across two lines at 433 and 480 px. The sampled 375, 704 and 768 px widths did not reproduce these breaks. This is different from the corrected 320 px case.
- Held the browser's translation response for 2.2 seconds, clicked Kazakh and then Russian, and inspected the document language, selected control and live region. Both engines made one fetch, kept English selected and left the live region blank. Both switched to Russian when the response was released. This confirmed how the UI waits during a stalled load, while the existing suite still covers rejected requests and invalid catalogs.
- Disabled JavaScript in a fresh context in each engine. All eight English sections remained present, the three language buttons were disabled and the language status was blank.
- Ran `node --check src/site.js`, the Phase 6 catalog audit and the Phase 4 and Phase 5 register verification commands without write flags. The two historical verification commands currently stop on the assertions listed under R-08. The archived source and evidence hashes themselves still match.
- Local DNS resolved the intended hostname. A read-only HTTPS GET returned curl error 56 and HTTP code `000`. The public repository check succeeded, and `git ls-remote --tags origin refs/tags/v1.0` returned no matching tag.

These observations supplement the historical test logs. They do not record a new independent-user session, native mail draft, hosted pass or tagged release pass.

## Review findings

| ID | Suggestion | Decision | Reason | Evidence |
| --- | --- | --- | --- | --- |
| R-01 | Publish and verify the candidate over working InfinityFree HTTPS. | Accepted | The hand-in requires a reachable HTTPS portfolio and hosted browser evidence. | After index.html was restored, both browsers passed trusted HTTPS and the hosted behavior matrix. Four file hashes matched. The favicon had identical RGBA pixels. T-12 remains open on binary parity. [Hosted follow-up](evidence/phase10c/hosted/results.json) |
| R-02 | Finalize the verified release metadata and tag the exact tested commit. | Accepted | The submitted commit must be identifiable and reproducible. | Verified URLs and limitations are recorded. Final commit SHA, tag and T-14 remain pending. [Metadata checklist](../submission/README.md) |
| R-03 | Complete the graded files, authentic review decisions and launch reflection. | Accepted | The course requires a complete submission package and student reflection. | Five submission files are present. The report includes the student's approved 506-word reflection. Final release metadata remains open. [Submission checklist](../submission/README.md) |
| R-04 | Carry out the independent-user session and verify the native email draft. | Accepted | Another person's observations and the native mail-client check require manual evidence. | The student confirmed the native draft without sending and reported independent laptop tasks. [Student observations](evidence/phase10a/manual-observations.md) |
| R-05 | Let the intermediate-width navigation accommodate long translated labels. | Accepted | Fixed-width tracks had split single words in Chromium and Firefox. | Phase 8 passed 6,726 local configurations. Phase 9 passed all 36 hosted configurations. [Targeted local run](evidence/phase8/targeted/results.json) · [Hosted results](evidence/phase9/results.json) |
| R-06 | Bound catalog requests and announce a useful status while waiting or retrying. | Accepted | A stalled request had no deadline or status feedback. | Implemented in Phase 7B. Both engines passed stalled headers and body, retry and overlapping requests. [Targeted run](evidence/phase8/targeted/results.json) |
| R-07 | Apply student-approved Russian and Kazakh terminology. | Accepted | The student confirmed the intended terminology and authorized its publication. | Five strings updated and the existing Kazakh Deadlock title confirmed. Phase 9 verified the approved terms on the live site in both browsers. [Inventory](02_content_privacy.md#student-approved-terminology) · [Hosted results](evidence/phase9/results.json) |
| R-08 | Make historic register checks reproducible on evolving source and test registers. | Corrected | Use immutable Git snapshots to supply original source and test records to unchanged historical verification scripts. | Both historical verifiers passed from archived snapshots. [Historical audit](evidence/phase8/history.log) |
| R-09 | Consider a short no-script explanation next to the disabled language controls. | Rejected | The existing English fallback remains accessible without JavaScript, and additional conditional copy is outside the agreed scope. | The local no-script check passed in both engines. [Regression](evidence/phase8/regression/results.json) |

The student supplied all nine decisions on 2026-12-06. The seven Accepted decisions record approval to proceed. The evidence column tracks actual implementation and verification. The original findings below describe the candidate reviewed in Phase 7. [Student decision record](../ai/exchange-09.md#exact-prompt)

### R-01 · High · Hosted release blocker

**Affected** `docs/06_deployment.md:5–22`, `docs/requirements.csv:14,32`.

**Description and reasoning** The configured hostname resolves to an A record locally, but the HTTPS GET did not complete. That observation does not identify the provider-side cause or establish that the target release is uploaded. T-12 remains pending. The application itself has only the five static files expected by the host.

**Proposed correction and benefit** Confirm the configured document root and public certificate in InfinityFree, publish the chosen static candidate under `htdocs` and collect hosted evidence against that version. This establishes a gradeable URL and confirms the static catalog works on the actual host.

**Verification** Run T-12 on a real HTTPS load of the candidate in Chromium and Firefox. Confirm initial HTML and the separate CSS, JavaScript, catalog and icon load, switch all languages, exercise navigation and contact links, and inspect for mixed content and failed requests at desktop and mobile widths.

### R-02 · High · Tagged release and metadata blocker

**Affected** `submission.json:5–9,16–17`, `README.md:7`, `submission/04_Demo.txt:1–4`, `docs/06_deployment.md:11–17`.

**Description and reasoning** The repository is public, while the README still calls the repository planned. The release metadata has a bare HTTPS placeholder and the tag is named in the files but does not exist locally or in the queried remote. A tested working tree cannot establish which commit was submitted.

**Proposed correction and benefit** After hosted verification, put the verified public URL and final limitations in the existing metadata schema, link to the confirmed repository in the README, and tag and publish the exact release commit as `v1.0`. Record the full commit SHA and tag consistently in the release documentation and form. This links the public site, source, and grading inputs to one release.

**Verification** Run T-14 from a clean checkout of the pushed tag. Compare `git rev-parse v1.0` with the recorded release and form SHA. Confirm the URLs and catalog assets load.

### R-03 · High · Coursework submission blocker

**Affected** `submission/README.md:1`, `submission/02_Source.txt:1–2`, `docs/07_reflection.md:1–9`, `docs/05_ai_review.md:5`, `docs/08_checkpoints.md:3–11`.

**Description and reasoning** The tracked submission folder has the source and demo TXT templates, but lacks `01_Report.pdf`, `03_AI_Evidence.pdf` and `05_presentation.pptx`. The source TXT still has placeholders. The reflection is an outline. The review decisions and teacher record require real student and supervision evidence. The six earlier exchanges are complete, and this review fills the review stage.

**Proposed correction and benefit** Complete the source TXT with verified links or document unavailable platform-link information with the course, write the 400–600 word reflection, export the three missing files from the real records and prepare the form submission. Record the student's accepted, corrected and rejected findings and supporting evidence before exporting. Add supervision records only when actual evidence is available. This makes the final package reviewable and preserves its provenance.

**Verification** Check the five exact filenames against submission guide p. 1, open each generated file and compare it with repository records. Compare the final AI evidence with the captured exchanges and student's real decision log. Check the final form against the verified release and report unresolved items honestly.

### R-04 · Medium · Manual acceptance evidence gap

**Affected** `src/index.html:193–197`, `docs/04_testing.md:100–104`, `docs/evidence/phase4/independent-user-checklist.md:3`.

**Description and reasoning** The visible university email and mailto destination match the source. Earlier tests establish the link target but did not open a native draft. The student's own prototype notes address content and design. The required independent participant test is still pending.

**Proposed correction and benefit** Ask another person to use the checklist on a phone and desktop with a keyboard, and check the local mail-client draft without sending it. Record dated observations, defects and follow-ups. This supplies real usability and native contact evidence for the assessed workflow.

**Verification** Complete T-07 and T-15 and record only observed results with device and locale. Keep the existing HTML and automation evidence separate from the manual results.

### R-05 · Low · Confirmed responsive defect

**Affected** `src/styles.css:202–210,614–640`, `docs/evidence/phase4/cases.cjs:9,287,350`.

**Description and reasoning** Between 27 and 44 rem, the menu uses four equal tracks. The narrow flex-row correction for D-01 does not apply throughout this band. Both engines split the Russian Privacy label at 433, 480 and 600 px and the Kazakh Interests label at 433 and 480 px. The links remained operable, so this is a readability defect rather than a navigation failure. Previous checks targeted narrower phones or widths beyond the four-column band.

**Proposed correction and benefit** Extend intrinsic-width wrapping to the intermediate menu or provide tracks that adapt to full label widths. Keep the translations intact and add a breakpoint test for single-word lines. This prevents intermediate widths from reintroducing the same failure class.

**Verification** Reproduce the line-box checks at 433, 480 and 600 px in Chromium and Firefox, then recheck 320, 375, 704 and 768 px. Confirm each single-word label fits without horizontal overflow. Tab through the anchors and activate them by pointer and keyboard.

### R-06 · Medium · Confirmed resilience gap

**Affected** `src/site.js:36–76`, `src/index.html:33`, `docs/evidence/phase4/cases.cjs:222`.

**Description and reasoning** A pending fetch is cached immediately. A subsequent selection awaits the same request and clears the live status. The app has no request deadline or loading feedback. With the response held for 2.2 seconds, both engines remained in English with a blank status and one fetch. Releasing the response applied the latest choice, so the overlap logic itself worked. Rejected and invalid responses are already handled.

**Proposed correction and benefit** Add a finite application timeout with cancellation, retain the single request in flight and the latest-selection guard, and announce loading and retry status in the current language. This makes a stalled request understandable and allows recovery without reloading.

**Verification** Hold the catalog past the implemented deadline. Confirm English and the selected key remain intact, an announced retry message appears, and the next successful selection starts a new request. Rerun existing invalid-catalog and rapid-selection checks to verify stale responses cannot change the final choice.

### R-07 · Medium · Student sign-off pending

**Affected** `docs/02_content_privacy.md:34–45`, `src/translations.json:116,180–185`.

**Description and reasoning** The catalog has 62 required strings per locale and no missing keys. The documented Phase 6 proposals differ from the current Magic Duel, Kazakh spellcasting and modding, and Blender collection wording. The Kazakh Deadlock title already matches the proposal. Structural parity cannot establish the student's preferred terms or their contextual grammar.

**Proposed correction and benefit** Obtain a decision from the student, apply only the approved strings with the correct surrounding grammatical forms, and update the content inventory. This keeps publication wording consistent with the student’s description of their work.

**Verification** Record the actual wording review under T-25. Run the catalog key audit and check the approved titles and descriptions in the Russian and Kazakh browser views.

### R-08 · Low · Evidence tooling defect

**Affected** `docs/evidence/phase4/README.md:31–34`, `docs/evidence/phase4/write-register.py:74–82`, `docs/evidence/phase5/README.md:36`, `docs/evidence/phase5/write-retests.py:24–29`.

**Description and reasoning** The published Phase 4 read-only command stops at line 74 on the present register because later valid retest IDs are now appended. The Phase 5 command stops at line 29 on `src/site.js` because Phase 6 deliberately changed the source. Both returned exit code 1 during review. The archived result and source hashes still match the correct Phase 6 candidate. These are snapshot-selection problems for audit tooling.

**Proposed correction and benefit** Document the exact snapshot commit for each archived verifier, or compare only the historic CSV prefix and source blobs from the evidence commit. Keep the original evidence and provide current-candidate validation separately. This allows later readers to reproduce historic counts without rolling back the active register.

**Verification** Run both archive validations in read-only mode from the current checkout with their verified snapshot inputs. Require a pass for valid archived rows and a failure for a changed historic row or source hash.

### R-09 · Low · Optional usability improvement

**Affected** `src/index.html:28–33`, `docs/03_design.md:59`.

**Description and reasoning** With scripting disabled, the English page and all sections stay usable. The three locale controls remain disabled and the status area is empty. A user can reach the content, but may wonder why the language controls do nothing.

**Proposed correction and benefit** Consider adding a brief English no-script explanation near the selector. This can explain the static fallback with no runtime dependency, at the cost of a small amount of conditional copy.

**Verification** Disable JavaScript in Chromium and Firefox. Check the explanation is visible near the selector, the English fallback and anchors still work and enabled-script users do not see the note.

## Release-readiness assessment at the read-only review

The static candidate is suitable for continued local and hosting preparation. Course release is blocked on the following work, in this order.

1. Establish working public HTTPS, publish the final candidate and collect hosted evidence for T-12.
2. Close the outstanding student wording, independent-user and native email checks. Decide how to handle the intermediate-width label break and stalled translation request before freezing source.
3. Complete the student evaluation, authentic checkpoint records where available, reflection and the exact five-file submission package. Align the metadata with the tested candidate.
4. Tag the tested commit as `v1.0`, run the clean tagged checkout check, match the verified URLs and full release SHA with the final files, and submit the form.

The [existing pending checks](04_testing.md#remaining-tests) remain pending. The read-only review changed no website source, acceptance results or previous transcripts.

## Phase 7B and hosted evidence follow-up

| Finding | Follow-up on 2026-12-06 |
| --- | --- |
| R-01 | The student's Chrome HTTPS verification passed, and a separate Chromium and Firefox probe reached the page and all five static assets. All five hosted responses differ from the current local candidate by SHA-256. The earlier curl Schannel error 56 is recorded with its cause unconfirmed. T-12 awaits final parity and the full hosted matrix. [Deployment checks](06_deployment.md#checks-on-hosted-site) |
| R-04 | The student opened a native email draft on the hosted site. The remaining T-07 scope includes the recipient and localized privacy text on the final version. Independent-user testing remains pending. [Remaining tests](04_testing.md#remaining-tests) |
| R-05 | The CSS now lets longer links grow and wrap to another row. Both browsers passed every integer width from 320 through 1440 px in English, Russian and Kazakh. [Targeted results](evidence/phase7b/targeted/results.json) |
| R-06 | The live region announces loading and retry. The shared catalog fetch has an eight-second deadline for headers and body, and the existing locale stays visible while it runs. Both browsers passed the stalled-request, retry and conflicting-selection cases. [Targeted results](evidence/phase7b/targeted/results.json) |

The decisions were pending at the Phase 7B follow-up. The Phase 8 decision table records the later student approval and current evidence. Release still depends on publishing the final source, completing the manual and hosted checks and verifying the tagged submission.
