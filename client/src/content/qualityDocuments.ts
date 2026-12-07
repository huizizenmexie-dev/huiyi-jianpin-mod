const certificateLookup = {
  url: "https://www.cnas.org.cn/fzlm/cxxt/index.html",
  key: "quality_page.cnas_lookup",
  label: "How to check a certificate in China",
};

export const qualityDocuments = [
  {
    id: "fssc-22000", name: "FSSC 22000 Certificate",
    reference: {
      url: "https://www.fssc.com/public-register/",
      key: "quality_page.fssc_lookup",
      label: "Search the FSSC public register",
    },
  },
  { id: "iso-22000", name: "ISO 22000 Certificate", reference: certificateLookup },
  { id: "haccp", name: "HACCP Certificate", reference: certificateLookup },
  { id: "container-inspection", name: "Container Inspection Report" },
  {
    id: "gb-1886-358",
    name: "GB 1886.358-2022",
    url: "https://www.ndls.org.cn/standard/detail/2c4a2b79e26e5558485ab68e4e086a5d",
  },
  { id: "non-gmo-1sp", name: "Non-GMO Testing Report 1SP" },
  { id: "non-gmo-liquid", name: "Liquid soy lecithin non-GMO test report", byLot: true },
] as const;

export function getQualityDocumentName(id: string | null, t: (key: string, fallback: string) => string) {
  const index = qualityDocuments.findIndex(document => document.id === id);
  if (index >= 0) return t("quality_page.documents." + index + ".name", qualityDocuments[index].name);
}
