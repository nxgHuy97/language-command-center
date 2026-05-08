import type { LastSessionData } from "@/types/study";

const LAST_SESSION_KEY = "jlpt-last-session";

export function saveLastSession(data: LastSessionData) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(LAST_SESSION_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Failed to save last session:", error);
  }
}

export function loadLastSession(): LastSessionData | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const rawData = localStorage.getItem(LAST_SESSION_KEY);

    if (!rawData) {
      return null;
    }

    return JSON.parse(rawData) as LastSessionData;
  } catch (error) {
    console.error("Failed to load last session:", error);
    return null;
  }
}

export function clearLastSession() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.removeItem(LAST_SESSION_KEY);
  } catch (error) {
    console.error("Failed to clear last session:", error);
  }
}