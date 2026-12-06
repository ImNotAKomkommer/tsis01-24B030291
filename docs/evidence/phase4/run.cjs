"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { createTests } = require("./cases.cjs");

const root = path.resolve(__dirname, "../../..");
const src = path.join(root, "src");
const base = process.env.TSIS_BASE_URL || "http://127.0.0.1:8000/";
assert.match(base, /^http:\/\/(?:127\.0\.0\.1|localhost):[0-9]+\/$/, "Use a loopback preview URL");
const output = path.resolve(process.env.TSIS_RUN_OUT || path.join(__dirname, "local-run"));
const dependency = process.env.TSIS_PLAYWRIGHT || "playwright";
const playwright = require(dependency);
const version = require(path.join(path.dirname(require.resolve(dependency)), "package.json")).version;
const runDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Qyzylorda" }).format(new Date());
const shots = path.join(output, "screenshots");

const files = [
  "src/index.html", "src/styles.css", "src/site.js", "src/translations.json", "src/favicon.png", "src/.gitkeep",
  "docs/requirements.csv", "docs/evidence/initial-prompt.md",
  ...fs.readdirSync(path.join(root, "docs/evidence/first-output")).map((name) => "docs/evidence/first-output/" + name),
  "ai/exchange-01.md", "ai/exchange-02.md", "ai/exchange-03.md", "docs/08_checkpoints.md",
];
const sha256 = (file) => createHash("sha256").update(fs.readFileSync(path.join(root, file))).digest("hex");
const before = Object.fromEntries(files.map((file) => [file, sha256(file)]));
const catalog = JSON.parse(fs.readFileSync(path.join(src, "translations.json"), "utf8"));
const records = [];
const traces = [];
const versions = {};
const log = [];
function say(line) {
  log.push(line);
  console.log(line);
}

function safeUrl(url) {
  if (url.startsWith("data:")) return "data:";
  const parsed = new URL(url);
  return parsed.origin + parsed.pathname;
}

async function withPage(browser, test, scenario, options, action) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const tab = await context.newPage();
  tab.setDefaultTimeout(5000);
  const trace = { browser: browser.browserType().name(), test, scenario, requests: [], responses: [], failures: [], console: [], pageErrors: [] };
  traces.push(trace);
  tab.on("request", (req) => trace.requests.push({ url: safeUrl(req.url()), type: req.resourceType(), method: req.method() }));
  tab.on("response", (response) => trace.responses.push({ url: safeUrl(response.url()), status: response.status() }));
  tab.on("requestfailed", (req) => trace.failures.push({ url: safeUrl(req.url()), error: req.failure()?.errorText }));
  tab.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) {
      trace.console.push({ type: message.type(), text: message.text().replace(/https?:\/\/[^\s]+/g, (url) => url.split("?")[0]) });
    }
  });
  tab.on("pageerror", (err) => trace.pageErrors.push(err.message));
  try {
    return await action(tab, context, trace);
  } catch (err) {
    if (tab.url().startsWith(base)) {
      const safeScenario = scenario.replace(/[^a-zA-Z0-9-]/g, "-");
      const file = path.join(shots, "failure-" + test + "-" + trace.browser + "-" + safeScenario + ".png");
      await tab.screenshot({ path: file, animations: "disabled", timeout: 3500 }).catch(() => {});
      if (fs.existsSync(file)) trace.failureScreenshot = path.relative(output, file).replaceAll("\\", "/");
    }
    throw err;
  } finally {
    await context.close();
  }
}

async function start() {
  if (fs.existsSync(output)) throw new Error("Use an empty new evidence directory via TSIS_RUN_OUT.");
  fs.mkdirSync(shots, { recursive: true });
  const browsers = [];
  const environment = {
    date: runDate, base, node: process.version, playwright: version, platform: process.platform,
    commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
    browsers: versions, sourceAndProtectedFiles: before,
  };
  try {
    for (const name of ["chromium", "firefox"]) {
      const executablePath = name === "chromium" ? process.env.TSIS_CHROMIUM_EXE : undefined;
      const browser = await playwright[name].launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
      browsers.push(browser);
      versions[name] = browser.version();
    }
    say(JSON.stringify({ ...environment, sourceAndProtectedFiles: undefined }));
    const tests = createTests({ root, src, base, catalog, withPage, shots });
    for (const test of tests) {
      const outcomes = [];
      const targets = test.single ? browsers.slice(0, 1) : browsers;
      for (const browser of targets) {
        const name = browser.browserType().name();
        try {
          outcomes.push({ name, observation: await test.check(browser), result: "PASS" });
        } catch (err) {
          outcomes.push({ name, observation: err.message.replace(/\n+/g, " ").replace(/\s+/g, " ").trim(), result: "FAIL" });
        }
      }
      const result = outcomes.every((outcome) => outcome.result === "PASS") ? "PASS" : "FAIL";
      const actual = outcomes.map(({ name, observation, result }) => name + " " + result + " — " + observation).join(" | ");
      const { check, single, ...metadata } = test;
      const failures = traces.filter((trace) => trace.test === test.test_id && trace.failureScreenshot);
      records.push({ ...metadata, actual, result, date: runDate, screenshots: failures.map((trace) => trace.failureScreenshot), outcomes });
      say(test.test_id + " " + result + " " + actual);
    }
    const after = Object.fromEntries(files.map((file) => [file, sha256(file)]));
    assert.deepEqual(after, before, "Candidate or protected evidence changed during the run");
    assert.deepEqual(fs.readdirSync(src).sort(), files.filter((name) => name.startsWith("src/")).map((name) => path.basename(name)).sort());
    say("Verified unchanged candidate, requirements, initial evidence, prior exchanges, and checkpoint log.");
  } finally {
    await Promise.all(browsers.map((browser) => browser.close()));
    fs.writeFileSync(path.join(output, "results.json"), JSON.stringify({ environment, records }, null, 2) + "\n");
    fs.writeFileSync(path.join(output, "browser-events.json"), JSON.stringify(traces, null, 2) + "\n");
    const tally = records.reduce((counts, record) => {
      counts[record.result]++;
      return counts;
    }, { PASS: 0, FAIL: 0 });
    say(JSON.stringify(tally));
    fs.writeFileSync(path.join(output, "run.log"), log.join("\n") + "\n");
    if (tally.FAIL) process.exitCode = 1;
  }
}

start().catch((err) => {
  console.error(err);
  process.exitCode = 2;
});
