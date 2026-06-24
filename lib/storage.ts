import type { PromotionRecord } from "./types";

const STORAGE_KEY = "promotion-studio-records-v1";

export function loadLocalRecords(): PromotionRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value ? (JSON.parse(value) as PromotionRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalRecords(records: PromotionRecord[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}
