import { AlertCircle, Home } from "lucide-react";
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
      <div className="mx-4 max-w-md text-center">
        <AlertCircle className="mx-auto mb-6 size-12 text-earth-green" aria-hidden="true" />
        <h1 className="mb-2 font-heading text-5xl font-bold text-deep-brown">404</h1>
        <h2 className="mb-6 font-heading text-xl font-semibold text-deep-brown">{heading}</h2>
        <a href={buildLocalizedPublicPath(locale, "/")} className="button-primary">
          <Home className="size-4" aria-hidden="true" />{home}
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
