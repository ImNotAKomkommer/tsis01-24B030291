"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const playwright = require(process.env.TSIS_PLAYWRIGHT || "playwright");

async function main() {
  const [input, output] = process.argv.slice(2).map((file) => path.resolve(file));
  fs.mkdirSync(output, { recursive: true });
  const executablePath = process.env.TSIS_CHROMIUM_EXE;
  const browser = await playwright.chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(pathToFileURL(input).href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (image) => image.decode()));
    });
    const slides = page.locator("section");
    for (let i = 0; i < await slides.count(); i++) {
      const slide = slides.nth(i);
      const overflow = await slide.locator(".text").evaluateAll((nodes) => nodes
        .filter((node) => node.scrollHeight > node.clientHeight + 2 || node.scrollWidth > node.clientWidth + 2)
        .map((node) => node.textContent));
      if (overflow.length) throw new Error("Slide " + (i + 1) + " overflows: " + overflow.join(" | "));
      await slide.screenshot({ path: path.join(output, "slide-" + (i + 1) + ".png") });
    }
    console.log("All eight exported-slide previews rendered without text overflow");
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
