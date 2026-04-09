import { Shorturl } from "../types";

const STORAGE_KEY = "shorturl_admin_data";

export function loadShorturls(): Shorturl[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveShorturls(shorturls: Shorturl[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shorturls));
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
  }
}
