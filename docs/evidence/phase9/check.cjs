"use strict";

const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const playwright = require(process.env.TSIS_PLAYWRIGHT || "playwright");

const root = path.resolve(__dirname, "../../..");
const manifest = require("../phase8/deployment-manifest.json");
const site = manifest.url;
const origin = new URL(site).origin;
const assets = manifest.files.map((file) => ({ ...file, name: path.basename(file.path) }));
const index = assets.find((asset) => asset.name === "index.html");
const output = path.resolve(process.env.TSIS_RUN_OUT || path.join(__dirname, "local-run"));
const sections = ["intro", "education", "subjects", "activities", "projects", "plans", "contact", "privacy"];
const widths = [320, 375, 480, 768, 1024, 1440];
const github = "https://github.com/ImNotAKomkommer";
const mail = "mailto:y_gorokhvodatskiuy@kbtu.kz";
const studentId = require(path.join(root, "submission.json")).student_id;
const catalog = require(path.join(root, "src/translations.json"));
const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Qyzylorda" }).format(new Date());
const sha256 = (body) => createHash("sha256").update(body).digest("hex");
const log = [];

function note(message) {
  log.push(message);
  console.log(message);
}

function recordTraffic(page) {
  const traffic = { responses: [], failures: [], console: [], errors: [] };
  page.on("response", (response) => traffic.responses.push({
    url: response.url(), status: response.status(), resource: response.request().resourceType(),
  }));
  page.on("requestfailed", (request) => traffic.failures.push({
    url: request.url(), error: request.failure()?.errorText,
  }));
  page.on("console", (message) => {
    if (["warning", "error"].includes(message.type())) traffic.console.push({ type: message.type(), text: message.text() });
  });
  page.on("pageerror", (error) => traffic.errors.push(error.message));
  return traffic;
}

async function openPortfolio(page) {
  await page.goto(site, { waitUntil: "load", timeout: 25000 });
  await page.locator('[data-section="intro"]').waitFor({ timeout: 12000 });
  assert.equal(new URL(page.url()).origin, origin);
  assert.equal(await page.evaluate(() => isSecureContext), true);
}

