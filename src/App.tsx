import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function App() {
  const { i18n, t } = useTranslation();
  const language = i18n.resolvedLanguage === "en" ? "en" : "es";

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    void i18n.changeLanguage(language === "es" ? "en" : "es");
  };

  return (
    <main className="min-h-svh bg-canvas px-4 py-5 text-ink sm:px-6 sm:py-8">
      <div className="mx-auto flex min-h-[calc(100svh-2.5rem)] w-full max-w-3xl flex-col sm:min-h-[calc(100svh-4rem)]">
        <header className="flex items-center justify-between gap-4">
          <a
            className="rounded-md text-lg font-semibold tracking-tight text-ink no-underline"
            href="/"
            aria-label={t("appName")}
          >
            {t("appName")}
          </a>
          <button
            className="min-h-11 min-w-14 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-ink transition hover:border-focus"
            type="button"
            onClick={toggleLanguage}
            aria-label={t("languageSwitch")}
            title={t("language")}
          >
            {language === "es" ? "EN" : "ES"}
          </button>
        </header>

        <section className="my-auto py-12" aria-labelledby="scaffold-title">
          <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-10">
            <p className="mb-3 text-sm font-medium uppercase tracking-[0.12em] text-muted">
              {t("scaffoldLabel")}
            </p>
            <h1
              id="scaffold-title"
              className="text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              {t("appName")}
            </h1>
            <p className="mt-4 max-w-prose text-base leading-7 text-muted">
              {t("pendingContent")}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
