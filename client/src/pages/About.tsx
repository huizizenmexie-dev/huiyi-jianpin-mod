import FadeIn from "@/components/FadeIn";
import { SITE_IMAGES } from "@/content/media";
import ResponsiveImage from "@/components/ResponsiveImage";
/*
 * DESIGN: Agricultural Documentary — Cinematic Storytelling
 * About page: Company intro, animated counters, philosophy, locations
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { MapPin, Eye, ShieldCheck, ChevronRight } from "lucide-react";
import { usePageSEO } from "@/lib/usePageSEO";
import { useI18nContext, buildLocalizedPath } from "@/i18n";

const GMP_IMG = SITE_IMAGES.company;
const QUALITY_IMG = SITE_IMAGES.laboratory;

function useCounter(end: number, suffix = "", duration = 2000) {
  const [count, setCount] = useState(end);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const animate = (now: number) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            setCount(Math.floor(progress * end));
            if (progress < 1) frame = requestAnimationFrame(animate);
          };
          frame = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [end, duration]);

  return { count, ref, suffix };
}

export default function About() {
  const { t, locale } = useI18nContext();
  const counter1 = useCounter(7000, "㎡");
  const counter2 = useCounter(3, "");
  const counter3 = useCounter(10000, "T");
  const counter4 = useCounter(100, "%");

  usePageSEO({ path: "/about" });

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[max(400px,45vh)] flex items-end overflow-hidden pt-32">
        <ResponsiveImage
          src={GMP_IMG}
          preset="editorial"
          sizes="100vw"
          alt={t("image_alt.workbench", "Illustrative arrangement of liquid, powder and granular ingredient samples")}
          pictureClassName="absolute inset-0"
          className="h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/65 to-black/60" />
        <div className="relative container pb-12">
          <nav className="flex items-center gap-2 text-sm text-white/90 mb-4">
            <Link href={buildLocalizedPath(locale, "/")} className="hover:text-white transition-colors">{t("common.home", "Home")}</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white">{t("about_page.breadcrumb", "About Us")}</span>
          </nav>
          <h1 className="font-heading font-bold text-4xl md:text-5xl text-white">
            {t("about_page.hero_title", "About Lecprima")}
          </h1>
          <p className="text-amber-100 font-heading font-medium text-lg mt-2">
            {t("about_page.hero_description", "Rooted in black soil. Built for stable global supply.")}
          </p>
        </div>
      </section>

      {/* Company Introduction */}
      <section className="py-20 lg:py-28 bg-warm-ivory">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <FadeIn>
              <div>
                <p className="text-harvest-gold font-heading font-semibold text-sm uppercase tracking-widest mb-3">
                  {t("about_page.story_eyebrow", "Our Story")}
                </p>
                <h2 className="font-heading font-bold text-3xl text-deep-brown mb-6">
                  {t("about_page.story_title", "From China's Premier Soybean Belt to the World")}
                </h2>
                <div className="space-y-4 text-medium-gray leading-relaxed">
                  <p>
                    {t("about_page.story_paragraphs.0", "Lecprima is a global B2B brand operated by Harbin Huiyi Jianpin Import & Export Trade Co., Ltd. We operate our own manufacturing facility in Liaocheng, Shandong, China, providing global customers with reliable production, quality management and export services.")}
                  </p>
                  <p>
                    {t("about_page.story_paragraphs.1", "From Harbin and Liaocheng, Lecprima connects export service, production planning, quality management and documentation for global B2B buyers of soy lecithin, phospholipids and soy ingredient systems.")}
                  </p>
                  <p>
                    {t("about_page.story_paragraphs.2", "The Liaocheng manufacturing facility includes a 7,000 m² production workshop in Shandong Province, operating three independent computer-controlled automated production lines with an annual processing capacity of 10,000 tons for soy lecithin series products.")}
                  </p>
                  <p>
                    {t("about_page.story_paragraphs.3", "For supplier qualification, request the current ISO 22000 or FSSC 22000 certificate and check the facility, product scope and expiry date. Ask for the lot COA to review acetone insolubles, acid value, peroxide value and heavy metals.")}
                  </p>
                </div>
              </div>
            </FadeIn>
            <FadeIn delay={200}>
              <div className="rounded-xl overflow-hidden shadow-lg">
                <ResponsiveImage
                  src={QUALITY_IMG}
                  preset="editorial"
                  sizes="(max-width: 1023px) 92vw, 560px"
                  alt={t("image_alt.laboratory", "Illustrative laboratory scene with liquid and powder ingredient samples")}
                  className="w-full h-[400px] object-cover"
                />
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Animated Counters */}
      <section className="py-16 bg-earth-green">
        <div className="container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { ...counter1, label: t("about_page.stats.gmp_workshop", "GMP Workshop") },
              { ...counter2, label: t("about_page.stats.automated_lines", "Automated Production Lines"), suffix: "" },
              { ...counter3, label: t("about_page.stats.annual_capacity", "Annual Capacity (Tons)") },
              { ...counter4, label: t("about_page.stats.batch_traceability", "Batch Traceability") },
            ].map((item, i) => (
              <div key={i} ref={item.ref} className="text-center">
                <div className="font-heading font-bold text-4xl md:text-5xl text-white mb-2">
                  {item.count.toLocaleString(locale)}
                  <span className="text-harvest-gold text-2xl ml-1">
                    {i === 0 ? "㎡" : i === 2 ? "T" : i === 3 ? "%" : ""}
                  </span>
                </div>
                <p className="text-white/70 text-sm font-medium">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Corporate Philosophy */}
      <section className="py-20 lg:py-28 bg-soft-green">
        <div className="container">
          <FadeIn>
            <div className="max-w-3xl mx-auto text-center mb-14">
              <p className="text-harvest-gold font-heading font-semibold text-sm uppercase tracking-widest mb-3">
                {t("about_page.philosophy_eyebrow", "Our Philosophy")}
              </p>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-deep-brown">
                {t("about_page.philosophy_title", "Guided by Purpose")}
              </h2>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
            <FadeIn delay={100} className="h-full">
              <div className="h-full min-h-[240px] bg-white rounded-xl p-8 shadow-sm border border-earth-green/10 flex flex-col">
                <div className="w-12 h-12 rounded-full bg-earth-green/10 flex items-center justify-center mb-4">
                  <Eye className="w-6 h-6 text-earth-green" />
                </div>
                <h3 className="font-heading font-semibold text-deep-brown text-xl mb-3">
                  {t("about_page.vision_title", "Vision")}
                </h3>
                <p className="text-medium-gray leading-relaxed">
                  {t("about_page.vision_description", "Unlocking the full value of every Heilongjiang soybean for global health industries while supporting secure, long-term ingredient sourcing.")}
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={200} className="h-full">
              <div className="h-full min-h-[240px] bg-white rounded-xl p-8 shadow-sm border border-earth-green/10 flex flex-col">
                <div className="w-12 h-12 rounded-full bg-earth-green/10 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6 text-earth-green" />
                </div>
                <h3 className="font-heading font-semibold text-deep-brown text-xl mb-3">
                  {t("about_page.quality_policy_title", "Quality Policy")}
                </h3>
                <p className="text-medium-gray leading-relaxed">
                  {t("about_page.quality_policy_description", "Standards define quality. Every batch tested. Every batch traceable. Every shipment documented for procurement confidence.")}
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Locations */}
      <section className="py-20 lg:py-28 bg-warm-ivory">
        <div className="container">
          <FadeIn>
            <div className="text-center mb-14">
              <p className="text-harvest-gold font-heading font-semibold text-sm uppercase tracking-widest mb-3">
                {t("about_page.presence_eyebrow", "Our Presence")}
              </p>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-deep-brown">
                {t("about_page.locations_title", "Locations")}
              </h2>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto items-stretch">
            <FadeIn delay={100} className="h-full">
              <div className="h-full min-h-[220px] bg-white rounded-xl p-8 shadow-sm border border-earth-green/10 text-center flex flex-col items-center justify-center">
                <MapPin className="w-8 h-8 text-earth-green mx-auto mb-4" />
                <h3 className="font-heading font-semibold text-deep-brown text-lg mb-2">
                  {t("about_page.headquarters_title", "Headquarters & Sourcing Base")}
                </h3>
                <p className="text-medium-gray">
                  {t("about_page.headquarters_location", "Harbin, Heilongjiang Province, China")}
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={200} className="h-full">
              <div className="h-full min-h-[220px] bg-white rounded-xl p-8 shadow-sm border border-earth-green/10 text-center flex flex-col items-center justify-center">
                <MapPin className="w-8 h-8 text-earth-green mx-auto mb-4" />
                <h3 className="font-heading font-semibold text-deep-brown text-lg mb-2">
                  {t("about_page.factory_title", "Manufacturing Facility")}
                </h3>
                <p className="text-medium-gray">
                  {t("about_page.factory_location", "Liaocheng, Shandong Province, China (GMP Standard)")}
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>
    </div>
  );
}
