"use strict";

const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { createTests } = require("../phase4/cases.cjs");

const mode = process.argv[2];
assert.ok(["before", "after", "regression"].includes(mode), "Specify before, after, or regression");
const root = path.resolve(__dirname, "../../..");
const src = path.join(root, "src");
const base = process.env.TSIS_BASE_URL || "http://127.0.0.1:8000/";
assert.match(base, /^http:\/\/(?:127\.0\.0\.1|localhost):[0-9]+\/$/, "Use a loopback preview URL");
const output = path.resolve(process.env.TSIS_RUN_OUT || path.join(__dirname, "local-" + mode));
assert.ok(!fs.existsSync(output), "Use a new output directory");
const shots = path.join(output, "screenshots");
const dependency = process.env.TSIS_PLAYWRIGHT || "playwright";
const tools = require(dependency);
const catalog = JSON.parse(fs.readFileSync(path.join(src, "translations.json"), "utf8"));
const sections = ["intro", "education", "subjects", "activities", "projects", "plans", "contact", "privacy"];
const locales = ["en", "ru", "kk"];
const caseResults = [];
const externalObservations = [];
const browserEvents = [];
const measurements = [];
const lines = [];
const browsers = {};
const sourceFiles = fs.readdirSync(src).map((name) => "src/" + name);
const protectedFiles = [
  ...sourceFiles, "docs/requirements.csv", "docs/evidence/initial-prompt.md", "docs/08_checkpoints.md",
  ...fs.readdirSync(path.join(root, "docs/evidence/first-output")).map((name) => "docs/evidence/first-output/" + name),
  ...[1, 2, 3, 4].map((number) => "ai/exchange-0" + number + ".md"),
  "docs/evidence/phase4/run-2026-12-06/results.json",
  "docs/evidence/phase4/run-2026-12-06/screenshots/failure-T-20-chromium-ru-label-320.png",
  "docs/evidence/phase4/run-2026-12-06/screenshots/failure-T-20-firefox-ru-label-320.png",
];
function hashes() {
  return Object.fromEntries(protectedFiles.map((name) => [name,
    createHash("sha256").update(fs.readFileSync(path.join(root, name))).digest("hex")]));
}
const environment = {
  date: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Qyzylorda" }).format(new Date()),
  mode, base, node: process.version, platform: process.platform,
  playwright: require(path.join(path.dirname(require.resolve(dependency)), "package.json")).version,
  commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
  browsers,
  fileHashes: hashes(),
};
function log(message) {
  lines.push(message);
  console.log(message);
}
function safeUrl(url) {
  return url.split(/[?#]/, 1)[0];
}

async function withPage(browser, test, scenario, options, work) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const trace = { browser: browser.browserType().name(), test, scenario, requests: [], responses: [], failures: [], console: [], pageErrors: [] };
  browserEvents.push(trace);
  page.on("request", (request) => trace.requests.push({ url: safeUrl(request.url()), method: request.method(), type: request.resourceType() }));
  page.on("response", (response) => trace.responses.push({ url: safeUrl(response.url()), status: response.status() }));
  page.on("requestfailed", (request) => trace.failures.push({ url: safeUrl(request.url()), error: request.failure()?.errorText }));
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) {
      trace.console.push({ type: message.type(), text: message.text().replace(/https?:\/\/[^\s]+/g, safeUrl) });
    }
  });
  page.on("pageerror", (error) => trace.pageErrors.push(error.message));
  try {
    return await work(page, context, trace);
  } catch (error) {
    if (page.url().startsWith(base)) {
      const file = path.join(shots, "failure-" + test + "-" + trace.browser + "-" + scenario + ".png");
      await page.screenshot({ path: file, animations: "disabled", timeout: 3500 }).catch(() => {});
    }
    throw error;
  } finally {
    await context.close();
  }
}

