import type { InsightSlug } from "../insights-index";

export type GuideSection = readonly [heading: string, paragraph: string, ...moreParagraphs: string[]];
export type GuideBook = Record<InsightSlug, readonly GuideSection[]>;
