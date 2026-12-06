"use strict";
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const playwright = require(path.join(process.env.TEMP, "tsis-phase4-tools", "node_modules", "playwright"));
const target = "https://imnotakomkommer.gamer.free/";
const files = ["index.html", "styles.css", "site.js", "translations.json", "favicon.png"];
const local = Object.fromEntries(files.map((file) => [file, createHash("sha256").update(fs.readFileSync(path.join("src", file))).digest("hex")]));
async function inspect(engine) {
  const executablePath = engine === "chromium" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : undefined;
  const browser = await playwright[engine].launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: false });
    const failed = [];
    page.on("requestfailed", (request) => {
      if (request.url().startsWith(target)) failed.push({ pathname: new URL(request.url()).pathname, error: request.failure()?.errorText });
    });
    try {
      const response = await page.goto(target, { waitUntil: "domcontentloaded", timeout: 18000 });
      await page.locator('section[data-section="intro"]').waitFor({ timeout: 8000 });
      const remote = await page.evaluate(async (files) => Promise.all(files.map(async (file) => {
        const response = await fetch(file === "index.html" ? "/" : "/" + file, { cache: "no-store", signal: AbortSignal.timeout(8000) });
        const buffer = await response.arrayBuffer();
        const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", buffer));
        const hash = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
        return { file, status: response.status, sha256: hash, bytes: buffer.byteLength, contentType: response.headers.get("content-type") };
      })), files);
      return { engine, version: browser.version(), status: response?.status(), url: page.url(), candidateMatches: remote.every((asset) => asset.status === 200 && asset.sha256 === local[asset.file]), files: remote.map((asset) => ({ ...asset, matches: asset.sha256 === local[asset.file] })), failed };
    } catch (error) {
      return { engine, version: browser.version(), reachedCandidate: false, error: error.message.split("\n")[0], failed };
    }
  } finally {
    await browser.close();
  }
}
(async () => {
  const engines = await Promise.all(["chromium", "firefox"].map(inspect));
  const result = { date: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Qyzylorda" }).format(new Date()), url: target, local, engines };
  const serialized = JSON.stringify(result, null, 2) + "\n";
  fs.writeFileSync(path.join(process.env.TEMP, "tsis-hosted-parity-01.json"), serialized);
  process.stdout.write(serialized);
})().catch((error) => { console.error(error); process.exitCode = 1; });
