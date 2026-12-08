import { z } from "zod";

const s = (max = 600) => z.string().trim().min(1).max(max);

export const SituationOut = z.object({
  scope: z.enum(["ok", "out_of_scope", "crisis"]),
  title: s(80),
  points: z.array(s(200)).min(1).max(6).optional(),
  summary: s(400),
  stakes: s(400),
  stuck: s(400),
  possibleBlindSpot: s(400),
  lenses: z.array(z.object({ id: s(40), relevance: s(300), question: s(300) })).min(1).max(2),
  suggestedMoves: z.array(z.object({ description: s(240), rationale: s(300) })).min(1).max(2),
  goalId: z.string().nullable().optional(),
});
export type SituationOut = z.infer<typeof SituationOut>;

export const ReviewTurnOut = z.object({
  reflection: z.string().max(400),
  question: z.string().max(300),
  purpose: z.string().max(200),
  lensId: z.string().nullable(),
  isComplete: z.boolean(),
  conclusion: z.string().max(500).nullable(),
  suggestedMove: z.string().max(240).nullable(),
});
export type ReviewTurnOut = z.infer<typeof ReviewTurnOut>;

export const CornerNotesOut = z.object({ whatLanded: s(320), whatLeaked: s(320), tryNext: s(320) });
export type CornerNotesOut = z.infer<typeof CornerNotesOut>;

export const FightReviewOut = z.object({
  openingLine: s(400),
  strongestPoint: s(400),
  likelyPushback: s(400),
  recommendedResponse: s(400),
  avoid: s(300),
  commitmentSuggestion: s(240),
  protect: s(300),
});
export type FightReviewOut = z.infer<typeof FightReviewOut>;

export const MemoryOut = z.object({
  proposals: z.array(z.object({
    category: z.enum(["goal", "values", "pattern", "strength", "focus", "coach_note"]),
    content: s(240),
    evidence: s(300),
    tentative: z.boolean(),
  })).max(3),
});
export type MemoryOut = z.infer<typeof MemoryOut>;

export const BriefOut = z.object({ coachVersion: s(4000), roomVersion: s(1200) });
export type BriefOut = z.infer<typeof BriefOut>;

export const CommitmentDraftOut = z.object({
  description: s(240),
  doneDefinition: s(240),
  daysFromNow: z.number().int().min(0).max(60),
});
export type CommitmentDraftOut = z.infer<typeof CommitmentDraftOut>;

export const LogOut = z.object({
  summary: s(900),
  wins: z.array(s(200)).max(4),
  themes: z.array(s(160)).max(3),
  nextFocus: s(300),
});
export type LogOut = z.infer<typeof LogOut>;

export const FrameworkOut = z.object({ summary: s(700), insight: s(400), move: s(240), items: z.array(s(200)).max(6).optional() });
export type FrameworkOut = z.infer<typeof FrameworkOut>;
