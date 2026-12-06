"""Create the editable print source for the TSIS report."""
from collections import Counter
from html import escape
import json
import sys

from common import META, SITE, REPO, artifact, diagram, figure, read, rows, sheet, table

tests = rows("docs/tests.csv")
counts = Counter(row["result"] for row in tests)
requirements = rows("docs/requirements.csv")
criteria = [row for row in requirements if row["type"] == "AC"]
types = Counter(row["type"] for row in requirements)
catalog = json.loads(read("src/translations.json"))
run = json.loads(read("docs/evidence/phase10c/hosted/results.json"))
hosted = [f for f in run["engines"][0]["files"] if not f.get("cacheBusted") and f["request"] != "/"]
manifest = {row["path"].split("/")[-1]: row for row in json.loads(
    read("docs/evidence/phase8/deployment-manifest.json"))["files"]}
phase9 = "docs/evidence/phase9/screenshots"
pages = []

pages.append(sheet("KBTU / Software Engineering / TSIS #01", "Trilingual portfolio", f"""
<p class="sub">Requirements, implementation, verification and deployment report</p>
<p><b>{escape(META["full_name"])}</b><br>Kazakh-British Technical University · Information Systems<br>
Student ID {escape(META["student_id"])} · Group {escape(META["group"])}<br>Evidence date 2026-12-06</p>
<p><a href="{SITE}">{SITE}</a><br><a href="{REPO}">{REPO}</a></p>
{figure(phase9 + "/chromium-en-1440.png", "Hosted portfolio in Chromium at 1440 px. Phase 9 header and introduction crop.", 710)}
<div class="card"><p><b>Release status</b></p>
<p>After the student restored index.html, Chromium and Firefox passed all 36 hosted language and viewport combinations over trusted HTTPS. Four files match the manifest. The favicon has identical pixels and different PNG bytes. T-12 remains pending.</p></div>
<p>The project presents education, independent learning and game-development projects in English, Russian and Kazakh. Visitors can use the single-page portfolio without an account or a server application.</p>
""", "submission.json · docs/01_requirements.md · docs/06_deployment.md · docs/evidence/phase10c/hosted/results.json", cover=True))

pages.append(sheet("01 / Requirements and delivery", "Scope, requirements and backlog", f"""
<p><b>Audience and goals.</b> Teachers can review the academic portfolio, classmates can find learning and projects, and collaborators can reach the student through approved contact routes. The project fits a free HTTPS host, mobile screens and course-prescribed browser markers.</p>
<p>The register has {types['FR']} functional requirements, {types['NFR']} nonfunctional requirements, {types['US']} user stories and {types['AC']} Given/When/Then criteria. The working CSV keeps each requirement, priority, iteration and parent relationship.</p>
{table(["Requirement IDs", "Scope"], [
    ("FR-01", "Switch between English, Russian and Kazakh, including UI copy and localized metadata."),
    ("FR-02 to FR-06", "Present identity and education, academic and independent learning, interests, projects and future plans."),
    ("FR-07 and FR-08", "Provide approved contact routes and privacy information. Keep all eight sections reachable by anchor."),
    ("NFR-01 to NFR-03", "Support narrow and wide layouts, visible keyboard focus, readable text and stable navigation."),
    ("NFR-04 and NFR-05", "Minimize personal data, avoid application tracking, validate locale data and require HTTPS."),
    ("NFR-06 and NFR-07", "Keep initial load below 500,000 bytes. Separate HTML, CSS, JavaScript and localization data."),
], tight=True)}
<h3>Prioritized delivery in two iterations</h3>
{table(["Iteration", "Backlog and observed output"], [
    ("1 • Baseline and prototype", "Set content boundaries and acceptance criteria, sketch navigation and components, capture the exact initial prompt, then preserve the first usable implementation."),
    ("2 • Refine and verify", "Apply student content and visual feedback, test and correct responsive layout, review implementation, freeze the catalog and deploy for hosted verification."),
], tight=True)}
<p>Deferred scope covers accounts, analytics, a contact form and private material. Free hosting remains a delivery constraint.</p>
""", "docs/01_requirements.md · docs/requirements.csv · docs/evidence/initial-prompt.md · docs/evidence/first-output/"))

