"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const playwright = require(process.env.TSIS_PLAYWRIGHT || "playwright");

async function main() {
  const [input, output] = process.argv.slice(2).map((file) => path.resolve(file));
  const executablePath = process.env.TSIS_CHROMIUM_EXE;
  const browser = await playwright.chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 720, height: 1100 } });
    await page.goto(pathToFileURL(input).href);
    if (await page.locator("[data-diagram]").count()) {
      const mermaid = process.env.TSIS_MERMAID || require.resolve("mermaid/dist/mermaid.min.js");
      await page.addScriptTag({ path: mermaid });
      await page.evaluate(async () => {
        window.mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          flowchart: { htmlLabels: false, useMaxWidth: true },
          themeVariables: {
            fontFamily: "Segoe UI, Arial, sans-serif",
            primaryColor: "#f4ebdc", primaryTextColor: "#181917", primaryBorderColor: "#8b7142",
            secondaryColor: "#fbf9f4", lineColor: "#675331", clusterBkg: "#f7f4ed",
            clusterBorder: "#c3b28e", edgeLabelBackground: "#fbf9f4",
          },
        });
        for (const [index, node] of [...document.querySelectorAll("[data-diagram]")].entries()) {
          const diagram = await window.mermaid.render("source-diagram-" + index, node.textContent);
          node.innerHTML = diagram.svg;
        }
      });
    }
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (image) => image.decode()));
    });
    await page.emulateMedia({ media: "print" });
    const oversized = await page.locator(".sheet").evaluateAll((sheets) =>
      sheets.filter((sheet) => sheet.getBoundingClientRect().height > 1003).map((sheet) => sheet.querySelector("h1,h2")?.textContent));
    if (oversized.length) throw new Error("Oversized report pages: " + oversized.join(", "));
    if (fs.existsSync(output)) throw new Error("Use a fresh PDF output path: " + output);
    await page.pdf({ path: output, preferCSSPageSize: true, printBackground: true });
    console.log("Saved " + output);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
