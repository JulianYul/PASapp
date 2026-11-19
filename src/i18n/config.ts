import i18n from "i18next";
import { initReactI18next } from "react-i18next";

void i18n.use(initReactI18next).init({
  lng: "es",
  fallbackLng: "es",
  supportedLngs: ["es", "en"],
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
  resources: {
    es: {
      translation: {
        appName: "PASapp",
        language: "Idioma",
        languageSwitch: "Cambiar idioma",
        scaffoldLabel: "Estructura inicial",
        pendingContent: "Contenido pendiente de definir.",
      },
    },
    en: {
      translation: {
        appName: "PASapp",
        language: "Language",
        languageSwitch: "Change language",
        scaffoldLabel: "Initial scaffold",
        pendingContent: "Content to be defined.",
      },
    },
  },
});

export default i18n;