section_items = [
    ("intro", "navIntro", "Name, field and short portfolio introduction"),
    ("education", "navEducation", "KBTU, Information Systems, School No. 32 and additional courses"),
    ("subjects", "navSubjects", "Academic topics and independent study"),
    ("activities", "navActivities", "Game development, 3D work, interests and tools"),
    ("projects", "navProjects", "Four work-in-progress projects"),
    ("plans", "navPlans", "Future learning, portfolio and project plans"),
    ("contact", "navContact", "Public university email and GitHub profile"),
    ("privacy", "navPrivacy", "Application data handling and external-contact privacy"),
]
pages.append(sheet("02 / Content, privacy and ethics", "Content and data boundaries", f"""
<p>The locales share the same eight sections. The student approved the project descriptions and specific Russian and Kazakh terminology before the catalog was frozen.</p>
{table(["Section", "English", "Russian", "Kazakh", "Public content"], [
    (name, catalog["en"][key], catalog["ru"][key], catalog["kk"][key], summary)
    for name, key, summary in section_items
], tight=True)}
{table(["Risk", "Control"], [
    ("Oversharing and consent", "Keep home address, phone, grades, private documents and private photos outside the site. The student ID is submission metadata only."),
    ("False claims and bias", "Use approved facts. Separate completed courses from ongoing work and academic material from independent study."),
    ("Copyright", "Use original layout and CSS artwork. Record sources and licenses. Obtain permission before publishing another person's material."),
    ("Account security and visitors", "The application uses no login, forms, tracking or persistent locale storage. External contact services and the hosting provider can handle data separately."),
], tight=True)}
<p>The public contact methods are a direct university mailto link and a GitHub profile. The hosting protection bootstrap was observed separately from the application.</p>
""", "docs/02_content_privacy.md · LICENSES.md · src/translations.json · docs/evidence/phase9/results.json"))

pages.append(sheet("03 / Software design", "Components and locale flow", """
<p>InfinityFree serves five static files from <code>htdocs</code>. Semantic HTML includes English content and navigation. CSS defines layout and focus, JavaScript controls locale changes, JSON supplies localized copy, and the PNG supplies the favicon.</p>
""" + diagram("components", "Component diagram rendered from the editable Mermaid source.") + """
<h3>Language switching</h3>
<ol><li>Activate one of the three marked language buttons. The browser keeps the current locale while requesting the catalog.</li>
<li>Validate every required key in each dictionary. A successful response is reused in memory. The latest selection wins.</li>
<li>Update text, metadata, accessible labels, HTML language and pressed state. Keep the fragment and focus.</li>
<li>On failure or timeout, retain readable content and announce retry. Reload starts in English.</li></ol>
<p>The catalog fetch has an eight-second deadline. Browser memory holds the selected locale for the current page load.</p>
""", "docs/03_design.md · docs/diagrams/components.mmd · src/site.js"))

pages.append(sheet("04 / Software design", "Navigation and visitor use cases",
    diagram("sitemap", "Sitemap rendered from the editable source. The section markers match the anchors.")
    + diagram("use-case", "Use-case diagram rendered from the editable source.")
    + "<p>Direct language controls stay visible on mobile. Navigation items wrap onto a new row when space is limited. The tab order follows the document, and a skip link leads to the main content.</p>",
    "docs/03_design.md · docs/diagrams/sitemap.mmd · docs/diagrams/use-case.mmd"))

fence = chr(96) * 3
desktop = read("docs/diagrams/wireframe-desktop.md").split(fence + "text\n")[1].split(fence)[0].strip()
mobile = read("docs/diagrams/wireframe-mobile.md").split(fence + "text\n")[1].split(fence)[0].strip()
pages.append(sheet("05 / Software design", "Wireframes and design trade-offs", f"""
<div class="wire-pair">
<div><h3>Desktop wireframe</h3><pre class="wire">{escape(desktop)}</pre></div>
<div><h3>Mobile wireframe</h3><pre class="wire">{escape(mobile)}</pre></div>
</div>
{table(["Decision", "Trade-off"], [
    ("Single semantic page", "Fragment links allow direct navigation. A single document limits independent page indexing."),
    ("English HTML and separate locale JSON", "Readable fallback works without JavaScript. English HTML and catalog values must stay aligned."),
    ("In-memory locale", "Avoids persistent preference storage. Visitors select their preferred language again after reload."),
    ("Graphite and antique brass", "The accent identifies controls and status. Text and focus indicators use separate colors checked by the local suite."),
], tight=True)}
""", "docs/03_design.md · docs/diagrams/wireframe-desktop.md · docs/diagrams/wireframe-mobile.md"))

