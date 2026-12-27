import { ArrowRight } from "lucide-react";
import { buildLocalizedPublicPath, useI18nContext, type Locale } from "@/i18n";
import { usePageSEO } from "@/lib/usePageSEO";

const copy: Record<Locale, [string, string]> = {
  en: ["Page not found", "Return to the homepage"],
  "zh-CN": ["找不到此页面", "返回首页"],
  "pt-BR": ["Página não encontrada", "Voltar à página inicial"],
  fr: ["Page introuvable", "Revenir à l’accueil"],
  ar: ["الصفحة غير موجودة", "العودة إلى الصفحة الرئيسية"],
  es: ["Página no encontrada", "Volver al inicio"],
  ru: ["Страница не найдена", "На главную"],
};

export function NotFoundContent({ locale }: { locale: Locale }) {
  const [heading, home] = copy[locale];
  return (
    <div className="min-h-screen flex items-center justify-center bg-warm-ivory">
      <div className="container text-center py-28">
        <p className="eyebrow" dir="ltr">
          Lecprima · 404
        </p>
        <h1 className="display-heading section-title mb-8">{heading}</h1>
        <a
          href={buildLocalizedPublicPath(locale, "/")}
          className="button-primary"
        >
          {home}
          <ArrowRight
            className="directional-arrow"
            size={17}
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}

export default function NotFound() {
  const { locale } = useI18nContext();
  usePageSEO({ path: "/404", title: copy[locale][0] + " | Lecprima" });
  return <NotFoundContent locale={locale} />;
}
