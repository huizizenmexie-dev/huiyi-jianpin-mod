import type { ProductSlug } from "../content/routes";
import { CATALOGUE_COPY } from "../content/product-copy/catalogue";
import { SPECIFICATION_COPY } from "../content/product-copy/specifications";
import { APPLICATION_COPY } from "../content/product-copy/applications";
import { PRODUCT_FORMS } from "../content/product-copy/forms";
import { DEFAULT_LOCALE, type Locale } from "../i18n/config";
import {
  getProductDirectory,
  getProductSummaryBySlug,
  type ProductSummary,
} from "./productDirectory";

export {
  getProductListingNames,
  getProductMetaDescription,
  productListingNames,
} from "./productDirectory";

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ApplicationPainPoint {
  industry: string;
  painPoint: string;
  product: string;
  dosage: string;
  effect: string;
}

export interface Product extends Omit<ProductSummary, "shortName"> {
  subtitle: string;
  quickSpecs: string;
  moq: string;
  category: string[];
  listingSpecs: string;
  specifications: ProductSpec[];
  applications: ApplicationPainPoint[];
  ctaText: string;
}

type ApplicationSource = Omit<ApplicationPainPoint, "product"> & {
  product?: string;
};
type ProductDetails = Omit<Product, keyof ProductSummary | "applications"> & {
  applications: ApplicationSource[];
};

