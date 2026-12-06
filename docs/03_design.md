# Design

## Sitemap and wireframes

The browser opens one page at `/`. All eight sections are in the same document. Header links use fragment URLs and the language controls apply to the whole page. The wireframes show the same reading order at both widths.

- [Sitemap](diagrams/sitemap.mmd)
- [Desktop wireframe](diagrams/wireframe-desktop.md)
- [Mobile wireframe](diagrams/wireframe-mobile.md)

## UML diagrams

The [use-case diagram](diagrams/use-case.mmd) shows what a visitor can do inside the portfolio and which interactions hand off to an external service. The [component diagram](diagrams/components.mmd) shows the files served by InfinityFree and their relationships in the browser. Edit the Mermaid source as the design evolves.

## Architecture and page structure

| File | Responsibility |
| --- | --- |
| `src/index.html` | UTF-8 semantic HTML with viewport metadata, a descriptive title and description, a skip link, a header with navigation and language controls, seven sections in `main` and the privacy section in the footer. Includes complete English copy as the initial and no-script view. |
| `src/styles.css` | Fluid spacing, system typography, visible focus and an antique-brass and graphite palette. Original geometric plates use solid fills and thin strokes. Related sections share rows on wide screens and stack on mobile. Reduced-motion preferences disable animation and transitions. |
| `src/site.js` | Validate the selected locale and translation catalog, update the document and its metadata, and report load or validation errors. |
| `src/translations.json` | UTF-8 plain-text dictionaries for `kk`, `ru` and `en`, with matching keys. Content follows the student-approved inventory. |
| `src/favicon.png` | A small brass-and-graphite tab icon based on the header mark. |

The stylesheet, script, locale catalog and favicon use relative same-origin URLs. The browser handles navigation and rendering. InfinityFree will serve the files from `htdocs`. The hero illustration uses CSS shapes hidden from assistive technology. A later content image requires appropriate localized alternative text and an `alt` attribute.

The introduction and metadata emphasize game development and 3D art. Education lists the two confirmed additional courses below the university and school entries. Academic topics and independent study have separate headings under Learning. Projects use four entries with the same localized work-in-progress label and a student-supplied description for each.

## Navigation

| Header link | Target ID | Required content marker |
| --- | --- | --- |
| About | `#intro` | `data-section="intro"` |
| Education | `#education` | `data-section="education"` |
| Learning | `#subjects` | `data-section="subjects"` |
| Interests | `#activities` | `data-section="activities"` |
| Projects | `#projects` | `data-section="projects"` |
| Plans | `#plans` | `data-section="plans"` |
| Contact | `#contact` | `data-section="contact"` |
| Privacy | `#privacy` | `data-section="privacy"` |

Use native anchors with descriptive localized labels. Put a keyboard-visible skip link first in the focus order and give each section a heading. The header wraps as needed and stays in normal document flow so it does not cover fragment targets. Navigation entries can grow to their intrinsic width and move to another row when they need more room. At 375 px the same links occupy multiple rows and all content is in one column. The [Phase 8 browser sweep](evidence/phase8/targeted/results.json) checks all labels at every integer width from 320 to 1440 px.

The identity mark has an explicit inline size and a square aspect ratio. Its width therefore contributes to the link's intrinsic size in both browser engines. The name can still wrap when space is limited. The geometric plate uses the shared brass accent token for its outline.

## Language switching

| Locale | Visible button label | Required button marker | HTML language |
| --- | --- | --- | --- |
| Kazakh | Қазақша | `data-testid="lang-kk"` | `kk` |
| Russian | Русский | `data-testid="lang-ru"` | `ru` |
| English | English | `data-testid="lang-en"` | `en` |

Keep the three native buttons visible at both sizes. The submission guide requires `data-testid="menu"` only if language controls are put inside a mobile menu. This design uses a wrapping header with direct controls.

