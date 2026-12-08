"use client";
import Dexie, { type Table } from "dexie";
import type {
  Checkin, FrameworkRun, Goal, GoalUpdate, LogSummary,
  Brief, Capture, Commitment, CornerCardItem, MemoryProposal, Profile,
  ReportBack, Review, Settings, Situation, SparSession,
} from "./types";

export const SCHEMA_VERSION = 2;

export class TrainingRoomDB extends Dexie {
  profiles!: Table<Profile, string>;
  captures!: Table<Capture, string>;
  situations!: Table<Situation, string>;
  reviews!: Table<Review, string>;
  sparSessions!: Table<SparSession, string>;
  commitments!: Table<Commitment, string>;
  reportBacks!: Table<ReportBack, string>;
  cornerCard!: Table<CornerCardItem, string>;
  memoryProposals!: Table<MemoryProposal, string>;
  briefs!: Table<Brief, string>;
  settings!: Table<Settings, string>;
  goals!: Table<Goal, string>;
  goalUpdates!: Table<GoalUpdate, string>;
  checkins!: Table<Checkin, string>;
  logs!: Table<LogSummary, string>;
  frameworkRuns!: Table<FrameworkRun, string>;

  constructor(name: string) {
    super(name);
    this.version(SCHEMA_VERSION).stores({
      profiles: "id",
      captures: "id, status, createdAt, situationId",
      situations: "id, status, createdAt, updatedAt",
      reviews: "id, situationId, status, updatedAt",
      sparSessions: "id, situationId, status, updatedAt",
      commitments: "id, situationId, status, dueDate, createdAt",
      reportBacks: "id, commitmentId, createdAt",
      cornerCard: "id, category, createdAt",
      memoryProposals: "id, status, createdAt",
      briefs: "id, createdAt",
      settings: "id",
    });
    // v2: goals, check-ins, log summaries and coach frameworks. Additive: no data is changed.
    this.version(2).stores({
      goals: "id, status, pinned, createdAt",
      goalUpdates: "id, goalId, createdAt",
      checkins: "id, date, kind, goalId, createdAt",
      logs: "id, [period+key], period, key",
      frameworkRuns: "id, frameworkId, status, updatedAt",
    });
  }
}

const DEMO_FLAG = "tr.demo";
export const REAL_DB = "the-training-room";
export const DEMO_DB = "the-training-room-demo";

export function isDemo(): boolean {
  if (typeof window === "undefined") return false;
  try { return window.localStorage.getItem(DEMO_FLAG) === "1"; } catch { return false; }
}

export function setDemo(on: boolean) {
  try { window.localStorage.setItem(DEMO_FLAG, on ? "1" : "0"); } catch { /* storage blocked */ }
}

let _db: TrainingRoomDB | null = null;
let _dbName = "";
export function db(): TrainingRoomDB {
  const name = isDemo() ? DEMO_DB : REAL_DB;
  if (!_db || _dbName !== name) {
    _db?.close();
    _db = new TrainingRoomDB(name);
    _dbName = name;
  }
  return _db;
}

export const allTables = (d: TrainingRoomDB) => [
  d.profiles, d.captures, d.situations, d.reviews, d.sparSessions, d.commitments,
  d.reportBacks, d.cornerCard, d.memoryProposals, d.briefs, d.settings,
  d.goals, d.goalUpdates, d.checkins, d.logs, d.frameworkRuns,
];

export const uid = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
export function stamp<T extends object>(o: T) {
  const t = now();
  return { id: uid(), createdAt: t, updatedAt: t, ...o };
}

export const defaultReminders = { enabled: true, morning: "07:30", evening: "20:30", notify: false };
export const defaultSettings: Settings = { id: "settings", theme: "dark", keepTranscripts: true, maxRecordingSeconds: 300, reminders: defaultReminders };

export async function getSettings(): Promise<Settings> {
  return (await db().settings.get("settings")) ?? defaultSettings;
}
export async function saveSettings(patch: Partial<Settings>) {
  const s = await getSettings();
  await db().settings.put({ ...s, ...patch, id: "settings" });
}

export async function getProfile(): Promise<Profile | undefined> {
  return db().profiles.get("me");
}

/** Today in local time as yyyy-mm-dd */
export function today(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString("en-CA");
}

export function isDue(c: { dueDate: string; status: string }) {
  return c.status === "open" && c.dueDate <= today();
}

/** Monday of the week containing `d`, as yyyy-mm-dd (local). */
export function weekKey(d = new Date()) {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - day);
  return x.toLocaleDateString("en-CA");
}
export const dayKey = (iso: string) => new Date(iso).toLocaleDateString("en-CA");
