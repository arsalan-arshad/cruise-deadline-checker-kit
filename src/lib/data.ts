import raw from "../../data/cruise-lines.json";
import type { CruiseLinesData, CruiseLinesMeta, Line } from "./types";

const data = raw as CruiseLinesData;

if (!Array.isArray(data.lines) || data.lines.length === 0) {
  throw new Error("cruise-lines.json has no lines");
}

export function getMeta(): CruiseLinesMeta {
  return data.meta;
}

export function getLines(): Line[] {
  return data.lines;
}

export function getLineBySlug(slug: string): Line | undefined {
  return data.lines.find((line) => line.slug === slug);
}

export function getLineById(id: string): Line | undefined {
  return data.lines.find((line) => line.id === id);
}
