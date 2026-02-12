import { useCallback, useState } from "react";
import type { BBox, LngLat, PickerState } from "@/lib/types";

export function useBboxPicker() {
  const [bbox, setBbox] = useState<BBox | null>(null);
  const [pickerState, setPickerState] = useState<PickerState>("idle");
  const [firstCorner, setFirstCorner] = useState<LngLat | null>(null);

  const startPicking = useCallback(() => {
    setBbox(null);
    setFirstCorner(null);
    setPickerState("picking_sw");
  }, []);

  const handleMapClick = useCallback(
    (lngLat: LngLat) => {
      if (pickerState === "picking_sw") {
        setFirstCorner(lngLat);
        setPickerState("picking_ne");
      } else if (pickerState === "picking_ne" && firstCorner) {
        // Auto-normalize: SW = min coords, NE = max coords
        const sw: LngLat = {
          lng: Math.min(firstCorner.lng, lngLat.lng),
          lat: Math.min(firstCorner.lat, lngLat.lat),
        };
        const ne: LngLat = {
          lng: Math.max(firstCorner.lng, lngLat.lng),
          lat: Math.max(firstCorner.lat, lngLat.lat),
        };
        setBbox({ sw, ne });
        setFirstCorner(null);
        setPickerState("idle");
      }
    },
    [pickerState, firstCorner]
  );

  const clear = useCallback(() => {
    setBbox(null);
    setFirstCorner(null);
    setPickerState("idle");
  }, []);

  return { bbox, pickerState, firstCorner, startPicking, handleMapClick, clear };
}
