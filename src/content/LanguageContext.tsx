import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import fa from "./fa";
import { LanguageContext, type ContentPack, type Language } from "./languageContext";

const loadEnglish = () => import("./en").then((module) => module.default);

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
  const [content, setContent] = useState<ContentPack | null>(() => (readInitialLanguage() === "fa" ? fa : null));

  useEffect(() => {
    if (lang === "en" && !content) {
      void loadEnglish().then(setContent);
    }
  }, [content, lang]);

  const setLanguage = useCallback(async (language: Language) => {
    if (language === "en") {
      const english = await loadEnglish();
      setContent(english);
    } else {
      setContent(fa);
    }
    setLang(language);
    try {
      window.localStorage.setItem("language", language);
    } catch {
      // The URL remains the source of truth when storage is unavailable.
    }
    syncUrl(language);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.body.dataset.lang = lang;
    try {
      window.localStorage.setItem("language", lang);
    } catch {
      // The URL remains the source of truth when storage is unavailable.
    }
    syncUrl(lang);
  }, [lang]);

  const value = useMemo(
    () => (content ? { lang, content, setLanguage } : null),
    [content, lang, setLanguage],
  );

  if (!value) {
    return (
      <div className="boot-splash" role="status" aria-live="polite">
        <span>Loading presentation…</span>
      </div>
    );
  }

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
