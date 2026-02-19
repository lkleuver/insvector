"use client";

import { useEffect, useRef, useCallback } from "react";
import maplibregl from "maplibre-gl";
import type { BBox } from "@/lib/types";

interface MapPickerProps {
  bbox: BBox;
  onBboxChange: (bbox: BBox) => void;
  onZoomChange: (zoom: number) => void;
  initialCenter: [number, number];
  initialZoom: number;
  onViewChange: (center: [number, number], zoom: number) => void;
}

function bboxToGeoJSON(bbox: BBox): GeoJSON.Feature {
  return {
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
  };
}

type Corner = "sw" | "se" | "ne" | "nw";

function cornerLngLat(bbox: BBox, corner: Corner): [number, number] {
  switch (corner) {
    case "sw": return [bbox.sw.lng, bbox.sw.lat];
    case "se": return [bbox.ne.lng, bbox.sw.lat];
    case "ne": return [bbox.ne.lng, bbox.ne.lat];
    case "nw": return [bbox.sw.lng, bbox.ne.lat];
  }
}

function createCornerElement(): HTMLDivElement {
  const el = document.createElement("div");
  el.style.width = "12px";
  el.style.height = "12px";
  el.style.backgroundColor = "#3b82f6";
  el.style.border = "2px solid white";
  el.style.borderRadius = "50%";
  el.style.cursor = "move";
  el.style.boxShadow = "0 1px 3px rgba(0,0,0,0.3)";
  return el;
}

export default function MapPicker({
  bbox,
  onBboxChange,
  onZoomChange,
  initialCenter,
  initialZoom,
  onViewChange,
}: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Record<Corner, maplibregl.Marker | null>>({
    sw: null, se: null, ne: null, nw: null,
  });
  const bboxRef = useRef(bbox);
  const isDraggingBodyRef = useRef(false);
  const dragStartRef = useRef<{ lng: number; lat: number } | null>(null);
  const dragBboxStartRef = useRef<BBox | null>(null);

  // Keep bboxRef in sync
  useEffect(() => {
    bboxRef.current = bbox;
  }, [bbox]);

  const updateBboxSource = useCallback((map: maplibregl.Map, b: BBox) => {
    const source = map.getSource("bbox") as maplibregl.GeoJSONSource | undefined;
    if (source) {
      source.setData(bboxToGeoJSON(b));
    }
  }, []);

  const updateMarkerPositions = useCallback((b: BBox) => {
    const corners: Corner[] = ["sw", "se", "ne", "nw"];
    for (const c of corners) {
      markersRef.current[c]?.setLngLat(cornerLngLat(b, c));
    }
  }, []);

  const handleCornerDrag = useCallback(
    (corner: Corner) => {
      return () => {
        const marker = markersRef.current[corner];
        if (!marker) return;
        const map = mapRef.current;
        if (!map) return;

        const { lng, lat } = marker.getLngLat();
        const prev = bboxRef.current;
        let newBbox: BBox;

        switch (corner) {
          case "sw":
            newBbox = { sw: { lng, lat }, ne: prev.ne };
            break;
          case "se":
            newBbox = { sw: { lng: prev.sw.lng, lat }, ne: { lng, lat: prev.ne.lat } };
            break;
          case "ne":
            newBbox = { sw: prev.sw, ne: { lng, lat } };
            break;
          case "nw":
            newBbox = { sw: { lng, lat: prev.sw.lat }, ne: { lng: prev.ne.lng, lat } };
            break;
        }

        // Normalize so sw < ne
        const normalized: BBox = {
          sw: {
            lng: Math.min(newBbox.sw.lng, newBbox.ne.lng),
            lat: Math.min(newBbox.sw.lat, newBbox.ne.lat),
          },
          ne: {
            lng: Math.max(newBbox.sw.lng, newBbox.ne.lng),
            lat: Math.max(newBbox.sw.lat, newBbox.ne.lat),
          },
        };

        bboxRef.current = normalized;
        updateBboxSource(map, normalized);
        updateMarkerPositions(normalized);
        onBboxChange(normalized);
      };
    },
    [onBboxChange, updateBboxSource, updateMarkerPositions]
  );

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
      center: initialCenter,
      zoom: initialZoom,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-left");

    map.on("load", () => {
      // Add bbox source and layers
      map.addSource("bbox", {
        type: "geojson",
        data: bboxToGeoJSON(bboxRef.current),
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

      // Create corner markers
      const corners: Corner[] = ["sw", "se", "ne", "nw"];
      for (const corner of corners) {
        const marker = new maplibregl.Marker({
          element: createCornerElement(),
          draggable: true,
        })
          .setLngLat(cornerLngLat(bboxRef.current, corner))
          .addTo(map);

        marker.on("drag", handleCornerDrag(corner));
        markersRef.current[corner] = marker;
      }

      // Bbox body drag: mousedown on fill
      map.on("mouseenter", "bbox-fill", () => {
        if (!isDraggingBodyRef.current) {
          map.getCanvas().style.cursor = "grab";
        }
      });
      map.on("mouseleave", "bbox-fill", () => {
        if (!isDraggingBodyRef.current) {
          map.getCanvas().style.cursor = "";
        }
      });

      map.on("mousedown", "bbox-fill", (e) => {
        // Prevent map panning
        e.preventDefault();
        isDraggingBodyRef.current = true;
        dragStartRef.current = { lng: e.lngLat.lng, lat: e.lngLat.lat };
        dragBboxStartRef.current = { ...bboxRef.current };
        map.getCanvas().style.cursor = "grabbing";
      });

      map.on("mousemove", (e) => {
        if (!isDraggingBodyRef.current || !dragStartRef.current || !dragBboxStartRef.current) return;

        const dLng = e.lngLat.lng - dragStartRef.current.lng;
        const dLat = e.lngLat.lat - dragStartRef.current.lat;

        const moved: BBox = {
          sw: {
            lng: dragBboxStartRef.current.sw.lng + dLng,
            lat: dragBboxStartRef.current.sw.lat + dLat,
          },
          ne: {
            lng: dragBboxStartRef.current.ne.lng + dLng,
            lat: dragBboxStartRef.current.ne.lat + dLat,
          },
        };

        bboxRef.current = moved;
        updateBboxSource(map, moved);
        updateMarkerPositions(moved);
        onBboxChange(moved);
      });

      map.on("mouseup", () => {
        if (isDraggingBodyRef.current) {
          isDraggingBodyRef.current = false;
          dragStartRef.current = null;
          dragBboxStartRef.current = null;
          map.getCanvas().style.cursor = "";
        }
      });
    });

    const reportView = () => {
      const z = Math.round(map.getZoom());
      const c = map.getCenter();
      onZoomChange(z);
      onViewChange([c.lng, c.lat], z);
    };

    map.on("zoomend", reportView);
    map.on("moveend", reportView);

    // Fire initial values
    reportView();

    mapRef.current = map;

    return () => {
      const corners: Corner[] = ["sw", "se", "ne", "nw"];
      for (const c of corners) {
        markersRef.current[c]?.remove();
        markersRef.current[c] = null;
      }
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update bbox rectangle and markers when bbox prop changes (e.g. reset)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    updateBboxSource(map, bbox);
    updateMarkerPositions(bbox);
  }, [bbox, updateBboxSource, updateMarkerPositions]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[400px] rounded-lg"
    />
  );
}
