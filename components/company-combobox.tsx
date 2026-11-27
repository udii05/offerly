"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Building2, Check, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { CompanyLogo } from "@/components/company-logo";
import { Button, Input, Label } from "@/components/ui";
import { domainFromUrl } from "@/lib/companies";
import type { Company, CompanyCreateInput } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CompanyCombobox({
  companies,
  value,
  onChange,
  onCreate,
}: {
  companies: Company[];
  value: string | null;
  onChange: (company: Company | null) => void;
  onCreate: (input: CompanyCreateInput) => Promise<Company>;
}) {
  const selected = useMemo(
    () => companies.find((company) => company.id === value) ?? null,
    [companies, value],
  );
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(selected?.name ?? "");
  const [adding, setAdding] = useState(false);
  const [newDomain, setNewDomain] = useState("");
  const [newIndustry, setNewIndustry] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(selected?.name ?? "");
  }, [selected?.id, selected?.name]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setAdding(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return companies.slice(0, 7);
    return companies
      .filter(
        (company) =>
          company.name.toLowerCase().includes(needle) ||
          (company.domain ?? "").toLowerCase().includes(needle),
      )
      .slice(0, 7);
  }, [companies, query]);

  const exactMatch = companies.some(
    (company) => company.name.toLowerCase() === query.trim().toLowerCase(),
  );

  function selectCompany(company: Company) {
    onChange(company);
    setQuery(company.name);
    setOpen(false);
    setAdding(false);
  }

  async function addCompany() {
    const name = query.trim();
    if (!name) {
      toast.error("Type a company name first.");
      return;
    }
    try {
      const company = await onCreate({
        name,
        domain: domainFromUrl(newDomain) ?? (newDomain.trim() || null),
        industry: newIndustry.trim() || null,
      });
      selectCompany(company);
      toast.success(`${company.name} added to the directory.`);
      setNewDomain("");
      setNewIndustry("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add company.");
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <Building2
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
        />
        <Input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setAdding(false);
            if (selected) onChange(null);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search a company…"
          className="pl-9 pr-9"
          aria-expanded={open}
          aria-haspopup="listbox"
          role="combobox"
        />
        {selected ? (
          <Check
            size={15}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-blue"
          />
        ) : (
          <Search
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-faint"
          />
        )}
      </div>

      {open ? (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-xl border border-line bg-surface shadow-float">
          {adding ? (
            <div className="space-y-3 p-3">
              <div>
                <Label>Company name</Label>
                <Input value={query} onChange={(event) => setQuery(event.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Website</Label>
                  <Input
                    value={newDomain}
                    onChange={(event) => setNewDomain(event.target.value)}
                    placeholder="zoho.com"
                  />
                </div>
                <div>
                  <Label>Industry</Label>
                  <Input
                    value={newIndustry}
                    onChange={(event) => setNewIndustry(event.target.value)}
                    placeholder="SaaS"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setAdding(false)}
                >
                  Cancel
                </Button>
                <Button size="sm" variant="primary" onClick={addCompany}>
                  Add company
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="max-h-64 overflow-y-auto p-1.5">
                {matches.map((company) => (
                  <button
                    key={company.id}
                    type="button"
                    onClick={() => selectCompany(company)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-surface-2",
                      company.id === value && "bg-surface-2",
                    )}
                    role="option"
                    aria-selected={company.id === value}
                  >
                    <CompanyLogo company={company} size={28} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-ink">
                        {company.name}
                      </span>
                      <span className="block truncate font-mono text-[9px] text-faint">
                        {company.domain ?? "No website"}
                      </span>
                    </span>
                    {company.id === value ? (
                      <Check size={13} className="text-blue" />
                    ) : null}
                  </button>
                ))}
                {matches.length === 0 ? (
                  <p className="px-2.5 py-3 text-xs text-muted">
                    No company matches “{query}”.
                  </p>
                ) : null}
              </div>
              {!exactMatch && query.trim() ? (
                <button
                  type="button"
                  onClick={() => setAdding(true)}
                  className="flex w-full items-center gap-2 border-t border-line px-3 py-2.5 text-left text-xs font-medium text-blue transition hover:bg-blue-soft/40"
                >
                  <Plus size={14} />
                  Add “{query.trim()}” as a company
                </button>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