const detailsBySlug = {
  "soy-lecithin-liquid": {
    subtitle: "Phospholipid ≥60% | Four liquid grades",
    quickSpecs:
      "Form: Amber viscous liquid | Models: HXY-1SP/3SP/5SP/1SPN | MOQ: 200 kg",
    moq: "200 kg",
    category: ["Liquid"],
    listingSpecs:
      "Phospholipid ≥60% | Concentrated, bleached, transparent or hydrolyzed",
    specifications: [
      {
        label: "Product Form",
        value: "Yellow to brown viscous liquid; bleached type lighter",
      },
      {
        label: "HXY-1SP (Concentrated)",
        value:
          "Acetone Insoluble ≥60%, Acid Value ≤30 mg KOH/g, Moisture ≤1.0%",
      },
      {
        label: "HXY-3SP (Bleached)",
        value: "Acetone Insoluble ≥62%, Acid Value ≤30 mg KOH/g, lighter color",
      },
      {
        label: "HXY-5SP (Transparent)",
        value: "Acetone Insoluble ≥62%, Acid Value ≤30 mg KOH/g, high clarity",
      },
      {
        label: "HXY-1SPN (Hydrolyzed)",
        value:
          "Acetone Insoluble ≥60%, Acid Value ≤25 mg KOH/g, for water dispersion trials",
      },
      {
        label: "Testing Methods",
        value:
          "Acetone Insoluble (AOCS Ja 4-46), Acid Value (AOCS Ja 6-55), Moisture (GB 5009.3)",
      },
      {
        label: "Documentation",
        value:
          "Ask about ISO 22000 scope and the non-GMO identity preservation statement for HXY-1SPN",
      },
      { label: "Packaging", value: "200kg Iron Drum / 1000kg IBC Tote" },
      {
        label: "Storage",
        value: "Sealed, cool, dry place at 15–30°C. Shelf life 24 months",
      },
    ],
    applications: [
      {
        industry: "Chocolate & Confectionery",
        painPoint:
          "High refining viscosity, difficult molding, cocoa butter overuse",
        product: "HXY-1SP / HXY-3SP",
        dosage: "0.3–0.5% of total fat",
        effect: "Assess flow and mould filling in the buyer’s recipe",
      },
      {
        industry: "Dairy & Instant Beverages",
        painPoint: "Fat floating, clumping, slow dissolution",
        product: "HXY-1SPN",
        dosage: "0.5–2% spray or dry blend",
        effect: "Check dispersion after spraying or dry blending",
      },
      {
        industry: "Bakery & Dough",
        painPoint: "Sticky dough, low volume, fast staling",
        product: "HXY-1SP",
        dosage: "0.3%-1.0% of flour",
        effect:
          "Compare dough extensibility, loaf volume and moisture retention",
      },
    ],
    ctaText: "Need technical selection support for HXY-1SP?",
  },
  "soy-lecithin-powder": {
    subtitle: "Phospholipid ≥96% | HXY-PL series",
    quickSpecs:
      "Form: Fine light yellow powder | Models: HXY-PLP/PLS/PLF/PLG | MOQ: 200 kg",
    moq: "200 kg",
    category: ["Powder"],
    listingSpecs: "Phospholipid ≥96% | Peroxide value ≤5.0 mmol/kg",
    specifications: [
      { label: "Product Form", value: "Fine light yellow powder" },
      {
        label: "Model Options",
        value:
          "Oil-dispersible (HXY-PLP/HXY-PLS) / HXY-PLF / Granules (HXY-PLG)",
      },
      {
        label: "Acetone Insoluble (Phospholipid)",
        value: "≥96% (AOCS Ja 4-46)",
      },
      { label: "Loss on Drying", value: "≤2.0%" },
      { label: "Acid Value", value: "≤36.0 mg KOH/g (AOCS Ja 6-55)" },
      { label: "Peroxide Value", value: "≤5.0 mmol/kg" },
      {
        label: "Documentation",
        value:
          "Ask about ISO 22000 scope and the non-GMO identity preservation statement for HXY-PLF",
      },
      {
        label: "Packaging",
        value: "20kg Kraft Paper Bag with Aluminum Foil Liner",
      },
      {
        label: "Storage",
        value: "Sealed, moisture-proof, 15–30°C. Shelf life 24 months",
      },
    ],
    applications: [
      {
        industry: "Baking & Frying",
        painPoint: "Poor dough handling, fast oxidation, poor crispness",
        product: "HXY-PLP",
        dosage: "0.3%-0.8% of flour",
        effect: "Compare dough tolerance, oxidation and crispness after frying",
      },
      {
        industry: "Technical excipient evaluation",
        painPoint: "Poor aqueous dispersibility in trial formulations",
        product: "HXY-PLF",
        dosage: "As needed",
        effect:
          "Test aqueous dispersion and review the requirements for the intended use",
      },
      {
        industry: "Meat & Protein Processing",
        painPoint: "Fat separation, dust generation",
        product: "HXY-PLP",
        dosage: "0.2%-0.5%",
        effect: "Check fat and water distribution and dust during mixing",
      },
    ],
    ctaText: "Need technical selection support for HXY-PL series?",
  },
  "modified-soy-lecithin": {
    subtitle: "HLB ~10 | Oil-in-water emulsifier",
    quickSpecs:
      "Form: Liquid (HXY-2SP) / Powder (HXY-PLW) | HLB ~10 | MOQ: 200 kg",
    moq: "200 kg",
    category: ["Liquid", "Powder"],
    listingSpecs: "HLB ~10 | Water-dispersible",
    specifications: [
      { label: "Product Form", value: "Liquid (HXY-2SP) / Powder (HXY-PLW)" },
      { label: "Acetone Insoluble", value: "≥60% (Liquid) / ≥96% (Powder)" },
      { label: "HLB Value", value: "About 10, for oil-in-water emulsions" },
      {
        label: "Solubility",
        value:
          "Dispersible in water. Check emulsion stability in the finished formula",
      },
      {
        label: "Documentation",
        value:
          "Ask about the scope and validity of ISO 22000 for the selected grade",
      },
      {
        label: "Packaging",
        value: "200kg Iron Drum (Liquid) / 20kg Kraft Bag (Powder)",
      },
      { label: "Storage", value: "Sealed, moisture-proof, 15–30°C" },
    ],
    applications: [
      {
        industry: "Milk Powder & Instant Beverages",
        painPoint: "Fat floating, clumping, sedimentation",
        product: "HXY-PLW",
        dosage: "0.2%-0.5% dry blending or spraying",
        effect:
          "Compare fat separation, caking and sediment after reconstitution",
      },
      {
        industry: "Bakery & Noodles",
        painPoint: "Long dough formation, poor tensile strength, fast staling",
        product: "HXY-2SP",
        dosage: "0.3%-0.8% of flour",
        effect: "Measure dough rheology and moisture retention",
      },
      {
        industry: "Protein Isolate Processing",
        painPoint: "Slow solubility, lack of gloss, dust",
        product: "HXY-PLW",
        dosage: "As needed",
        effect: "Compare dissolution time and surface gloss",
      },
    ],
    ctaText: "Need technical selection support for Modified Lecithin?",
  },
  phosphatidylcholine: {
    subtitle: "Purity 30%–90% | HXY-PC series",
    quickSpecs: "Purity: 30%–90% | Cold Chain Required for ≥70%",
    moq: "5 kg",
    category: ["High-Purity"],
    listingSpecs: "PC 30%–90% | Cold storage for high-purity grades",
    specifications: [
      {
        label: "Product Form",
        value: "Light yellow powder to yellow waxy solid (depending on purity)",
      },
      { label: "Model Options", value: "HXY-PC 30% / 40% / 50% / 70% / 90%" },
      { label: "PC Content", value: "30%–90%" },
      { label: "Acetone Insoluble", value: "≥96%" },
      { label: "Residual Protein (PC ≥70%)", value: "≤0.5%" },
      {
        label: "Documentation",
        value:
          "Ask about the scope and validity of ISO 22000 for the selected grade",
      },
      { label: "Packaging", value: "5kg / 20kg Aluminum Foil Bag" },
      {
        label: "Storage",
        value:
          "Sealed, moisture-proof. High-purity grades (70%–90%) require -5°C to -10°C cold storage",
      },
    ],
    applications: [
      {
        industry: "Functional foods and supplements",
        painPoint: "Need for documented phospholipid ingredient specifications",
        product: "PC 50%",
        dosage: "As formulated",
        effect:
          "Calculate the PC contribution using the selected grade’s specification",
      },
      {
        industry: "Lipid formulation R&D",
        painPoint: "High-purity lipid material screening",
        product: "PC 70%-90%",
        dosage: "As formulated",
        effect:
          "Compare high-purity PC grades in the buyer’s lipid formulation",
      },
      {
        industry: "Cosmetics",
        painPoint: "Need for phospholipid-based emulsion materials",
        product: "PC 30%",
        dosage: "0.5%-2.0% in emulsions",
        effect: "Compare emulsion texture at the trial dosage",
      },
    ],
    ctaText: "Need high-purity PC for your formulation?",
  },
  phosphatidylserine: {
    subtitle: "Purity 20%–70% | Phospholipid ingredient",
    quickSpecs: "Purity: 20%–70% | Enzymatic Synthesis",
    moq: "5 kg",
    category: ["High-Purity"],
    listingSpecs: "Phospholipid Ingredient | Enzymatic Synthesis",
    specifications: [
      { label: "Product Form", value: "Light yellow powder" },
      { label: "Model Options", value: "HXY-PS 20% / 50% / 70%" },
      { label: "PS Content", value: "20%–70%" },
      { label: "Molecular Character", value: "Amphiphilic" },
      {
        label: "Heavy Metals",
        value: "Pb ≤0.5 ppm, As ≤0.3 ppm, Hg ≤0.1 ppm (typical)",
      },
      {
        label: "Documentation",
        value:
          "Ask about the scope and validity of ISO 22000 for the selected grade",
      },
      { label: "Packaging", value: "5kg / 20kg Aluminum Foil Bag" },
      { label: "Storage", value: "Sealed, moisture-proof, 15–30°C" },
    ],
    applications: [
      {
        industry: "Supplement ingredient evaluation",
        painPoint: "Need for phosphatidylserine specification options",
        product: "PS 50%",
        dosage: "As formulated",
        effect:
          "Calculate the PS contribution from the grade selected for the trial",
      },
      {
        industry: "Dietary supplement blending",
        painPoint: "Need for documented phospholipid ingredient inputs",
        product: "PS 20%",
        dosage: "As formulated",
        effect: "Check the PS input against the recipe and label specification",
      },
      {
        industry: "Technical formulation screening",
        painPoint: "Need for higher-purity PS material",
        product: "PS 70%",
        dosage: "As formulated",
        effect:
          "Check whether the higher PS content meets the formulation target",
      },
    ],
    ctaText: "Which PS grade fits your formulation?",
  },
  "sunflower-lecithin": {
    subtitle: "Phospholipid ≥60% (liquid) / ≥96% (powder) | Sunflower source",
    quickSpecs:
      "Form: Liquid (HXY-SFL) / Powder (HXY-SFP) | Source: 100% Sunflower",
    moq: "200 kg",
    category: ["Allergen-Free"],
    listingSpecs: "From sunflower seeds | Liquid or powder",
    specifications: [
      { label: "Product Form", value: "Liquid (HXY-SFL) / Powder (HXY-SFP)" },
      { label: "Acetone Insoluble", value: "≥60% (Liquid) / ≥96% (Powder)" },
      { label: "Source", value: "100% Sunflower oil byproduct" },
      {
        label: "Allergen Status",
        value: "Request the allergen statement for the selected grade",
      },
      {
        label: "Documentation",
        value:
          "Ask about the scope and validity of ISO 22000 for the selected grade",
      },
      {
        label: "Packaging",
        value: "200kg Iron Drum (Liquid) / 20kg Kraft Bag (Powder)",
      },
      { label: "Storage", value: "Sealed, moisture-proof, 15–30°C" },
    ],
    applications: [
      {
        industry: "Sensitive-label food evaluation",
        painPoint: "Soy allergen concerns",
        product: "HXY-SFL",
        dosage: "As formulated",
        effect:
          "Review the grade’s allergen statement before choosing the wording for the finished product",
      },
      {
        industry: "Clean Label Foods",
        painPoint: "Customers asking about soy and GMO labelling",
        product: "HXY-SFP",
        dosage: "1:1 replacement for soy lecithin",
        effect:
          "Compare the trial with soy lecithin and check the documentation for the intended label",
      },
      {
        industry: "Cosmetics",
        painPoint: "Need to assess emulsification and skin compatibility",
        product: "HXY-SFL",
        dosage: "As formulated",
        effect:
          "Evaluate emulsion texture and suitability in the finished formula",
      },
    ],
    ctaText: "Need an allergen statement for sunflower lecithin?",
  },
  "soy-dietary-fiber": {
    subtitle: "Total fiber ≥60% | J8000 and J18000",
    quickSpecs: "Models: J8000 / J18000 | Total Fiber ≥60%",
    moq: "200 kg",
    category: ["Protein/Fiber"],
    listingSpecs: "Total fiber ≥60% | Water retention trials",
    specifications: [
      { label: "Product Form", value: "Powder (J8000 / J18000)" },
      { label: "Total Dietary Fiber (Wet basis)", value: "≥60%" },
      { label: "Moisture", value: "≤10.0%" },
      { label: "Crude Protein", value: "≤25%" },
      { label: "Ash", value: "≤5%" },
      {
        label: "Source",
        value: "Soybeans from Heilongjiang. Ask about non-GMO documentation",
      },
      {
        label: "Documentation",
        value:
          "Ask about the scope and validity of ISO 22000 for the selected grade",
      },
      { label: "Packaging", value: "25kg Kraft Bag" },
      { label: "Storage", value: "Sealed, moisture-proof" },
    ],
    applications: [
      {
        industry: "Meat Products & Sausages",
        painPoint: "Low yield, fat/water separation",
        product: "J8000",
        dosage: "1%-3%",
        effect:
          "Measure water retention, emulsion stability and finished yield",
      },
      {
        industry: "Baking & Frozen Foods",
        painPoint: "Fast staling, poor freeze-thaw stability",
        product: "J8000",
        dosage: "1%-5% of flour",
        effect:
          "Compare crumb softness and stability after freezing and thawing",
      },
      {
        industry: "High-fiber foods",
        painPoint: "Need for fiber contribution and texture support",
        product: "J18000",
        dosage: "As formulated",
        effect: "Check fiber contribution and texture in the finished recipe",
      },
    ],
    ctaText: "Need fiber for texture and yield improvement?",
  },
  "soy-protein-isolate": {
    subtitle: "Protein ≥90% | Gel value ≥20 g",
    quickSpecs: "Model: J7501 | Protein ≥90% | Gel ≥20g",
    moq: "200 kg",
    category: ["Protein/Fiber"],
    listingSpecs: "Protein ≥90% | Gel Value ≥20g",
    specifications: [
      { label: "Product Form", value: "Light yellow powder (J7501)" },
      { label: "Protein Content", value: "≥90% (Dry basis)" },
      { label: "Moisture", value: "≤7.0%" },
      { label: "pH Value", value: "7.0 ± 0.5" },
      { label: "Gel Value", value: "≥20g" },
      { label: "Water Soluble Nitrogen Rate", value: "≥90%" },
      { label: "Total Bacterial Count", value: "≤30,000 cfu/g" },
      { label: "Coliforms", value: "Negative" },
      {
        label: "Documentation",
        value:
          "Ask about the scope and validity of ISO 22000 for the selected grade",
      },
      { label: "Packaging", value: "25kg Kraft Bag" },
      { label: "Storage", value: "Sealed, moisture-proof" },
    ],
    applications: [
      {
        industry: "Restructured Ham & Roast Meat",
        painPoint: "Poor sliceability, low yield",
        product: "J7501",
        dosage: "2%-4% direct powder addition",
        effect: "Check gel formation, sliceability and water retention",
      },
      {
        industry: "Imitation Seafood",
        painPoint: "Lack of elasticity, poor bite",
        product: "J7501",
        dosage: "Added during low-temp chopping",
        effect: "Measure elasticity and gel strength in the trial batch",
      },
      {
        industry: "Emulsified Sausages",
        painPoint: "Fat separation, high cooking loss",
        product: "J7501",
        dosage: "As formulated",
        effect: "Compare emulsion stability and cooking yield",
      },
    ],
    ctaText: "Need high-gel protein for meat analogs?",
  },
  "soy-oligosaccharide-small-pack": {
    subtitle: "Soy oligosaccharide ingredient",
    quickSpecs: "Oligosaccharide Purity ≥80%",
    moq: "50 kg",
    category: ["Protein/Fiber"],
    listingSpecs: "Powder / Liquid",
    specifications: [
      { label: "Product Form", value: "Powder / Liquid (varies)" },
      {
        label: "Soy Oligosaccharide Purity",
        value: "≥80% (Stachyose + Raffinose, typical)",
      },
      {
        label: "Packaging",
        value: "Small packs; confirm pack size when enquiring",
      },
      { label: "Storage", value: "Sealed, cool, dry environment" },
    ],
    applications: [
      {
        industry: "Functional beverages",
        painPoint: "Oligosaccharide ingredient evaluation",
        dosage: "As formulated",
        effect: "Compare the powder and liquid forms in a beverage trial",
      },
    ],
    ctaText: "Request soy oligosaccharide specifications and packaging options",
  },
  "soy-lecithin-granules": {
    subtitle: "Total phospholipids 97.2% (reference value) | Granular form",
    quickSpecs:
      "Form: Light yellow granules | Acetone Insoluble: 97.2% | MOQ: 200 kg",
    moq: "200 kg",
    category: ["Powder"],
    listingSpecs: "Total phospholipids 97.2% (reference value)",
    specifications: [
      {
        label: "Product Form",
        value:
          "Light yellow soy lecithin granules for blending and dispersion trials",
      },
      {
        label: "Source",
        value:
          "Refined from soybeans. Request origin and non-GMO documentation",
      },
      {
        label: "Acetone Insoluble (Total Phospholipids)",
        value: "97.2% reference value; standard limit ≥95.0% (SN/T 0802.2)",
      },
      {
        label: "Hexane Insoluble",
        value: "0.09% reference value; standard limit ≤0.30% (SN/T 0802.2)",
      },
      {
        label: "Moisture & Volatiles",
        value: "0.40% reference value; standard limit ≤1.0% (GB/T 5009.3)",
      },
      {
        label: "Acid Value",
        value:
          "22.0 mg KOH/g reference value; standard limit ≤30.0 mg KOH/g (GB/T 5530)",
      },
      {
        label: "Peroxide Value",
        value:
          "≤3.0 meq/kg reference value; standard limit ≤10.0 meq/kg (GB/T 5009.227)",
      },
      {
        label: "Heavy Metals",
        value: "Pb not detected; As not detected (GB/T 5009.74 / AOAC 986.15)",
      },
      {
        label: "Nutrition Profile (per 100g)",
        value:
          "Energy 3700 kJ, fat 91g, carbohydrates 8g, protein 0g, sodium 0.04g",
      },
      {
        label: "Key Active Components",
        value:
          "Phospholipid blend containing phosphatidylcholine (PC), phosphatidylethanolamine (PE) and phosphatidylinositol (PI)",
      },
      {
        label: "Storage",
        value:
          "Keep sealed in a cool, dry place away from direct sunlight and moisture",
      },
    ],
    applications: [
      {
        industry: "Dietary supplements",
        painPoint:
          "Need natural phospholipid nutrition in a convenient solid format",
        dosage: "As formulated",
        effect:
          "Calculate the phospholipid contribution of the granules in the blend",
      },
      {
        industry: "Bakery, Chocolate & Confectionery",
        painPoint:
          "Oil-water instability, poor texture, and shorter shelf life",
        dosage: "0.3%-0.8% typical use depending on formula",
        effect: "Check emulsification, texture uniformity, flow and stability",
      },
      {
        industry: "Dairy, Margarine & Processed Foods",
        painPoint: "Fat separation and inconsistent mouthfeel",
        dosage: "As formulated",
        effect: "Compare fat separation and texture in the finished product",
      },
      {
        industry: "Feed & Animal Nutrition",
        painPoint: "Need better dispersion and palatability support",
        dosage: "As formulated",
        effect: "Evaluate dispersion and palatability in a feed trial",
      },
    ],
    ctaText:
      "Need Soy Lecithin Granules for supplements, food, or feed applications?",
  },
} as const satisfies Record<ProductSlug, ProductDetails>;

