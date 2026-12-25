import type { PptSlide } from "./pptParser";
export { parseOpenDesignSlides } from "./pptParser";
export type { PptSlide } from "./pptParser";

export type PptDeckEntry = {
  id: string;
  title: string;
  source: string;
  slideCount: number;
};

export type PptDeckPreview = PptDeckEntry & {
  slides: PptSlide[];
  error?: string;
};

export const PPT_CATALOG_URL = "/ppt/catalog.json";
export const PPT_RECENTS_KEY = "ppt-recent-v1";
