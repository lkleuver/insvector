"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { BBox } from "@/lib/types";
import { countTilesInBBox } from "@/lib/tile-math";

interface TileUrlInputProps {
  url: string;
  onUrlChange: (url: string) => void;
  zoom: number;
  bbox: BBox | null;
  onFetch: () => void;
  fetching: boolean;
  progress: { fetched: number; total: number } | null;
}

export function TileUrlInput({
  url,
  onUrlChange,
  zoom,
  bbox,
  onFetch,
  fetching,
  progress,
}: TileUrlInputProps) {
  const tileCount = bbox ? countTilesInBBox(bbox, zoom) : 0;
  const canFetch = url.trim().length > 0 && bbox !== null && !fetching;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium">Tile URL Template</label>
      <Input
        placeholder="https://example.com/tiles/{z}/{x}/{y}.pbf"
        value={url}
        onChange={(e) => onUrlChange(e.target.value)}
      />
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <span>Zoom: {zoom}</span>
        {bbox && <span>Tiles: {tileCount}</span>}
      </div>
      <Button onClick={onFetch} disabled={!canFetch}>
        {fetching && progress
          ? `Fetching ${progress.fetched}/${progress.total}...`
          : "Fetch Tiles"}
      </Button>
    </div>
  );
}
