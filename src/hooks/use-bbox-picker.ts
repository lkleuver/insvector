import { useCallback, useEffect, useState } from "react";
import type { BBox } from "@/lib/types";

const STORAGE_KEY = "insvector:bbox";

const DEFAULT_BBOX: BBox = {
  sw: { lng: 5.06, lat: 52.06 },
  ne: { lng: 5.15, lat: 52.12 },
};

function loadBbox(): BBox | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.sw?.lng != null && parsed?.sw?.lat != null && parsed?.ne?.lng != null && parsed?.ne?.lat != null) {
        return parsed;
      }
    }
  } catch { /* ignore */ }
  return null;
}

function saveBbox(bbox: BBox) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bbox));
  } catch { /* ignore */ }
}

export function useBboxPicker() {
  const [bbox, setBboxState] = useState<BBox>(DEFAULT_BBOX);

  // Hydrate from localStorage after mount
  useEffect(() => {
    const saved = loadBbox();
    if (saved) setBboxState(saved);
  }, []);

  const setBbox = useCallback((b: BBox) => {
    setBboxState(b);
    saveBbox(b);
  }, []);

  const clear = useCallback(() => {
    setBboxState(DEFAULT_BBOX);
    saveBbox(DEFAULT_BBOX);
  }, []);

  return { bbox, setBbox, clear };
}