async function menuGeometry(page) {
  return page.evaluate(() => {
    const nav = document.querySelector(".section-nav ul");
    const bounds = nav.getBoundingClientRect();
    const rects = Array.from(nav.querySelectorAll("a"), (link) => {
      const text = document.createRange();
      text.selectNodeContents(link);
      const lines = Array.from(text.getClientRects());
      const item = link.parentElement.getBoundingClientRect();
      const intrinsic = link.cloneNode(true);
      Object.assign(intrinsic.style, {
        position: "fixed", left: "0", top: "0", visibility: "hidden",
        width: "max-content", maxWidth: "none", whiteSpace: "nowrap",
      });
      link.parentElement.append(intrinsic);
      const naturalWidth = intrinsic.getBoundingClientRect().width;
      intrinsic.remove();
      return {
        href: link.getAttribute("href"), text: link.textContent,
        itemWidth: item.width, naturalWidth,
        row: item.top,
        lines: new Set(lines.map(({ top }) => Math.round(top))).size,
        withinNav: lines.every(({ left, right }) => left >= bounds.left - 1 && right <= bounds.right + 1),
      };
    });
    const style = getComputedStyle(nav);
    return {
      layout: style.display, columns: style.gridTemplateColumns, gap: style.columnGap,
      navWidth: bounds.width, viewport: innerWidth,
      clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth,
      links: rects,
    };
  });
}

async function verifyKeyboard(page) {
  const outlineIsVisible = () => page.evaluate(() => {
    const focused = document.activeElement;
    const style = getComputedStyle(focused);
    return focused.matches(":focus-visible") && style.outlineStyle === "solid" && parseFloat(style.outlineWidth) >= 2;
  });
  await page.keyboard.press("Tab");
  await page.locator(".identity").focus();
  for (const locale of ["kk", "ru", "en"]) {
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.testid), "lang-" + locale);
    assert.ok(await outlineIsVisible());
  }
  for (const section of sections) {
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("href")), "#" + section);
    assert.ok(await outlineIsVisible());
  }
  for (const section of sections) {
    await page.locator('.section-nav a[href="#' + section + '"]').focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction((id) => {
      const target = document.getElementById(id).getBoundingClientRect();
      return location.hash === "#" + id && target.top < innerHeight && target.bottom > 0;
    }, section);
  }
}

async function mobileChecks(browser) {
  const engine = browser.browserType().name();
  for (const width of [320, 375]) {
    for (const locale of locales) {
      await withPage(browser, "D-01", locale + "-" + width, { viewport: { width, height: 812 } }, async (page) => {
        assert.equal((await page.goto(base)).status(), 200);
        if (locale !== "en") await page.getByTestId("lang-" + locale).click();
        await page.waitForFunction((lang) => document.documentElement.lang === lang, locale);
        await page.evaluate(() => document.fonts.ready);
        const metrics = await menuGeometry(page);
        const privacy = metrics.links.find(({ href }) => href === "#privacy");
        assert.equal(metrics.viewport, width);
        assert.equal(metrics.scrollWidth, metrics.clientWidth, "Horizontal overflow");
        assert.deepEqual(metrics.links.map(({ href }) => href.slice(1)), sections);
        assert.ok(metrics.links.every(({ withinNav }) => withinNav), "Navigation text outside its container");
        const wrapped = metrics.links.filter(({ lines: count }) => count > 1).map(({ href }) => href);
        const expected = mode === "before" && locale === "ru" && width === 320;
        assert.deepEqual(wrapped, expected ? ["#privacy"] : []);
        if (width === 320 && locale === "ru") {
          await page.screenshot({ path: path.join(shots, engine + "-ru-320.png"), animations: "disabled" });
        }

        let keyboard = null;
        if (mode === "after") {
          await verifyKeyboard(page);
          keyboard = { languageButtons: 3, navigationLinks: 8, activations: 8, focusVisible: true };
        }
        measurements.push({ engine, locale, ...metrics, keyboard });
        log(engine + " " + locale + " " + width + " px / " + metrics.layout + " / nav " + metrics.navWidth + " px / Privacy " +
          privacy.lines + " line(s), item " + privacy.itemWidth.toFixed(2) + " px, unwrapped " + privacy.naturalWidth.toFixed(2) +
          " px / no overflow" + (keyboard ? " / 11 visible focus states and 8 keyboard activations" : ""));
      });
    }
  }

  if (mode === "after") {
    await withPage(browser, "D-01", "label-wider-than-nav", { viewport: { width: 320, height: 812 } }, async (page) => {
      await page.goto(base);
      await page.locator('.section-nav a[href="#privacy"]').evaluate((link) => { link.textContent = "W".repeat(72); });
      const metrics = await menuGeometry(page);
      const end = metrics.links.at(-1);
      assert.ok(end.naturalWidth > metrics.navWidth);
      assert.ok(end.lines > 1 && end.withinNav);
      assert.equal(end.itemWidth, metrics.navWidth);
      assert.equal(metrics.scrollWidth, metrics.clientWidth);
      measurements.push({ engine, locale: "test-label", ...metrics });
      log(engine + " test with a label wider than the menu: bounded to one full row and wrapped without overflow.");
    });
  }
}

