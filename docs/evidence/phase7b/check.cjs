"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const root = path.resolve(__dirname, "../../..");
const source = path.join(root, "src");
const base = process.env.TSIS_BASE_URL || "http://127.0.0.1:8000/";
assert.match(base, /^http:\/\/(?:127\.0\.0\.1|localhost):\d+\/$/, "Use a local preview URL");
const playwright = require(process.env.TSIS_PLAYWRIGHT || "playwright");
const output = path.resolve(process.env.TSIS_RUN_OUT || path.join(__dirname, "local-targeted"));
assert.ok(!fs.existsSync(output), "Use a fresh evidence directory");
const shots = path.join(output, "screenshots");
const catalogBody = fs.readFileSync(path.join(source, "translations.json"));
const catalog = JSON.parse(catalogBody);
const siteScript = fs.readFileSync(path.join(source, "site.js"), "utf8");
const timeout = Number(siteScript.match(/const catalogTimeoutMs = (\d+);/)[1]);
const languages = ["en", "ru", "kk"];
const navSections = ["intro", "education", "subjects", "activities", "projects", "plans", "contact", "privacy"];
const results = { date: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Qyzylorda" }).format(new Date()), timeoutMs: timeout, browsers: {}, sweeps: [], waits: [], conflicts: [] };
const log = [];

function note(line) {
  log.push(line);
  console.log(line);
}

async function choose(page, locale) {
  await page.getByTestId("lang-" + locale).click();
  await page.waitForFunction((value) => document.documentElement.lang === value, locale);
}

async function sweep(browser, name, locale) {
  const page = await browser.newPage({ viewport: { width: 320, height: 850 } });
  let checked = 0;
  try {
    assert.equal((await page.goto(base)).status(), 200);
    await page.evaluate(() => document.fonts.ready);
    await choose(page, locale);

    for (let width = 320; width <= 1440; width++) {
      if (width !== 320) await page.setViewportSize({ width, height: 850 });
      const issue = await page.evaluate(({ width, locale, navSections }) => {
        const nav = document.querySelector(".section-nav ul");
        const bounds = nav.getBoundingClientRect();
        const links = [...nav.querySelectorAll("a")];
        const viewport = document.documentElement;
        if (innerWidth !== width || viewport.lang !== locale) return "Viewport or locale mismatch";
        if (viewport.scrollWidth !== viewport.clientWidth) return "Horizontal page overflow";
        if (links.length !== navSections.length ||
            links.some((link, index) => link.hash !== "#" + navSections[index])) return "Unexpected anchor order";
        for (const link of links) {
          const range = document.createRange();
          range.selectNodeContents(link);
          const rects = [...range.getClientRects()];
          if (rects.length === 0) return "Hidden label: " + link.textContent;
          if (rects.some(({ left, right }) => left < bounds.left - 1 || right > bounds.right + 1)) {
            return "Label extends beyond the navigation: " + link.textContent;
          }
          if (new Set(rects.map(({ top }) => Math.round(top))).size !== 1) return "Split label: " + link.textContent;
        }
        return null;
      }, { width, locale, navSections });
      assert.equal(issue, null, name + " " + locale + " at " + width + " px: " + issue);
      checked++;
      if (width === 480) {
        await page.locator(".site-header").screenshot({ path: path.join(shots, name + "-" + locale + "-480.png"), animations: "disabled" });
      }
    }

    results.sweeps.push({ browser: name, locale, from: 320, to: 1440, step: 1, checked, result: "PASS" });
    note(name + " " + locale + " PASS — " + checked + " widths, all 8 labels intact and no horizontal overflow.");
  } finally {
    await page.close();
  }
}

async function createFixture(firstResponse) {
  const state = { requests: 0, abandoned: 0, startedAt: 0, release: null };
  let closed;
  const firstAbandoned = new Promise((resolve) => { closed = resolve; });
  const assets = {
    "/": ["index.html", "text/html; charset=utf-8"],
    "/styles.css": ["styles.css", "text/css"],
    "/site.js": ["site.js", "text/javascript"],
    "/favicon.png": ["favicon.png", "image/png"],
  };
  const server = http.createServer((request, response) => {
    if (request.url === "/translations.json") {
      state.requests++;
      if (state.requests === 1) {
        state.startedAt = Date.now();
        response.once("close", () => {
          if (!response.writableEnded) {
            state.abandoned++;
            closed(Date.now() - state.startedAt);
          }
        });
        if (firstResponse === "body") {
          response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
          response.write("{");
        }
        state.release = () => {
          response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
          response.end(catalogBody);
        };
        return;
      }
      response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      response.end(catalogBody);
      return;
    }
    const asset = assets[request.url];
    if (!asset) {
      response.writeHead(404);
      response.end();
      return;
    }
    response.writeHead(200, { "Content-Type": asset[1] });
    response.end(fs.readFileSync(path.join(source, asset[0])));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: "http://127.0.0.1:" + server.address().port + "/",
    state,
    firstAbandoned,
    close: () => new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections();
    }),
  };
}

async function shellState(page) {
  return page.evaluate(() => ({
    lang: document.documentElement.lang,
    title: document.title,
    description: document.querySelector('meta[name="description"]').content,
    nav: document.querySelector(".section-nav a").textContent,
    pressed: [...document.querySelectorAll('.language-buttons [aria-pressed="true"]')].map((button) => button.value),
    hash: location.hash,
  }));
}

