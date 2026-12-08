export type ID = string;

export type RecordBase = { id: ID; createdAt: string; updatedAt: string };

export type Profile = RecordBase & {
  name: string;
  goal: string;
  mattersMost: string[];
  sessionDay?: number; // 0-6, weekday of the live session
  sessionTime?: string; // "07:00"
  onboarded: boolean;
};

export type CaptureStatus = "draft" | "inbox" | "processing" | "processed" | "failed";
export type Capture = RecordBase & {
  type: "voice" | "text";
  text: string;
  quick: boolean;
  status: CaptureStatus;
  situationId?: ID;
  error?: string;
};

export type MethodologyLens = { id: string; name: string; relevance: string; question: string };
export type SuggestedMove = { id: string; description: string; rationale: string };

export type Situation = RecordBase & {
  title: string;
  /** What they said, as 2-6 short bullets in their own words. */
  points?: string[];
  summary: string;
  transcript?: string;
  stakes: string;
  stuck: string;
  possibleBlindSpot: string;
  lenses: MethodologyLens[];
  suggestedMoves: SuggestedMove[];
  status: "active" | "resolved" | "archived";
  captureId?: ID;
  userEdited?: boolean;
  goalId?: ID;
};

export type ReviewStep = { reflection: string; question: string; purpose: string; lensId: string | null; answer?: string };
export type Review = RecordBase & {
  situationId: ID;
  steps: ReviewStep[];
  status: "in_progress" | "completed";
  conclusion?: string;
  suggestedMove?: string;
};

export type Difficulty = "moderate" | "challenging" | "high_pressure";
export type CornerNotes = { whatLanded: string; whatLeaked: string; tryNext: string };
export type SparRound = { roundNumber: number; exchanges: { speaker: "member" | "counterpart"; text: string }[]; notes?: CornerNotes };
export type FightReview = {
  openingLine: string;
  strongestPoint: string;
  likelyPushback: string;
  recommendedResponse: string;
  avoid: string;
  commitmentSuggestion: string;
  protect: string;
};
export type SparSession = RecordBase & {
  situationId: ID;
  counterpartName: string;
  role: string;
  stance: string;
  objective: string;
  difficultyReason: string;
  difficulty: Difficulty;
  totalRounds: number;
  rounds: SparRound[];
  status: "in_progress" | "completed";
  review?: FightReview;
};

export type CommitmentStatus = "open" | "completed" | "partial" | "not_completed" | "changed_plan";
export type Commitment = RecordBase & {
  situationId?: ID;
  source: "capture" | "review" | "spar" | "manual";
  description: string;
  dueDate: string; // yyyy-mm-dd
  goalId?: ID;
  doneDefinition: string;
  status: CommitmentStatus;
  completedAt?: string;
};

export type ReportBack = RecordBase & {
  commitmentId: ID;
  outcome: Exclude<CommitmentStatus, "open">;
  whatHappened: string;
  whatLearned: string;
  nextStep: string;
};

export type CardCategory = "goal" | "values" | "pattern" | "strength" | "evidence" | "focus" | "coach_note";
export type CornerCardItem = RecordBase & {
  category: CardCategory;
  content: string;
  sourceId?: ID;
  sourceType?: "capture" | "situation" | "review" | "spar" | "reportBack" | "onboarding" | "manual";
  confirmed: boolean;
};

export type MemoryProposal = RecordBase & {
  category: CardCategory;
  content: string;
  evidence: string;
  tentative: boolean;
  sourceId: ID;
  sourceType: CornerCardItem["sourceType"];
  status: "pending" | "accepted" | "dismissed";
};

export type Brief = RecordBase & {
  coachVersion: string;
  roomVersion: string;
  generated: boolean;
};

export type Settings = {
  id: "settings";
  theme: "dark" | "light";
  keepTranscripts: boolean;
  model?: string;
  maxRecordingSeconds: number;
  reminders?: { enabled: boolean; morning: string; evening: string; notify: boolean };
};

export type Milestone = { id: string; text: string; done: boolean };
export type Goal = RecordBase & {
  title: string;
  why: string;
  measure: string; // how you'll know
  targetDate?: string; // yyyy-mm-dd
  progress: number; // 0-100, always computed from the tracker below
  pinned: boolean;
  /** How progress is measured. "manual" only exists for goals made before tracking types. */
  track?: "number" | "milestones" | "habit" | "manual";
  number?: { start: number; target: number; current: number; unit: string };
  habit?: { perWeek: number; label: string };
  status: "active" | "achieved" | "paused";
  milestones: Milestone[];
};
export type GoalUpdate = RecordBase & { goalId: ID; progress: number; note: string; source: "checkin" | "manual" | "entry" | "framework" | "habit"; value?: number };

export type Checkin = RecordBase & { promptId: string; kind: "morning" | "evening" | "goal" | "weekly"; prompt: string; answer: string; goalId?: ID; date: string };

export type LogSummary = RecordBase & {
  period: "day" | "week";
  key: string; // yyyy-mm-dd (day) or yyyy-mm-dd of the week's Monday
  summary: string;
  wins: string[];
  themes: string[];
  nextFocus: string;
};

export type FrameworkRun = RecordBase & {
  frameworkId: string;
  answers: string[];
  status: "in_progress" | "completed";
  goalId?: ID;
  situationId?: ID;
  output?: { summary: string; insight: string; move: string; items?: string[] };
  applied?: boolean;
};
