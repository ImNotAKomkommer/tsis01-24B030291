# Testing, security and quality

## Phase 10C recovery and final verification

| Case | Result | Observed outcome |
| --- | --- | --- |
| T-93 · Recovered availability and hosted behavior | PASS | Chromium and Firefox loaded the restored homepage and direct index with valid HTTPS. All 36 language/viewport combinations passed across 320, 375, 480, 768, 1024 and 1440 px. GitHub returned 200, and privacy and routine diagnostics passed. |
| T-94 · Five-file binary parity | FAIL | Both browsers returned HTTP 200 for each file. Four hashes matched, and the 304-byte favicon differed from the 220-byte frozen PNG. Cache-busted fetches confirmed the same hashes. |
| T-95 · Favicon pixel comparison | PASS | Both PNG files decode to 32 × 32. All 1,024 RGBA pixel values match. |

The current register has **92 executed rows, 85 PASS and 7 FAIL**. The 36 hosted combinations are inputs to T-93. T-12 remains pending on exact binary parity. T-14 awaits the fresh tagged checkout, and T-15 awaits the independent mobile session. [Hosted results](evidence/phase10c/hosted/results.json) · [Decoded pixel comparison](evidence/phase10c/pixels.json)

## Phase 10B final preparation

**T-91 · FAIL.** In fresh Chromium and Firefox sessions with certificate validation enabled, InfinityFree's HTTPS bootstrap redirected to its HTTP 403 error page. The portfolio introduction never appeared. The runner verified all five local hashes. It could not collect new hosted file hashes, privacy scans or viewport results. T-12 remains pending. [Hosted evidence](evidence/phase10b/hosted/results.json)

**T-92 · PASS.** The student’s English Chrome emulation screenshot shows 400 × 858 px. Education, the two additional courses, the learning heading and the academic topics fit the column. The heading wraps across two lines. The visible excerpt has consistent margins and no apparent horizontal clipping. It does not measure the entire page or establish who operated the browser. T-90 remains the completed independent desktop session. The planned independent phone or 375 px test, T-15, remains pending. [Screenshot](evidence/phase10b/chrome-en-400x858.png)

At the close of Phase 10B, the register contained 89 executed rows across all phases, with 83 PASS and 6 FAIL. All 12 acceptance criteria have executed mappings. T-12, T-14 and T-15 remain open.

## Phase 10A follow-up observations

