import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";

const checklistCategories = [
  "general", "children", "olderAdult", "accessibility", "health", "pets",
] as const;
type ChecklistCategory = (typeof checklistCategories)[number];

type ChecklistItem = {
  id: string;
  label: string;
  done: boolean;
  translationKey?: string;
  category?: ChecklistCategory;
};

const standardItems: ChecklistItem[] = [
  "backpackWater",
  "backpackFood",
  "backpackFlashlight",
  "backpackRadio",
  "backpackBatteries",
  "backpackCash",
  "backpackFirstAid",
  "backpackMedication",
  "backpackDocuments",
  "backpackCharger",
  "backpackHygiene",
].map((translationKey) => ({
  id: translationKey,
  label: "",
  done: false,
  translationKey,
  category: "general",
}));

const storageKey = "pasapp.backpack.v1";

const preferencesStorageKey = "pasapp.preferences.v1";
const municipalities = [
  "Abanilla", "Abarán", "Águilas", "Albudeite", "Alcantarilla", "Aledo",
  "Alguazas", "Alhama de Murcia", "Archena", "Beniel", "Blanca", "Bullas",
  "Calasparra", "Campos del Río", "Caravaca de la Cruz", "Cartagena",
  "Cehegín", "Ceutí", "Cieza", "Fortuna", "Fuente Álamo de Murcia", "Jumilla",
  "La Unión", "Las Torres de Cotillas", "Librilla", "Lorca", "Lorquí",
  "Los Alcázares", "Mazarrón", "Molina de Segura", "Moratalla", "Mula",
  "Murcia", "Ojós", "Pliego", "Puerto Lumbreras", "Ricote", "San Javier",
  "San Pedro del Pinatar", "Santomera", "Torre-Pacheco", "Totana", "Ulea",
  "Villanueva del Río Segura", "Yecla",
] as const;

const riskTypeIds = [
  "flood", "fire", "weather", "earthquake", "general", "prevention",
] as const;

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type UserPreferences = {
  primaryMunicipality: string;
  interestMunicipalities: string[];
  riskTypes: string[];
};

const defaultPreferences: UserPreferences = {
  primaryMunicipality: "",
  interestMunicipalities: [],
  riskTypes: [],
};

function readPreferences(): UserPreferences {
  try {
    const saved = localStorage.getItem(preferencesStorageKey);
    if (!saved) return defaultPreferences;
    const parsed: unknown = JSON.parse(saved);
    if (typeof parsed !== "object" || parsed === null) return defaultPreferences;
    const value = parsed as Record<string, unknown>;
    return {
      primaryMunicipality:
        typeof value.primaryMunicipality === "string" &&
        municipalities.includes(value.primaryMunicipality as (typeof municipalities)[number])
          ? value.primaryMunicipality
          : "",
      interestMunicipalities: Array.isArray(value.interestMunicipalities)
        ? value.interestMunicipalities.filter(
            (place): place is string =>
              typeof place === "string" &&
              municipalities.includes(place as (typeof municipalities)[number]),
          )
        : [],
      riskTypes: Array.isArray(value.riskTypes)
        ? value.riskTypes.filter(
            (risk): risk is string =>
              typeof risk === "string" &&
              riskTypeIds.includes(risk as (typeof riskTypeIds)[number]),
          )
        : [],
    };
  } catch {
    return defaultPreferences;
  }
}

function readChecklist(): ChecklistItem[] {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return standardItems;
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ChecklistItem =>
        typeof item === "object" &&
        item !== null &&
        typeof item.id === "string" &&
        typeof item.label === "string" &&
        typeof item.done === "boolean" &&
        (item.translationKey === undefined || typeof item.translationKey === "string") &&
        (item.category === undefined ||
          checklistCategories.includes(item.category as ChecklistCategory)),
    );
  } catch {
    return [];
  }
}

