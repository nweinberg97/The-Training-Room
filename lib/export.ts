"use client";
import { z } from "zod";
import { allTables, db, SCHEMA_VERSION } from "./db";

const TABLES = ["profiles", "captures", "situations", "reviews", "sparSessions", "commitments", "reportBacks", "cornerCard", "memoryProposals", "briefs", "settings", "goals", "goalUpdates", "checkins", "logs", "frameworkRuns"] as const;

export async function exportAll() {
  const d = db();
  const out: Record<string, unknown> = { app: "the-training-room", schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString() };
  for (const t of TABLES) out[t] = await d.table(t).toArray();
  const url = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `training-room-export-${new Date().toLocaleDateString("en-CA")}.json` });
  a.click();
  URL.revokeObjectURL(url);
}

const Rec = z.object({ id: z.string() }).passthrough();
const ImportFile = z.object({
  app: z.literal("the-training-room"),
  schemaVersion: z.number().int().max(SCHEMA_VERSION),
  ...Object.fromEntries(TABLES.map((t) => [t, z.array(Rec).default([])])),
});

export async function parseImport(file: File) {
  const text = await file.text();
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new Error("That file isn't valid JSON."); }
  const r = ImportFile.safeParse(raw);
  if (!r.success) throw new Error("That file isn't a Training Room export, or it's from a newer version.");
  const counts = Object.fromEntries(TABLES.map((t) => [t, (r.data as unknown as Record<string, unknown[]>)[t].length]));
  return { data: r.data as unknown as Record<string, unknown[]>, counts };
}

/** Merges imported records (same id = replaced by the import). */
export async function applyImport(data: Record<string, unknown[]>) {
  const d = db();
  await d.transaction("rw", allTables(d), async () => {
    for (const t of TABLES) if (data[t]?.length) await d.table(t).bulkPut(data[t]);
  });
}

export async function deleteEverything() {
  const d = db();
  await d.transaction("rw", allTables(d), async () => {
    for (const t of allTables(d)) await t.clear();
  });
}
