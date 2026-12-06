# Testing, security and quality

## Automated checks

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

Inspected the initial and refined English layouts in local Chrome screenshots at 375 px and 1440 px. An independent user test and student review of the revised translations remain pending.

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

## HTTPS, input validation, secrets, authentication, failure handling, backup

The local scope check verified the displayed email and GitHub targets and the absence of forms and client-side persistence. The email client handoff and live GitHub destination still need verification. The portfolio uses no authentication. The blocked-catalog check exercised the retry path. Invalid-catalog injection, Firefox compatibility, hosted HTTPS and a fresh checkout of the release tag are pending. Preserve the [first implementation](evidence/first-output/) for comparison when testing the release.
