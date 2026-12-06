"use strict";

const textBindings = [...document.querySelectorAll("[data-i18n]")];
const labelBindings = [...document.querySelectorAll("[data-i18n-label]")];
const description = document.querySelector('meta[name="description"]');
const status = document.querySelector(".language-status");
const buttons = [...document.querySelectorAll(".language-buttons button")];
const locales = ["kk", "ru", "en"];
const requiredKeys = new Set([
  "pageTitle",
  "pageDescription",
  "languageError",
  ...textBindings.map((element) => element.dataset.i18n),
  ...labelBindings.map((element) => element.dataset.i18nLabel),
]);

let catalogRequest;
let selectionVersion = 0;
let activeError = status.dataset.fallback;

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

function loadCatalog() {
  if (!catalogRequest) {
    catalogRequest = fetch("./translations.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Translation request failed");
        }
        return response.json();
      })
      .then(validateCatalog)
      .catch((error) => {
        catalogRequest = undefined;
        throw error;
      });
  }
  return catalogRequest;
}

async function selectLanguage(locale) {
  if (!locales.includes(locale)) {
    return;
  }

  const version = ++selectionVersion;
  status.textContent = "";
  if (locale === document.documentElement.lang) {
    return;
  }

  try {
    const catalog = await loadCatalog();
    if (version !== selectionVersion) {
      return;
    }

    const copy = catalog[locale];
    for (const element of textBindings) {
      element.textContent = copy[element.dataset.i18n];
    }
    for (const element of labelBindings) {
      element.setAttribute("aria-label", copy[element.dataset.i18nLabel]);
    }
    document.title = copy.pageTitle;
    description.content = copy.pageDescription;
    document.documentElement.lang = locale;
    activeError = copy.languageError;

    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.value === locale));
    }
  } catch {
    if (version === selectionVersion) {
      status.textContent = activeError;
    }
  }
}

for (const button of buttons) {
  button.addEventListener("click", () => selectLanguage(button.value));
  button.disabled = false;
}