- **T-89 · FAIL.** After the student reported replacing the favicon, Chromium and Firefox returned HTTP 200 for all five files with certificate validation enabled. Four hashes matched the frozen manifest. Both browsers still received the earlier 304-byte PNG. T-12 remains pending. [Follow-up hashes](evidence/phase10a/hosted-parity-probe.json)
- **T-07 · PASS.** The student confirmed the approved recipient in the native email draft and closing it without sending. The archived Phase 9 browser run verified the GitHub profile and all localized privacy statements. [Student observation](evidence/phase10a/manual-observations.md#native-email-draft) · [Browser evidence](evidence/phase9/results.json)

- **T-90 · PASS.** An independent participant opened the English site in a normal laptop window, found Education, switched languages and reached Contact. The student reported the participant’s feedback as “the site works and opens”. T-15 still requires an independent check on a phone or at 375 px. [Student observation](evidence/phase10a/manual-observations.md#independent-participant)

At the end of Phase 10A, the register contained 87 executed rows, with 82 PASS and 5 FAIL.

## Phase 9 hosted acceptance

On 2026-12-06, Chromium 158.0.8127.108 and Firefox 159.0 verified the public InfinityFree deployment with certificate checking enabled. The matrix covered English, Russian and Kazakh at 320, 375, 480, 768, 1024 and 1440 px. [Runner, results and screenshots](evidence/phase9/README.md)

| Test | Result | Observation |
| --- | --- | --- |
| T-82 · AC-10 · Source parity | FAIL | Five of five local files match the Phase 8 manifest. Both browsers received HTTP 200 for each hosted file. Four matched the manifest. The favicon still returned 304 bytes and the prior PNG hash in fresh no-store requests with and without a unique query parameter. The manifest expects 220 bytes. |
| T-83 · AC-01 · Locales | PASS | All 12 browser and viewport runs started in English and returned to English after reload. All 36 locale cases matched the frozen catalog's 63 keys, localized titles, descriptions, accessibility labels and approved project terms. Kazakh and Cyrillic text rendered in the captured pages, with no replacement characters in the document text. |
| T-84 · AC-06 · Responsive layout | PASS | Each locale had all eight required sections and intact navigation labels without horizontal overflow. At 375 and 1440 px, 96 pointer and 96 keyboard activations reached the correct anchors across both browsers. |
| T-85 · AC-07 · Keyboard and markup | PASS | All 52 tab-order checks showed visible focus. The skip link worked. UTF-8, viewport metadata and image-alt checks passed. |
| T-86 · AC-05 · Contact and privacy | PASS | GitHub opened with HTTP 200 in both browsers. The mailto recipient and localized privacy statements matched the approved source. Native draft recipient confirmation remains pending under T-07. |
| T-87 · AC-09 · Privacy scan | PASS | The five fetched files contained no student ID or recognized credential signature. The rendered portfolio had no forms. |
| T-88 · AC-10 · HTTPS and diagnostics | PASS | Both engines reached the secure portfolio. Routine application traffic had no insecure requests, failed requests, 4xx or 5xx responses, console warnings or errors, or page errors. Firefox revalidated HTML with HTTP 304, which the checker handled by verifying the bytes with a separate HTTP 200 no-store fetch. The protection bootstrap had a separate Firefox quirks-mode warning. |

**T-12 remains pending.** The hosted browser behavior passed the post-upload checks. The release still needs the matching icon to satisfy the final source parity requirement. The [test register](tests.csv) appends six PASS rows and one FAIL, preserving all Phase 4 through Phase 8 results. [Exact per-browser observations](evidence/phase9/results.json)

## Phase 8 release candidate

The final local run on 2026-12-06 used Playwright 1.65.2, Chromium 158.0.8127.108 and Firefox 159.0 over loopback HTTP. The first sandboxed attempt hit Firefox tab crashes before Firefox could exercise the site. The repeat with browser access outside the sandbox completed in both engines. [Run commands and logs](evidence/phase8/README.md)

- All 20 existing local regression cases passed. The suite verified all section markers and language IDs, English initial load and reload, all locale transitions, the 63 bound strings per locale, metadata, accessible names, privacy text and exact contact destinations. It covered keyboard operation, visible focus, measured contrast, reduced motion, fallback and recovery, and the absence of unexpected console or network errors in routine sessions. The GitHub profile returned HTTP 200 as an ungraded external observation. [Regression results](evidence/phase8/regression/results.json)
- The responsive sweep passed all 6,726 browser, language and viewport combinations. Every integer width from 320 through 1440 px had intact navigation labels and no horizontal overflow. Four requests stalled at headers or body and aborted after 7,997–8,005 ms. All four retries and four overlapping-selection or cancellation checks passed, preserving the visible locale while waiting. [Targeted results](evidence/phase8/targeted/results.json)
- The source audit verified the five-file bundle, relative assets, exact markers, approved contacts, unchanged styling and absence of student ID and recognized credential patterns. Five catalog strings changed under student approval and the Kazakh Deadlock title already matched. T-25 records that student approval. The catalog is the only changed file in `src/`. [Source audit and manifest](evidence/phase8/README.md#source-audit-and-manifest)
- T-81 recorded a hosted parity **FAIL**. Chromium and Firefox received HTTP 200 for all five files with certificate validation enabled. Every hosted hash differed from the local candidate. Browser HTTPS remains verified and T-12 remains pending. [Hosted parity](evidence/phase8/hosted-parity-probe.json)

The [test register](tests.csv) preserves all 52 prior rows, including the original T-20 failure and the Phase 7B hosted parity result. Phase 8 appends 25 executed rows with 24 PASS results and one hosted parity FAIL. T-25 records student approval, T-58 through T-77 record the existing local suite, and T-78 through T-80 record the targeted retests. All 12 acceptance criteria retain executed mappings. [Pending manual and hosted tests](#remaining-tests)

| Acceptance criterion | Phase 8 observations |
| --- | --- |
| AC-01 Language and metadata | T-25, T-58, T-59, T-60, T-74 PASS |
| AC-02 Introduction and education | T-61 PASS |
| AC-03 Learning and interests | T-62 PASS |
| AC-04 Projects and plans | T-63 PASS |
| AC-05 Contact and privacy statement | T-72 PASS for destinations and text. T-07 pending for the final deployed flow. |
| AC-06 Navigation and responsiveness | T-64, T-69, T-73, T-76, T-78 PASS. Independent T-15 pending. |
| AC-07 Accessibility | T-65 and T-70 PASS |
| AC-08 Failure handling | T-66, T-77, T-79, T-80 PASS |
| AC-09 Privacy | T-67 PASS |
| AC-10 Hosted browser compatibility | T-71 PASS locally. Previously observed browser HTTPS PASS. T-81 parity FAIL. Full T-12 pending. |
| AC-11 Cold-load size | T-68 PASS at 25,261 bytes in both engines |
| AC-12 Source and preview | T-75 PASS locally. Tagged T-14 pending. |

## Phase 7B review corrections

On 2026-12-06, the Phase 7B candidate ran over loopback HTTP with Playwright 1.65.2, Chromium 158.0.8127.108 and Firefox 159.0. [Commands and artifacts](evidence/phase7b/README.md)

| Test and criterion | Observed result |
| --- | --- |
| T-49 · AC-06 · R-05 | The intermediate breakpoint used fixed quarter-width tracks that could split a label. Navigation now retains wrapping flex rows with a minimum width per entry and lets longer labels take their natural width. All 6,726 browser, locale and viewport combinations passed. At every integer width from 320 through 1440 px, all eight labels fit intact and no horizontal overflow occurred. |
| T-50 · AC-08 · R-06 | In each browser, the loopback fixture stalled the translation response before headers and again during the response body. The live region showed loading feedback while English text, metadata, selection and anchor stayed in place. Each request aborted after 7,998–8,005 ms. The English retry message appeared and pressing the same locale control started a new request and applied Russian. The catalog parity check also verified nonempty loading and error strings for Russian and Kazakh. |
| T-51 · AC-08 · R-06 | Both browsers verified that concurrent locale choices shared one fetch and the latest selection won. Reselecting English during a pending switch kept English selected and allowed later reuse of the completed catalog. |

The full existing suite passed all 20 local cases, including the keyboard, visible focus, reduced-motion, overlapping choices and malformed catalog cases. The translation parity case checked 63 shared nonempty keys, including the new loading label. T-26 was observed separately as an ungraded external GitHub navigation. The Phase 4 T-20 failure, Phase 5 correction and earlier run artifacts remain in the record. [Targeted results](evidence/phase7b/targeted/results.json) · [Regression results](evidence/phase7b/regression/results.json) · [Browser events](evidence/phase7b/regression/browser-events.json)

## Hosted verification on 2026-12-06

- **T-52 · AC-10 · PASS.** The student's Chrome security panel showed a secure connection. The second screenshot records the certificate details. Chromium and Firefox also reached the hosted page in a read-only Playwright probe with certificate checking enabled. [Deployment screenshots and certificate](06_deployment.md#screenshots)
- **T-53 to T-56 · Hosted smoke checks.** The student verified the English default, Russian and Kazakh switching and return to English, all eight navigation links, the GitHub profile, a native email draft and the initial English mobile layout. The report gives no exact mobile width. These are scoped student observations. [Hosted checks](06_deployment.md#checks-on-hosted-site)
- **T-57 · AC-10 · FAIL.** Both browsers received HTTP 200 for each of the five expected hosted files, and all five SHA-256 values differed from the Phase 7B working tree. The existing hosted site serves the four Phase 6 text files and a favicon with a different hash from either local version. T-12 remains pending on final deployed-source parity and completion of the full hosted matrix. [Parity results](evidence/deployment/hosted-parity-probe.json)
- The earlier curl HEAD check failed with Schannel error 56 and a missing `close_notify`. Its cause is unconfirmed. The student browser's HTTPS verification passed. [Command-line preflight history](06_deployment.md#command-line-preflight-history)

The new rows append evidence to the [test register](tests.csv). All 12 acceptance criteria retain their existing executed mappings. The broader T-07 and T-12 cases are still pending, and the student smoke check leaves the independent-user case T-15 pending.

## Phase 6 header and refactoring checks

Ran on 2026-12-06 from base commit `2974def54fc245b97744134347d3d381465d3228` over loopback HTTP. The [Phase 6 evidence guide](evidence/phase6/README.md) links the commands, measurements and run logs.

| Finding or check | Observed result |
| --- | --- |
| Firefox desktop identity wrap | At 1440 px, the header had 857.10 px available for the identity link, but Firefox left its name text only 139.38 px of the 165.78 px it needed. The icon used a 26.4 px flex basis without an explicit inline width. Applying explicit width in a browser-only probe increased the link width by 26.4 px and reduced the name from two lines to one. The [original Firefox header](evidence/phase6/header-before/screenshots/firefox-en-1440.png) and [corrected header](evidence/phase6/header-after/screenshots/firefox-en-1440.png) show the change. |
| Header, palette and grading markers | The before and after probes each measured 30 browser, width and locale combinations. The corrected header used one name line at 768, 1024 and 1440 px in both engines. No horizontal overflow occurred at any checked width. The square icon, palette and exact grading markers were preserved. |
| D-01 and keyboard | All 12 existing mobile configurations and both synthetic wide-label checks passed. The Russian Privacy link stayed intact, and the same run verified visible focus and keyboard activation. |
| Language error handling | The catch now covers fetch, JSON parsing and validation. The existing failure, retry, no-JavaScript and overlapping-selection cases passed in both engines. DOM updates still use validated text values. |
| Catalog audit | English, Kazakh and Russian each had 62 expected nonempty strings with no duplicate keys. Repeated strings such as a navigation label and its destination heading keep separate keys because their contexts can differ. The wording proposal awaited student approval at the time. |
| Full regression | All 20 local cases passed in Chromium 158.0.8127.108 and Firefox 159.0. The GitHub navigation was executed as an ungraded external observation. Cold load measured 24,620 bytes in both browsers. |

At the end of Phase 6, hosted HTTPS, the tagged release, the independent-user session, the native email draft and student approval of wording were pending. The [deployment preflight history](06_deployment.md#command-line-preflight-history) records local DNS resolution and the failed curl probe. The [hosted verification](#hosted-verification-on-2026-12-06) records later observations.

## Phase 5 navigation correction

### D-01 root cause and change

At 320 px, the narrow navigation used two equal grid tracks across a 280 px container with a 7.2 px gap. Chromium measured the Privacy track at 136.41 px and Firefox at 136.40 px. The Russian label «Конфиденциальность» needed 141.47 px and 141.53 px respectively. The existing `overflow-wrap: anywhere` rule let its final letter wrap into a second line. At 375 px, each track was about 163.9 px wide, enough for the word.

The site change is limited to `src/styles.css`. At the existing 27 rem breakpoint, the navigation uses wrapping flex rows. Each item starts with a half-row minimum and can grow to its natural width, up to the full menu width. This keeps the usual two-column rhythm when links fit and lets a longer link move to a new row. A label wider than the whole menu can still wrap within it. The Russian label, other copy, colors, links and tab order retain their existing values.

### Verification and defect status

Ran on 2026-12-06 with Playwright 1.65.2, Chromium 158.0.8127.108 and Firefox 159.0 over local HTTP. The [before run](evidence/phase5/before/results.json) reproduced two lines at 320 px in both engines. In the [after run](evidence/phase5/after/results.json), each engine gave the full Russian label about 141.5 px and showed it on one line. Compare [Chromium before](evidence/phase5/before/screenshots/chromium-ru-320.png) and [after](evidence/phase5/after/screenshots/chromium-ru-320.png), or [Firefox before](evidence/phase5/before/screenshots/firefox-ru-320.png) and [after](evidence/phase5/after/screenshots/firefox-ru-320.png).

- **T-47 and T-48 passed.** Both engines tested English, Russian and Kazakh at 320 and 375 px. All 12 combinations stayed within the viewport. All current labels used one line. A synthetic label wider than the navigation remained bounded and wrapped in both engines. All 132 focus checks and 96 keyboard anchor activations passed.
- **20 of 20 local regression cases passed.** The [regression run](evidence/phase5/regression/run.log) reused the existing Phase 4 cases. All five viewport widths passed the responsive matrix. The original T-20 passed on rerun and is recorded as **T-42**. The public-profile case was executed as an ungraded external observation and has no new PASS row.
- The [CSV register](tests.csv) appends T-27 through T-48 to the original 21 rows. The Phase 4 **T-20 FAIL** and failure images remain as historical evidence. All 12 criteria retain executed mappings.
- **D-01 is resolved locally.** The previously observed Firefox desktop name wrapping remains a cosmetic difference. No new regression defects were recorded. The [five pending checks](#remaining-tests) still cover the native email draft, hosted HTTPS, the tagged release, an independent user session and student terminology review.

The [reproduction guide](evidence/phase5/README.md) links the scripts and logs. Hash checks identified `src/styles.css` as the only site file that changed and confirmed the initial prompt, first-output snapshot and earlier AI exchanges.

## Phase 4 formal test run

### Environment and methodology

The candidate was the committed brass-and-graphite site at commit `55aa9c388024ccb560d7de6740f79b4550ae6870`. The run took place on 2026-12-06 on Windows, using Python 3.14.3 for the local server, Node.js 24.13.1 and Playwright 1.65.2. The browser engines were Chromium via Chrome 158.0.8127.108 and Playwright Firefox 159.0.

The candidate ran at `http://127.0.0.1:8000/` using `python -m http.server 8000 --bind 127.0.0.1 --directory src`. Each scenario used a clean browser context. Both engines tested English, Russian and Kazakh at 320, 375, 768, 1024 and 1440 px. The 375 and 1440 px cases also exercised all eight anchors with keyboard and pointer input. The public GitHub navigation was exercised in Chromium. Network faults were injected using Playwright routes for the local translation file. Neither the candidate nor the original evidence was edited.

The [reproduction guide](evidence/phase4/README.md) records the install and test commands. [Results](evidence/phase4/run-2026-12-06/results.json) identifies the candidate and protected files by SHA-256 and contains the observations per browser. [The run log](evidence/phase4/run-2026-12-06/run.log), [browser events](evidence/phase4/run-2026-12-06/browser-events.json), and [screenshots](evidence/phase4/run-2026-12-06/screenshots/) are retained from the run.

### Results

**21 executed, 20 passed, 1 failed and 5 pending.** Counts are test IDs. A multi-browser case fails if either engine fails. The [CSV register](tests.csv) retains the 21 executed Phase 4 cases and the exact required header. The requirements register has its original headers, rows, IDs and relationships. The test register includes at least one executed mapping for each of the 12 acceptance criteria. The full mail-client, hosted and tagged-release checks still need separate evidence.

- **Responsive and navigation.** All 30 browser, width and language combinations fit without horizontal scrolling or essential text extending outside the viewport. Each browser passed 96 anchor activations. T-20 found a separate mid-word break at 320 px.
- **Language and resilience.** All three catalogs had 62 nonempty keys and the rendered text matched the active dictionary. Language, title, description, accessible labels, active state and focus passed the automated checks. A blocked catalog, malformed JSON and a missing key each left readable English in place and allowed retry. Disabling JavaScript preserved the English content and navigation. The final choice won when two language requests overlapped.
- **Accessibility.** Landmarks, heading order, visible focus and the skip link passed the tested cases. The minimum measured contrast was 6.64:1 for the selected text pairs and 3.67:1 for the selected focus and control pairs. The motion preference disabled the tested animation and transitions. The candidate uses a decorative CSS illustration and has no content images.
- **Console and network.** The 58 routine contexts recorded 392 requests and responses with zero failed requests, console warnings or errors, or uncaught page errors. The deliberate catalog block produced one failed request in each browser. Chromium also logged its expected resource error. Both browsers recovered. The five static files returned HTTP 200.
- **Size and evidence.** Cold load used 24,463 uncompressed bytes in both browsers, including the favicon and with translations fetched on demand. The suite captured 12 full-page language screenshots and two failure screenshots.

### Requirements traceability

| Criterion | Executed case IDs and outcome | Pending case |
| --- | --- | --- |
| AC-01 Language and metadata | T-01, T-02, T-03, T-21 PASS | T-25 student language review |
| AC-02 Introduction and education | T-04 PASS | |
| AC-03 Learning and interests | T-05 PASS | |
| AC-04 Projects and plans | T-06 PASS | |
| AC-05 Contact and privacy statement | T-19, T-26 PASS for the link targets, live GitHub navigation and copy | T-07 native email draft |
| AC-06 Navigation and responsiveness | T-08, T-16, T-23 PASS. T-20 FAIL at 320 px | T-15 independent user session |
| AC-07 Accessibility | T-09, T-17 PASS for the measured checks | |
| AC-08 Failure handling | T-10, T-24 PASS | |
| AC-09 Privacy | T-11 PASS for the local candidate | |
| AC-10 Hosted browser compatibility | T-18 PASS under local HTTP in both engines | T-12 deployed HTTPS verification |
| AC-11 Cold-load size | T-13 PASS | |
| AC-12 Source and preview | T-22 PASS for the candidate preview and source layout | T-14 fresh checkout of the tagged release |

### Phase 4 defects and observations

| Finding | Severity | Evidence | Proposed debugging action |
| --- | --- | --- | --- |
| **D-01.** In Russian at 320 px the header's Privacy label breaks before its final letter. The link remains operable. At 375 px it fits on one line. | Low, text readability | T-20 and the [Chromium](evidence/phase4/run-2026-12-06/screenshots/failure-T-20-chromium-ru-label-320.png) and [Firefox](evidence/phase4/run-2026-12-06/screenshots/failure-T-20-firefox-ru-label-320.png) captures | Preserve the full privacy heading. With student approval, use a shorter Russian navigation label such as «Приватность», or let that link span the row at narrow widths. Recheck all locales at 320 and 375 px. |
| The name in the header wraps to two lines in [Firefox](evidence/phase4/run-2026-12-06/screenshots/firefox-kk-1440.png) at 1440 px, while the same [Chromium view](evidence/phase4/run-2026-12-06/screenshots/chromium-kk-1440.png) uses one line. Both show the full name. | Cosmetic observation | T-23 visual evidence | If one-line desktop parity is desired, review the header identity link's intrinsic width while allowing it to wrap on small screens. |

### Translation review

Compared the English, Russian and Kazakh strings with the student-supplied Phase 3B facts and [content inventory](02_content_privacy.md). The three versions describe the two completed courses separately from learning topics, retain the four ongoing project statuses and express the future plan as an intention. No missing keys, obsolete entries, unsupported completion claims or untranslated sentences were found in the reviewed copy. Proper names and technology names remain as supplied. The table records the questions from Phase 4. T-25 records their resolution in Phase 8. [Approved terminology](02_content_privacy.md#student-approved-terminology)

| Locale and catalog key | Student verification |
| --- | --- |
| KK, `projectDuelBody` | Confirm that «арбауларды қолдануға» conveys casting spells in this game. «Сиқыр қолдану» is a plainer option. |
| KK, `projectDeadlockTitle` and `projectDeadlockBody` | Decide whether to use the same term throughout for game modding. The current title uses «модификациясы» and the description uses «моддинг». |
| KK, `projectBlenderTitle` and `projectBlenderBody` | Decide whether «3D ойын ресурстары» should also appear in the title so both lines explicitly refer to game assets. |
| RU, `projectDuelTitle` | Confirm whether «Игра о магических дуэлях» should be retained or phrased more naturally as «Игра с магическими дуэлями» while preserving the meaning. |

### Security and dependability

The local application made only same-origin GET requests before an intentional GitHub navigation. A clean session had no forms, editable fields, embedded frames, cookies, local or session storage entries, or service workers. A targeted source scan checked for the student ID and common credential markers. The site uses no authentication. The sole public web link inspected is HTTPS and the live Chromium navigation received HTTP 200. A native mail draft was not opened. The browser validated malformed and incomplete catalog scenarios without losing the English view. The original prompt, first output, earlier AI exchanges, checkpoint log and current source matched their pre-run hashes. HTTPS behavior, mixed content, hosting-specific headers and the tagged backup require release verification.

### Remaining tests

| ID | What remains | Evidence needed |
| --- | --- | --- |
| T-12 | Phase 10C verified hosted behavior after recovery. The two favicon images are pixel-identical. Verify five matching file hashes to close the binary criterion. | Matching hashes and a successful hosted matrix |
| T-14 | Start the portfolio from a fresh checkout of the submitted tag using the README command. | Tag and full commit SHA, commands and outcome |
| T-15 | Complete the [independent user checklist](evidence/phase4/independent-user-checklist.md) on a phone or at 375 px. T-90 records the completed desktop session. | Dated, anonymous mobile observations |

## Initial prototype smoke checks

Phase 3 local smoke check ran on 2026-12-06 against the initial implementation. These checks cover the local portions of the listed acceptance criteria. The release test register is reserved for executed release test cases with results and evidence.

| Command | Related criteria | Observed outcome |
| --- | --- | --- |
| `python -m http.server 8000 --bind 127.0.0.1 --directory src` and `curl.exe --fail --silent --show-error --output NUL --write-out "%{http_code} %{size_download}\n" URL` | AC-11, AC-12 (local) | Local preview started. The HTML, CSS, JavaScript, catalog and favicon each returned HTTP 200. |
| `node --check src/site.js` | AC-08, AC-12 (local) | JavaScript parsed successfully. |
| `python -X utf8 "$env:TEMP/tsis-phase3-verify.py"` | AC-01, AC-06, AC-07, AC-09, AC-11 | Temporary source check found all 58 keys in each of the three UTF-8 dictionaries, all required markers, no student ID and five byte-identical snapshot files. Seven text color pairs passed 4.5:1. The lowest was 8.41:1. The initial HTML, CSS, JavaScript and favicon totalled 23,182 bytes uncompressed. The five deployable files totalled 36,092 bytes. |
| `node "$env:TEMP/tsis-phase3-smoke.cjs"` | AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08, AC-09 (local) | A temporary headless Chrome 158.0.8127.108 check matched the localized UI text and metadata against the catalog at 375 px and 1440 px. It exercised keyboard switching, visible focus on the skip link, all eight section links and the current fragment. It observed no overflow or clipped text in the checked elements. It inspected contact destinations, the four projects, headings, image attributes and browser storage. Reduced motion removed the tested animation and transition. Blocking the catalog produced the English fallback and error message. A retry switched language, a reload restored English, and disabling JavaScript left all eight English sections readable. |

### Phase 3B regression check

Ran on 2026-12-06 against the refined portfolio.

| Command | Related criteria | Observed outcome |
| --- | --- | --- |
| `python -m http.server 8000 --bind 127.0.0.1 --directory src` and `curl.exe --fail --silent --show-error --output NUL --write-out "%{http_code} %{size_download}\n" URL` | AC-11, AC-12 (local) | The HTML, stylesheet, locale controller, translation catalog and favicon each returned HTTP 200. |
| `python -X utf8 "$env:TEMP/tsis-phase3b-verify.py"` and `node --check src/site.js` | AC-01, AC-03, AC-04, AC-06, AC-07, AC-09, AC-11 | Source checks matched 62 translation keys per language with the English HTML fallback and verified the markers, new content and absence of old site entries or the student ID. SHA-256 hashes confirmed the initial prompt, all five first-output files and earlier exchanges were intact. The eight checked text pairs were at least 6.64:1. The six checked focus and control pairs were at least 3.67:1. The bundle measured 39,702 bytes, including 24,463 bytes loaded before requesting translations. JavaScript parsed successfully. |
| `node "$env:TEMP/tsis-phase3b-smoke.cjs"` | AC-01–AC-09 (local portions) | Headless Chrome 158.0.8127.108 verified the four ongoing project entries, two confirmed courses, learning groups and selected technical tools in all three locales at 375 px and 1440 px. Tested elements had no horizontal overflow or clipping. Keyboard navigation, all eight anchors, focus, language labels, document metadata, contact link targets, reduced motion, fallback, retry and reset to English passed. The page remained readable in English with scripting disabled. |

## Manual user testing

Inspected the initial and refined English layouts in local Chrome screenshots at 375 px and 1440 px. The student's feedback below relates to the initial prototype. The independent session is tracked as T-15.

### Student prototype feedback

The student manually reviewed the initial website and supplied the corrections below on 2026-12-06. The [Phase 3B exchange](../ai/exchange-03.md) contains the full feedback. The reviewer was the student.

| Feedback from the student | Change made |
| --- | --- |
| The initial project list included inaccurate or outdated entries. The current work is Survival Game, Magic Duel Game, Deadlock Mod Project and Blender Asset Collection. | Replaced all four original entries. Each new project has a work-in-progress label and its supplied description. |
| Keep the university, programme and school. The student confirmed completing Blender and 3D modelling and English language courses. | Added both titles under Completed additional courses. |
| Keep programming and algorithms and data structures. Replace databases, networking and web development with 3D modelling, game design and game development. | Renamed the learning section and placed the three replacement topics under Independent study. |
| The portfolio should emphasize games, 3D art and software engineering, with an antique-brass visual identity. | Refocused the introduction, interests, plans and metadata. Spotlighted four previously confirmed tools and applied the brass-and-graphite palette to the site and icon. |

## Defects and corrections

During Phase 3, headless Chrome needed to run outside the workspace sandbox for its renderer to start. The smoke script was corrected to compare the document width against the content viewport excluding its scrollbar, and to send the text associated with the Enter keystroke. Phase 3B reused these corrections and checked the refined content while preserving the original snapshot.

## Initial prototype privacy and failure checks

The local scope check verified the displayed email and GitHub targets and the absence of forms and client-side persistence. At that stage only the link targets were checked. The portfolio uses no authentication. The blocked-catalog check exercised the retry path. The Phase 4 results above supersede the local browser and catalog checks. Preserve the [first implementation](evidence/first-output/) for comparison when testing the release.
