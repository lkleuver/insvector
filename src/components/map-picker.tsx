"use client";

import { useEffect, useRef, useCallback } from "react";
import maplibregl from "maplibre-gl";
import type { BBox, LngLat, PickerState } from "@/lib/types";

interface MapPickerProps {
  bbox: BBox | null;
  firstCorner: LngLat | null;
  pickerState: PickerState;
  onMapClick: (lngLat: LngLat) => void;
  onZoomChange: (zoom: number) => void;
}

export default function MapPicker({
  bbox,
  firstCorner,
  pickerState,
  onMapClick,
  onZoomChange,
}: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "&copy; OpenStreetMap contributors",
          },
        },
        layers: [{ id: "osm", type: "raster", source: "osm" }],
      },
      center: [5.2, 52.1],
      zoom: 7,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-left");

    map.on("load", () => {
      map.addSource("bbox", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "bbox-fill",
        type: "fill",
        source: "bbox",
        paint: {
          "fill-color": "#3b82f6",
          "fill-opacity": 0.15,
        },
      });
      map.addLayer({
        id: "bbox-line",
        type: "line",
        source: "bbox",
        paint: {
          "line-color": "#3b82f6",
          "line-width": 2,
        },
      });
    });

    map.on("zoomend", () => {
      onZoomChange(Math.round(map.getZoom()));
    });

    // Fire initial zoom
    onZoomChange(Math.round(map.getZoom()));

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Click handler
  const handleClick = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      if (pickerState === "idle") return;
      onMapClick({ lng: e.lngLat.lng, lat: e.lngLat.lat });
    },
    [pickerState, onMapClick]
  );

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.on("click", handleClick);
    return () => {
      map.off("click", handleClick);
    };
  }, [handleClick]);

  // Update cursor
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.getCanvas().style.cursor = pickerState !== "idle" ? "crosshair" : "";
  }, [pickerState]);

  // Show first corner marker
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
    if (firstCorner && mapRef.current) {
      markerRef.current = new maplibregl.Marker({ color: "#3b82f6" })
        .setLngLat([firstCorner.lng, firstCorner.lat])
        .addTo(mapRef.current);
    }
  }, [firstCorner]);

  // Update bbox rectangle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getSource("bbox")) return;

    const source = map.getSource("bbox") as maplibregl.GeoJSONSource;
    if (!bbox) {
      source.setData({ type: "FeatureCollection", features: [] });
      return;
    }

    source.setData({
      type: "Feature",
      properties: {},
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [bbox.sw.lng, bbox.sw.lat],
            [bbox.ne.lng, bbox.sw.lat],
            [bbox.ne.lng, bbox.ne.lat],
            [bbox.sw.lng, bbox.ne.lat],
            [bbox.sw.lng, bbox.sw.lat],
          ],
        ],
      },
    });
  }, [bbox]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[400px] rounded-lg"
    />
  );
}