pages.append(sheet("06 / Implementation and quality", "Prototype changes and defects", f"""
<p>ChatGPT and Codex generated the first usable version from the requirements and design. The exact prompt and five original files are preserved. The student later refined project content and chose brass and graphite.</p>
{table(["Finding", "Correction", "Observed check"], [
    ("D-01 / Russian Privacy label split at 320 px", "Let longer links move to a new row at narrow widths.", "Phase 4 T-20 failure preserved. Phase 5 retest passed at 320 and 375 px."),
    ("R-05 / Intermediate widths still split labels", "Use intrinsic link width across mobile breakpoints.", "Phase 8 passed 6,726 viewport combinations. Phase 9 passed 36 hosted combinations."),
    ("R-06 / Catalog request could stall", "Limit headers and body to eight seconds. Announce loading and retry and preserve latest selection.", "Four stalls retried successfully. Four overlap or cancellation cases passed."),
    ("R-07 / Project terminology", "Apply approved Russian and Kazakh wording.", "The 63 keys per locale and rendered wording passed locally and on the host."),
    ("R-08 / Historical test verification", "Read immutable Git snapshots with the original verification scripts.", "Both archive verifiers passed. Initial output and transcripts were preserved."),
], tight=True)}
<div class="two">
{figure("docs/evidence/phase7b/targeted/screenshots/chromium-loading.png", "Loading feedback recorded in Chromium.", max_height=205)}
{figure("docs/evidence/phase7b/targeted/screenshots/firefox-timeout.png", "Timeout and retry feedback recorded in Firefox.", max_height=205)}
</div>
<p>The deployed implementation uses local resources and no runtime packages. Test tools run outside the website.</p>
""", "ai/exchange-02.md through ai/exchange-10.md · docs/evidence/phase5/ · docs/evidence/phase7b/ · docs/evidence/phase8/history.log"))

latest = {
    "AC-01": ("Language, metadata and focus", "T-25, T-74, T-83 PASS"),
    "AC-02": ("Introduction and education", "T-61 PASS"),
    "AC-03": ("Learning and interests", "T-62 PASS"),
    "AC-04": ("Projects and plans", "T-63 PASS"),
    "AC-05": ("Contact and privacy", "T-86 PASS for links and copy. T-07 PASS for the native draft."),
    "AC-06": ("Navigation and responsive use", "T-84, T-90, T-92 PASS. T-15 independent mobile check pending."),
    "AC-07": ("Keyboard and accessibility", "T-65, T-70, T-85 PASS"),
    "AC-08": ("Locale failure and retry", "T-66, T-79 and T-80 PASS"),
    "AC-09": ("Privacy and storage", "T-67 and T-87 PASS"),
    "AC-10": ("Hosted HTTPS and compatibility", "T-89, T-91 historical FAIL. T-93 recovery PASS. T-94 parity FAIL. T-95 pixels PASS."),
    "AC-11": ("Cold-load size", "T-68 PASS at 25,261 bytes"),
    "AC-12": ("Preview and separate source", "T-75 PASS locally. T-14 tagged checkout pending."),
}
pages.append(sheet("07 / Testing and traceability", "Acceptance criteria and evidence", f"""
<div class="card"><p><b>{len(tests)} executed test-register rows</b><br>{counts["PASS"]} PASS and {counts["FAIL"]} FAIL. Historical failures stay in the register. The 12 acceptance criteria are requirements and may map to multiple test rows.</p></div>
{table(["Criterion / story", "Feature", "Recorded evidence"], [
    (f'{row["id"]} / {row["parent"]}', *latest[row["id"]]) for row in criteria
], tight=True)}
<p><b>Automation counts.</b> All 20 Phase 8 local regression cases passed. The responsive sweep covered 6,726 browser × language × width combinations. Phase 9 covered 36 hosted combinations, 96 pointer actions and 96 keyboard anchor activations. These measurements support the named test cases.</p>
<p><b>Diagnostics.</b> Phase 9 found no routine application errors or mixed-content requests. Firefox's 304 revalidation was verified with a separate no-store response. The provider bootstrap generated its own quirks-mode warning.</p>
""", "docs/requirements.csv · docs/tests.csv · docs/04_testing.md · docs/evidence/phase8/ · docs/evidence/phase9/"))

pages.append(sheet("08 / Agentic review", "Student decisions and verification", table(
    ["ID", "Decision", "Student disposition and evidence"], [
        ("R-01", "Accepted", "Verify HTTPS and matching release files. The restored site passed the Phase 10C browser matrix. The favicon pixel check passed. Binary parity remains open."),
        ("R-02", "Accepted", "Record metadata and tag the graded commit. The formal tag and tagged checkout remain open."),
        ("R-03", "Accepted", "All five files are present and the approved reflection is included. Final release metadata remains open."),
        ("R-04", "Accepted", "The student confirmed the native draft recipient. An independent participant completed the desktop tasks. The separate mobile session remains open."),
        ("R-05", "Accepted", "Avoid broken labels at intermediate widths. Local and hosted layout checks passed."),
        ("R-06", "Accepted", "Handle slow requests, failures and retry. Both engines passed the stall, retry and overlap tests."),
        ("R-07", "Accepted", "Apply approved Russian and Kazakh wording. The frozen catalog and live rendered wording passed."),
        ("R-08", "Corrected", "Use immutable Git snapshots with the original verification scripts. Both archive checks passed."),
        ("R-09", "Rejected", "The existing no-script English fallback covers the agreed scope. Both browser fallback checks passed."),
    ], tight=True)
    + "<p>Ten genuine exchanges cover planning, implementation, testing, debugging, refactoring and review. The AI evidence PDF preserves the prompts, responses and verification notes.</p>",
    "docs/05_ai_review.md · ai/exchange-01.md through ai/exchange-10.md · docs/evidence/phase8/history.log"))

