import { PRODUCT_IMAGES } from "../content/media";
import { PRODUCT_FORMS, type ProductForm } from "../content/product-copy/forms";
import { PRODUCT_SLUGS, type ProductSlug } from "../content/productSlugs";
import { DEFAULT_LOCALE, type Locale } from "../i18n/config";

export const filterCategories = [
  "All",
  "Liquid",
  "Powder",
  "High-Purity",
  "Allergen-Free",
  "Protein/Fiber",
];

export interface ProductSummary {
  id: number;
  slug: ProductSlug;
  image: string;
  name: string;
  shortName: string;
  form: string;
}

interface DirectoryEntry {
  id: number;
  names: Record<Locale, string>;
  shortNames: Partial<Record<Locale, string>>;
  form: ProductForm;
}

// Navigation, home cards and metadata use this directory without loading
// specification tables, application instructions or article bodies.
const directory: Record<ProductSlug, DirectoryEntry> = {
  "soy-lecithin-liquid": {
    id: 1,
    form: "Liquid",
    names: {
      en: "Soy Lecithin Liquid System",
      "zh-CN": "液体大豆卵磷脂系列",
      es: "Sistema de lecitina de soja líquida",
      "pt-BR": "Sistema de lecitina de soja líquida",
      fr: "Système de lécithine de soja liquide",
      ar: "نظام ليسيثين الصويا السائل",
      ru: "Система жидкого соевого лецитина",
    },
    shortNames: {
      en: "Soy Lecithin Liquid",
      "zh-CN": "液体大豆卵磷脂",
      ru: "Жидкий соевый лецитин",
    },
  },
  "soy-lecithin-powder": {
    id: 2,
    form: "Powder",
    names: {
      en: "Soy Lecithin Powder System",
      "zh-CN": "粉末大豆卵磷脂系列",
      es: "Sistema de lecitina de soja en polvo",
      "pt-BR": "Sistema de lecitina de soja em pó",
      fr: "Système de lécithine de soja en poudre",
      ar: "نظام ليسيثين الصويا المسحوق",
      ru: "Система порошкового соевого лецитина",
    },
    shortNames: {
      en: "Soy Lecithin Powder",
      "zh-CN": "粉末大豆卵磷脂",
      ru: "Порошковый соевый лецитин",
    },
  },
  "modified-soy-lecithin": {
    id: 3,
    form: "Liquid / Powder",
    names: {
      en: "Modified Soy Lecithin System",
      "zh-CN": "改性大豆卵磷脂系列",
      es: "Sistema de lecitina de soja modificada",
      "pt-BR": "Sistema de lecitina de soja modificada",
      fr: "Système de lécithine de soja modifiée",
      ar: "نظام ليسيثين الصويا المعدل",
      ru: "Система модифицированного соевого лецитина",
    },
    shortNames: {
      en: "Modified Soy Lecithin",
      "zh-CN": "改性大豆卵磷脂",
      ru: "Модифицированный соевый лецитин",
    },
  },
  phosphatidylcholine: {
    id: 4,
    form: "Powder / Waxy Solid",
    names: {
      en: "Phosphatidylcholine System",
      "zh-CN": "磷脂酰胆碱系列",
      es: "Sistema de fosfatidilcolina",
      "pt-BR": "Sistema de fosfatidilcolina",
      fr: "Système phosphatidylcholine",
      ar: "نظام فوسفاتيديل كولين",
      ru: "Система фосфатидилхолина",
    },
    shortNames: {
      en: "Phosphatidylcholine (PC)",
      "zh-CN": "磷脂酰胆碱 (PC)",
      ru: "Фосфатидилхолин (PC)",
    },
  },
  phosphatidylserine: {
    id: 5,
    form: "Light yellow powder",
    names: {
      en: "Phosphatidylserine System",
      "zh-CN": "磷脂酰丝氨酸系列",
      es: "Sistema de fosfatidilserina",
      "pt-BR": "Sistema de fosfatidilserina",
      fr: "Système phosphatidylsérine",
      ar: "نظام فوسفاتيديل سيرين",
      ru: "Система фосфатидилсерина",
    },
    shortNames: {
      en: "Phosphatidylserine (PS)",
      "zh-CN": "磷脂酰丝氨酸 (PS)",
      ru: "Фосфатидилсерин (PS)",
    },
  },
  "sunflower-lecithin": {
    id: 6,
    form: "Liquid / Powder",
    names: {
      en: "Sunflower Lecithin System",
      "zh-CN": "葵花卵磷脂系列",
      es: "Sistema de lecitina de girasol",
      "pt-BR": "Sistema de lecitina de girassol",
      fr: "Système de lécithine de tournesol",
      ar: "نظام ليسيثين دوار الشمس",
      ru: "Система подсолнечного лецитина",
    },
    shortNames: {
      en: "Sunflower Lecithin",
      "zh-CN": "葵花卵磷脂",
      ru: "Подсолнечный лецитин",
    },
  },
  "soy-dietary-fiber": {
    id: 7,
    form: "Powder",
    names: {
      en: "Soy Dietary Fiber",
      "zh-CN": "大豆膳食纤维",
      es: "Fibra dietaria de soja",
      "pt-BR": "Fibra dietética de soja",
      fr: "Fibre alimentaire de soja",
      ar: "ألياف الصويا الغذائية",
      ru: "Соевые пищевые волокна",
    },
    shortNames: {},
  },
  "soy-protein-isolate": {
    id: 8,
    form: "Light yellow powder",
    names: {
      en: "Gel-Type Soy Protein Isolate",
      "zh-CN": "凝胶型大豆分离蛋白",
      es: "Aislado de proteína de soja tipo gel",
      "pt-BR": "Isolado de proteína de soja tipo gel",
      fr: "Isolat de protéine de soja type gel",
      ar: "معزول بروتين الصويا من نوع الجل",
      ru: "Гелевый изолят соевого белка",
    },
    shortNames: {},
  },
  "soy-oligosaccharide-small-pack": {
    id: 9,
    form: "Powder / Liquid",
    names: {
      en: "Soy Oligosaccharides",
      "zh-CN": "大豆低聚糖",
      es: "Oligosacáridos de soja",
      "pt-BR": "Oligossacarídeos de soja",
      fr: "Oligosaccharides de soja",
      ar: "السكريات قليلة التعدد من الصويا",
      ru: "Соевые олигосахариды",
    },
    shortNames: {},
  },
  "soy-lecithin-granules": {
    id: 10,
    form: "Granules",
    names: {
      en: "Soy Lecithin Granules",
      "zh-CN": "大豆卵磷脂颗粒",
      es: "Gránulos de lecitina de soja",
      "pt-BR": "Grânulos de lecitina de soja",
      fr: "Granulés de lécithine de soja",
      ar: "حبيبات ليسيثين الصويا",
      ru: "Гранулы соевого лецитина",
    },
    shortNames: {},
  },
};

