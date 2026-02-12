"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ParsedFeature } from "@/lib/types";

interface FeatureTableProps {
  features: ParsedFeature[];
}

export function FeatureTable({ features }: FeatureTableProps) {
  if (features.length === 0) {
    return <div className="text-sm text-muted-foreground p-4">No features</div>;
  }

  // Collect all unique property keys across all features
  const allKeys = Array.from(
    new Set(features.flatMap((f) => Object.keys(f.properties)))
  ).sort();

  return (
    <ScrollArea className="h-[500px]">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">Type</TableHead>
            {allKeys.map((key) => (
              <TableHead key={key}>{key}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {features.map((f, i) => (
            <TableRow key={i}>
              <TableCell>
                <Badge variant="outline" className="text-xs">
                  {f.geometry}
                </Badge>
              </TableCell>
              {allKeys.map((key) => (
                <TableCell key={key} className="text-xs max-w-[200px] truncate">
                  {f.properties[key] != null ? String(f.properties[key]) : ""}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
}
