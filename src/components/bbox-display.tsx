"use client";

import type { BBox } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface BboxDisplayProps {
  bbox: BBox;
  onClear: () => void;
}

function formatCoord(n: number): string {
  return n.toFixed(5);
}

export function BboxDisplay({ bbox, onClear }: BboxDisplayProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">Bounding Box</span>
      <div className="text-sm text-muted-foreground font-mono">
        <div>SW: {formatCoord(bbox.sw.lng)}, {formatCoord(bbox.sw.lat)}</div>
        <div>NE: {formatCoord(bbox.ne.lng)}, {formatCoord(bbox.ne.lat)}</div>
      </div>
      <div>
        <Button size="sm" variant="outline" onClick={onClear}>
          Reset
        </Button>
      </div>
    </div>
  );
}
