export type ClaimVerificationStatus = "unverified" | "reviewed" | "approved" | "expired";
export type ClaimPublicationStatus = "do-not-publish" | "publishable";

export interface EvidenceLedgerEntry {
  claimId: string;
  exactPublicWording: string;
  productGrade: string;
  sourceDocument: string;
  sourceOwner: string;
  sourceDate: string;
  applicableMarket: string;
  verificationStatus: ClaimVerificationStatus;
  reviewer: string;
  expiryDate: string;
  pageUsage: string[];
  publicationStatus: ClaimPublicationStatus;
}

export const evidenceLedger: EvidenceLedgerEntry[] = [
  {
    claimId: "business-relationship-own-liaocheng-facility",
    exactPublicWording:
      "Lecprima is a global B2B brand operated by Harbin Huiyi Jianpin Import & Export Trade Co., Ltd. We operate our own manufacturing facility in Liaocheng, Shandong, China, providing global customers with reliable production, quality management and export services.",
    productGrade: "All Lecprima export product lines",
    sourceDocument: "Business owner direct confirmation in Codex thread",
    sourceOwner: "Business owner",
    sourceDate: "2026-07-06",
    applicableMarket: "Global B2B website",
    verificationStatus: "approved",
    reviewer: "Business owner",
    expiryDate: "No fixed expiry; review on company relationship change",
    pageUsage: ["/", "/about/", "/contact/", "/quality/"],
    publicationStatus: "publishable",
  },
  {
    claimId: "cert-fssc-22000-public-certificate",
    exactPublicWording: "FSSC 22000",
    productGrade: "Soy phospholipids and small-pack soy products as specified on the supplied scan",
    sourceDocument: "Owner-supplied bilingual V5.1 scan. The printed registration date follows the FSSC V5.1 withdrawal deadline. Current register entry requested.",
    sourceOwner: "Shandong Lanhe Biotechnology Co., Ltd.",
    sourceDate: "2025-12-17",
    applicableMarket: "Global B2B website",
    verificationStatus: "reviewed",
    reviewer: "Scan checked against the FSSC transition schedule on 2026-12-07",
    expiryDate: "2028-12-16 printed; current FSSC status unconfirmed",
    pageUsage: [],
    publicationStatus: "do-not-publish",
  },
  {
    claimId: "cert-iso-22000-public-certificate",
    exactPublicWording: "ISO 22000",
    productGrade: "Product grades with documented certificate scope",
    sourceDocument: "Current certificate and applicable scope requested from owner",
    sourceOwner: "Business owner review required",
    sourceDate: "2026-07-01",
    applicableMarket: "Global B2B website",
    verificationStatus: "reviewed",
    reviewer: "Pending business owner confirmation",
    expiryDate: "Pending certificate expiry extraction",
    pageUsage: [],
    publicationStatus: "do-not-publish",
  },
  {
    claimId: "high-risk-performance-percentages",
    exactPublicWording: "Performance percentage claims such as viscosity reduction or wetting time reduction",
    productGrade: "All product grades",
    sourceDocument: "Business-provided COA/TDS/application reports required before publication",
    sourceOwner: "Business owner",
    sourceDate: "Not provided",
    applicableMarket: "All markets",
    verificationStatus: "unverified",
    reviewer: "Not reviewed",
    expiryDate: "Not applicable until approved",
    pageUsage: [],
    publicationStatus: "do-not-publish",
  },
  {
    claimId: "high-risk-health-and-drug-claims",
    exactPublicWording: "Health, cognitive, liver, bioavailability, infant, pharmaceutical or drug-delivery claims",
    productGrade: "All product grades",
    sourceDocument: "Regulatory and technical evidence required before publication",
    sourceOwner: "Business owner",
    sourceDate: "Not provided",
    applicableMarket: "All markets",
    verificationStatus: "unverified",
    reviewer: "Not reviewed",
    expiryDate: "Not applicable until approved",
    pageUsage: [],
    publicationStatus: "do-not-publish",
  },
];

export function getPublishableClaims() {
  return evidenceLedger.filter(claim => claim.publicationStatus === "publishable" && claim.verificationStatus === "approved");
}