export default function App() {
  const { i18n, t } = useTranslation();
  const language = i18n.resolvedLanguage === "en" ? "en" : "es";
  const [items, setItems] = useState<ChecklistItem[]>(readChecklist);
  const [newItem, setNewItem] = useState("");
  const [newItemCategory, setNewItemCategory] = useState<ChecklistCategory>("general");
  const [preferences, setPreferences] = useState<UserPreferences>(readPreferences);
  const [interestMunicipality, setInterestMunicipality] = useState("");
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // The checklist remains usable for this session if browser storage is unavailable.
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(preferencesStorageKey, JSON.stringify(preferences));
    } catch {
      // Preferences remain usable for this session if browser storage is unavailable.
    }
  }, [preferences]);

  useEffect(() => {
    const updateOnline = () => setIsOnline(navigator.onLine);
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  useEffect(() => {
    const captureInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const clearInstallPrompt = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", captureInstallPrompt);
    window.addEventListener("appinstalled", clearInstallPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
      window.removeEventListener("appinstalled", clearInstallPrompt);
    };
  }, []);

  const toggleLanguage = () => {
    void i18n.changeLanguage(language === "es" ? "en" : "es");
  };

  const addItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const label = newItem.trim();
    if (!label) return;
    setItems((current) => [
      ...current,
      { id: crypto.randomUUID(), label, done: false, category: newItemCategory },
    ]);
    setNewItem("");
  };

  const toggleItem = (id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    );
  };

  const removeItem = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  const addInterestMunicipality = (municipality: string) => {
    setInterestMunicipality("");
    if (!municipality) return;
    setPreferences((current) => {
      if (
        municipality === current.primaryMunicipality ||
        current.interestMunicipalities.includes(municipality)
      ) {
        return current;
      }
      return {
        ...current,
        interestMunicipalities: [...current.interestMunicipalities, municipality],
      };
    });
  };

  const removeInterestMunicipality = (municipality: string) => {
    setPreferences((current) => ({
      ...current,
      interestMunicipalities: current.interestMunicipalities.filter(
        (place) => place !== municipality,
      ),
    }));
  };

  const toggleRiskType = (riskType: string) => {
    setPreferences((current) => ({
      ...current,
      riskTypes: current.riskTypes.includes(riskType)
        ? current.riskTypes.filter((risk) => risk !== riskType)
        : [...current.riskTypes, riskType],
    }));
  };

  const clearLocalData = () => {
    if (!window.confirm(t("confirmClearLocalData"))) return;
    localStorage.removeItem(storageKey);
    localStorage.removeItem(preferencesStorageKey);
    setItems([]);
    setPreferences(defaultPreferences);
  };

  const installApp = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } finally {
      setInstallPrompt(null);
    }
  };

  const exportLocalData = () => {
    const exportData = {
      app: "PASapp",
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      storageScope: language === "es"
        ? "Este archivo contiene solo datos guardados localmente en este dispositivo."
        : "This file contains data saved locally on this device only.",
      backpack: items,
      preferences,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pasapp-local-data-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{t("skipToContent")}</a>

      <header className="site-header">
        <a className="brand" href="#inicio" aria-label={t("appName")}>
          <span className="brand-mark" aria-hidden="true">P</span>
          <span className="brand-name">PAS<span>app</span></span>
        </a>

        <nav className="desktop-nav" aria-label={t("mainNavigation")}>
          <a className="nav-link active" href="#inicio">{t("navHome")}</a>
          <a className="nav-link" href="#guias">{t("navGuides")}</a>
          <a className="nav-link" href="#mochila">{t("navBackpack")}</a>
          <a className="nav-link" href="#territorio">{t("navTerritory")}</a>
          <a className="nav-link" href="#mi-espacio">{t("navSpace")}</a>
        </nav>

        <div className="header-actions">
          <span className={`connection-pill ${isOnline ? "online" : "offline"}`}>
            <span className="connection-dot" aria-hidden="true" />
            {isOnline ? t("connected") : t("offline")}
          </span>
          <button
            className="language-button"
            type="button"
            onClick={toggleLanguage}
            aria-label={t("languageSwitch")}
            title={t("language")}
          >
            {language === "es" ? "EN" : "ES"}
          </button>
          <a className="emergency-button" href="tel:112">
            <span aria-hidden="true">112</span>
            <span>{t("call112")}</span>
          </a>
        </div>
      </header>

      <main id="main-content">
        <section className="hero-section" id="inicio" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" />{t("heroEyebrow")}</p>
            <h1 id="hero-title">{t("heroTitle")}<span>{t("heroAccent")}</span></h1>
            <p className="hero-description">{t("heroDescription")}</p>
            <div className="hero-actions">
              <a className="button button-light" href="#guias">
                {t("exploreGuides")} <span aria-hidden="true">↗</span>
              </a>
              <a className="text-link hero-secondary" href="#mochila">{t("prepareToday")}</a>
            </div>
            <p className="hero-note"><span aria-hidden="true">✳</span> {t("heroNote")}</p>
          </div>

          <aside className="hero-emergency" aria-labelledby="emergency-title">
            <div className="emergency-orbit orbit-one" aria-hidden="true" />
            <div className="emergency-orbit orbit-two" aria-hidden="true" />
            <div className="emergency-content">
              <span className="emergency-kicker">{t("emergencyKicker")}</span>
              <div className="emergency-number" aria-hidden="true">112</div>
              <h2 id="emergency-title">{t("emergencyTitle")}</h2>
              <p>{t("emergencyText")}</p>
              <a className="button button-emergency" href="tel:112">
                {t("callEmergency")} <span aria-hidden="true">↗</span>
              </a>
              <span className="emergency-caption">{t("not112Service")}</span>
            </div>
            <span className="emergency-coordinate" aria-hidden="true">37°59′N · 1°08′W</span>
          </aside>
        </section>

        <section className="status-banner" aria-label={t("dataStatus")}>
          <span className="status-icon" aria-hidden="true">i</span>
          <p><strong>{t("statusTitle")}</strong> {isOnline ? t("statusText") : t("offlineStatusText")}</p>
          <div className="status-source-links" aria-label={t("officialSources")}>
            <a href="https://www.112rmurcia.es/" target="_blank" rel="noreferrer">
              {t("official112Short")} <span aria-hidden="true">↗</span>
            </a>
            <a href="https://www.aemet.es/es/eltiempo/prediccion/avisos?k=mur&p=" target="_blank" rel="noreferrer">
              {t("aemetWarnings")} <span aria-hidden="true">↗</span>
            </a>
            <a href="https://webinfantil.proteccioncivil.es/recomendaciones" target="_blank" rel="noreferrer">
              {t("civilProtectionGuidance")} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <section className="section-block" aria-labelledby="start-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow eyebrow-dark">{t("startEyebrow")}</p>
              <h2 id="start-title">{t("startTitle")}</h2>
            </div>
            <p className="section-aside">{t("startDescription")}</p>
          </div>

          <div className="action-grid">
            <a className="action-card action-card-featured" href="#mochila">
              <span className="card-index">01 / {t("actionLabel")}</span>
              <span className="action-icon icon-olive" aria-hidden="true">✓</span>
              <h3>{t("actionPrepare")}</h3>
              <p>{t("actionPrepareText")}</p>
              <span className="card-arrow" aria-hidden="true">↗</span>
            </a>
            <a className="action-card" href="#guias">
              <span className="card-index">02 / {t("actionLabel")}</span>
              <span className="action-icon icon-sand" aria-hidden="true">≡</span>
              <h3>{t("actionGuides")}</h3>
              <p>{t("actionGuidesText")}</p>
              <span className="card-arrow" aria-hidden="true">↗</span>
            </a>
            <a className="action-card action-card-muted" href="#territorio">
              <span className="card-index">03 / {t("actionLabel")}</span>
              <span className="action-icon icon-blue" aria-hidden="true">⌖</span>
              <h3>{t("actionTerritory")}</h3>
              <p>{t("actionTerritoryText")}</p>
              <span className="coming-label">{t("comingSoon")}</span>
            </a>
          </div>
        </section>

        <section className="content-grid">
          <div className="guides-panel" id="guias" aria-labelledby="guides-title">
            <div className="section-heading compact-heading">
              <div>
                <p className="eyebrow eyebrow-dark">{t("guidesEyebrow")}</p>
                <h2 id="guides-title">{t("guidesTitle")}</h2>
              </div>
              <span className="section-count">01 — 03</span>
            </div>

            <article className="guide-feature">
              <div className="guide-symbol" aria-hidden="true">
                <span>112</span><i />
              </div>
              <div className="guide-copy">
                <span className="guide-category">{t("guideCategory")}</span>
                <h3>{t("guideCallTitle")}</h3>
                <p>{t("guideCallText")}</p>
                <a
                  className="text-link"
                  href="https://www.112rmurcia.es/articulo/preguntas-frecuentes"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("readOfficialGuide")} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>

            <div className="guide-list">
              <a
                className="guide-list-item guide-list-link"
                href="https://webinfantil.proteccioncivil.es/documents/20121/0/08-Inundaciones_accesible.pdf/9b11b38f-447a-5eea-38bd-088def20096f"
                target="_blank"
                rel="noreferrer"
              >
                <span className="guide-list-number">02</span>
                <div><h3>{t("guideFloodTitle")}</h3><p>{t("guideFloodSource")}</p></div>
                <span className="guide-lock" aria-hidden="true">↗</span>
              </a>
              <a
                className="guide-list-item guide-list-link"
                href="https://www.cruzroja.es/guiaprevencion/primeros-auxilios.html"
                target="_blank"
                rel="noreferrer"
              >
                <span className="guide-list-number">03</span>
                <div><h3>{t("guideFirstAidTitle")}</h3><p>{t("guideFirstAidSource")}</p></div>
                <span className="guide-lock" aria-hidden="true">↗</span>
              </a>
            </div>
            <p className="source-note">{t("sourceConsulted")}</p>
          </div>

          <aside className="backpack-panel" id="mochila" aria-labelledby="backpack-title">
            <div className="backpack-topline">
              <span className="backpack-badge">{t("savedOnDevice")}</span>
              <span className="backpack-count">{items.filter((item) => item.done).length}/{items.length}</span>
            </div>
            <p className="eyebrow backpack-eyebrow">{t("backpackEyebrow")}</p>
            <h2 id="backpack-title">{t("backpackTitle")}</h2>
            <p className="backpack-description">{t("backpackDescription")}</p>

            {items.length > 0 ? (
              <ul className="checklist">
                {items.map((item) => (
                  <li className={item.done ? "checklist-item is-done" : "checklist-item"} key={item.id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => toggleItem(item.id)}
                      />
                      <span className="custom-checkbox" aria-hidden="true">{item.done ? "✓" : ""}</span>
                      <span className="backpack-item-copy">
                        <span>{item.translationKey ? t(item.translationKey) : item.label}</span>
                        <small>{t(`backpackCategory_${item.category ?? "general"}`)}</small>
                      </span>
                    </label>
                    <button
                      className="remove-item"
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={t("removeItem", { item: item.translationKey ? t(item.translationKey) : item.label })}
                    >×</button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="checklist-empty">{t("checklistEmpty")}</p>
            )}

            <form className="add-item-form" onSubmit={addItem}>
              <label className="visually-hidden" htmlFor="new-backpack-item">{t("newItemLabel")}</label>
              <select
                id="backpack-category"
                value={newItemCategory}
                onChange={(event) => setNewItemCategory(event.target.value as ChecklistCategory)}
                aria-label={t("backpackCategoryLabel")}
              >
                {checklistCategories.map((category) => (
                  <option key={category} value={category}>
                    {t(`backpackCategory_${category}`)}
                  </option>
                ))}
              </select>
              <input
                id="new-backpack-item"
                value={newItem}
                onChange={(event) => setNewItem(event.target.value)}
                placeholder={t("newItemPlaceholder")}
                maxLength={80}
              />
              <button type="submit" aria-label={t("addItem")}>+</button>
            </form>
            <button
              className="print-list-button"
              type="button"
              onClick={() => window.print()}
            >
              {t("printList")}
            </button>
            <p className="local-note"><span aria-hidden="true">⌑</span> {t("localStorageNote")}</p>
            <p className="backpack-source">
              {t("backpackSource")}{" "}
              <a
                href="https://ficheros.proteccioncivil.es/unidadesFormativas/Plan_Familiar_Emergencias_Creacion_propia_UnidadPsicologiaDGPCYE.pdf"
                target="_blank"
                rel="noreferrer"
              >
                {t("readBackpackSource")}
              </a>
            </p>
          </aside>
        </section>

        <section className="territory-panel" id="territorio" aria-labelledby="territory-title">
          <div className="territory-copy">
            <p className="eyebrow eyebrow-dark">{t("territoryEyebrow")}</p>
            <h2 id="territory-title">{t("territoryTitle")}</h2>
            <p>{t("territoryDescription")}</p>
          </div>
          <div className="territory-status">
            <span className="territory-pin" aria-hidden="true">⌖</span>
            <span>{t("territoryStatus")}</span>
          </div>
        </section>

        <section className="space-panel" id="mi-espacio" aria-labelledby="space-title">
          <div className="section-heading space-heading">
            <div>
              <p className="eyebrow eyebrow-dark">{t("spaceEyebrow")}</p>
              <h2 id="space-title">{t("spaceTitle")}</h2>
            </div>
            <p className="section-aside">{t("spaceDescription")}</p>
          </div>

          <div className="preferences-grid">
            <div className="preference-field">
              <label htmlFor="primary-municipality">{t("primaryMunicipality")}</label>
              <select
                id="primary-municipality"
                value={preferences.primaryMunicipality}
                onChange={(event) =>
                  setPreferences((current) => ({
                    ...current,
                    primaryMunicipality: event.target.value,
                    interestMunicipalities: current.interestMunicipalities.filter(
                      (place) => place !== event.target.value,
                    ),
                  }))
                }
              >
                <option value="">{t("chooseMunicipality")}</option>
                {municipalities.map((municipality) => (
                  <option key={municipality} value={municipality}>{municipality}</option>
                ))}
              </select>
            </div>

            <div className="preference-field">
              <label htmlFor="interest-municipality">{t("interestMunicipalities")}</label>
              <div className="interest-add-row">
                <select
                  id="interest-municipality"
                  value={interestMunicipality}
                  onChange={(event) => addInterestMunicipality(event.target.value)}
                >
                  <option value="">{t("chooseMunicipality")}</option>
                  {municipalities
                    .filter(
                      (municipality) =>
                        municipality !== preferences.primaryMunicipality &&
                        !preferences.interestMunicipalities.includes(municipality),
                    )
                    .map((municipality) => (
                      <option key={municipality} value={municipality}>{municipality}</option>
                    ))}
                </select>
              </div>
              {preferences.interestMunicipalities.length > 0 && (
                <ul className="territory-chip-list">
                  {preferences.interestMunicipalities.map((municipality) => (
                    <li key={municipality}>
                      <span>{municipality}</span>
                      <button
                        type="button"
                        onClick={() => removeInterestMunicipality(municipality)}
                        aria-label={t("removeMunicipality", { municipality })}
                      >×</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <fieldset className="risk-preferences">
            <legend>{t("notificationTopics")}</legend>
            <p>{t("notificationsNotActive")}</p>
            <div className="risk-preference-list">
              {riskTypeIds.map((riskType) => (
                <label key={riskType}>
                  <input
                    type="checkbox"
                    checked={preferences.riskTypes.includes(riskType)}
                    onChange={() => toggleRiskType(riskType)}
                  />
                  <span>{t(`riskType_${riskType}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-footer">
            <p>{t("localPreferencesNote")}</p>
            <div className="privacy-actions">
              {installPrompt && (
                <button className="install-local-button" type="button" onClick={() => void installApp()}>
                  {t("installApp")}
                </button>
              )}
              <button className="export-local-button" type="button" onClick={exportLocalData}>
                {t("exportLocalData")}
              </button>
              <button className="clear-local-button" type="button" onClick={clearLocalData}>
                {t("clearLocalData")}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#inicio">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span className="brand-name">PAS<span>app</span></span>
        </a>
        <p>{t("footerDisclaimer")}</p>
        <a href="https://www.112rmurcia.es/" target="_blank" rel="noreferrer">
          {t("official112")} <span aria-hidden="true">↗</span>
        </a>
      </footer>

      <nav className="mobile-nav" aria-label={t("mainNavigation")}>
        <a className="mobile-nav-item active" href="#inicio"><span aria-hidden="true">⌂</span>{t("navHome")}</a>
        <a className="mobile-nav-item" href="#guias"><span aria-hidden="true">≡</span>{t("navGuides")}</a>
        <a className="mobile-nav-item" href="#mochila"><span aria-hidden="true">✓</span>{t("navBackpack")}</a>
        <a className="mobile-nav-item" href="#territorio"><span aria-hidden="true">⌖</span>{t("navTerritory")}</a>
        <a className="mobile-nav-item" href="#mi-espacio"><span aria-hidden="true">◌</span>{t("navSpace")}</a>
      </nav>
    </div>
  );
}
