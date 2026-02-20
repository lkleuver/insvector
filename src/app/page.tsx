"use client";

import { useState, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BboxDisplay } from "@/components/bbox-display";
import { TileUrlInput } from "@/components/tile-url-input";
import { FeatureResults } from "@/components/feature-results";
import { useBboxPicker } from "@/hooks/use-bbox-picker";
import { fetchTilesInBBox } from "@/lib/tile-fetcher";
import { Logo } from "@/components/logo";
import type { FetchResult } from "@/lib/types";

const URLS_KEY = "insvector:recentUrls";
const VIEW_KEY = "insvector:mapView";
const MAX_RECENT_URLS = 10;

const DEFAULT_CENTER: [number, number] = [5.105, 52.09];
const DEFAULT_ZOOM = 12;

function loadRecentUrls(): string[] {
  try {
    const raw = localStorage.getItem(URLS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.slice(0, MAX_RECENT_URLS);
    }
  } catch { /* ignore */ }
  return [];
}

function saveRecentUrls(urls: string[]) {
  try {
    localStorage.setItem(URLS_KEY, JSON.stringify(urls.slice(0, MAX_RECENT_URLS)));
  } catch { /* ignore */ }
}

function addRecentUrl(url: string, current: string[]): string[] {
  const trimmed = url.trim();
  if (!trimmed) return current;
  const filtered = current.filter((u) => u !== trimmed);
  return [trimmed, ...filtered].slice(0, MAX_RECENT_URLS);
}

function loadMapView(): { center: [number, number]; zoom: number } {
  try {
    const raw = localStorage.getItem(VIEW_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.center) && parsed.center.length === 2 && typeof parsed.zoom === "number") {
        return { center: parsed.center as [number, number], zoom: parsed.zoom };
      }
    }
  } catch { /* ignore */ }
  return { center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM };
}

function saveMapView(center: [number, number], zoom: number) {
  try {
    localStorage.setItem(VIEW_KEY, JSON.stringify({ center, zoom }));
  } catch { /* ignore */ }
}

// MapLibre needs window — disable SSR
const MapPicker = dynamic(() => import("@/components/map-picker"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] rounded-lg bg-muted animate-pulse" />
  ),
});

export default function Home() {
  const { bbox, setBbox, clear } = useBboxPicker();

  const [initialView, setInitialView] = useState<{ center: [number, number]; zoom: number }>({ center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM });
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [url, setUrl] = useState("");
  const [recentUrls, setRecentUrls] = useState<string[]>([]);
  const [fetching, setFetching] = useState(false);
  const [progress, setProgress] = useState<{ fetched: number; total: number } | null>(null);
  const [result, setResult] = useState<FetchResult | null>(null);

  // Hydrate from localStorage after mount (client-only)
  useEffect(() => {
    setRecentUrls(loadRecentUrls());
    const saved = loadMapView();
    setInitialView(saved);
    setZoom(saved.zoom);
  }, []);

  const handleViewChange = useCallback((center: [number, number], z: number) => {
    saveMapView(center, z);
  }, []);

  const handleFetch = useCallback(async () => {
    if (!url.trim()) return;

    // Save URL to recent list
    setRecentUrls((prev) => {
      const updated = addRecentUrl(url, prev);
      saveRecentUrls(updated);
      return updated;
    });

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
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-3">
        <Logo size={36} />
        <span>Insvector Gadget <span className="font-normal text-muted-foreground">— Vector Tile Inspector</span></span>
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-4 h-[calc(100vh-8rem)]">
        {/* Left: Map */}
        <Card className="overflow-hidden">
          <CardContent className="p-0 h-full">
            <MapPicker
              bbox={bbox}
              onBboxChange={setBbox}
              onZoomChange={setZoom}
              initialCenter={initialView.center}
              initialZoom={initialView.zoom}
              onViewChange={handleViewChange}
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
                recentUrls={recentUrls}
              />
              <BboxDisplay
                bbox={bbox}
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
