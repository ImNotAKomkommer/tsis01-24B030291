"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const sections = ["intro", "education", "subjects", "activities", "projects", "plans", "contact", "privacy"];
const languages = ["en", "ru", "kk"];
const widths = [320, 375, 768, 1024, 1440];
const profile = "https://github.com/ImNotAKomkommer";
const email = "mailto:y_gorokhvodatskiuy@kbtu.kz";
const pageOptions = (width) => ({ viewport: { width, height: width < 768 ? 812 : 900 } });
const catalogPath = "**/translations.json";

function createTests({ root, src, base, catalog, withPage, shots }) {
  const tests = [];
  function add(test_id, ac_id, category, steps, expected, check, single = false) {
    tests.push({ test_id, ac_id, category, steps, expected, check, single });
  }
  async function load(page, fragment = "") {
    const response = await page.goto(base + fragment, { waitUntil: "load" });
    assert.equal(response.status(), 200);
  }
  async function select(page, locale, keyboard = false) {
    const button = page.getByTestId("lang-" + locale);
    if (keyboard) await button.press("Enter");
    else await button.click();
    await page.waitForFunction((lang) => document.documentElement.lang === lang, locale);
    assert.equal(await button.getAttribute("aria-pressed"), "true");
  }
  async function localized(page, locale) {
    const state = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      title: document.title,
      description: document.querySelector('meta[name="description"]').content,
      text: Array.from(document.querySelectorAll("[data-i18n]"), (node) => [node.dataset.i18n, node.textContent]),
      labels: Array.from(document.querySelectorAll("[data-i18n-label]"), (node) => [node.dataset.i18nLabel, node.getAttribute("aria-label")]),
      pressed: Array.from(document.querySelectorAll('.language-buttons [aria-pressed="true"]'), (node) => node.value),
    }));
    assert.equal(state.lang, locale);
    assert.equal(state.title, catalog[locale].pageTitle);
    assert.equal(state.description, catalog[locale].pageDescription);
    assert.deepEqual(state.pressed, [locale]);
    for (const [key, value] of [...state.text, ...state.labels]) assert.equal(value, catalog[locale][key], key + " in " + locale);
  }
  function visit(browser, id, scenario, width, action, options = {}) {
    return withPage(browser, id, scenario, { ...pageOptions(width), ...options }, action);
  }
  async function inspectLocale(browser, id, width, locale) {
    return visit(browser, id, locale + "-" + width, width, async (page) => {
      await load(page, "#projects");
      const button = page.getByTestId("lang-" + locale);
      await button.focus();
      const hash = new URL(page.url()).hash;
      await select(page, locale, true);
      await localized(page, locale);
      assert.equal(new URL(page.url()).hash, hash);
      assert.equal(await page.evaluate(() => document.activeElement.dataset.testid), "lang-" + locale);
      return locale + " at " + width + " px retained #projects and button focus; copy, label, title and description matched.";
    });
  }
  async function inEachLocale(browser, id, action) {
    return visit(browser, id, "all-locales", 1440, async (page) => {
      await load(page);
      for (const locale of languages) {
        await select(page, locale);
        await action(page, catalog[locale], locale);
      }
    });
  }
  async function geometry(page) {
    return page.evaluate(() => {
      const textNodes = document.querySelectorAll(".section-nav a, .language-buttons button, .hero h1 span, .portfolio-section h2, [data-i18n], .contact-list strong");
      const clipped = Array.from(textNodes).filter((node) => {
        if (node.matches(".skip-link")) return false;
        const range = document.createRange();
        range.selectNodeContents(node);
        return Array.from(range.getClientRects()).some(({ left, right }) => left < -1 || right > document.documentElement.clientWidth + 1);
      }).map((node) => node.textContent);
      return { width: window.innerWidth, client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth, clipped };
    });
  }

  add("T-01", "AC-01", "language", "At 1440 px open #projects and select Kazakh with Enter.", "Kazakh copy and metadata, lang=kk, one pressed button, same fragment and focus.",
    (browser) => inspectLocale(browser, "T-01", 1440, "kk"));
  add("T-02", "AC-01", "language", "At 375 px open #projects and select Russian with Enter.", "Russian copy and metadata, lang=ru, one pressed button, same fragment and focus.",
    (browser) => inspectLocale(browser, "T-02", 375, "ru"));
  add("T-03", "AC-01", "language", "At 375 and 1440 px cycle Kazakh, Russian and English using pointer input, then reload.", "Each locale updates all rendered bindings and metadata, and reload returns to English.", async (browser) => {
    for (const width of [375, 1440]) {
      await visit(browser, "T-03", "cycle-" + width, width, async (page) => {
        await load(page);
        await localized(page, "en");
        for (const locale of ["kk", "ru", "en", "ru"]) {
          await select(page, locale);
          await localized(page, locale);
        }
        await page.reload({ waitUntil: "load" });
        await localized(page, "en");
      });
    }
    return "Both widths passed full locale cycles and English reload with no stale bindings.";
  });

  add("T-04", "AC-02", "content", "Read introduction and education in EN, RU and KK; compare school, program, and both confirmed courses.", "The name and education facts agree with the student inventory in all locales.", async (browser) => {
    const institutions = {
      en: ["Kazakh-British Technical University", "Information Systems", "School No. 32", "Blender and 3D modelling", "English language"],
      ru: ["Казахстанско-Британский технический университет", "Информационные системы", "Школа № 32", "Blender и 3D-моделирование", "Английский язык"],
      kk: ["Қазақстан-Британ техникалық университеті", "Ақпараттық жүйелер", "№ 32 мектеп", "Blender және 3D модельдеу", "Ағылшын тілі"],
    };
    await inEachLocale(browser, "T-04", async (page, copy, locale) => {
      assert.equal((await page.locator("#intro h1").textContent()).replace(/\s+/g, " ").trim(), "Yegor Gorokvodatskiy");
      const text = await page.locator("#education").innerText();
      for (const fact of institutions[locale]) assert.ok(text.includes(fact), fact);
      assert.equal(await page.locator("#education .course-list li").count(), 2);
    });
    return "Approved name, university, program, previous school and two completed courses were present in all locales.";
  });

  add("T-05", "AC-03", "content", "Compare academic and independent topic lists, descriptions, interests and tools in all three locales.", "Two academic topics, three independent topics, four approved interests and four confirmed tools.", async (browser) => {
    await inEachLocale(browser, "T-05", async (page, copy) => {
      assert.deepEqual(await page.locator("#subjects .subsection h3").allTextContents(), [copy.subjectsAcademic, copy.subjectsIndependent]);
      assert.deepEqual(await page.locator("#subjects dt").allTextContents(), ["Programming", "Algorithms", "Modelling", "GameDesign", "GameDevelopment"].map((id) => copy["subject" + id]));
      assert.deepEqual(await page.locator("#subjects dd").allTextContents(), ["Programming", "Algorithms", "Modelling", "GameDesign", "GameDevelopment"].map((id) => copy["subject" + id + "Detail"]));
      assert.deepEqual(await page.locator("#activities .interest-list li").allTextContents(), ["Games", "Design", "Art", "Engineering"].map((id) => copy["interest" + id]));
      assert.deepEqual(await page.locator("#activities .skills-list li").allTextContents(), ["Blender", "Unity", "C#", "Python"]);
    });
    return "Five described topics in the correct groups, four interests and four tools matched the approved content.";
  });

  add("T-06", "AC-04", "content", "Read each project, its status and future plans in all locales; count public project links.", "Four approved descriptions marked ongoing, no unapproved links and a localized future intention.", async (browser) => {
    assert.deepEqual(["Survival", "Duel", "Deadlock", "Blender"].map((key) => catalog.en["project" + key + "Title"]), ["Survival Game", "Magic Duel Game", "Deadlock Mod Project", "Blender Asset Collection"]);
    await inEachLocale(browser, "T-06", async (page, copy) => {
      const ids = ["Survival", "Duel", "Deadlock", "Blender"];
      assert.deepEqual(await page.locator("#projects article h3").allTextContents(), ids.map((id) => copy["project" + id + "Title"]));
      assert.deepEqual(await page.locator("#projects article h3 + p").allTextContents(), ids.map((id) => copy["project" + id + "Body"]));
      assert.deepEqual(await page.locator("#projects .project-status").allTextContents(), Array(4).fill(copy.projectInProgress));
      assert.equal(await page.locator("#projects a").count(), 0);
      assert.equal(await page.locator("#plans p").textContent(), copy.plansBody);
    });
    return "Four ongoing descriptions and the confirmed future plan rendered in all locales; there were no project links.";
  });

  add("T-08", "AC-06", "navigation", "At 375 and 1440 px activate the eight navigation anchors with Enter and pointer in every locale.", "Every anchor targets the correct section and viewport has no horizontal overflow.", async (browser) => {
    for (const width of [375, 1440]) {
      await visit(browser, "T-08", "anchors-" + width, width, async (page) => {
        await load(page);
        for (const locale of languages) {
          await select(page, locale);
          for (const keyboard of [true, false]) {
            for (const section of sections) {
              const link = page.locator('nav a[href="#' + section + '"]');
              if (keyboard) await link.press("Enter");
              else await link.click();
              await page.waitForFunction((id) => {
                const target = document.getElementById(id);
                const bounds = target.getBoundingClientRect();
                return location.hash === "#" + id && target.matches("[data-section]") && bounds.top < innerHeight && bounds.bottom > 0;
              }, section);
            }
          }
          const measured = await geometry(page);
          assert.equal(measured.scroll, measured.client);
          assert.deepEqual(measured.clipped, []);
        }
      });
    }
    return "96/96 anchor activations reached the intended section with no horizontal overflow at either width.";
  });

  add("T-09", "AC-07", "accessibility", "Inspect landmarks, heading levels, images, metadata and measured contrast; Tab to skip link and language control.", "Semantic structure, visible focus and skip link work, with text contrast ≥4.5:1 and tested control/focus contrast ≥3:1.", async (browser) => {
    return visit(browser, "T-09", "keyboard-and-contrast", 375, async (page) => {
      await load(page);
      for (const role of ["banner", "navigation", "main", "contentinfo"]) assert.equal(await page.getByRole(role).count(), 1, role);
      assert.equal(await page.getByRole("region").count(), 8);
      const semantics = await page.evaluate(() => ({
        charset: document.characterSet,
        viewport: document.querySelector('meta[name="viewport"]').content,
        headings: Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6"), (node) => Number(node.tagName.slice(1))),
        missingAlt: document.querySelectorAll("img:not([alt])").length,
      }));
      assert.equal(semantics.charset, "UTF-8");
      assert.match(semantics.viewport, /width=device-width/);
      assert.equal(semantics.missingAlt, 0);
      assert.equal(semantics.headings.filter((level) => level === 1).length, 1);
      assert.ok(semantics.headings.every((level, i, all) => i === 0 || level <= all[i - 1] + 1));
      await page.keyboard.press("Tab");
      const focus = await page.evaluate(() => ({
        skip: document.activeElement.matches(".skip-link"),
        outline: getComputedStyle(document.activeElement).outlineStyle,
        top: document.activeElement.getBoundingClientRect().top,
      }));
      assert.deepEqual(focus, { skip: true, outline: "solid", top: 16 });
      await page.keyboard.press("Enter");
      assert.equal(await page.evaluate(() => document.activeElement.id), "main");
      await page.getByTestId("lang-kk").focus();
      assert.equal(await page.getByTestId("lang-kk").evaluate((node) => node.matches(":focus-visible") && getComputedStyle(node).outlineStyle === "solid"), true);
      const pairs = await page.evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        function luminance(name) {
          const hex = style.getPropertyValue("--" + name).trim().slice(1);
          const channels = hex.match(/../g).map((value) => parseInt(value, 16) / 255);
          return channels.reduce((sum, c, i) => sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), 0);
        }
        function least(pairs) {
          return Math.min(...pairs.map(([a,b]) => {
            const values = [luminance(a), luminance(b)].sort((x,y) => x-y);
            return (values[1] + 0.05) / (values[0] + 0.05);
          }));
        }
        const text = ["text", "muted", "accent"].flatMap((name) => [["background", name], ["surface", name]]);
        text.push(["accent-ink", "accent"], ["accent-ink", "accent-hover"]);
        return { text: least(text), control: least([
          ["focus", "background"], ["focus", "surface"], ["accent", "background"],
          ["accent-ink", "accent"], ["control-border", "background"], ["control-border", "surface"],
        ]) };
      });
      assert.ok(pairs.text >= 4.5 && pairs.control >= 3);
      return "Semantic structure, keyboard skip and button outline passed; minimum text " + pairs.text.toFixed(2) + ":1, focus/control " + pairs.control.toFixed(2) + ":1.";
    });
  });

  add("T-10", "AC-08", "resilience", "Simulate a blocked request, malformed JSON, missing translation key and disabled JavaScript in fresh browser contexts.", "The original copy remains complete, a localized error appears when scripts are enabled, retry succeeds and no-script content remains usable.", async (browser) => {
    for (const mode of ["blocked", "malformed", "missing-key"]) {
      await visit(browser, "T-10", "injected-" + mode, 375, async (page) => {
        await load(page);
        await page.route(catalogPath, (route) => {
          if (mode === "blocked") return route.abort();
          const malformed = structuredClone(catalog);
          delete malformed.kk.pageTitle;
          return route.fulfill({ contentType: "application/json", body: mode === "malformed" ? "{" : JSON.stringify(malformed) });
        });
        await page.getByTestId("lang-kk").click();
        await page.waitForFunction((message) => document.querySelector('[role="status"]').textContent === message, catalog.en.languageError);
        await localized(page, "en");
        await page.unroute(catalogPath);
        await select(page, "kk");
        await localized(page, "kk");
        assert.equal(await page.getByRole("status").textContent(), "");
      });
    }
    await visit(browser, "T-10", "no-javascript", 375, async (page) => {
      await load(page);
      await localized(page, "en");
      assert.equal(await page.locator(".language-buttons button:disabled").count(), 3);
      assert.equal(await page.locator("[data-section]").count(), 8);
      await page.locator('nav a[href="#contact"]').click();
      assert.equal(new URL(page.url()).hash, "#contact");
    }, { javaScriptEnabled: false });
    return "Blocked, malformed and missing-key responses preserved English and recovered on retry; no-script navigation and copy passed.";
  });

  add("T-11", "AC-09", "privacy", "Inspect deployable source, outbound requests, cookie jar and browser storage after visiting and switching languages.", "Only approved local content resources load; no forms, auth, tracking, cookies, storage or private identifiers.", async (browser) => {
    const code = ["index.html","styles.css","site.js","translations.json"].map((name) => fs.readFileSync(path.join(src, name), "utf8")).join("\n");
    assert.doesNotMatch(code, /\b24B030291\b|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY|(?:api[_-]?key|client[_-]?secret)\s*[:=]\s*['"]/i);
    return visit(browser, "T-11", "clean-session", 375, async (page, context, trace) => {
      await load(page);
      for (const locale of ["kk", "ru", "en"]) await select(page, locale);
      await page.waitForLoadState("networkidle");
      const state = await page.evaluate(async () => ({
        forms: document.forms.length,
        fields: document.querySelectorAll("input,textarea,select,[contenteditable=true]").length,
        frames: document.querySelectorAll("iframe").length,
        cookies: document.cookie,
        local: localStorage.length,
        session: sessionStorage.length,
        workers: (await navigator.serviceWorker.getRegistrations()).length,
      }));
      assert.deepEqual(state, { forms: 0, fields: 0, frames: 0, cookies: "", local: 0, session: 0, workers: 0 });
      assert.deepEqual(await context.cookies(), []);
      assert.ok(trace.requests.every(({ url, method }) => url.startsWith(base) && method === "GET"));
      return "Only " + trace.requests.length + " local GETs. Zero forms, fields, frames, cookies, storage entries and service workers. Targeted credential/ID scan was clear.";
    });
  });

  add("T-13", "AC-11", "performance", "In a fresh browser context read cold-load network responses and sum their on-disk uncompressed sizes.", "Initial candidate resources total under 500,000 bytes; any translations loaded on first render count.", async (browser) => {
    return visit(browser, "T-13", "cold-load", 1440, async (page, context, trace) => {
      await load(page);
      await page.waitForLoadState("networkidle");
      const resources = Array.from(new Set(trace.responses.filter((item) => item.status === 200 && item.url.startsWith(base)).map((item) => new URL(item.url).pathname)));
      for (const item of ["/", "/styles.css", "/site.js"]) assert.ok(resources.includes(item), item);
      const bytes = resources.reduce((sum, resource) => sum + fs.statSync(path.join(src, resource === "/" ? "index.html" : resource.slice(1))).size, 0);
      assert.ok(bytes < 500000);
      return bytes.toLocaleString("en-US") + " bytes across " + resources.join(", ") + "; packaged favicon adds at most 220 bytes if fetched outside page events.";
    });
  });

  add("T-16", "AC-06", "responsive", "Measure page width and text rectangles at 320, 375, 768, 1024 and 1440 px for all three languages.", "Exact requested width, zero horizontal overflow, no essential text rectangles outside viewport and three visible language controls.", async (browser) => {
    for (const width of widths) {
      await visit(browser, "T-16", "matrix-" + width, width, async (page) => {
        await load(page);
        for (const locale of languages) {
          await select(page, locale);
          const measured = await geometry(page);
          assert.equal(measured.width, width, locale);
          assert.equal(measured.scroll, measured.client, locale + " overflow at " + width);
          assert.deepEqual(measured.clipped, []);
          for (const language of languages) assert.equal(await page.getByTestId("lang-" + language).isVisible(), true);
        }
      });
    }
    return "15 width/locale combinations passed at " + widths.join(", ") + " px.";
  });

  add("T-17", "AC-07", "accessibility", "Compare computed hero animation and contact transition with normal and reduced motion preferences.", "Animation is present in normal mode and disabled in reduced mode; interactive controls remain available.", async (browser) => {
    return visit(browser, "T-17", "reduced-motion", 375, async (page) => {
      await load(page);
      const styles = () => page.evaluate(() => [getComputedStyle(document.querySelector(".art-stack")).animationName, getComputedStyle(document.querySelector(".contact-list a")).transitionDuration]);
      const normal = await styles();
      assert.notEqual(normal[0], "none");
      assert.notEqual(normal[1], "0s");
      await page.emulateMedia({ reducedMotion: "reduce" });
      assert.deepEqual(await styles(), ["none", "0s"]);
      await select(page, "ru", true);
      return "Hero animation and link transition were disabled after applying prefers-reduced-motion; switching remained operable.";
    });
  });

  add("T-18", "AC-10", "compatibility-local", "At 375 and 1440 px, load the local site, switch all languages, inspect browser console, network and errors.", "Both engines run the local portfolio without missing resources, failed requests, runtime errors or unexpected console warnings.", async (browser) => {
    for (const width of [375, 1440]) {
      await visit(browser, "T-18", "normal-" + width, width, async (page, context, trace) => {
        await load(page);
        for (const locale of ["kk", "ru", "en"]) {
          await select(page, locale);
          await localized(page, locale);
        }
        await page.waitForLoadState("networkidle");
        assert.deepEqual(trace.console, []);
        assert.deepEqual(trace.pageErrors, []);
        assert.deepEqual(trace.failures, []);
        assert.ok(trace.responses.every(({ status }) => status < 400));
        for (const asset of ["", "styles.css", "site.js", "translations.json"]) {
          assert.ok(trace.responses.some(({ url, status }) => url === base + asset && status === 200), asset);
        }
      });
    }
    return "Two normal sessions had zero warnings, console errors, page errors, failed requests or 4xx/5xx responses. This was a local browser check.";
  });

  add("T-19", "AC-05", "contact-local", "Inspect the two visible contact destinations and privacy text in each language.", "The approved mailto and HTTPS GitHub destinations and localized privacy statement are present.", async (browser) => {
    await inEachLocale(browser, "T-19", async (page, copy) => {
      const links = page.locator("#contact a");
      assert.deepEqual(await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href"))), [email, profile]);
      assert.equal(await links.nth(0).isVisible(), true);
      assert.equal(await links.nth(1).isVisible(), true);
      assert.equal(await page.locator("#privacy p").textContent(), copy.privacyBody);
    });
    return "Exact email and HTTPS profile links plus privacy copy verified in all locales. Mail-client draft is T-07.";
  });

  add("T-20", "AC-06", "readability", "At 320 px and 375 px inspect line boxes for the single-word Russian Privacy navigation label.", "The single word Конфиденциальность remains intact on one line.", async (browser) => {
    for (const width of [375, 320]) {
      await visit(browser, "T-20", "ru-label-" + width, width, async (page) => {
        await load(page);
        await select(page, "ru");
        const label = page.locator('nav a[href="#privacy"]');
        const lines = await label.evaluate((node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return new Set(Array.from(range.getClientRects(), (rect) => Math.round(rect.top))).size;
        });
        assert.ok(lines === 1, (await label.textContent()) + " split across " + lines + " lines at " + width + " px.");
      });
    }
    return "The single-word Russian label stayed on one line at both widths.";
  });

  add("T-21", "AC-01", "translation", "Compare required DOM bindings and metadata keys against all three catalog dictionaries and verify their rendered text.", "Identical non-empty keys, exact English fallback and active locale bindings, with no replacement glyphs.", async (browser) => {
    return visit(browser, "T-21", "catalog-parity", 1440, async (page) => {
      await load(page);
      const status = page.getByRole("status");
      const loading = await status.getAttribute("data-loading");
      const bindings = await page.evaluate(() => ["pageTitle", "pageDescription", "languageError",
        ...Array.from(document.querySelectorAll("[data-i18n]"), (node) => node.dataset.i18n),
        ...Array.from(document.querySelectorAll("[data-i18n-label]"), (node) => node.dataset.i18nLabel),
      ]);
      if (loading !== null) {
        bindings.push("languageLoading");
        assert.equal(loading, catalog.en.languageLoading);
      }
      const keys = [...new Set(bindings)].sort();
      assert.deepEqual(Object.keys(catalog).sort(), ["en", "kk", "ru"]);
      assert.equal(await status.getAttribute("data-fallback"), catalog.en.languageError);
      for (const locale of languages) {
        assert.deepEqual(Object.keys(catalog[locale]).sort(), keys);
        assert.ok(Object.values(catalog[locale]).every((value) => typeof value === "string" && value.trim() && !value.includes("\ufffd")));
        await select(page, locale);
        await localized(page, locale);
      }
      return keys.length + " identical non-empty keys per locale; all rendered bindings matched and no U+FFFD was detected.";
    });
  });

  add("T-22", "AC-12", "packaging-local", "Follow the README preview command on the candidate and request all five deployable files.", "Local preview opens, repo instructions match, and HTML, CSS, JS, JSON and PNG are served separately.", async (browser) => {
    assert.ok(fs.readFileSync(path.join(root, "README.md"), "utf8").includes("python -m http.server 8000 --directory src"));
    return visit(browser, "T-22", "candidate-files", 1440, async (page) => {
      await load(page);
      for (const [name, mime] of Object.entries({ "": "text/html", "styles.css": "text/css", "site.js": "javascript", "translations.json": "application/json", "favicon.png": "image/png" })) {
        const response = await page.request.get(base + name);
        assert.equal(response.status(), 200);
        assert.ok(response.headers()["content-type"].includes(mime), name + ": " + response.headers()["content-type"]);
      }
      return "README command and five separate HTTP 200 resources verified on the candidate; no release tag was used.";
    });
  });

  add("T-23", "AC-06", "visual-evidence", "Capture full-page snapshots of each language at 375 and 1440 px in each browser.", "Every screenshot has the intended language and all eight sections visible in the page document.", async (browser) => {
    for (const width of [375, 1440]) {
      await visit(browser, "T-23", "capture-" + width, width, async (page) => {
        await load(page);
        for (const locale of languages) {
          await select(page, locale);
          await localized(page, locale);
          assert.deepEqual(await page.locator("[data-section]").evaluateAll((nodes) => nodes.map((node) => node.dataset.section)), sections);
          const file = path.join(shots, browser.browserType().name() + "-" + locale + "-" + width + ".png");
          await page.screenshot({ path: file, fullPage: true, animations: "disabled" });
          assert.ok(fs.statSync(file).size > 0);
        }
      });
    }
    return "Six full-page screenshots captured, with all 8 sections for each locale at 375 and 1440 px.";
  });

  add("T-24", "AC-08", "resilience", "Hold the first catalog response while issuing two language selections; release it after the second selection.", "The final selection wins and the catalog is requested only once.", async (browser) => {
    return visit(browser, "T-24", "overlapping-selection", 375, async (page, context, trace) => {
      await load(page);
      let release;
      const gate = new Promise((resolve) => { release = resolve; });
      await page.route(catalogPath, async (route) => {
        await gate;
        await route.continue();
      });
      try {
        const request = page.waitForRequest((req) => req.url().endsWith("/translations.json"));
        await page.getByTestId("lang-kk").click();
        await request;
        await page.getByTestId("lang-ru").click();
        release();
        await page.waitForFunction(() => document.documentElement.lang === "ru");
        await localized(page, "ru");
        assert.equal(trace.requests.filter(({ url }) => url.endsWith("/translations.json")).length, 1);
      } finally {
        release();
      }
      return "Russian won the overlapping KK→RU switch; exactly one catalog request.";
    });
  });

  add("T-26", "AC-05", "professional-link", "Follow the public GitHub link from the candidate in a fresh Chromium context.", "The HTTPS profile URL opens with an HTTP 200 response.", async (browser) => {
    return visit(browser, "T-26", "github-public", 1440, async (page) => {
      await load(page);
      const [response] = await Promise.all([
        page.waitForResponse((item) => item.request().isNavigationRequest() && item.url().toLowerCase().replace(/\/$/, "") === profile.toLowerCase(), { timeout: 15000 }),
        page.locator('#contact a[href^="https:"]').click({ noWaitAfter: true }),
      ]);
      assert.equal(response.status(), 200, "Live public profile response");
      await page.waitForURL((url) => url.origin === "https://github.com" && url.pathname.toLowerCase().replace(/\/$/, "") === "/imnotakomkommer", { waitUntil: "commit", timeout: 15000 });
      return "Followed the site link to the supplied public HTTPS GitHub profile and received HTTP 200.";
    });
  }, true);
  return tests;
}

module.exports = { createTests };
