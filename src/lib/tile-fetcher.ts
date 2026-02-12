import Pbf from "pbf";
import { VectorTile } from "@mapbox/vector-tile";
import { inflate } from "pako";
import type { BBox, FetchResult, ParsedFeature, ParsedLayer, ParsedTile, TileCoord } from "./types";
import { buildTileUrl, getTilesInBBox } from "./tile-math";

const MAX_TILES = 256;
const CONCURRENCY = 6;

function isGzip(buf: Uint8Array): boolean {
  return buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b;
}

function parsePbf(data: Uint8Array): ParsedLayer[] {
  const buf = isGzip(data) ? inflate(data) : data;
  const tile = new VectorTile(new Pbf(buf));
  const layers: ParsedLayer[] = [];

  for (const name of Object.keys(tile.layers)) {
    const layer = tile.layers[name];
    const features: ParsedFeature[] = [];
    for (let i = 0; i < layer.length; i++) {
      const f = layer.feature(i);
      const geomTypes = ["Unknown", "Point", "LineString", "Polygon"];
      features.push({
        geometry: geomTypes[f.type] ?? "Unknown",
        properties: f.properties as Record<string, unknown>,
      });
    }
    layers.push({ name, features });
  }
  return layers;
}

async function fetchTile(
  url: string,
  coord: TileCoord
): Promise<{ tile?: ParsedTile; error?: { coord: TileCoord; message: string } }> {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      return { error: { coord, message: `HTTP ${res.status} ${res.statusText}` } };
    }
    const buf = new Uint8Array(await res.arrayBuffer());
    const layers = parsePbf(buf);
    return { tile: { coord, layers } };
  } catch (e) {
    return {
      error: {
        coord,
        message: e instanceof Error ? e.message : "Unknown error",
      },
    };
  }
}

export async function fetchTilesInBBox(
  urlTemplate: string,
  bbox: BBox,
  zoom: number,
  onProgress?: (fetched: number, total: number) => void
): Promise<FetchResult> {
  const coords = getTilesInBBox(bbox, zoom);
  if (coords.length > MAX_TILES) {
    return {
      tiles: [],
      errors: [{ coord: { x: 0, y: 0, z: zoom }, message: `Too many tiles (${coords.length}). Max is ${MAX_TILES}. Zoom out or shrink the bounding box.` }],
      totalFeatures: 0,
    };
  }

  const tiles: ParsedTile[] = [];
  const errors: FetchResult["errors"] = [];
  let fetched = 0;

  // Process in batches of CONCURRENCY
  for (let i = 0; i < coords.length; i += CONCURRENCY) {
    const batch = coords.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      batch.map((coord) => fetchTile(buildTileUrl(urlTemplate, coord), coord))
    );
    for (const r of results) {
      if (r.tile) tiles.push(r.tile);
      if (r.error) errors.push(r.error);
      fetched++;
      onProgress?.(fetched, coords.length);
    }
  }

  const totalFeatures = tiles.reduce(
    (sum, t) => sum + t.layers.reduce((s, l) => s + l.features.length, 0),
    0
  );

  return { tiles, errors, totalFeatures };
}
