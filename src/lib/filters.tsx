import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type Industry = "Security" | "Social Care" | "Facilities Management";
export type DateRange = "Last 24 hours" | "Last 7 days" | "Last 30 days" | "Last 90 days";
export type Site = "All Sites" | string;

export const INDUSTRIES: Industry[] = ["Security", "Social Care", "Facilities Management"];
export const DATE_RANGES: DateRange[] = ["Last 24 hours", "Last 7 days", "Last 30 days", "Last 90 days"];

export const SITES_BY_INDUSTRY: Record<Industry, string[]> = {
  Security: ["Westminster", "Canary Wharf", "Heathrow T5", "Olympic Park"],
  "Social Care": ["Greenfield Care Home", "Maple Lodge", "Oakwood Residence", "Riverside Hospice"],
  "Facilities Management": ["The Shard FM", "Liverpool St Tower", "Battersea Estate", "Manchester Spinningfields"],
};

type Ctx = {
  industry: Industry;
  setIndustry: (i: Industry) => void;
  site: Site;
  setSite: (s: Site) => void;
  dateRange: DateRange;
  setDateRange: (d: DateRange) => void;
  availableSites: string[];
};

const FilterCtx = createContext<Ctx | null>(null);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [industry, setIndustryRaw] = useState<Industry>("Security");
  const [site, setSite] = useState<Site>("All Sites");
  const [dateRange, setDateRange] = useState<DateRange>("Last 7 days");

  const setIndustry = (i: Industry) => {
    setIndustryRaw(i);
    setSite("All Sites");
  };

  const availableSites = useMemo(() => ["All Sites", ...SITES_BY_INDUSTRY[industry]], [industry]);

  return (
    <FilterCtx.Provider value={{ industry, setIndustry, site, setSite, dateRange, setDateRange, availableSites }}>
      {children}
    </FilterCtx.Provider>
  );
}

export function useFilters() {
  const c = useContext(FilterCtx);
  if (!c) throw new Error("useFilters must be inside FilterProvider");
  return c;
}

// Date range multipliers to scale mock metrics (counts)
export function rangeMultiplier(d: DateRange) {
  return { "Last 24 hours": 0.18, "Last 7 days": 1, "Last 30 days": 3.2, "Last 90 days": 7.5 }[d];
}

// Softer date factor for 0-100 indicators (gauges, percentages).
export function rangeIndicatorFactor(d: DateRange) {
  return { "Last 24 hours": 0.82, "Last 7 days": 1, "Last 30 days": 1.12, "Last 90 days": 1.22 }[d];
}

// Deterministic per-site multiplier so changing site visibly shifts metrics.
export function siteMultiplier(site: Site): number {
  if (!site || site === "All Sites") return 1;
  let h = 0;
  for (let i = 0; i < site.length; i++) h = (h * 31 + site.charCodeAt(i)) >>> 0;
  // map to 0.55..1.45
  return 0.55 + ((h % 1000) / 1000) * 0.9;
}

export function combinedMultiplier(d: DateRange, site: Site): number {
  return rangeMultiplier(d) * siteMultiplier(site);
}

// For 0-100 indicators: blends site + soft date factor, always clamped.
export function indicatorScale(v: number, d: DateRange, site: Site): number {
  const m = siteMultiplier(site) * rangeIndicatorFactor(d);
  const scaled = 50 + (v - 50) * m * 0.9 + (m - 1) * 18;
  return Math.max(1, Math.min(100, Math.round(scaled)));
}

// Scale a percentage value, returns clamped 1..99 integer.
export function pctScale(v: number, d: DateRange, site: Site): number {
  const m = siteMultiplier(site) * rangeIndicatorFactor(d);
  return Math.max(1, Math.min(99, Math.round(v * m)));
}