// Each complete source sentence or table cell must have an entry in every
// translation. SKU codes and the product name used in an application are shared.
type CatalogueDetails = (typeof detailsBySlug)[ProductSlug];
type ProductPhrase =
  | CatalogueDetails["subtitle" | "quickSpecs" | "listingSpecs" | "ctaText"]
  | CatalogueDetails["specifications"][number][keyof ProductSpec]
  | CatalogueDetails["applications"][number][
      "industry" | "painPoint" | "dosage" | "effect"];

const translations = {
  ...CATALOGUE_COPY,
  ...SPECIFICATION_COPY,
  ...APPLICATION_COPY,
  ...PRODUCT_FORMS,
} satisfies Record<
  ProductPhrase | keyof typeof PRODUCT_FORMS,
  Record<Exclude<Locale, "en">, string>
>;

function localizedProduct(summary: ProductSummary, locale: Locale): Product {
  const data = detailsBySlug[summary.slug];
  const t = (phrase: ProductPhrase) =>
    locale === "en" ? phrase : translations[phrase][locale];
  return {
    id: summary.id,
    slug: summary.slug,
    image: summary.image,
    name: summary.name,
    form: summary.form,
    moq: data.moq,
    category: data.category,
    subtitle: t(data.subtitle),
    quickSpecs: t(data.quickSpecs),
    listingSpecs: t(data.listingSpecs),
    ctaText: t(data.ctaText),
    specifications: data.specifications.map(spec => ({
      label: t(spec.label),
      value: t(spec.value),
    })),
    applications: data.applications.map(application => ({
      industry: t(application.industry),
      painPoint: t(application.painPoint),
      product: "product" in application ? application.product : summary.name,
      dosage: t(application.dosage),
      effect: t(application.effect),
    })),
  };
}

export function getProducts(locale: Locale = DEFAULT_LOCALE): Product[] {
  return getProductDirectory(locale).map(product =>
    localizedProduct(product, locale)
  );
}

export const products = getProducts();

export function getProductBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE
): Product | undefined {
  const product = getProductSummaryBySlug(slug, locale);
  return product ? localizedProduct(product, locale) : undefined;
}

export const filterCategories = [
  "All",
  "Liquid",
  "Powder",
  "High-Purity",
  "Allergen-Free",
  "Protein/Fiber",
];
