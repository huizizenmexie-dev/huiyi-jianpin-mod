import { ChevronDown, Globe } from "lucide-react";
import { useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  useI18nContext,
  LOCALES,
  LOCALE_NAMES,
  LOCALE_FLAGS,
  buildLocalizedPath,
  getPathWithoutLocale,
  loadTranslations,
  type Locale,
} from "@/i18n";

export default function LanguageSwitcher() {
  const [location, setLocation] = useLocation();
  const { locale: currentLocale, t } = useI18nContext();

  const latestSelection = useRef(0);
  const [pending, setPending] = useState<Locale | null>(null);
  const [failed, setFailed] = useState(false);
  const displayedLocale = pending ?? currentLocale;

  const handleLanguageChange = async (langCode: Locale) => {
    // Keep native keyboard focus while chunks load. A later arrow key (even
    // one that returns to the current language) supersedes this request.
    const selection = ++latestSelection.current;
    setFailed(false);
    if (langCode === currentLocale) {
      setPending(null);
      return;
    }
    const initialUrl = window.location.href;
    const stillCurrent = () =>
      latestSelection.current === selection &&
      window.location.href === initialUrl;
    const pathWithoutLocale = getPathWithoutLocale(location);
    const path = buildLocalizedPath(langCode, pathWithoutLocale);
    setPending(langCode);
    try {
      await Promise.all([
        loadTranslations(langCode),
        /^\/products(?:\/|$)/.test(pathWithoutLocale) &&
          import("@/lib/useCatalogue").then(({ loadCatalogue }) =>
            loadCatalogue(langCode)
          ),
      ]);
      if (stillCurrent()) {
        setLocation(path + window.location.search + window.location.hash);
      }
    } catch {
      // Keep the current page and any in-progress form intact on failure.
      if (stillCurrent()) setFailed(true);
    } finally {
      if (latestSelection.current === selection) setPending(null);
    }
  };

  return (
    <label
      className="language-trigger"
      title={LOCALE_NAMES[displayedLocale]}
      aria-busy={!!pending}
    >
      <Globe className="h-4 w-4" aria-hidden="true" />
      <span lang={displayedLocale} aria-hidden="true">
        {displayedLocale === "zh-CN"
          ? "中文"
          : displayedLocale === "ar"
            ? "العربية"
            : displayedLocale.split("-")[0].toUpperCase()}
      </span>
      <ChevronDown className="h-3 w-3" aria-hidden="true" />
      <select
        aria-label={t("common.language", "Language")}
        value={displayedLocale}
        onBlur={() => setFailed(false)}
        onChange={event =>
          handleLanguageChange(event.currentTarget.value as Locale)
        }
      >
        {LOCALES.map(lang => (
          <option key={lang} lang={lang} dir="auto" value={lang}>
            {LOCALE_FLAGS[lang]} {LOCALE_NAMES[lang]}
          </option>
        ))}
      </select>
      {failed && (
        <span className="language-error" role="alert">
          {t("common.language_error")}
        </span>
      )}
    </label>
  );
}
