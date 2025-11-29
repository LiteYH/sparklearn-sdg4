export type SupportedLanguage = "en" | "ms" | "zh";

export const languages = [
  { code: "en" as const, name: "English", nativeName: "English" },
  { code: "ms" as const, name: "Malay", nativeName: "Bahasa Melayu" },
  { code: "zh" as const, name: "Chinese", nativeName: "中文" },
];

export const isValidLanguage = (lang: string | undefined): lang is SupportedLanguage => {
  return lang !== undefined && ["en", "ms", "zh"].includes(lang);
};

export const getLanguageRoute = (lang: SupportedLanguage | undefined, path: string): string => {
  if (lang) {
    return `/${lang}${path}`;
  }
  return path;
};

export const getLanguageName = (code: SupportedLanguage): string => {
  const language = languages.find(lang => lang.code === code);
  return language?.nativeName || code;
};