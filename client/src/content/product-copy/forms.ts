import type { ProductTranslations } from "./types";

export const PRODUCT_FORMS = {
  Liquid: {
    "zh-CN": "液体",
    es: "Líquido",
    "pt-BR": "Líquido",
    fr: "Liquide",
    ar: "سائل",
    ru: "Жидкость",
  },
  Powder: {
    "zh-CN": "粉末",
    es: "Polvo",
    "pt-BR": "Pó",
    fr: "Poudre",
    ar: "مسحوق",
    ru: "Порошок",
  },
  "Liquid / Powder": {
    "zh-CN": "液体 / 粉末",
    es: "Líquido o polvo",
    "pt-BR": "Líquida ou em pó",
    fr: "Liquide ou poudre",
    ar: "سائل أو مسحوق",
    ru: "Жидкость / порошок",
  },
  "Powder / Waxy Solid": {
    "zh-CN": "粉末 / 蜡状固体",
    es: "Polvo o sólido ceroso",
    "pt-BR": "Pó ou sólido ceroso",
    fr: "Poudre ou solide cireux",
    ar: "مسحوق أو مادة صلبة شمعية",
    ru: "Порошок / воскообразное твёрдое вещество",
  },
  "Light yellow powder": {
    "zh-CN": "浅黄色粉末",
    es: "Polvo de color amarillo claro",
    "pt-BR": "Pó amarelo-claro",
    fr: "Poudre jaune clair",
    ar: "مسحوق أصفر فاتح",
    ru: "Светло-жёлтый порошок",
  },
  "Powder / Liquid": {
    "zh-CN": "粉末 / 液体",
    es: "Polvo o líquido",
    "pt-BR": "Pó ou líquido",
    fr: "Poudre ou liquide",
    ar: "مسحوق أو سائل",
    ru: "Порошок / жидкость",
  },
  Granules: {
    "zh-CN": "颗粒",
    es: "Gránulos",
    "pt-BR": "Grânulos",
    fr: "Granulés",
    ar: "حبيبات",
    ru: "Гранулы",
  },
} satisfies ProductTranslations;

export type ProductForm = keyof typeof PRODUCT_FORMS;