async function compareFiles(page) {
  return page.evaluate(async ({ assets, studentId }) => {
    const credential = /-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|sk-)[a-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|(?:api[_-]?key|client[_-]?secret|password|access[_-]?token)\s*[:=]\s*["'][^"']{6,}/i;
    const contentTypes = {
      "index.html": /text\/html/i, "styles.css": /text\/css/i,
      "site.js": /(?:java|ecma)script/i, "translations.json": /application\/json/i, "favicon.png": /image\/png/i,
    };
    const paths = assets.map(({ name, bytes, sha256 }) => ({
      name, request: "/" + name, expectedBytes: bytes, expectedSha256: sha256,
    }));
    const expectedIndex = paths.find(({ name }) => name === "index.html");
    const uncached = String(Date.now());
    paths.push({ ...expectedIndex, request: "/" },
      ...paths.map((file) => ({ ...file, request: file.request + "?phase9=" + uncached, cacheBusted: true })));

    return Promise.all(paths.map(async (file) => {
      try {
        const response = await fetch(file.request, { cache: "no-store", signal: AbortSignal.timeout(12000) });
        const buffer = await response.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const observedSha256 = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", buffer)),
          (byte) => byte.toString(16).padStart(2, "0")).join("");
        const text = new TextDecoder().decode(buffer);
        const contentType = response.headers.get("content-type") || "";
        const protection = /(?:\/aes\.js|slowAES\.|document\.cookie\s*=\s*["']__test=)/i.test(text);
        const expectedType = contentTypes[file.name].test(contentType);
        const pngSignature = file.name !== "favicon.png" || bytes.slice(0, 8).join() === "137,80,78,71,13,10,26,10";
        const containsStudentId = text.toLowerCase().includes(studentId.toLowerCase());
        const containsCredentialPattern = credential.test(text);
        const matches = response.status === 200 && new URL(response.url).origin === location.origin &&
          expectedType && !protection && pngSignature && bytes.length === file.expectedBytes && observedSha256 === file.expectedSha256;
        return {
          ...file, status: response.status, finalUrl: response.url, contentType,
          cacheControl: response.headers.get("cache-control"), age: response.headers.get("age"),
          observedBytes: bytes.length, observedSha256, protection, containsStudentId, containsCredentialPattern, matches,
        };
      } catch (error) {
        return { ...file, error: String(error), matches: false };
      }
    }));
  }, { assets, studentId });
}

async function verifyLocale(page, locale, width) {
  const state = await page.evaluate(() => {
    const navigation = document.querySelector(".section-nav");
    const navLinks = [...navigation.querySelectorAll("a")];
    const bounds = navigation.getBoundingClientRect();
    const email = document.querySelector('#contact a[href^="mailto:"]');
    const profile = document.querySelector('#contact a[href^="https:"]');
    return {
      locale: document.documentElement.lang, title: document.title, charset: document.characterSet,
      viewport: Boolean(document.querySelector('meta[name="viewport"]')),
      description: document.querySelector('meta[name="description"]').content,
      navLabel: navigation.getAttribute("aria-label"),
      languageLabel: document.querySelector("#language-label").textContent,
      layoutWidth: innerWidth, scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      sections: Array.from(document.querySelectorAll("[data-section]"), (section) => [section.dataset.section, section.id]),
      controls: Array.from(document.querySelectorAll("button[data-testid]"), (button) =>
        [button.dataset.testid, button.lang, button.getAttribute("aria-pressed"), button.disabled]),
      mail: email.getAttribute("href"), recipient: new URL(email.href).pathname,
      github: profile.getAttribute("href"),
      content: Array.from(document.querySelectorAll("[data-i18n]"),
        (node) => [node.dataset.i18n, node.textContent.trim()]),
      labels: Array.from(document.querySelectorAll("[data-i18n-label]"),
        (node) => [node.dataset.i18nLabel, node.getAttribute("aria-label")]),
      nav: navLinks.map((link) => {
        const range = document.createRange();
        range.selectNodeContents(link);
        const rects = [...range.getClientRects()];
        return {
          hash: link.hash, lines: new Set(rects.map((rect) => Math.round(rect.top))).size,
          fits: rects.length > 0 && rects.every((rect) => rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1),
        };
      }),
      alt: [...document.images].every((image) => image.hasAttribute("alt")),
      forms: document.forms.length,
      replacementGlyphs: document.body.innerText.includes("\ufffd"),
      kazakhLetters: /[ӘәҒғҚқҢңӨөҰұҮүҺһІі]/u.test(document.querySelector("main").innerText),
      cyrillicLetters: /[А-Яа-яЁё]/u.test(document.querySelector("main").innerText),
    };
  });
  const copy = catalog[locale];
  assert.equal(state.locale, locale);
  assert.equal(state.title, copy.pageTitle);
  assert.equal(state.description, copy.pageDescription);
  assert.equal(state.navLabel, copy.navLabel);
  assert.equal(state.languageLabel, copy.languageLabel);
  assert.equal(state.charset, "UTF-8");
  assert.ok(state.viewport && state.alt);
  assert.equal(state.forms, 0);
  assert.equal(state.layoutWidth, width);
  assert.equal(state.scrollWidth, state.clientWidth, "horizontal overflow");
  assert.deepEqual(state.sections, sections.map((section) => [section, section]));
  assert.deepEqual(state.nav.map((link) => link.hash), sections.map((section) => "#" + section));
  assert.ok(state.nav.every((link) => link.fits && link.lines === 1), "wrapped or clipped navigation copy");
  assert.deepEqual(state.controls, ["kk", "ru", "en"].map((code) => ["lang-" + code, code, String(code === locale), false]));
  assert.equal(state.mail, mail);
  assert.equal(state.recipient, mail.slice("mailto:".length));
  assert.equal(state.github, github);
  const keys = new Set(["pageTitle", "pageDescription", "languageLoading", "languageError"]);
  for (const [key, value] of [...state.content, ...state.labels]) {
    assert.equal(value, copy[key], key);
    keys.add(key);
  }
  assert.equal(keys.size, 63);
  assert.equal(keys.size, Object.keys(copy).length);
  assert.equal(state.replacementGlyphs, false);
  if (locale === "kk") assert.ok(state.kazakhLetters);
  if (locale === "ru") assert.ok(state.cyrillicLetters);
  return {
    locale, width, title: state.title, description: state.description, navLabel: state.navLabel,
    languageLabel: state.languageLabel, keys: keys.size, sections: state.sections, navigation: state.nav,
    clientWidth: state.clientWidth, scrollWidth: state.scrollWidth, emailRecipient: state.recipient,
    github: state.github, privacy: copy.privacyBody, projectTerms: Object.fromEntries(
      state.content.filter(([key]) => /^project(?:Duel|Deadlock|Blender)(?:Title|Body)$/.test(key))),
    kazakhLetters: state.kazakhLetters, cyrillicLetters: state.cyrillicLetters, replacementGlyphs: state.replacementGlyphs,
  };
}

async function expectFocus(page, locator) {
  assert.equal(await locator.evaluate((node) => {
    const style = getComputedStyle(node);
    return document.activeElement === node && node.matches(":focus-visible") &&
      style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
  }), true, "visible outline on focused control");
}

async function verifyTabOrder(page) {
  const selectors = [".skip-link", ".identity", '[data-testid="lang-kk"]', '[data-testid="lang-ru"]',
    '[data-testid="lang-en"]', ...sections.map((section) => '.section-nav a[href="#' + section + '"]')];
  for (const selector of selectors) {
    await page.keyboard.press("Tab");
    await expectFocus(page, page.locator(selector));
  }
  await page.locator(".skip-link").press("Enter");
  assert.equal(new URL(page.url()).hash, "#main");
  assert.equal(await page.evaluate(() => document.activeElement.id), "main");
  return selectors.length;
}

async function verifyAnchors(page) {
  for (const section of sections) {
    const link = page.locator('.section-nav a[href="#' + section + '"]');
    await link.click();
    assert.equal(new URL(page.url()).hash, "#" + section);
    assert.equal(await page.evaluate(() => document.activeElement.id), section);
  }
  // Start from a focused language button. Tab to the first link, then check every anchor in order.
  await page.getByTestId("lang-en").focus();
  for (const section of sections) {
    await page.keyboard.press("Tab");
    const link = page.locator('.section-nav a[href="#' + section + '"]');
    await expectFocus(page, link);
    await page.keyboard.press("Enter");
    assert.equal(new URL(page.url()).hash, "#" + section);
    assert.equal(await page.evaluate(() => document.activeElement.id), section);
    // Return to the current link so the next Tab advances through the header.
    await link.focus();
  }
  return { pointer: sections.length, keyboard: sections.length };
}

async function verifyDocument(page, response) {
  const status = response.status();
  if (status === 200) {
    assert.equal(sha256(await response.body()), index.sha256, "rendered document differs from frozen index");
  } else {
    assert.equal(status, 304, "unexpected document status");
    // Firefox reports 304 for a normal revalidation. Read the bytes separately in the browser.
    const fresh = await page.evaluate(async () => {
      const response = await fetch(location.href, { cache: "no-store", signal: AbortSignal.timeout(12000) });
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", await response.arrayBuffer()));
      return { status: response.status, sha256: Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("") };
    });
    assert.deepEqual(fresh, { status: 200, sha256: index.sha256 });
  }
  return status;
}

async function runViewport(page, engine, width) {
  const core = width === 375 || width === 1440;
  await page.setViewportSize({ width, height: core && width === 1440 ? 900 : 820 });
  const response = await page.goto(site, { waitUntil: "load", timeout: 25000 });
  const status = await verifyDocument(page, response);
  await page.getByTestId("lang-kk").waitFor({ state: "visible" });
  await page.waitForFunction(() => !document.querySelector('[data-testid="lang-kk"]').disabled);
  const initialEnglish = (await verifyLocale(page, "en", width)).locale === "en";
  const initialFocusChecks = core ? await verifyTabOrder(page) : 0;
  const locales = [];
  for (const locale of ["en", "ru", "kk"]) {
    const button = page.getByTestId("lang-" + locale);
    const hash = new URL(page.url()).hash;
    await button.press("Enter");
    await page.waitForFunction((lang) => document.documentElement.lang === lang, locale);
    assert.equal(new URL(page.url()).hash, hash);
    assert.equal(await button.evaluate((node) => node === document.activeElement), true);
    const state = await verifyLocale(page, locale, width);
    if (core) {
      const relative = engine + "-" + locale + "-" + width + ".png";
      await page.screenshot({ path: path.join(output, "screenshots", relative), fullPage: true, animations: "disabled" });
      state.screenshot = "screenshots/" + relative;
      state.activations = await verifyAnchors(page);
    }
    locales.push(state);
  }
  await page.getByTestId("lang-en").press("Enter");
  await page.waitForFunction(() => document.documentElement.lang === "en");
  await verifyLocale(page, "en", width);
  await page.getByTestId("lang-ru").press("Enter");
  await page.waitForFunction(() => document.documentElement.lang === "ru");
  const reload = await page.reload({ waitUntil: "load", timeout: 25000 });
  const reloadStatus = await verifyDocument(page, reload);
  assert.equal((await verifyLocale(page, "en", width)).locale, "en");
  return { width, status, reloadStatus, initialEnglish, reloadEnglish: true, initialFocusChecks, locales };
}

async function inspect(engine) {
  const result = { engine, widths: [], errors: [] };
  const executablePath = engine === "chromium" ? process.env.TSIS_CHROMIUM_EXE : undefined;
  const browser = await playwright[engine].launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    result.version = browser.version();
    const context = await browser.newContext({ ignoreHTTPSErrors: false });
    const page = await context.newPage();
    result.bootstrap = recordTraffic(page);
    await openPortfolio(page);
    const phase = Object.fromEntries(Object.entries(result.bootstrap).map(([key, events]) => [key, events.length]));
    result.https = { certificateValidation: true, secureContext: true, landingUrl: page.url() };
    result.files = await compareFiles(page);
    result.parity = result.files.filter((file) => !file.cacheBusted).every((file) => file.matches);
    result.sourceScan = result.files.every((file) => file.status === 200 && !file.protection &&
      file.containsStudentId === false && file.containsCredentialPattern === false);
    const afterParity = Object.fromEntries(Object.entries(result.bootstrap).map(([key, events]) => [key, events.length]));
    result.parityTraffic = Object.fromEntries(Object.entries(result.bootstrap).map(([key, events]) => [key, events.slice(phase[key])]));
    for (const width of widths) {
      try {
        result.widths.push(await runViewport(page, engine, width));
        note(engine + " " + width + " px PASS (en, ru, kk)");
      } catch (error) {
        result.errors.push({ width, error: error.message });
        note(engine + " " + width + " px FAIL " + error.message);
        await page.screenshot({ path: path.join(output, "screenshots", engine + "-failure-" + width + ".png") }).catch(() => {});
      }
    }
    result.application = Object.fromEntries(Object.entries(result.bootstrap).map(([key, events]) => [key, events.slice(afterParity[key])]));
    result.bootstrap = Object.fromEntries(Object.entries(result.bootstrap).map(([key, events]) => [key, events.slice(0, phase[key])]));
    const { responses, failures, console: messages, errors } = result.application;
    result.clean = !failures.length && !messages.length && !errors.length &&
      responses.every(({ url, status }) => url.startsWith("https://") && status < 400);
    const profile = page.locator('#contact a[href="' + github + '"]');
    const githubResponse = page.waitForResponse((response) => response.request().isNavigationRequest() &&
      response.url() === github, { timeout: 18000 });
    const [external] = await Promise.all([githubResponse, profile.click()]);
    result.github = { status: external.status(), url: external.url() };
    assert.equal(result.github.status, 200);
  } catch (error) {
    result.errors.push({ error: error.message });
    note(engine + " FAIL " + error.message);
  } finally {
    await browser.close();
  }
  return result;
}

async function main() {
  fs.mkdirSync(output);
  fs.mkdirSync(path.join(output, "screenshots"));
  const local = assets.map((file) => {
    const bytes = fs.readFileSync(path.join(root, file.path));
    const observedSha256 = sha256(bytes);
    return { ...file, observedBytes: bytes.length, observedSha256, matches: bytes.length === file.bytes && observedSha256 === file.sha256 };
  });
  const engines = [];
  for (const engine of ["chromium", "firefox"]) {
    try {
      engines.push(await inspect(engine));
    } catch (error) {
      engines.push({ engine, errors: [{ error: error.message }], widths: [] });
      note(engine + " setup FAIL " + error.message);
    }
  }
  const passed = local.every(({ matches }) => matches) && engines.every((engine) =>
    engine.parity && engine.clean && engine.sourceScan && !engine.errors.length && engine.widths.length === widths.length);
  const results = { date, site, passed, local, engines };
  note("Local frozen files matching: " + local.filter(({ matches }) => matches).length + "/" + local.length);
  for (const engine of engines) {
    note(engine.engine + " " + engine.version + " parity " + (engine.parity ? "PASS" : "FAIL") +
      ", privacy scan " + (engine.sourceScan ? "PASS" : "FAIL") + ", routine diagnostics " + (engine.clean ? "PASS" : "FAIL"));
  }
  note("Hosted checks " + (passed ? "PASS" : "FAIL"));
  fs.writeFileSync(path.join(output, "results.json"), JSON.stringify(results, null, 2) + "\n");
  fs.writeFileSync(path.join(output, "run.log"), log.join("\n") + "\n");
  process.exitCode = passed ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
