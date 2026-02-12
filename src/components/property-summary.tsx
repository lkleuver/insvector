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
import type { ParsedFeature } from "@/lib/types";

interface PropertySummaryProps {
  features: ParsedFeature[];
}

interface PropertyInfo {
  name: string;
  type: string;
  uniqueCount: number;
  nullCount: number;
  sample: string;
}

function guessType(values: unknown[]): string {
  const types = new Set<string>();
  for (const v of values) {
    if (v == null) continue;
    if (typeof v === "boolean") { types.add("boolean"); continue; }
    if (typeof v === "number") {
      types.add(Number.isInteger(v) ? "integer" : "float");
      continue;
    }
    if (typeof v === "string") {
      types.add("string");
      continue;
    }
    types.add(typeof v);
  }
  if (types.size === 0) return "null";
  if (types.size === 1) return types.values().next().value!;
  // integer + float → float
  if (types.size === 2 && types.has("integer") && types.has("float")) return "float";
  return Array.from(types).sort().join(" | ");
}

function analyzeProperties(features: ParsedFeature[]): PropertyInfo[] {
  const keyValues = new Map<string, unknown[]>();

  for (const f of features) {
    for (const [key, value] of Object.entries(f.properties)) {
      const arr = keyValues.get(key) ?? [];
      arr.push(value);
      keyValues.set(key, arr);
    }
  }

  const result: PropertyInfo[] = [];
  for (const [name, values] of keyValues) {
    const nonNull = values.filter((v) => v != null);
    const unique = new Set(nonNull.map((v) => String(v)));
    const sample = nonNull.length > 0 ? String(nonNull[0]) : "";
    result.push({
      name,
      type: guessType(values),
      uniqueCount: unique.size,
      nullCount: features.length - nonNull.length,
      sample: sample.length > 60 ? sample.slice(0, 60) + "…" : sample,
    });
  }

  return result.sort((a, b) => a.name.localeCompare(b.name));
}

const typeBadgeVariant: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  string: "default",
  integer: "secondary",
  float: "secondary",
  boolean: "outline",
};

export function PropertySummary({ features }: PropertySummaryProps) {
  const props = analyzeProperties(features);
  if (props.length === 0) return null;

  return (
    <div className="mb-3">
      <div className="text-sm font-medium mb-1">Properties ({props.length})</div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="w-[90px]">Type</TableHead>
            <TableHead className="w-[80px]">Unique</TableHead>
            <TableHead className="w-[70px]">Nulls</TableHead>
            <TableHead>Sample</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {props.map((p) => (
            <TableRow key={p.name}>
              <TableCell className="font-mono text-xs">{p.name}</TableCell>
              <TableCell>
                <Badge variant={typeBadgeVariant[p.type] ?? "outline"} className="text-xs">
                  {p.type}
                </Badge>
              </TableCell>
              <TableCell className="text-xs">{p.uniqueCount}</TableCell>
              <TableCell className="text-xs">{p.nullCount > 0 ? p.nullCount : "—"}</TableCell>
              <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                {p.sample}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
