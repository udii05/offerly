"use client";

import { useState } from "react";
import { logoUrl, monogram, monogramPalette } from "@/lib/companies";
import type { Company } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CompanyLogo({
  company,
  size = 36,
  className,
}: {
  company: Pick<Company, "name" | "domain" | "logo_url">;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const url = logoUrl(company);

  if (!url || failed) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-xl border border-line font-semibold dark:bg-white/10 dark:text-white",
          monogramPalette(company.name),
          className,
        )}
        style={{
          width: size,
          height: size,
          fontSize: Math.max(10, Math.round(size * 0.32)),
        }}
        aria-hidden="true"
      >
        {monogram(company.name)}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain p-1.5"
      />
    </span>
  );
}
