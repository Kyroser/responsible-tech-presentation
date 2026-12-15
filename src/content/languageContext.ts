import { createContext, useContext } from "react";

export type Language = "en" | "fa";
export type ContentPack = typeof import("./en").default | typeof import("./fa").default;

export interface LanguageValue {
  lang: Language;
  content: ContentPack;
  setLanguage: (language: Language) => void;
}

export const LanguageContext = createContext<LanguageValue | null>(null);

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside LanguageProvider");
  return value;
}
