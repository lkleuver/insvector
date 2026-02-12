import type { BBox, TileCoord } from "./types";

export function lon2tile(lon: number, zoom: number): number {
  return Math.floor(((lon + 180) / 360) * Math.pow(2, zoom));
}

export function lat2tile(lat: number, zoom: number): number {
  const latRad = (lat * Math.PI) / 180;
  return Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
      Math.pow(2, zoom)
  );
}

export function getTilesInBBox(bbox: BBox, zoom: number): TileCoord[] {
  const minTileX = lon2tile(bbox.sw.lng, zoom);
  const maxTileX = lon2tile(bbox.ne.lng, zoom);
  // Tiles count southward: NE lat → smaller tile Y
  const minTileY = lat2tile(bbox.ne.lat, zoom);
  const maxTileY = lat2tile(bbox.sw.lat, zoom);

  const tiles: TileCoord[] = [];
  for (let x = minTileX; x <= maxTileX; x++) {
    for (let y = minTileY; y <= maxTileY; y++) {
      tiles.push({ x, y, z: zoom });
    }
  }
  return tiles;
}

export function buildTileUrl(
  template: string,
  coord: TileCoord
): string {
  return template
    .replace("{z}", String(coord.z))
    .replace("{x}", String(coord.x))
    .replace("{y}", String(coord.y));
}

export function countTilesInBBox(bbox: BBox, zoom: number): number {
  const minTileX = lon2tile(bbox.sw.lng, zoom);
  const maxTileX = lon2tile(bbox.ne.lng, zoom);
  const minTileY = lat2tile(bbox.ne.lat, zoom);
  const maxTileY = lat2tile(bbox.sw.lat, zoom);
  return (maxTileX - minTileX + 1) * (maxTileY - minTileY + 1);
}
