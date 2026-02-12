"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BboxDisplay } from "@/components/bbox-display";
import { TileUrlInput } from "@/components/tile-url-input";
import { FeatureResults } from "@/components/feature-results";
import { useBboxPicker } from "@/hooks/use-bbox-picker";
import { fetchTilesInBBox } from "@/lib/tile-fetcher";
import type { FetchResult } from "@/lib/types";

// MapLibre needs window — disable SSR
const MapPicker = dynamic(() => import("@/components/map-picker"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] rounded-lg bg-muted animate-pulse" />
  ),
});

export default function Home() {
  const { bbox, pickerState, firstCorner, startPicking, handleMapClick, clear } =
    useBboxPicker();

  const [zoom, setZoom] = useState(7);
  const [url, setUrl] = useState("");
  const [fetching, setFetching] = useState(false);
  const [progress, setProgress] = useState<{ fetched: number; total: number } | null>(null);
  const [result, setResult] = useState<FetchResult | null>(null);

  const handleFetch = useCallback(async () => {
    if (!bbox || !url.trim()) return;
    setFetching(true);
    setProgress({ fetched: 0, total: 0 });
    setResult(null);
    try {
      const r = await fetchTilesInBBox(url.trim(), bbox, zoom, (fetched, total) => {
        setProgress({ fetched, total });
      });
      setResult(r);
    } finally {
      setFetching(false);
      setProgress(null);
    }
  }, [bbox, url, zoom]);

  return (
    <div className="min-h-screen p-4 md:p-6">
      <h1 className="text-2xl font-bold mb-4">Insvector — Vector Tile Inspector</h1>
      <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-4 h-[calc(100vh-8rem)]">
        {/* Left: Map */}
        <Card className="overflow-hidden">
          <CardContent className="p-0 h-full">
            <MapPicker
              bbox={bbox}
              firstCorner={firstCorner}
              pickerState={pickerState}
              onMapClick={handleMapClick}
              onZoomChange={setZoom}
            />
          </CardContent>
        </Card>

        {/* Right: Controls + Results */}
        <div className="flex flex-col gap-4 overflow-auto">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Controls</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <TileUrlInput
                url={url}
                onUrlChange={setUrl}
                zoom={zoom}
                bbox={bbox}
                onFetch={handleFetch}
                fetching={fetching}
                progress={progress}
              />
              <BboxDisplay
                bbox={bbox}
                pickerState={pickerState}
                onStartPicking={startPicking}
                onClear={clear}
              />
            </CardContent>
          </Card>

          {result && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Results</CardTitle>
              </CardHeader>
              <CardContent>
                <FeatureResults result={result} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
