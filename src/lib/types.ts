export interface LngLat {
  lng: number;
  lat: number;
}

export interface BBox {
  sw: LngLat;
  ne: LngLat;
}

export interface TileCoord {
  x: number;
  y: number;
  z: number;
}

export interface ParsedFeature {
  geometry: string;
  properties: Record<string, unknown>;
}

export interface ParsedLayer {
  name: string;
  features: ParsedFeature[];
}

export interface ParsedTile {
  coord: TileCoord;
  layers: ParsedLayer[];
}

export interface FetchResult {
  tiles: ParsedTile[];
  errors: { coord: TileCoord; message: string }[];
  totalFeatures: number;
}

export type PickerState = "idle" | "picking_sw" | "picking_ne";
