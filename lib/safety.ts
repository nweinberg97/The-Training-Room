/**
 * Deterministic crisis screen. Runs on every input, client- and server-side,
 * before any coaching operation. It is a conservative net, not a detector:
 * no classifier can guarantee it catches everything.
 */
const CRISIS_PATTERNS: RegExp[] = [
  /\b(kill|hurt|harm)\s+(myself|me)\b/i,
  /\bsuicid(e|al)\b/i,
  /\bend(ing)?\s+(my|it\s+all|my\s+life)\b/i,
  /\b(don'?t|do\s+not)\s+want\s+to\s+(live|be\s+alive|be\s+here\s+anymore)\b/i,
  /\bno\s+reason\s+to\s+live\b/i,
  /\bbetter\s+off\s+(dead|without\s+me)\b/i,
  /\bself[-\s]?harm/i,
  /\boverdose\b/i,
  /\b(kill|hurt)\s+(him|her|them|someone|my\s+\w+)\b/i,
];

export type SafetyResult = "ok" | "crisis";

export function screenText(text: string): SafetyResult {
  if (!text) return "ok";
  return CRISIS_PATTERNS.some((p) => p.test(text)) ? "crisis" : "ok";
}
