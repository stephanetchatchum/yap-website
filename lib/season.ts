import { useSyncExternalStore } from "react";

// New Year theme runs from Dec 26, 2026 until Feb 1, 2027 (visitor's local time).
const START = new Date(2026, 11, 26); // months are 0-based: 11 = December
const END = new Date(2027, 1, 1); // 1 = February

export function isNewYearSeason(now: Date = new Date(), search: string = ""): boolean {
  // Testing override: add ?newyear=1 to any URL to force the theme on.
  if (new URLSearchParams(search).get("newyear") === "1") return true;
  return now >= START && now < END;
}

const noSubscribe = () => () => {};

// The server always renders "off"; the browser then switches it on if in season.
// This avoids a hydration mismatch between server and browser.
export function useNewYearSeason(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => isNewYearSeason(new Date(), window.location.search),
    () => false
  );
}