"use client";

import { useState, useSyncExternalStore } from "react";
import { useNewYearSeason } from "@/lib/season";

const STORAGE_KEY = "yap-newyear-banner-dismissed";
const noSubscribe = () => () => {};

function readDismissed(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export default function NewYearBanner() {
  const inSeason = useNewYearSeason();
  const dismissedEarlier = useSyncExternalStore(noSubscribe, readDismissed, () => false);
  const [dismissed, setDismissed] = useState(false);

  function dismiss() {
    setDismissed(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  }

  if (!inSeason || dismissed || dismissedEarlier) return null;

  return (
    <div className="bg-white border-b-2 border-gold text-navy">
      <div className="max-w-6xl mx-auto flex items-center gap-3 px-4 py-2 text-sm">
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-gold flex-shrink-0" aria-hidden="true">
          <path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2z" />
          <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
        </svg>
        <p className="flex-1">
          <span className="font-heading font-bold">Happy New Year 2027</span>{" "}
          <span className="text-gray-600">from Yigil Academy</span>
        </p>
        <button
          onClick={dismiss}
          aria-label="Dismiss New Year banner"
          className="p-1 rounded-lg text-gray-500 hover:text-navy hover:bg-gray-100 transition"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4" aria-hidden="true">
            <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>
  );
}