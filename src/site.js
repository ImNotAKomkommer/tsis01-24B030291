"use strict";

const textBindings = [...document.querySelectorAll("[data-i18n]")];
const labelBindings = [...document.querySelectorAll("[data-i18n-label]")];
const description = document.querySelector('meta[name="description"]');
const status = document.querySelector(".language-status");
const buttons = [...document.querySelectorAll(".language-buttons button")];
const locales = ["kk", "ru", "en"];
const catalogTimeoutMs = 8000;
const requiredKeys = new Set([
  "pageTitle",
  "pageDescription",
  "languageLoading",
  "languageError",
  ...textBindings.map((element) => element.dataset.i18n),
  ...labelBindings.map((element) => element.dataset.i18nLabel),
]);

let catalog;
let catalogRequest;
let selectionVersion = 0;
let activeMessages = {
  languageLoading: status.dataset.loading,
  languageError: status.dataset.fallback,
};

function validateCatalog(catalog) {
  for (const locale of locales) {
    const copy = catalog?.[locale];
    if (!copy || typeof copy !== "object" || Array.isArray(copy)) {
      throw new Error("Invalid locale dictionary");
    }
    for (const key of requiredKeys) {
      if (!Object.hasOwn(copy, key) || typeof copy[key] !== "string" || !copy[key].trim()) {
        throw new Error("Invalid translation value");
      }
    }
  }
  return catalog;
}

async function fetchCatalog() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), catalogTimeoutMs);
  try {
    const response = await fetch("./translations.json", { signal: controller.signal });
    if (!response.ok) {
      throw new Error("Translation request failed");
    }
    return validateCatalog(await response.json());
  } finally {
    clearTimeout(timer);
  }
}

function loadCatalog() {
  if (!catalogRequest) {
    catalogRequest = fetchCatalog()
      .then((loadedCatalog) => {
        catalog = loadedCatalog;
        return loadedCatalog;
      })
      .finally(() => {
        catalogRequest = undefined;
      });
  }
  return catalogRequest;
}

async function selectLanguage(locale) {
  if (!locales.includes(locale)) {
    return;
  }

  const version = ++selectionVersion;
  if (locale === document.documentElement.lang) {
    status.textContent = "";
    return;
  }

  let translations = catalog;
  if (!translations) {
    status.textContent = activeMessages.languageLoading;
    try {
      translations = await loadCatalog();
    } catch {
      if (version === selectionVersion) {
        status.textContent = activeMessages.languageError;
      }
      return;
    }
  }
  if (version !== selectionVersion) {
    return;
  }

  status.textContent = "";
  const copy = translations[locale];
  for (const element of textBindings) {
    element.textContent = copy[element.dataset.i18n];
  }
  for (const element of labelBindings) {
    element.setAttribute("aria-label", copy[element.dataset.i18nLabel]);
  }
  document.title = copy.pageTitle;
  description.content = copy.pageDescription;
  document.documentElement.lang = locale;
  activeMessages = copy;

  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.value === locale));
  }
}

for (const button of buttons) {
  button.addEventListener("click", () => selectLanguage(button.value));
  button.disabled = false;
}
