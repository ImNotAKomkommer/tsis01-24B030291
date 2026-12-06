"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");

const stage = process.argv[2];
assert.ok(["before", "after"].includes(stage), "Specify before or after");
const root = path.resolve(__dirname, "../../..");
const base = process.env.TSIS_BASE_URL || "http://127.0.0.1:8000/";
assert.match(base, /^http:\/\/(127\.0\.0\.1|localhost):\d+\/$/);
const dependency = process.env.TSIS_PLAYWRIGHT || "playwright";
const playwright = require(dependency);
const out = path.resolve(process.env.TSIS_RUN_OUT || path.join(__dirname, "local-" + stage));
assert.ok(!fs.existsSync(out), "Use a new output directory");
const shots = path.join(out, "screenshots");
const palette = ["--background", "--surface", "--text", "--muted", "--accent", "--accent-ink", "--border", "--focus"];
const locales = ["en", "ru", "kk"];
const widths = [320, 375, 768, 1024, 1440];
const sources = Object.fromEntries(["index.html", "site.js", "styles.css", "translations.json", "favicon.png"].map((name) => {
  const hash = createHash("sha256").update(fs.readFileSync(path.join(root, "src", name))).digest("hex");
  return [name, hash];
}));
const result = {
  stage, date: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Qyzylorda" }).format(new Date()),
  node: process.version, playwright: require(path.join(path.dirname(require.resolve(dependency)), "package.json")).version,
  sources, browsers: {}, measurements: [], probes: [],
};
const log = [];
function note(line) {
  console.log(line);
  log.push(line);
}

async function measure(page) {
  return page.evaluate((tokens) => {
    const row = document.querySelector(".header-top");
    const identity = document.querySelector(".identity");
    const icon = identity.querySelector(".identity-mark");
    const name = identity.lastElementChild;
    const lang = document.querySelector(".language-area");
    const range = document.createRange();
    range.selectNodeContents(name);
    const boxes = [...range.getClientRects()];
    const nowrap = name.cloneNode(true);
    Object.assign(nowrap.style, { position: "absolute", visibility: "hidden", whiteSpace: "nowrap", inlineSize: "max-content" });
    identity.append(nowrap);
    const naturalNameWidth = nowrap.getBoundingClientRect().width;
    nowrap.remove();
    const rowWidth = row.getBoundingClientRect().width;
    return {
      lang: document.documentElement.lang,
      viewport: innerWidth, clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth,
      name: name.textContent, lines: new Set(boxes.map(({ top }) => Math.round(top))).size,
      nameWidth: name.getBoundingClientRect().width, naturalNameWidth,
      iconWidth: icon.getBoundingClientRect().width, iconHeight: icon.getBoundingClientRect().height,
      identityWidth: identity.getBoundingClientRect().width,
      availableWidth: rowWidth - lang.getBoundingClientRect().width - parseFloat(getComputedStyle(row).columnGap),
      boxesInViewport: boxes.every(({ left, right }) => left >= 0 && right <= innerWidth),
      palette: Object.fromEntries(tokens.map((token) => [token, getComputedStyle(document.documentElement).getPropertyValue(token).trim()])),
      markers: [...document.querySelectorAll("[data-testid^='lang-'],[data-section]")].map((element) => element.dataset.testid || element.dataset.section),
    };
  }, palette);
}

async function run() {
  fs.mkdirSync(shots, { recursive: true });
  try {
    for (const engine of ["chromium", "firefox"]) {
      const executablePath = engine === "chromium" ? process.env.TSIS_CHROMIUM_EXE : undefined;
      const browser = await playwright[engine].launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
      result.browsers[engine] = browser.version();
      try {
        for (const width of widths) {
          const page = await browser.newPage({ viewport: { width, height: 900 } });
          try {
            assert.equal((await page.goto(base, { waitUntil: "load" })).status(), 200);
            await page.evaluate(() => document.fonts.ready);
            for (const locale of locales) {
              await page.getByTestId("lang-" + locale).click();
              await page.waitForFunction((value) => document.documentElement.lang === value, locale);
              const measured = await measure(page);
              result.measurements.push({ engine, ...measured });
              assert.equal(measured.name, "Yegor Gorokvodatskiy");
              assert.equal(measured.scrollWidth, measured.clientWidth);
              assert.ok(measured.boxesInViewport);
              assert.deepEqual(measured.markers, ["lang-kk","lang-ru","lang-en","intro","education","subjects","activities","projects","plans","contact","privacy"]);
              assert.ok(Math.abs(measured.iconWidth - measured.iconHeight) < 0.2, "The mark should remain square");
              if (stage === "after" && width >= 768) assert.equal(measured.lines, 1, engine + " " + locale + " " + width);
              if (locale === "en" && (width === 320 || width === 1440)) {
                await page.locator(".site-header").screenshot({ path: path.join(shots, engine + "-en-" + width + ".png"), animations: "disabled" });
                note(engine + " " + width + " px: " + measured.lines + " name line(s), " + measured.nameWidth.toFixed(2) + " px text box, " + measured.naturalNameWidth.toFixed(2) + " px unwrapped, " + measured.identityWidth.toFixed(2) + " px identity link.");
              }
            }
            if (stage === "before" && width === 1440 && engine === "firefox") {
              const before = await measure(page);
              const fix = await page.addStyleTag({ content: ".identity-mark { flex: none; inline-size: 1.65rem; aspect-ratio: 1; }" });
              const after = await measure(page);
              await fix.evaluate((element) => element.remove());
              result.probes.push({ intervention: "Explicit square flex item applied in browser only", before, after });
              assert.equal(before.lines, 2);
              assert.equal(after.lines, 1);
              note("Firefox intervention: explicit mark width changed desktop header from " + before.lines + " to " + after.lines + " name line.");
            }
          } finally {
            await page.close();
          }
        }
      } finally {
        await browser.close();
      }
    }
    assert.equal(result.measurements.length, 30);
    note("30 cross-browser header scenarios completed with unchanged grading markers and no horizontal overflow.");
  } finally {
    fs.writeFileSync(path.join(out, "results.json"), JSON.stringify(result, null, 2) + "\n");
    fs.writeFileSync(path.join(out, "run.log"), log.join("\n") + "\n");
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
