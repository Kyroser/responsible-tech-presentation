import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import en from "./en";
import fa from "./fa";
import { LanguageContext, type Language } from "./languageContext";

function readInitialLanguage(): Language {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (fromUrl === "en" || fromUrl === "fa") return fromUrl;
  try {
    const stored = window.localStorage.getItem("language");
    if (stored === "en" || stored === "fa") return stored;
  } catch {
    // Storage can be unavailable in private or restricted contexts.
  }
  return "fa";
}

function syncUrl(language: Language) {
  const url = new URL(window.location.href);
  url.searchParams.set("lang", language);
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(readInitialLanguage);

  const setLanguage = useCallback((language: Language) => {
    setLang(language);
    try {
      window.localStorage.setItem("language", language);
    } catch {
      // The URL remains the source of truth when storage is unavailable.
    }
    syncUrl(language);
  }, []);

  const content = lang === "fa" ? fa : en;

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = content.dir;
    document.body.dataset.lang = lang;
    try {
      window.localStorage.setItem("language", lang);
    } catch {
      // The URL remains the source of truth when storage is unavailable.
    }
    syncUrl(lang);
  }, [content.dir, lang]);

  const value = useMemo(() => ({ lang, content, setLanguage }), [content, lang, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
