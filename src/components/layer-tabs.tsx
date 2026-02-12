"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { FeatureTable } from "./feature-table";
import { PropertySummary } from "./property-summary";
import type { ParsedTile, ParsedFeature } from "@/lib/types";

interface LayerTabsProps {
  tiles: ParsedTile[];
}

export function LayerTabs({ tiles }: LayerTabsProps) {
  // Merge features across tiles by layer name
  const layerMap = new Map<string, ParsedFeature[]>();
  for (const tile of tiles) {
    for (const layer of tile.layers) {
      const existing = layerMap.get(layer.name) ?? [];
      existing.push(...layer.features);
      layerMap.set(layer.name, existing);
    }
  }

  const layerNames = Array.from(layerMap.keys()).sort();

  if (layerNames.length === 0) {
    return <div className="text-sm text-muted-foreground">No layers found</div>;
  }

  return (
    <Tabs defaultValue={layerNames[0]}>
      <TabsList className="flex-wrap h-auto">
        {layerNames.map((name) => (
          <TabsTrigger key={name} value={name} className="gap-1">
            {name}
            <Badge variant="secondary" className="text-xs ml-1">
              {layerMap.get(name)!.length}
            </Badge>
          </TabsTrigger>
        ))}
      </TabsList>
      {layerNames.map((name) => (
        <TabsContent key={name} value={name}>
          <PropertySummary features={layerMap.get(name)!} />
          <FeatureTable features={layerMap.get(name)!} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
