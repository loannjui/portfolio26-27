import { computed, ref } from "vue";
import * as jsonStorage from "@/utils/jsonStorage.js";
import { messages } from "./messages.js";

// Must match the languages of the Studio (schemaTypes/locale.ts).
// The first one is the default: it has no URL prefix and is the fallback
// when a translation is missing.
export const LANGUAGES = ["en", "fr"];
export const DEFAULT_LANGUAGE = LANGUAGES[0];

// Language picked by the visitor, kept between visits
const STORAGE_KEY = "lang";

/** Current language, set by the router before each page renders. */
export const lang = ref(DEFAULT_LANGUAGE);

export function setLang(value) {
  lang.value = LANGUAGES.includes(value) ? value : DEFAULT_LANGUAGE;
  document.documentElement.lang = lang.value;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", t("meta.description", lang.value));
}

export function getStoredLang() {
  const stored = jsonStorage.getItem(STORAGE_KEY);
  return LANGUAGES.includes(stored) ? stored : null;
}

export function storeLang(value) {
  try {
    jsonStorage.setItem(STORAGE_KEY, value);
  } catch {
    // localStorage unavailable (private browsing): the choice is not kept
  }
}

/** Language of the browser, if it is one of the site's. */
export function browserLang() {
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];

  for (const tag of preferred) {
    const code = tag?.slice(0, 2).toLowerCase();
    if (LANGUAGES.includes(code)) return code;
  }

  return DEFAULT_LANGUAGE;
}

/** Removes the language prefix of a path: "/fr/projects" → "/projects". */
export function stripLangPrefix(path) {
  for (const code of LANGUAGES) {
    if (code === DEFAULT_LANGUAGE) continue;
    if (path === `/${code}`) return "/";
    if (path.startsWith(`/${code}/`)) return path.slice(code.length + 1);
  }
  return path;
}

/** Adds the language prefix to an internal path: "/projects" → "/fr/projects". */
export function localePath(path, language = lang.value) {
  const clean = stripLangPrefix(path.startsWith("/") ? path : `/${path}`);
  if (language === DEFAULT_LANGUAGE) return clean;
  return clean === "/" ? `/${language}` : `/${language}${clean}`;
}

/** Interface text in the current language, falls back to the default language. */
export function t(key, language = lang.value) {
  return messages[language]?.[key] ?? messages[DEFAULT_LANGUAGE][key] ?? key;
}

export function useI18n() {
  return {
    lang,
    t: (key) => t(key, lang.value),
    localePath: (path) => localePath(path, lang.value),
    // Same page in the other language(s), for the language switcher
    otherLanguages: computed(() => LANGUAGES.filter((code) => code !== lang.value)),
  };
}