function errorText(error) {
  return error.message.replace(/\s+/g, " ").trim();
}

async function regression(instances) {
  const tests = createTests({ root, src, base, catalog, withPage, shots });
  for (const { check, single, ...test } of tests) {
    if (test.test_id === "T-26") {
      const browser = instances[0];
      let observation;
      try {
        observation = await check(browser);
      } catch (error) {
        observation = errorText(error);
      }
      externalObservations.push({ test_id: test.test_id, result: "OBSERVED", observation });
      log(test.test_id + " OBSERVED, external and ungraded — " + observation);
      continue;
    }

    const outcomes = [];
    for (const browser of single ? instances.slice(0, 1) : instances) {
      const engine = browser.browserType().name();
      try {
        outcomes.push({ engine, result: "PASS", observation: await check(browser) });
      } catch (error) {
        outcomes.push({ engine, result: "FAIL", observation: errorText(error) });
      }
    }
    const result = outcomes.every((outcome) => outcome.result === "PASS") ? "PASS" : "FAIL";
    const actual = outcomes.map(({ engine, result, observation }) => engine + " " + result + " - " + observation).join(" | ");
    caseResults.push({ ...test, result, actual, outcomes, date: environment.date });
    log(test.test_id + " " + result + " " + actual);
  }
}

async function main() {
  fs.mkdirSync(shots, { recursive: true });
  const instances = [];
  try {
    for (const engine of ["chromium", "firefox"]) {
      const executablePath = engine === "chromium" ? process.env.TSIS_CHROMIUM_EXE : undefined;
      const browser = await tools[engine].launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
      instances.push(browser);
      browsers[engine] = browser.version();
    }
    const { fileHashes, ...header } = environment;
    log(JSON.stringify(header));
    if (mode === "regression") {
      await regression(instances);
      const passed = caseResults.filter(({ result }) => result === "PASS").length;
      log(passed + "/" + caseResults.length + " local regression cases passed. " + externalObservations.length + " external case observed without grading.");
      if (passed !== caseResults.length) process.exitCode = 1;
    } else {
      for (const browser of instances) await mobileChecks(browser);
      log(mode === "before" ? "Reproduced D-01 in both engines at 320 px." : "12 localized mobile scenarios and two overlong-label checks passed.");
    }
    assert.deepEqual(hashes(), fileHashes, "Source or protected artifacts changed during the run");
  } finally {
    await Promise.all(instances.map((browser) => browser.close()));
    fs.writeFileSync(path.join(output, "results.json"), JSON.stringify({ environment, measurements, caseResults, externalObservations }, null, 2) + "\n");
    fs.writeFileSync(path.join(output, "browser-events.json"), JSON.stringify(browserEvents, null, 2) + "\n");
    fs.writeFileSync(path.join(output, "run.log"), lines.join("\n") + "\n");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 2;
});
