import { ArrowDown, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { buildLocalizedPath, useI18nContext } from "@/i18n";
import ResponsiveImage from "./ResponsiveImage";

interface PageIntroProps {
  page: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  jumpTo: string;
  jumpLabel: string;
}

/** Keep the main photograph clear and the first useful section one click away. */
export default function PageIntro({
  page,
  title,
  description,
  image,
  alt,
  jumpTo,
  jumpLabel,
}: PageIntroProps) {
  const { t, locale } = useI18nContext();
  return (
    <header className="page-intro">
      <div className="container">
        <nav className="breadcrumb" aria-label={page}>
          <Link href={buildLocalizedPath(locale, "/")}>{t("common.home")}</Link>
          <ChevronRight
            size={14}
            className="directional-arrow"
            aria-hidden="true"
          />
          <span aria-current="page">{page}</span>
        </nav>
        <div className="page-intro-grid">
          <div>
            <h1 className="display-heading">{title}</h1>
            <p className="section-description">{description}</p>
            <a className="text-link" href={"#" + jumpTo}>
              {jumpLabel}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
          <ResponsiveImage
            preset="editorial"
            src={image}
            alt={alt}
            sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1279px) 42vw, 512px"
            pictureClassName="page-photo"
            loading="eager"
            fetchPriority="high"
          />
        </div>
      </div>
    </header>
  );
}

export function SectionHeading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{label}</p>
      <h2 className="display-heading section-title">{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}