pages.append(sheet("09 / Deployment", "Hosted verification and release state", f"""
<p>The deployment target is InfinityFree <code>htdocs</code>. In Phase 10C, Chromium and Firefox reached <a href="{SITE}">{SITE}</a> with certificate checking enabled. Both returned HTTP 200 for all five requests. The table shows the direct file responses, confirmed with cache-busted requests.</p>
{table(["File", "Expected bytes", "Hosted bytes", "SHA-256 match"], [
    (item["name"], manifest[item["name"]]["bytes"], item["observedBytes"], "Yes" if item["matches"] else "No") for item in hosted
], tight=True)}
<p class="hash"><b>Expected favicon SHA-256</b> <code>{manifest["favicon.png"]["sha256"]}</code><br>
<b>Observed favicon SHA-256</b> <code>{next(item["observedSha256"] for item in hosted if item["name"] == "favicon.png")}</code></p>
<p>Phase 10B reached a provider 403. The student restored index.html. Both browsers now load the homepage and direct HTML. The 304-byte hosted favicon and 220-byte frozen PNG decode to identical 32 × 32 RGBA images, with zero differing pixels.</p>
<div class="two">
{figure("docs/evidence/deployment/Снимок экрана 2026-12-06 125743.png", "Student Chrome capture showing a secure connection.", max_height=177)}
{figure("docs/evidence/deployment/Снимок экрана 2026-12-06 125755.png", "Recorded ZeroSSL certificate details in Chrome.", max_height=177)}
</div>
<div class="card"><p><b>Open release work</b></p><p>T-12 still requires identical file bytes. T-15 needs the independent mobile session. T-14 needs a fresh checkout of the final tag and the graded commit SHA.</p></div>
""", "docs/06_deployment.md · docs/evidence/phase8/deployment-manifest.json · docs/evidence/phase10c/hosted/results.json · docs/evidence/phase10c/pixels.json"))

pages.append(sheet("10 / Deployment exhibits", "Desktop and mobile evidence", f"""
<p>Phase 9 captured 12 full-page renders across both browsers, all three locales and desktop and mobile sizes. These crops show the localized headers and main layouts. The full images are in the repository.</p>
<div class="pair">
{figure(phase9 + "/chromium-ru-1440.png", "Chromium, Russian, 1440 px. Header and hero crop.", 710, 430)}
{figure(phase9 + "/firefox-kk-375.png", "Firefox, Kazakh, 375 px. Header and hero crop.", 746, 430)}
</div>
<p>All eight anchors worked by pointer and keyboard. The student confirmed the native draft recipient and closed the draft unsent. An independent participant opened the English site in a normal laptop window, found Education, switched languages and reached Contact. The student relayed the participant’s feedback as “the site works and opens”. The independent mobile check remains open.</p>
<p><b>Student mobile capture.</b> The Chrome toolbar shows 400 × 858 px. The English Education and learning sections have consistent margins and readable line wrapping. T-92 records the visible excerpt. T-15 still requires an independent participant at the planned width or on a phone.</p>
""", "docs/evidence/phase9/screenshots/ · docs/evidence/phase10b/chrome-en-400x858.png · docs/04_testing.md"))

reflection = read("docs/07_reflection.md").strip().split("\n\n")
assert reflection[0] == "# Reflection"
sections = []
for block in reflection[1:]:
    if block.startswith("## "):
        sections.append((block[3:], []))
    else:
        sections[-1][1].append(block)
assert len(sections) == 4
for start in (0, 2):
    body = "".join(
        "<h3>" + escape(title) + "</h3>"
        + "".join("<p>" + escape(paragraph) + "</p>" for paragraph in paragraphs)
        for title, paragraphs in sections[start:start + 2]
    )
    if start == 2:
        body += "<h3>Supervision record</h3><p>The repository has five checkpoint headings. No dated teacher observations have been supplied.</p>"
    pages.append(sheet("11 / Student reflection", "Reflection" if start == 0 else "Reflection (continued)",
                       body, "docs/07_reflection.md" + (" · docs/08_checkpoints.md" if start else "")))

artifact(sys.argv[1], "TSIS #01 — Trilingual portfolio report", "".join(pages), """
.wire-pair {display:grid;grid-template-columns:2.3fr 1fr;gap:12px}
.wire-pair .wire {font-size:6.9pt;line-height:1.18;padding:7px}
""")
