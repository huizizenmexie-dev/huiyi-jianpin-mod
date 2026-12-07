import type { InsightSlug } from "../insights-index";

export interface InsightReference {
  title: string;
  citation: string;
  url: string;
  doi?: string;
}

// Store destination URLs verbatim rather than parsing Markdown in the browser.
const choline: InsightReference = {
  title: "Choline — Health Professional Fact Sheet",
  citation: "NIH Office of Dietary Supplements",
  url: "https://ods.od.nih.gov/factsheets/Choline-HealthProfessional/",
};
const serine: InsightReference = {
  title: "Phosphatidylserine in the brain: metabolism and function",
  citation: "Kim HY, Huang BX, Spector AA. Progress in Lipid Research. 2014;56:1–18.",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4258547/",
};
const dietaryPhospholipids: InsightReference = {
  title: "Health effects of dietary phospholipids",
  citation: "Küllenberg D, Taylor LA, Schneider M, Massing U. Lipids in Health and Disease. 2012;11:3.",
  url: "https://link.springer.com/article/10.1186/1476-511X-11-3",
};
const cognition: InsightReference = {
  title: "Cognitive decline in the elderly: a double-blind, placebo-controlled multicenter study on efficacy of phosphatidylserine administration",
  citation: "Cenacchi T et al. Aging (Milano). 1993;5(2):123–133.",
  url: "https://pubmed.ncbi.nlm.nih.gov/8323999/",
};
const memoryPilot: InsightReference = {
  title: "The effect of phosphatidylserine-containing omega-3 fatty acids on memory abilities in subjects with subjective memory complaints: a pilot study",
  citation: "Richter Y, Herzog Y, Cohen T, Steinhart Y. Clinical Interventions in Aging. 2010;5:313–316.",
  url: "https://pubmed.ncbi.nlm.nih.gov/21103402/",
};
const exercise: InsightReference = {
  title: "The effects of phosphatidylserine on endocrine response to moderate intensity exercise",
  citation: "Starks MA et al. Journal of the International Society of Sports Nutrition. 2008;5:11.",
  url: "https://pubmed.ncbi.nlm.nih.gov/18662395/",
};
const lecithins: InsightReference = {
  title: "Re-evaluation of lecithins (E 322) as a food additive",
  citation: "EFSA ANS Panel. EFSA Journal. 2017;15(4):4742.",
  url: "https://www.efsa.europa.eu/en/efsajournal/pub/4742",
};
const infantFoods: InsightReference = {
  title: "EFSA opinion on lecithins (E 322) in infant foods and follow-up for other uses",
  citation: "EFSA FAF Panel. EFSA Journal. 2020;18(11):6266.",
  url: "https://www.efsa.europa.eu/en/efsajournal/pub/6266",
};
const aquafeed: InsightReference[] = [
  {
    title: "Review on the dietary effects of phospholipids in fish and crustacean larviculture",
    citation: "Coutteau P, Geurden I, Camara MR, Bergot P, Sorgeloos P. Aquaculture. 1997;155:149–164.",
    url: "https://biblio.ugent.be/publication/185845",
    doi: "10.1016/S0044-8486(97)00125-7",
  },
  {
    title: "The roles of soybean lecithin in aquafeed: a crucial need and update",
    citation: "Wee W et al. Frontiers in Veterinary Science. 2023;10:1188659.",
    url: "https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2023.1188659/full",
  },
  {
    title: "Soy lecithin in a soybean-meal diet for grouper (Epinephelus lanceolatus)",
    citation: "Lin YH, Chen KH, Wu PC. Aquaculture Research. 2022;53:700–706.",
    url: "https://doi.org/10.1111/are.15593",
  },
  {
    title: "Plant ingredients and lecithin in diets for Nile tilapia",
    citation: "El-Naggar K et al. Aquaculture Research. 2021;52:6308–6321.",
    url: "https://onlinelibrary.wiley.com/doi/abs/10.1111/are.15494",
  },
];

export const references: Record<InsightSlug, readonly InsightReference[]> = {
  "phosphatidylcholine-health-supplement-guide": [choline, dietaryPhospholipids],
  "phosphatidylserine-brain-health-guide": [serine, cognition],
  "water-soluble-phospholipid-powder-beverages": [lecithins],
  "high-purity-lecithin-granules-guide": aquafeed,
  "sunflower-lecithin-clean-label-guide": [lecithins],
  "soy-lecithin-sports-nutrition-guide": [lecithins, exercise],
  "phospholipid-supplements-children-guide": [infantFoods],
  "pc-ps-middle-aged-elderly-health-guide": [choline, cognition, memoryPilot],
  "soy-lecithin-plant-based-diet-guide": [lecithins],
  "functional-phospholipids-food-formulation-guide": [lecithins],
};