1. Start with complete English HTML and `<html lang="en">`. Enable the language buttons when the script has bound their controls, and expose the active choice through `aria-pressed`. Mark each language-name label with its own `lang` value.
2. On selection, allow only `kk`, `ru` and `en`. Load the local catalog on demand and reuse a successful load in memory. While the shared request is in progress, announce loading in the current locale and keep its content and selected state. The latest selection wins. Reselecting the active locale cancels the pending switch and a successful catalog can still be reused.
3. Update plain-text content, navigation labels, headings, accessible UI labels, status messages, the page title, description and HTML language together. Keep fragment targets, link destinations and button test IDs stable. Update existing DOM nodes so focus remains on the activated button and the visitor stays in the same section.
4. An eight-second deadline covers the response headers and body. Validate the keys in all three dictionaries before applying a switch. On timeout, download, parsing or validation failure, retain the current complete locale and report the error through the accessible status region. Repeat the requested locale selection to retry. If scripting is unavailable, the English content, section links and contact links remain usable.

The three dictionaries share one content structure and contain text values. Keep the locale keys and DOM bindings in sync. Review the English dictionary alongside the English HTML baseline whenever copy changes.

## Storage

The published HTML, CSS, JavaScript and three-language catalog are static files. Keep the current language and loaded catalog in browser memory for that page load. The fragment identifies the current section. A reload restores English and follows any existing fragment. Application code uses no database, account, form endpoint, cookies, Web Storage or analytics. Provider-level request handling is subject to the provider's policies. The tagged source is the release backup.

## Design decisions and trade-offs

| Decision | Benefit | Trade-off and response |
| --- | --- | --- |
| One semantic HTML page with fragment links | Visitors can link to specific sections and browse with ordinary navigation. Mobile and desktop share a single reading order and set of section markers. | All content loads together and there is one main URL for search indexing. Keep the page concise and apply the first-load size budget. |
| English HTML fallback with separate locale JSON | The page stays readable without scripts, and the three translations can be reviewed together. | English copy exists in HTML and the dictionary, and changing to Kazakh or Russian requires JavaScript and a successful load. Keep the two English copies in sync and test failed loads. |
| Language preference lasts for one page load | The site avoids persistent identifiers and storage access. | A returning visitor has to select a preferred language again. Keep all three buttons visible at the top on mobile and desktop. |
| Antique brass as an accent on graphite | Brass identifies selected language controls, project status and subsection labels. The existing illustration and favicon use the same palette. | A muted border is suitable for decorative rules. Use a lighter border for controls and a separate focus color. Keep long-form text cream or muted neutral. |
| Separate confirmed course completion from areas of study | Readers can distinguish the two completed additional courses from academic and independent learning topics. | The learning section gains a second subheading. Use compact definition lists so all topics stay readable on mobile. |

## Reused components

Use original styling and scripting with native controls and a shared section structure across all locales. Reuse typography, spacing and section styles inside the project. The [license register](../LICENSES.md) records the current assets and permission status.

## InfinityFree implementation and deployment plan

1. Preview the implementation with `python -m http.server 8000 --directory src` at `http://localhost:8000/`. Review the three language versions with the student using [the inventory](02_content_privacy.md). Local preview uses loopback HTTP.
2. In [the acceptance-test plan](01_requirements.md#acceptance-test-plan), run the local checks, capture real defects and verify corrections. Confirm the release bundle contains deployable site files only.
3. Use a free InfinityFree subdomain without the student ID. Upload the contents of `src/` directly to that subdomain's `htdocs` using File Manager. Keep the private references, documents, AI evidence and submission metadata outside the web root. Verify HTTPS on the chosen subdomain before publishing the URL. [InfinityFree upload guidance](https://forum.infinityfree.com/t/why-are-my-files-deleted-after-uploading-them/49310/), [InfinityFree subdomain HTTPS guidance](https://forum.infinityfree.com/t/changes-to-ssl-for-free-subdomains/110169).
4. Run the hosted tests in a real browser, including all three languages, desktop and mobile widths, controls, fragment links, assets, Kazakh and Cyrillic glyphs, essential link destinations and mixed content. If uploading causes a regression, restore the last verified source bundle and verify again.
5. Record the public URL, commit, launch date, screenshots, test results and limitations. Tag the tested source after the repository and metadata are ready. Update the assignment submission package per the [release requirements](01_requirements.md#release-evidence).
