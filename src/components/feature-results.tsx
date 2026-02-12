"use client";

import { Separator } from "@/components/ui/separator";
import { LayerTabs } from "./layer-tabs";
import type { FetchResult } from "@/lib/types";

interface FeatureResultsProps {
  result: FetchResult;
}

export function FeatureResults({ result }: FeatureResultsProps) {
  return (
    <div className="flex flex-col gap-3">
      <Separator />
      <div className="flex gap-4 text-sm">
        <span>
          <span className="font-medium">{result.tiles.length}</span> tiles loaded
        </span>
        <span>
          <span className="font-medium">{result.totalFeatures}</span> features
        </span>
        {result.errors.length > 0 && (
          <span className="text-destructive">
            <span className="font-medium">{result.errors.length}</span> errors
          </span>
        )}
      </div>
      {result.errors.length > 0 && (
        <div className="text-sm text-destructive space-y-1">
          {result.errors.map((err, i) => (
            <div key={i}>
              [{err.coord.z}/{err.coord.x}/{err.coord.y}] {err.message}
            </div>
          ))}
        </div>
      )}
      <LayerTabs tiles={result.tiles} />
    </div>
  );
}
