"use client";
/**
 * Demo persona: Marcus Bell (fictional), founder & CEO of a 60-person B2B software company. Seeds a separate IndexedDB database,
 * so the member's own data is never touched. Dates are relative to today.
 */
import { db, today, uid, weekKey } from "@/lib/db";
import type {
  Checkin, FrameworkRun, Goal, GoalUpdate, LogSummary,
  Brief, Capture, Commitment, CornerCardItem, MemoryProposal, Profile, ReportBack, Review, Situation, SparSession,
} from "@/lib/types";

const daysAgo = (n: number, hour = 9) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(hour, 12, 0, 0); return d.toISOString(); };
const base = (n: number, hour?: number) => { const t = daysAgo(n, hour); return { id: uid(), createdAt: t, updatedAt: t }; };

export async function seedDemo() {
  const d = db();
  const tomorrow = (new Date().getDay() + 1) % 7;

  const profile: Profile = { id: "me", createdAt: daysAgo(90), updatedAt: daysAgo(1), name: "Marcus", goal: "Double ARR to $24M in 18 months without missing my kids' evenings.", mattersMost: ["Family dinners", "My health", "Keeping the early team", "A company I'm proud of"], sessionDay: tomorrow, sessionTime: "07:00", onboarded: true };

  const captureTexts: [number, number, string][] = [
    [14, 21, "I keep coming back to the same conversation. I know what I need to say, but every time I think about scheduling it, I find something else to work on. That's probably not a coincidence."],
    [13, 18, "The board meeting was frustrating. I don't think they understand that adding ten people isn't going to fix an operating problem. But I also didn't explain that particularly well."],
    [12, 21, "I missed dinner again. I told myself it was important because the investor wanted to talk, but honestly I don't know if it needed to happen tonight."],
    [10, 8, "I think I need to stop treating every difficult conversation like a relationship emergency. Sometimes the most respectful thing is actually being direct."],
    [9, 17, "I had a good conversation with our head of sales. I was more specific about what I needed, and she responded better than I expected."],
    [8, 22, "I keep saying I want the team to take ownership, but then I jump in whenever something gets uncomfortable. I might be creating the problem I'm complaining about."],
    [6, 7, "I've been thinking about what success actually looks like. Doubling revenue is a goal, but if I'm never home for dinner, I'm not sure I'd call that winning."],
    [5, 20, "The CTO conversation is still sitting there. I need to stop preparing for it endlessly and actually have it."],
    [3, 16, "I told the board I wanted to slow hiring for one quarter and focus on operating efficiency. They pushed back, but at least I finally said what I thought."],
    [1, 21, "I made dinner three nights this week. It sounds small, but I feel better about that than I expected."],
  ];

  const sCofounder: Situation = {
    ...base(14, 21), updatedAt: daysAgo(2, 19),
    title: "The co-founder conversation",
    points: ["Engineering needs a different leader at sixty people", "I’ve known for six weeks and haven’t told Daniel", "I keep finding something else to work on instead of scheduling it", "I’ve talked it through with two other execs, but not him"],
    summary: "You believe engineering needs a different leader at sixty people, but you've been avoiding telling Daniel, your co-founder and CTO, for six weeks.",
    stakes: "The company's ability to scale, Daniel's future here, and a friendship that has carried the business since day one.",
    stuck: "You've diagnosed the problem and talked it through with two other executives, but not with the one person it affects most.",
    possibleBlindSpot: "Could protecting the relationship in the short term be making the eventual conversation harder for both of you, and is Daniel already sensing it?",
    lenses: [
      { id: "clarity", name: "Clarity", relevance: "The business decision is getting tangled with the emotional difficulty of saying it.", question: "What does engineering need from its leader over the next two years, in three bullets?" },
      { id: "extreme-responsibility", name: "Extreme Responsibility", relevance: "You've named the issue to others but not owned it with him.", question: "What do you owe Daniel by telling him directly, and soon?" },
    ],
    suggestedMoves: [
      { id: uid(), description: "Write the three things the engineering leader role now requires.", rationale: "Separates the role from the person before you sit down." },
      { id: uid(), description: "Book 45 minutes alone with Daniel this week.", rationale: "Direct conversation is the next real step. Everything else is preparation." },
    ],
    status: "active", transcript: captureTexts[0][2],
  };
  const sBoard: Situation = {
    ...base(13, 18), updatedAt: daysAgo(3, 16),
    title: "Board push to hire faster",
    points: ["A board member wants ten hires next quarter", "I think the real problem is operating discipline, not headcount", "I didn’t explain that well in the meeting"],
    summary: "A board member wants to add ten people next quarter. You believe the company has an operating-discipline problem that headcount won't fix.",
    stakes: "Burn and runway, credibility with the board, and the team's ability to execute without more chaos.",
    stuck: "You disagree but haven't yet made the case in a way the board finds convincing.",
    possibleBlindSpot: "Is the board actually asking for headcount, or asking for confidence that growth is under control?",
    lenses: [
      { id: "game-plan", name: "Game Plan", relevance: "You need a concrete alternative, not just a no.", question: "What would a one-quarter operating plan show the board that ten hires wouldn't?" },
      { id: "unshakable-faith", name: "Unshakable Faith", relevance: "Holding your position under board pressure.", question: "What evidence do you already have that your read on the business is right?" },
    ],
    suggestedMoves: [{ id: uid(), description: "Send the board a one-page operating plan before the next meeting.", rationale: "Gives them something to say yes to." }],
    status: "active", transcript: captureTexts[1][2],
  };
  const sLate: Situation = {
    ...base(12, 21), updatedAt: daysAgo(1, 21),
    title: "Saying yes to late calls",
    points: ["Missed dinner again for an investor call", "Not sure it needed to happen tonight", "Each call feels justified, so the pattern never gets challenged"],
    summary: "You keep accepting evening calls with investors and executives, missing family dinners, and starting to resent it.",
    stakes: "Your evenings with your kids, your energy, and the example you set for the team about boundaries.",
    stuck: "Each call feels justifiable on its own, so the pattern never gets challenged.",
    possibleBlindSpot: "Could saying yes be easier than the small discomfort of proposing another time?",
    lenses: [
      { id: "self-mastery", name: "Self-Mastery", relevance: "This is about how you protect your energy under pressure.", question: "What would a 6pm hard stop cost you, really?" },
    ],
    suggestedMoves: [{ id: uid(), description: "Block 5:30–8pm on weekdays and propose mornings for the next three call requests.", rationale: "Makes the default protect dinner instead of relying on willpower." }],
    status: "active", transcript: captureTexts[2][2],
  };
  const sSales: Situation = {
    ...base(9, 17), updatedAt: daysAgo(9, 17),
    title: "Being specific with Sales",
    points: ["Told the VP of Sales exactly what I needed from the forecast", "He delivered it in two days", "Being specific works better than hinting"],
    summary: "A direct conversation with your head of sales went better than expected because you were specific about what you needed.",
    stakes: "Pipeline quality this quarter and a working relationship you want to keep strong.",
    stuck: "Not stuck. This is evidence for what works.",
    possibleBlindSpot: "What made you willing to be direct here, and not yet with Daniel?",
    lenses: [{ id: "unshakable-faith", name: "Unshakable Faith", relevance: "A recent win you can draw on.", question: "What did you do in that conversation that you can bring to the next hard one?" }],
    suggestedMoves: [{ id: uid(), description: "Note the two things you did differently and bring them to the CTO conversation.", rationale: "Turns a win into a pattern." }],
    status: "resolved", transcript: captureTexts[4][2],
  };

  const situations = [sCofounder, sBoard, sLate, sSales];
  const sitForCapture = [sCofounder, sBoard, sLate, sCofounder, sSales, sCofounder, sLate, sCofounder, sBoard, sLate];
  const captures: Capture[] = captureTexts.map(([n, h, text], i) => ({
    ...base(n, h), type: i % 3 === 1 ? "text" : "voice", text, quick: i > 3, status: "processed", situationId: sitForCapture[i].id,
  }));
  sCofounder.captureId = captures[0].id; sBoard.captureId = captures[1].id; sLate.captureId = captures[2].id; sSales.captureId = captures[4].id;

  const reviews: Review[] = [
    {
      ...base(10, 8), situationId: sCofounder.id, status: "completed",
      steps: [
        { reflection: "", purpose: "Name the real issue", lensId: "clarity", question: "In one sentence, what's the real issue with engineering right now?", answer: "Daniel runs it like we're still ten people. No managers, he reviews everything, and the team is bottlenecked on him." },
        { reflection: "So it's structure and scale, not his talent.", purpose: "What's at stake", lensId: null, question: "What happens in six months if nothing changes?", answer: "We miss the roadmap, our two best senior engineers probably leave, and Daniel burns out anyway." },
        { reflection: "Waiting has a cost for him too.", purpose: "Name the real decision", lensId: "extreme-responsibility", question: "Is the decision already made, or are you still deciding?", answer: "Honestly it's made. We need a VP Engineering. I want Daniel to stay as CTO focused on architecture." },
        { reflection: "Then the conversation isn't a negotiation. It's telling him, with care.", purpose: "Choose the move", lensId: null, question: "What's the first move, and by when?", answer: "Write down what the role needs, then book time with him before next Friday." },
      ],
      conclusion: "The decision is made: hire a VP Engineering and offer Daniel a CTO role focused on architecture. What's left is having the conversation, directly and soon.",
      suggestedMove: "Write the three things the role needs, then book time with Daniel before Friday.",
    },
    {
      ...base(4, 7), situationId: sBoard.id, status: "completed",
      steps: [
        { reflection: "", purpose: "Name the real issue", lensId: "clarity", question: "What is the board actually worried about?", answer: "Growth stalling. Richard thinks we're under-investing." },
        { reflection: "So the worry is growth, and hiring is his proposed fix.", purpose: "Build the plan", lensId: "game-plan", question: "What would convince him growth is under control without ten hires?", answer: "Showing cycle times improving and a clear trigger for when we will hire." },
      ],
      conclusion: "Answer the board's real concern, growth, with an operating plan and explicit hiring triggers instead of a flat no.",
      suggestedMove: "Tell the board you want one quarter on operating efficiency, with hiring triggers.",
    },
  ];

  const spar: SparSession = {
    ...base(2, 19), situationId: sCofounder.id,
    counterpartName: "Daniel", role: "Co-founder", stance: "Proud of the team he built. Feels he's earned the role. Worried this means he's being pushed out.",
    objective: "He understands the VP Engineering decision is made, and we agree to design his CTO role together.",
    difficultyReason: "He's my oldest friend in the company and we started this together.", difficulty: "challenging", totalRounds: 3, status: "completed",
    rounds: [
      { roundNumber: 1, exchanges: [
        { speaker: "counterpart", text: "You blocked an hour with no agenda. That's never good. What's going on?" },
        { speaker: "member", text: "I've been thinking a lot about where the company is going and I sort of feel like maybe engineering needs some changes at the top." },
        { speaker: "counterpart", text: "Some changes at the top. That's me. Just say it, Marcus." },
        { speaker: "member", text: "I think we might need someone with more experience running a bigger team. I'm not saying you're doing a bad job." },
      ], notes: {
        whatLanded: "You didn't pretend this was a routine catch-up. Showing up for it at all is the hard part.",
        whatLeaked: "\"I sort of feel like maybe\" and \"I think we might\" make a made decision sound like a suggestion. He heard the hedge and pushed straight through it.",
        tryNext: "Own it in one sentence: \"I've decided we're hiring a VP of Engineering, and I want to talk about what that means for you.\"",
      } },
      { roundNumber: 2, exchanges: [
        { speaker: "counterpart", text: "So after six years, you're telling me I'm not good enough to run the team I built?" },
        { speaker: "member", text: "No. I've decided we need a VP of Engineering who has run a team this size. That's about the role, not about what you built." },
        { speaker: "counterpart", text: "It doesn't feel like it's not about me. Who else knows?" },
        { speaker: "member", text: "I talked it through with Priya and Sam. I wanted to be sure before I came to you." },
      ], notes: {
        whatLanded: "\"I've decided\" owned the call. Separating the role from what he built was exactly right.",
        whatLeaked: "You skipped his six-years point, and telling him others knew first will land as a betrayal if you don't own it.",
        tryNext: "Name what he built before he has to defend it, and own the order: \"You should have heard this from me first. That's on me.\"",
      } },
      { roundNumber: 3, exchanges: [
        { speaker: "counterpart", text: "So what am I supposed to do? Report to some new hire?" },
        { speaker: "member", text: "You built the engineering culture this company runs on. I want you as CTO, owning architecture and the technical bets, and I want us to design that role together this month." },
        { speaker: "counterpart", text: "I need time to think about this. But… I appreciate you telling me straight." },
        { speaker: "member", text: "Take the time. Can we sit down again Thursday?" },
      ], notes: {
        whatLanded: "Leading with what he built, then a concrete role and a timeline. He softened because you were clear and respectful at the same time.",
        whatLeaked: "You still haven't owned that Priya and Sam heard first. If he finds out later, it undoes this round.",
        tryNext: "In the real conversation, say it in the first two minutes, before he asks.",
      } },
    ],
    review: {
      openingLine: "Daniel, I've made a decision about engineering and I wanted you to hear it from me directly: we're hiring a VP of Engineering.",
      strongestPoint: "This is about what the role needs at sixty people, not about what Daniel built.",
      likelyPushback: "Expect him to hear it as being pushed out, and to ask who else knew.",
      recommendedResponse: "\"You built the culture this company runs on. I want you as CTO owning architecture. And I talked to Priya and Sam first. You should have heard it from me. That's on me.\"",
      avoid: "Hedging words like \"maybe\" and \"I sort of feel\". They invite a negotiation you don't want.",
      commitmentSuggestion: "Book 45 minutes with Daniel this week and open with the line above.",
      protect: "Six years of trust with Daniel, and the early team who are watching how this is handled.",
    },
  };

  const cWrite: Commitment = { ...base(10, 8), situationId: sCofounder.id, source: "review", description: "Write the three things the VP Engineering role needs", doneDefinition: "A one-page role outline exists", dueDate: today(-8), status: "completed", completedAt: daysAgo(8, 20) };
  const cBoard: Commitment = { ...base(4, 7), situationId: sBoard.id, source: "review", description: "Tell the board I want one quarter on operating efficiency, with hiring triggers", doneDefinition: "Said it clearly in the board meeting", dueDate: today(-3), status: "completed", completedAt: daysAgo(3, 16) };
  const cDinner: Commitment = { ...base(7, 21), situationId: sLate.id, source: "capture", description: "Block 5:30–8pm on weekdays and push evening calls to mornings", doneDefinition: "Home for dinner at least four nights", dueDate: today(-1), status: "partial", completedAt: daysAgo(1, 21) };
  const cDaniel: Commitment = { ...base(2, 20), situationId: sCofounder.id, source: "spar", description: "Book 45 minutes with Daniel and open with the decision", doneDefinition: "The conversation has happened, in person", dueDate: today(-1), status: "open" };

  const reportBacks: ReportBack[] = [
    { ...base(8, 20), commitmentId: cWrite.id, outcome: "completed", whatHappened: "Wrote it in 30 minutes. It was clearer than I expected.", whatLearned: "Once it's on paper it's about the role, not about Daniel.", nextStep: "Use it to open the conversation." },
    { ...base(3, 16), commitmentId: cBoard.id, outcome: "completed", whatHappened: "Said it. Richard pushed back hard but agreed to revisit in 90 days with the triggers.", whatLearned: "Having the triggers turned a no into a plan.", nextStep: "Send the one-pager by Friday." },
    { ...base(1, 21), commitmentId: cDinner.id, outcome: "partial", whatHappened: "Home three nights. Took one investor call at 7:30 because I didn't want to look difficult.", whatLearned: "I say yes fastest to the people I'm trying to impress.", nextStep: "Have a standard reply ready for evening requests." },
  ];

  const t0 = daysAgo(90);
  const card: CornerCardItem[] = [
    { id: uid(), createdAt: t0, updatedAt: t0, category: "goal", content: profile.goal, sourceType: "onboarding", confirmed: true },
    ...profile.mattersMost.map((m) => ({ id: uid(), createdAt: t0, updatedAt: t0, category: "values" as const, content: m, sourceType: "onboarding" as const, confirmed: true })),
    { ...base(8, 21), category: "pattern", content: "You tend to delay hard conversations by over-preparing for them.", sourceId: sCofounder.id, sourceType: "situation", confirmed: true },
    { ...base(9, 17), category: "strength", content: "When you're specific about what you need, people respond well.", sourceId: sSales.id, sourceType: "situation", confirmed: true },
    { ...base(4, 8), category: "focus", content: "Extreme Responsibility: owning the CTO decision directly.", sourceType: "manual", confirmed: true },
  ];

  const proposals: MemoryProposal[] = [
    { ...base(1, 21), category: "pattern", content: "You may say yes fastest to the people you're trying to impress.", evidence: "Took one investor call at 7:30 because I didn't want to look difficult.", tentative: true, sourceId: reportBacks[2].id, sourceType: "reportBack", status: "pending" },
    { ...base(2, 20), category: "coach_note", content: "Ask Clifford how to handle the fact that two executives heard about the CTO decision before Daniel did.", evidence: "Spar round 2: \"I talked it through with Priya and Sam.\"", tentative: false, sourceId: spar.id, sourceType: "spar", status: "pending" },
  ];

  const brief: Brief = {
    ...base(7, 6), generated: true,
    coachVersion: "Where I am\n- The CTO conversation is still the big one. I've decided we need a VP Engineering; I haven't told Daniel.\n- Board wants faster hiring. I disagree and haven't made the case well yet.\n\nMoves I made\n- Wrote the three things the VP Engineering role needs.\n\nMoves I didn't make\n- Didn't book time with Daniel.\n\nWhat I learned\n- On paper, it's about the role, not the person.\n\nPattern I'm noticing\n- I over-prepare for hard conversations instead of having them.\n\nWhat I want from you\n- Help me stop circling and set a date.",
    roomVersion: "I've made a leadership decision that affects my co-founder, and I've been sitting on it for six weeks. What's at stake is the relationship and the team's ability to scale. I've written down what the role needs. What I want to train today is the first two minutes of the conversation.",
  };


  /* ---------- goals, check-ins, logs, frameworks ---------- */
  const gArr: Goal = {
    ...base(60), updatedAt: daysAgo(3), title: "Double ARR to $24M in 18 months", why: "Prove this company can be a category leader, and give the early team the outcome they bet on.",
    measure: "24 $M ARR", targetDate: today(480), progress: 35, pinned: true, status: "active", track: "number",
    number: { start: 12, target: 24, current: 16.2, unit: "$M ARR" },
    milestones: [],
  };
  const gHome: Goal = {
    ...base(45), updatedAt: daysAgo(1), title: "Home for dinner four nights a week", why: "My kids are 9 and 12. I don't get these years back.",
    measure: "4 dinners at home a week", targetDate: today(30), progress: 25, pinned: true, status: "active", track: "habit",
    habit: { perWeek: 4, label: "dinners at home" }, milestones: [],
  };
  const gTeam: Goal = {
    ...base(40), updatedAt: daysAgo(2), title: "A leadership team that runs without me", why: "If everything routes through me, we cap out at my bandwidth.",
    measure: "4 milestones done", targetDate: today(270), progress: 25, pinned: true, status: "active", track: "milestones",
    milestones: [
      { id: uid(), text: "Write the VP Engineering role", done: true },
      { id: uid(), text: "Have the CTO conversation with Daniel", done: false },
      { id: uid(), text: "Hire a VP of Engineering", done: false },
      { id: uid(), text: "Weekly exec meeting runs without me", done: false },
    ],
  };
  sCofounder.goalId = gTeam.id; sBoard.goalId = gArr.id; sLate.goalId = gHome.id; sSales.goalId = gArr.id;

  const goalUpdates: GoalUpdate[] = [
    { ...base(45, 18), goalId: gArr.id, progress: 10, value: 13.2, note: "Two enterprise renewals.", source: "manual" },
    { ...base(30, 18), goalId: gArr.id, progress: 21, value: 14.5, note: "Closed the second enterprise deal.", source: "manual" },
    { ...base(9, 17), goalId: gArr.id, progress: 30, value: 15.6, note: "Third enterprise deal signed.", source: "manual" },
    { ...base(3, 16), goalId: gArr.id, progress: 35, value: 16.2, note: "Expansion from two accounts.", source: "manual" },
    { ...base(10, 8), goalId: gTeam.id, progress: 25, note: "Milestone done: Write the VP Engineering role", source: "manual" },
  ];
  // dinners at home, by week (oldest first): 2, 3, 4, 3, 3, then 1 so far this week
  [[35, 2], [28, 3], [21, 4], [14, 3], [7, 3], [0, 1]].forEach(([wAgo, n]) => {
    for (let i = 0; i < n; i++) {
      const d = new Date(); d.setDate(d.getDate() - (wAgo as number)); d.setHours(19, 0, 0, 0);
      const ref = new Date(d); ref.setDate(ref.getDate() - ((ref.getDay() + 6) % 7) + i); ref.setHours(19, 30, 0, 0);
      const t = (wAgo as number) === 0 ? new Date(Math.min(Date.now() - 3600_000, ref.getTime())).toISOString() : ref.toISOString();
      goalUpdates.push({ id: uid(), createdAt: t, updatedAt: t, goalId: gHome.id, progress: 0, note: "+1 dinners at home", source: "habit" });
    }
  });

  const ck = (n: number, h: number, kind: Checkin["kind"], prompt: string, answer: string, goalId?: string): Checkin => {
    const b = base(n, h);
    return { ...b, promptId: kind, kind, prompt, answer, goalId, date: new Date(b.createdAt).toLocaleDateString("en-CA") };
  };
  const checkins: Checkin[] = [
    ck(6, 7, "morning", "What's the one move that would make today a win?", "Block my evenings in the calendar before anyone else books them."),
    ck(5, 21, "evening", "How did today go? What did you learn?", "Kept preparing for the Daniel conversation instead of booking it. I know what I'm doing."),
    ck(4, 7, "morning", "What's the one move that would make today a win?", "Tell the board I want one quarter on efficiency. With the triggers."),
    ck(3, 21, "evening", "How did today go? What did you learn?", "Said it to the board. Richard pushed back, but I held it. Triggers made the difference."),
    ck(2, 7, "morning", "What's the one move that would make today a win?", "Spar the Daniel conversation tonight, then book it."),
    ck(2, 21, "evening", "How did today go? What did you learn?", "Rehearsed it. The hedging is the problem. I still haven't booked it."),
    ck(1, 7, "morning", "What's the one move that would make today a win?", "Book 45 minutes with Daniel. Today, not tomorrow."),
    ck(1, 21, "evening", "How did today go? What did you learn?", "Didn't book it. Took a 7:30 investor call instead. Pattern."),
  ];

  const lastWeek = (() => { const d = new Date(); d.setDate(d.getDate() - 7); return weekKey(d); })();
  const logs: LogSummary[] = [
    { ...base(1, 22), period: "day", key: today(-1), summary: "You set one move for the day, booking time with Daniel, and didn't make it. An evening investor call took the slot you'd protected for dinner. You named it as a pattern yourself.", wins: ["Honest about the miss in your evening check-in"], themes: ["Delaying the CTO conversation", "Saying yes to evening calls"], nextFocus: "Book the Daniel conversation before 10am, before anything else gets on the calendar." },
    { ...base(7, 20), period: "week", key: lastWeek, summary: "A week of clearer positions. You wrote down what the VP Engineering role needs, held the line with the board on efficiency before headcount, and got home for three dinners. The CTO conversation is still the open loop.", wins: ["Board accepted the operating plan with hiring triggers", "Third enterprise deal closed", "Three family dinners"], themes: ["Clarity on paper makes hard conversations easier", "Over-preparing instead of acting"], nextFocus: "Have the Daniel conversation, in person, before the next session." },
    { ...base(14, 20), period: "week", key: weekKey(new Date(Date.now() - 21 * 864e5)), summary: "You named the real issue behind the hiring debate: operating discipline, not headcount. Evenings kept slipping to investor calls.", wins: ["Wrote down what the VP Engineering role needs"], themes: ["Saying yes to evening calls"], nextFocus: "Put the operating plan on one page before the board meeting." },
    { ...base(21, 20), period: "week", key: weekKey(new Date(Date.now() - 28 * 864e5)), summary: "You set the goal of doubling ARR and started noticing how much runs through you.", wins: ["Goal set: $24M ARR in 18 months"], themes: ["Everything routes through me"], nextFocus: "List the decisions only you can make." },
    { ...base(28, 20), period: "week", key: weekKey(new Date(Date.now() - 35 * 864e5)), summary: "First week using the app. Mostly brain dumps about the team and the board.", wins: [], themes: ["Bandwidth"], nextFocus: "Pick the one conversation you keep avoiding." },
  ];

  const runs: FrameworkRun[] = [
    { ...base(20, 8), updatedAt: daysAgo(20, 8), frameworkId: "define-the-win", status: "completed", goalId: gArr.id,
      answers: ["$24M ARR in 18 months, and I'm still home for dinner.", "The early team bet their careers on this. I want them to get the outcome.", "$24M ARR, margin above 75%, four dinners a week.", "My evenings with the kids. My health.", "8. A 10 would be a plan that doesn't depend on me working nights."],
      output: { summary: "You defined the win as $24M ARR in 18 months without giving up your evenings, driven by what you owe the early team.", insight: "Your commitment is capped by a plan that depends on you working nights. Is the real constraint the team around you?", move: "List the three decisions only you can make this month, and hand off the rest by Friday." } },
    { ...base(7, 19), updatedAt: daysAgo(7, 19), frameworkId: "weekly-film-review", status: "completed",
      answers: ["Board accepted the plan.", "Avoided Daniel again.", "Made the board move. Avoided the CTO one.", "Book hard conversations within 24 hours of deciding.", "How to stop over-preparing."],
      output: { summary: "Your biggest win was holding your position with the board; the point you left on the table was the Daniel conversation.", insight: "You act fast when the stakes are business, and slow when they're personal. Does that line up with what you said matters most?", move: "Book the Daniel conversation within 24 hours." } },
  ];

  await d.transaction("rw", [d.goals, d.goalUpdates, d.checkins, d.logs, d.frameworkRuns, d.profiles, d.captures, d.situations, d.reviews, d.sparSessions, d.commitments, d.reportBacks, d.cornerCard, d.memoryProposals, d.briefs], async () => {
    await d.profiles.put(profile);
    await d.captures.bulkPut(captures);
    await d.situations.bulkPut(situations);
    await d.reviews.bulkPut(reviews);
    await d.sparSessions.put(spar);
    await d.commitments.bulkPut([cWrite, cBoard, cDinner, cDaniel]);
    await d.reportBacks.bulkPut(reportBacks);
    await d.cornerCard.bulkPut(card);
    await d.memoryProposals.bulkPut(proposals);
    await d.briefs.put(brief);
    await d.goals.bulkPut([gArr, gHome, gTeam]);
    await d.goalUpdates.bulkPut(goalUpdates);
    await d.checkins.bulkPut(checkins);
    await d.logs.bulkPut(logs);
    await d.frameworkRuns.bulkPut(runs);
  });
}
