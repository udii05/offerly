import type { Company } from "@/lib/types";

export function normalizeCompanyName(name: string) {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "");
}

export function logoUrl(company: Pick<Company, "domain" | "logo_url">) {
  if (company.logo_url) return company.logo_url;
  if (!company.domain) return null;
  const domain = company.domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}

export function monogram(name: string) {
  const parts = name
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  const first = parts[0][0] ?? "";
  const second = parts[1][0] ?? "";
  return `${first}${second}`.toUpperCase();
}

const MONOGRAM_PALETTES = [
  "bg-[#e7f2ec] text-[#1d6b4f]",
  "bg-[#ece9fb] text-[#5949c9]",
  "bg-[#f7ecdf] text-[#8a4b15]",
  "bg-[#e8effa] text-[#245b9e]",
  "bg-[#f6e9ed] text-[#8d3350]",
  "bg-[#eef0e2] text-[#5b6522]",
];

export function monogramPalette(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return MONOGRAM_PALETTES[hash % MONOGRAM_PALETTES.length];
}

export function domainFromUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const withProtocol = value.includes("://") ? value : `https://${value}`;
    return new URL(withProtocol).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