async function statusIs(page, text, wait = 5000) {
  await page.waitForFunction((expected) => document.querySelector('[role="status"]').textContent === expected, text, { timeout: wait });
}

async function firstChoice(page, fixture, locale) {
  await page.goto(fixture.url + "#projects");
  const button = page.getByTestId("lang-" + locale);
  await button.focus();
  const initial = await shellState(page);
  const request = page.waitForRequest("**/translations.json");
  await button.press("Enter");
  await request;
  await statusIs(page, catalog.en.languageLoading);
  assert.equal(await page.getByRole("status").getAttribute("aria-atomic"), "true");
  assert.equal(await page.evaluate(() => document.activeElement.value), locale);
  assert.deepEqual(await shellState(page), initial);
  return initial;
}

async function checkTimeout(browser, name, mode) {
  const fixture = await createFixture(mode);
  const page = await browser.newPage({ viewport: { width: 375, height: 850 } });
  try {
    const initial = await firstChoice(page, fixture, "ru");
    if (mode === "headers") {
      await page.locator(".site-header").screenshot({ path: path.join(shots, name + "-loading.png"), animations: "disabled" });
    }
    await statusIs(page, catalog.en.languageError, timeout + 5000);
    const measured = await Promise.race([
      fixture.firstAbandoned,
      new Promise((resolve) => setTimeout(() => resolve(-1), 2000)),
    ]);
    assert.ok(measured >= timeout - 300 && measured < timeout + 3000, "Server did not see a timely abort: " + measured);
    assert.equal(fixture.state.abandoned, 1);
    assert.equal(fixture.state.requests, 1);
    assert.deepEqual(await shellState(page), initial);
    assert.equal(await page.getByTestId("lang-ru").isEnabled(), true);
    assert.equal(await page.evaluate(() => document.activeElement.value), "ru");
    if (mode === "headers") {
      await page.locator(".site-header").screenshot({ path: path.join(shots, name + "-timeout.png"), animations: "disabled" });
    }

    await choose(page, "ru");
    await statusIs(page, "");
    const applied = await shellState(page);
    assert.equal(fixture.state.requests, 2);
    assert.equal(applied.title, catalog.ru.pageTitle);
    assert.equal(applied.description, catalog.ru.pageDescription);
    assert.deepEqual(applied.pressed, ["ru"]);
    assert.equal(applied.hash, "#projects");
    results.waits.push({ browser: name, stalledAt: mode, abortAfterMs: measured, requests: fixture.state.requests, initial, applied, result: "PASS" });
    note(name + " PASS — stalled " + mode + " aborted after " + measured + " ms; the same control retried successfully.");
  } finally {
    await page.close();
    await fixture.close();
  }
}

async function checkConflict(browser, name, keepCurrent) {
  const fixture = await createFixture("held");
  const page = await browser.newPage();
  try {
    const initial = await firstChoice(page, fixture, "kk");
    await page.getByTestId("lang-ru").press("Enter");
    await statusIs(page, catalog.en.languageLoading);
    assert.equal(fixture.state.requests, 1);
    assert.deepEqual(await shellState(page), initial);

    if (keepCurrent) {
      await page.getByTestId("lang-en").press("Enter");
      await statusIs(page, "");
      assert.deepEqual(await shellState(page), initial);
    }
    const response = page.waitForResponse("**/translations.json");
    assert.ok(fixture.state.release);
    fixture.state.release();
    assert.equal(await (await response).finished(), null);

    if (keepCurrent) {
      await page.waitForLoadState("networkidle");
      assert.deepEqual(await shellState(page), initial);
      await statusIs(page, "");
      await choose(page, "kk");
    } else {
      await page.waitForFunction(() => document.documentElement.lang === "ru");
    }
    await statusIs(page, "");
    const applied = await shellState(page);
    assert.equal(applied.lang, keepCurrent ? "kk" : "ru");
    assert.equal(applied.hash, "#projects");
    assert.equal(fixture.state.requests, 1);
    results.conflicts.push({ browser: name, keepCurrent, requests: fixture.state.requests, applied, result: "PASS" });
    note(name + " PASS — " + (keepCurrent ? "reselecting English canceled the switch; the settled catalog was reusable." : "the latest pending non-English selection won."));
  } finally {
    await page.close();
    await fixture.close();
  }
}

async function main() {
  fs.mkdirSync(shots, { recursive: true });
  const instances = [];
  try {
    for (const name of ["chromium", "firefox"]) {
      const executablePath = name === "chromium" ? process.env.TSIS_CHROMIUM_EXE : undefined;
      const browser = await playwright[name].launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
      instances.push([name, browser]);
      results.browsers[name] = browser.version();
    }
    note(JSON.stringify({ date: results.date, browsers: results.browsers, timeoutMs: timeout }));
    for (const [name, browser] of instances) {
      await Promise.all([checkTimeout(browser, name, "headers"), checkTimeout(browser, name, "body")]);
      await checkConflict(browser, name, false);
      await checkConflict(browser, name, true);
    }
    await Promise.all(instances.flatMap(([name, browser]) => languages.map((locale) => sweep(browser, name, locale))));
    note(results.sweeps.reduce((sum, run) => sum + run.checked, 0) + " total engine-locale-width combinations passed.");
  } finally {
    await Promise.all(instances.map(([, browser]) => browser.close()));
    fs.writeFileSync(path.join(output, "results.json"), JSON.stringify(results, null, 2) + "\n");
    fs.writeFileSync(path.join(output, "run.log"), log.join("\n") + "\n");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
