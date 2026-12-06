"use strict";

const fs = require("node:fs");
const path = require("node:path");
const PptxGenJS = require(process.env.TSIS_PPTXGENJS || "pptxgenjs");

const [assets, output] = process.argv.slice(2).map((file) => path.resolve(file));
const stats = JSON.parse(fs.readFileSync(path.join(assets, "stats.json"), "utf8"));
const pptx = new PptxGenJS();
const C = { bg: "181917", brass: "C6A46A", ivory: "EEE8DB", muted: "B5B0A6", rule: "66583E", panel: "23241F" };
const font = "Segoe UI";
const site = "https://imnotakomkommer.gamer.free/";
pptx.layout = "LAYOUT_WIDE";
pptx.author = "Yegor Gorokvodatskiy";
pptx.title = "Trilingual portfolio";
pptx.subject = "TSIS #01 Software Engineering";
pptx.theme = { headFontFace: font, bodyFontFace: font, lang: "en-US" };

function text(slide, value, x, y, w, h, options = {}) {
  slide.addText(value, {
    objectName: options.objectName || "Text", x, y, w, h,
    margin: 0, fontFace: font, fontSize: 19, color: C.ivory, valign: "mid",
    lang: "en-US", ...options,
  });
}

function rule(slide, x, y, w) {
  slide.addShape(pptx.ShapeType.line, {
    x, y, w, h: 0, line: { color: C.rule, width: 0.9 },
  });
}

