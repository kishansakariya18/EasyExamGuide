"use client";
import { useState } from "react";
import type { AlertCard } from "@/lib/content";
import { AlertRow, TYPE_LABEL } from "./alert-row";

export function AlertFeed({ alerts }: { alerts: AlertCard[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const q = query.trim().toLowerCase();
  const shown = alerts.filter(
    (a) => (!type || a.type === type) && `${a.title} ${a.organisation} ${a.category?.name ?? ""}`.toLowerCase().includes(q),
  );
  return (
    <>
      <div className="my-8 flex flex-col gap-3 sm:flex-row">
        <input
          id="alert-search" type="search" aria-label="Search exam alerts" placeholder="Search by exam or organisation"
          value={query} onChange={(e) => setQuery(e.target.value)}
          className="min-h-12 flex-1 rounded-lg border border-muted px-4"
        />
        <select id="alert-type" aria-label="Alert type" value={type} onChange={(e) => setType(e.target.value)} className="min-h-12 rounded-lg border border-muted bg-white px-3">
          <option value="">All types</option>
          {Object.entries(TYPE_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <p role="status" className="sr-only">{shown.length} alerts shown</p>
      {shown.length ? (
        <ul className="border-b border-line">{shown.map((a) => <AlertRow key={a.slug} alert={a} />)}</ul>
      ) : (
        <p className="text-muted">{alerts.length ? "No alerts match. Try a shorter search or choose All types." : "No alerts published yet."}</p>
      )}
    </>
  );
}