function byProductId(a: ProductSlug, b: ProductSlug) {
  return directory[a].id - directory[b].id;
}

const catalogueOrder = typeof PRODUCT_SLUGS.toSorted === "function"
  ? PRODUCT_SLUGS.toSorted(byProductId)
  : Array.from(PRODUCT_SLUGS).sort(byProductId);

function summary(slug: ProductSlug, locale: Locale): ProductSummary {
  const { id, names, shortNames, form } = directory[slug];
  return {
    id,
    slug,
    image: PRODUCT_IMAGES[slug],
    name: names[locale],
    shortName: shortNames[locale] ?? names[locale],
    form: locale === "en" ? form : PRODUCT_FORMS[form][locale],
  };
}

export function getProductDirectory(
  locale: Locale = DEFAULT_LOCALE
): ProductSummary[] {
  return catalogueOrder.map(slug => summary(slug, locale));
}

export function getProductSummaryBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE
): ProductSummary | undefined {
  const key = catalogueOrder.find(entry => entry === slug);
  return key ? summary(key, locale) : undefined;
}

export function getProductListingNames(
  locale: Locale = DEFAULT_LOCALE
): { slug: string; name: string }[] {
  return getProductDirectory(locale).map(product => ({
    slug: product.slug,
    name: product.shortName,
  }));
}

export const productListingNames = getProductListingNames();

export { getProductMetaDescription } from "../content/product-copy/descriptions";
