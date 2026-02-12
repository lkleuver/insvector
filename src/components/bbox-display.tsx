"use client";

import type { BBox, PickerState } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface BboxDisplayProps {
  bbox: BBox | null;
  pickerState: PickerState;
  onStartPicking: () => void;
  onClear: () => void;
}

function formatCoord(n: number): string {
  return n.toFixed(5);
}

export function BboxDisplay({ bbox, pickerState, onStartPicking, onClear }: BboxDisplayProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Bounding Box</span>
        {pickerState === "picking_sw" && (
          <Badge variant="secondary">Click first corner</Badge>
        )}
        {pickerState === "picking_ne" && (
          <Badge variant="secondary">Click second corner</Badge>
        )}
        {pickerState === "idle" && bbox && (
          <Badge variant="outline">Set</Badge>
        )}
      </div>
      {bbox ? (
        <div className="text-sm text-muted-foreground font-mono">
          <div>SW: {formatCoord(bbox.sw.lng)}, {formatCoord(bbox.sw.lat)}</div>
          <div>NE: {formatCoord(bbox.ne.lng)}, {formatCoord(bbox.ne.lat)}</div>
        </div>
      ) : (
        <div className="text-sm text-muted-foreground">No bounding box set</div>
      )}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={pickerState !== "idle" ? "secondary" : "default"}
          onClick={onStartPicking}
          disabled={pickerState !== "idle"}
        >
          {pickerState !== "idle" ? "Drawing..." : "Draw BBox"}
        </Button>
        <Button size="sm" variant="outline" onClick={onClear} disabled={!bbox && pickerState === "idle"}>
          Clear
        </Button>
      </div>
    </div>
  );
}
