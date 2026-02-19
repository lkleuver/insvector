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
  recentUrls: string[];
}

export function TileUrlInput({
  url,
  onUrlChange,
  zoom,
  bbox,
  onFetch,
  fetching,
  progress,
  recentUrls,
}: TileUrlInputProps) {
  const tileCount = bbox ? countTilesInBBox(bbox, zoom) : 0;
  const canFetch = url.trim().length > 0 && bbox !== null && !fetching;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium">Tile URL Template</label>
      {recentUrls.length > 0 && (
        <select
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          value=""
          onChange={(e) => {
            if (e.target.value) onUrlChange(e.target.value);
          }}
        >
          <option value="">Select a recent URL...</option>
          {recentUrls.map((u) => (
            <option key={u} value={u}>
              {u.length > 80 ? u.slice(0, 80) + "..." : u}
            </option>
          ))}
        </select>
      )}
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