function picture(slide, name, x, y, w, h, altText) {
  const file = path.join(assets, name + ".png");
  const png = fs.readFileSync(file);
  const imageWidth = png.readUInt32BE(16);
  const imageHeight = png.readUInt32BE(20);
  const scale = Math.min(w / imageWidth, h / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  slide.addImage({ path: file, x: x + (w - width) / 2, y: y + (h - height) / 2, w: width, h: height, altText });
}

function newSlide(title) {
  const slide = pptx.addSlide();
  slide.background = { color: C.bg };
  if (title) text(slide, title, 0.7, 0.51, 11.9, 0.63, { fontSize: 34, bold: true, objectName: "Title" });
  return slide;
}

function label(slide, value, x, y, w) {
  text(slide, value, x, y, w, 0.31, { fontSize: 15, color: C.brass, bold: true, objectName: "Panel heading" });
}

function cue(slide, seconds, notes, sources) {
  slide.addNotes([
    "Notes (" + seconds + " seconds)",
    ...notes,
    "",
    "Sources",
    ...sources.map((source) => "[" + source + "]"),
  ].join("\n"));
}

function item(slide, title, detail, x, y, width) {
  label(slide, title, x, y, width);
  text(slide, detail, x, y + 0.42, width, 0.7, { fontSize: 18, color: C.ivory, valign: "top" });
}

{
  const slide = newSlide();
  picture(slide, "geometry", 6.05, 0.53, 6.88, 6.4, "Geometric artwork from the hosted portfolio");
  label(slide, "KBTU SOFTWARE ENGINEERING  /  TSIS #01", 0.78, 1.18, 5.05);
  text(slide, "Trilingual\nportfolio", 0.77, 1.76, 5.2, 2.4, { fontSize: 56, bold: true, objectName: "Title" });
  rule(slide, 0.79, 4.37, 4.35);
  text(slide, "Yegor Gorokvodatskiy", 0.79, 4.62, 5.1, 0.38, { fontSize: 21, bold: true });
  text(slide, "Information Systems  ·  Tue, 13 - 16", 0.79, 5.07, 5.2, 0.38, { color: C.muted, fontSize: 15 });
  cue(slide, 25, ["Introduce the portfolio, the engineering focus and the three visitors' language choices."],
    ["submission.json", "docs/evidence/phase9/screenshots/chromium-en-1440.png"]);
}

{
  const slide = newSlide("One portfolio, three languages");
  item(slide, "Problem", "Make education, ongoing game projects and contact information easy to find from a phone.", 0.74, 1.56, 8);
  item(slide, "Scope", "Eight linked sections, direct language buttons, localized metadata and keyboard navigation.", 0.74, 3.06, 8);
  item(slide, "Privacy", "Publish approved academic and project facts with university email and a public GitHub profile.", 0.74, 4.56, 8);
  text(slide, "8 functional requirements · 7 nonfunctional requirements · 6 user stories", 0.74, 6.65, 9, 0.33,
    { color: C.muted, fontSize: 14 });
  picture(slide, "mobile", 9.47, 1.39, 2.93, 5.25, "Hosted Kazakh mobile view at 375 pixels");
  cue(slide, 35, ["Explain that the English, Russian and Kazakh versions keep the same section order. Point out the visible native language buttons."],
    ["docs/01_requirements.md", "docs/requirements.csv", "docs/02_content_privacy.md", "docs/evidence/phase9/screenshots/firefox-kk-375.png"]);
}

{
  const slide = newSlide("Five files, one static site");
  label(slide, "INFINITYFREE / HTDOCS", 0.78, 1.55, 4.3);
  label(slide, "VISITOR'S BROWSER", 7.0, 1.55, 4.7);
  const nodes = [
    ["HTML + CSS", "English page and responsive layout", "Semantic content and controls"],
    ["JavaScript + JSON", "Locale state and three dictionaries", "Language, labels and metadata"],
    ["PNG", "Local favicon", "Browser tab icon"],
  ];
  nodes.forEach(([title, detail, target], index) => {
    const y = 2.02 + index * 1.22;
    slide.addShape(pptx.ShapeType.rect, { x: 0.78, y, w: 4.5, h: 0.96,
      line: { color: C.rule, width: 0.8 }, fill: { color: C.panel } });
    text(slide, title, 1.0, y + 0.13, 4.02, 0.28, { bold: true, fontSize: 18 });
    text(slide, detail, 1.0, y + 0.52, 4.02, 0.24, { color: C.muted, fontSize: 13 });
    slide.addShape(pptx.ShapeType.line, { x: 5.5, y: y + 0.48, w: 1.16, h: 0,
      line: { color: C.brass, width: 1.4, endArrowType: "triangle" } });
    slide.addShape(pptx.ShapeType.rect, { x: 7.0, y, w: 5.34, h: 0.96,
      line: { color: C.rule, width: 0.8 }, fill: { color: C.panel } });
    text(slide, target, 7.23, y + 0.25, 4.88, 0.46, { fontSize: 18 });
  });
  text(slide, "English HTML fallback · in-memory language choice · eight-second catalog timeout", 0.78, 6.51, 11.88, 0.42,
    { color: C.muted, fontSize: 16 });
  cue(slide, 45, ["Walk through the component relationships. Explain that the catalog is fetched on demand and a language switch keeps the current section and focus."],
    ["docs/diagrams/components.mmd (editable adaptation shown)", "docs/03_design.md", "src/site.js"]);
}

{
  const slide = newSlide("From prototype to final design");
  label(slide, "FIRST USABLE PROTOTYPE", 0.74, 1.55, 5.73);
  label(slide, "REFINED HOSTED PORTFOLIO", 6.87, 1.55, 5.72);
  picture(slide, "prototype", 0.74, 2.0, 5.73, 3.05, "Original green and graphite portfolio under local Chrome");
  picture(slide, "refined", 6.87, 2.0, 5.72, 3.05, "Final graphite and brass portfolio on the host");
  text(slide, "Iteration 1 established the layout and three-language switching.", 0.74, 5.3, 5.7, 0.74, { fontSize: 19 });
  text(slide, "Iteration 2 refined project copy, the palette and responsive use.", 6.87, 5.3, 5.7, 0.74, { fontSize: 19 });
  text(slide, "Ten recorded exchanges preserve prompts, responses, review and results.", 0.74, 6.62, 11.9, 0.34,
    { fontSize: 14, color: C.muted });
  cue(slide, 40, ["Compare the preserved first version with the accepted visual direction. Explain the student's role in revising project descriptions and approving terminology."],
    ["ai/exchange-02.md", "ai/exchange-03.md", "docs/evidence/phase10a/phase3-original-chrome-1440.png", "docs/evidence/phase9/screenshots/chromium-en-1440.png"]);
}

{
  const slide = newSlide("Defects reproduced and corrected");
  item(slide, "Navigation split", "A long Russian label broke at 320 px. Intrinsic link widths preserve it across intermediate widths.", 0.74, 1.61, 6.28);
  item(slide, "Stalled translation", "The page keeps the active locale, shows status and offers retry after eight seconds.", 0.74, 3.07, 6.28);
  item(slide, "Review decisions", "Seven accepted, one corrected and one rejected. Historic checks use immutable Git snapshots.", 0.74, 4.52, 6.28);
  picture(slide, "retry", 7.55, 1.87, 4.7, 3.6, "Recorded Firefox timeout and retry message");
  text(slide, "Firefox retry evidence", 7.55, 5.53, 4.7, 0.33, { fontSize: 15, color: C.muted, align: "center" });
  cue(slide, 40, ["Describe why allowing the navigation to wrap by link was safer than wrapping each word. Explain what happens at timeout and how a repeat language selection retries."],
    ["docs/04_testing.md", "docs/05_ai_review.md", "docs/evidence/phase7b/targeted/screenshots/firefox-timeout.png"]);
}

{
  const slide = newSlide("Testing and coverage");
  const measures = [
    ["12", "Acceptance criteria", "Mapped to recorded tests"],
    [String(stats.count), "Executed test rows", stats.PASS + " PASS · " + stats.FAIL + " FAIL"],
    ["36", "Hosted combinations", "2 engines · 3 locales · 6 widths"],
  ];
  measures.forEach(([value, title, note], index) => {
    const x = 0.8 + index * 4.18;
    text(slide, value, x, 2.10, 3.7, 1.28, { fontSize: 66, color: C.brass, bold: true });
    text(slide, title, x, 3.62, 3.78, 0.48, { fontSize: 21, bold: true, objectName: "Panel heading" });
    text(slide, note, x, 4.15, 3.9, 0.4, { fontSize: 14, color: C.muted });
  });
  rule(slide, 0.8, 5.05, 11.74);
  text(slide, "Phase 8 also passed 20 local regression cases and 6,726 viewport combinations.", 0.8, 5.49, 11.6, 0.72,
    { fontSize: 21 });
  cue(slide, 45, ["Distinguish requirements, test executions and repeated combinations. The register retains historical failures, including file parity and hosted availability."],
    ["docs/requirements.csv", "docs/tests.csv", "docs/evidence/phase8/targeted/results.json", "docs/evidence/phase9/results.json"]);
}

{
  const slide = newSlide("Hosted release verification");
  text(slide, site, 0.74, 1.37, 11.7, 0.38,
    { color: C.brass, fontSize: 18, hyperlink: { url: site } });
  text(slide, "HTTP 403", 0.74, 2.08, 6.8, 1.2, { color: C.brass, bold: true, fontSize: 64 });
  text(slide, "Both browsers reached a hosting error", 0.75, 3.42, 7.35, 0.48, { fontSize: 23, bold: true });
  text(slide, "The previous check matched four of five files. The latest check stopped before either browser could read portfolio files.", 0.75, 4.2, 6.93, 1.22, { fontSize: 18 });
  text(slide, "T-12 awaits a successful hosted check.", 0.75, 5.72, 7.1, 0.5, { color: C.muted, fontSize: 17 });
  picture(slide, "https", 8.03, 2.39, 4.23, 2.7, "Student Chrome capture showing a secure connection");
  text(slide, "Recorded Chrome HTTPS confirmation", 8.03, 5.22, 4.23, 0.40, { color: C.muted, fontSize: 13, align: "center" });
  cue(slide, 40, ["The certificate capture and the four matching files are earlier observations. The current favicon hash could not be measured after the hosting service returned 403."],
    ["docs/06_deployment.md", "docs/evidence/phase8/deployment-manifest.json", "docs/evidence/phase10b/hosted/results.json"]);
}

{
  const slide = newSlide("Demonstration and release checklist");
  label(slide, "DEMONSTRATE", 0.75, 1.65, 5.58);
  label(slide, "COMPLETE BEFORE HAND-IN", 6.93, 1.65, 5.63);
  const left = ["Open the portfolio at mobile width", "Switch English → Kazakh → Russian", "Navigate to Projects and Privacy"];
  const right = ["Verify hosting and all five hashes", "Run the independent 375 px check", "Verify the tag and submit its SHA"];
  for (let index = 0; index < left.length; index++) {
    const y = 2.23 + 1.01 * index;
    text(slide, left[index], 0.75, y, 5.61, 0.7, { fontSize: 21 });
    text(slide, right[index], 6.93, y, 5.61, 0.7, { fontSize: 21 });
  }
  rule(slide, 0.75, 5.91, 11.76);
  text(slide, "Final hosted acceptance pending", 0.75, 6.2, 11.76, 0.49,
    { fontSize: 19, color: C.brass });
  cue(slide, 30, ["Show the three language controls and the Projects and Privacy anchors. Close by naming the missing release evidence and remaining student submission tasks."],
    ["docs/04_testing.md#remaining-tests", "docs/07_reflection.md", "submission/README.md"]);
}

if (fs.existsSync(output)) throw new Error("Use a fresh PPTX output file");
pptx.writeFile({ fileName: output }).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
