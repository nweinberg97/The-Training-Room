/**
 * Everything coach-specific lives here. No component hard-codes Clifford.
 * Swap this file to re-brand and re-methodologise the app for another coach.
 *
 * Methodology content is drawn from Clifford's PUBLIC descriptions (book, course,
 * website) and is marked DRAFT until he confirms it.
 */
export const DRAFT = "draft – confirm with Clifford" as const;

export type Lens = {
  id: string;
  name: string;
  description: string;
  whenToUse: string;
  questions: string[];
  status: typeof DRAFT | "confirmed";
};

export const coachConfig = {
  coach: {
    name: "Clifford Starks",
    firstName: "Clifford",
    title: "Cornerman for Leaders",
    bio: "Former UFC and Bellator fighter, NCAA Division I wrestler at Arizona State, and author of The Fighter's Formula. He trains founders and CEOs through the hard decisions and conversations that come with building something that matters.",
    aiIdentity: "Your Corner",
    disclaimer:
      "An AI companion informed by Clifford Starks' publicly described methodology. Not Clifford himself, and nothing here has been reviewed by him unless you share it.",
    credentials: [
      "Former UFC & Bellator fighter",
      "NCAA Division I wrestler · Arizona State",
      "Reached the UFC within a year of setting the goal",
      "Author, The Fighter's Formula",
    ],
  },

  product: {
    name: "The Training Room",
    tagline: "Your corner between rounds.",
    promise: "Get clear. Make your move. Report back.",
  },

  program: {
    name: "The Training Room",
    sessionName: "the live session",
    cadence: "Weekly",
    durationMinutes: 60,
    format: "Group mastermind",
    price: "$12,000 for 12 months",
    loop: [
      { key: "bring", name: "Bring", line: "Bring a real situation. What's at stake, and where you're stuck." },
      { key: "train", name: "Train", line: "Work the decision or practise the conversation." },
      { key: "act", name: "Act", line: "Commit to one specific move, with a date." },
      { key: "report", name: "Report", line: "Come back and tell the room what happened." },
    ],
  },

  methodology: {
    name: "The Fighter's Formula™",
    status: DRAFT,
    lenses: [
      {
        id: "clarity",
        name: "Clarity",
        description: "Getting clear on what you actually want and what is actually happening.",
        whenToUse: "The member is circling, vague, or mixing facts with fears.",
        questions: [
          "What outcome would make this a win six months from now?",
          "What do you know for certain, and what are you assuming?",
          "If you had to say the real issue in one sentence, what is it?",
        ],
        status: DRAFT,
      },
      {
        id: "game-plan",
        name: "Game Plan",
        description: "Turning the goal into a concrete, personal plan of attack.",
        whenToUse: "The member knows what they want but not the sequence of moves.",
        questions: [
          "What is the first move, and what has to be true before it?",
          "Where will this most likely go wrong, and what is your counter?",
        ],
        status: DRAFT,
      },
      {
        id: "passionate-action",
        name: "Passionate Action",
        description: "Turning intention into relentless forward progress.",
        whenToUse: "The member has prepared enough and is delaying the move.",
        questions: [
          "What would you do in the next 48 hours if you stopped preparing?",
          "What is the smallest version of this move you could make today?",
        ],
        status: DRAFT,
      },
      {
        id: "unshakable-faith",
        name: "Unshakable Faith",
        description: "Holding belief in yourself and your vision through doubt and setbacks.",
        whenToUse: "Self-doubt, a setback, or fear of how others will react is driving the decision.",
        questions: [
          "What evidence do you already have that you can handle this?",
          "Whose doubt are you carrying right now, yours or someone else's?",
        ],
        status: DRAFT,
      },
      {
        id: "extreme-responsibility",
        name: "Extreme Responsibility",
        description: "Full ownership of results and choices, without excuses.",
        whenToUse: "Blame, waiting on others, or a pattern the member may be contributing to.",
        questions: [
          "What part of this situation is yours to own?",
          "If nothing about the other person changed, what would you do differently?",
        ],
        status: DRAFT,
      },
      {
        id: "self-mastery",
        name: "Self-Mastery",
        description: "Aligning mind, heart and skills so you perform under pressure.",
        whenToUse: "The issue is energy, emotional reactivity, or how the member shows up.",
        questions: [
          "How do you want to show up in that moment, and what gets in the way?",
          "What does your body and energy need so you can perform here?",
        ],
        status: DRAFT,
      },
    ] satisfies Lens[],
    arenas: ["Mind", "Heart", "Skill", "Wealth"],
    principles: [
      { name: "Applied knowledge", description: "Knowledge only matters once it is applied.", status: DRAFT },
      { name: "Win without sacrificing what matters most", description: "Pursue audacious goals without trading away family, health or integrity.", status: DRAFT },
      { name: "Pressure into power", description: "Use pressure as information and fuel, not a reason to freeze.", status: DRAFT },
      { name: "Flow over grind", description: "Sustainable performance beats burnout.", status: DRAFT },
    ],
  },

  voice: {
    qualities: ["Brief", "Calm", "Direct", "Warm", "Specific", "Grounded"],
    rules: [
      "Speak like a cornerman between rounds: short sentences, one thing at a time.",
      "Lead with what is useful, not with validation.",
      "Offer blind spots as questions or hypotheses, never as verdicts.",
      "Always move toward a specific move with a date.",
      "Use fight language sparingly and precisely: corner, round, spar, game plan, your move, report back.",
    ],
    bannedPhrases: [
      "You've got this",
      "Beast mode",
      "Crush it",
      "Everything happens for a reason",
      "You're absolutely right",
      "Great question",
      "It's completely understandable",
    ],
    vocabulary: {
      commitment: "your move",
      "pre-session brief": "Walk-in Brief",
      "conversation practice": "Spar",
      "guided reflection": "Corner Review",
      memory: "Corner Card",
    },
  },

  scope: {
    inScope: ["Leadership", "Business decisions", "Difficult conversations", "Performance", "Goals", "Accountability", "Work-life trade-offs"],
    outOfScope: ["Medical advice", "Legal advice", "Individual financial or investment advice", "Clinical mental health care or therapy"],
    redirect:
      "This deserves support beyond a leadership exercise. I can help you think through the work side of it, but I won't pretend this tool replaces the right professional.",
    crisis: {
      region: "Canada / United States",
      copy:
        "Let's pause the exercise. What you're describing deserves real human support, not an AI exercise. If you may be in immediate danger, call 911 now. In Canada or the US you can call or text 988 to reach the Suicide Crisis Helpline. If you can, reach out to someone you trust and tell them what's happening.",
      resources: [
        { label: "Immediate danger", value: "Call 911" },
        { label: "Suicide Crisis Helpline (CA / US)", value: "Call or text 988" },
      ],
    },
  },

  spar: {
    defaultRounds: 3,
    difficulties: [
      { id: "moderate", name: "Moderate", line: "Reasonable, but has real concerns." },
      { id: "challenging", name: "Challenging", line: "Defensive. Pushes back hard on weak points." },
      { id: "high_pressure", name: "High pressure", line: "Emotional or hostile. Tests whether you hold your line." },
    ],
    archetypes: ["Co-founder", "Board member", "Direct report", "Investor", "Business partner", "Key client", "Spouse / partner (work-life)"],
  },

  brand: {
    defaultTheme: "dark" as "dark" | "light",
  },

  /** What the coach sells. Shown inside the app as "Work with Clifford". Links are the coach's public pages. */
  offers: [
    {
      id: "training-room", kind: "membership", name: "Join The Training Room",
      line: "Train your real decisions and conversations live, every week, with Clifford and other founders and CEOs.",
      detail: "60 minutes weekly · $12,000 for 12 months", cta: "Book a conversation",
      url: "https://calendly.com/cliffordstarks/30min",
    },
    {
      id: "course", kind: "course", name: "The Fighter's Formula course",
      line: "Six steps to master your mind, heart and skills, and turn pressure into power. Go deeper on each phase.",
      detail: "6 sections · 12 lessons · $299", cta: "See the course",
      url: "https://thegreatdiscovery.com/courses/the-fighters-formula-winning-the-game-of-life",
    },
    {
      id: "book", kind: "book", name: "The Fighter's Formula, Elite Edition",
      line: "The book behind the method: the six phases, mindset tools and real stories.",
      detail: "Kindle and paperback", cta: "Get the book",
      url: "https://www.amazon.ca/Fighters-Formula-Winning-Life-Elite-ebook/dp/B0FF8FFBN6",
    },
    {
      id: "podcast", kind: "podcast", name: "A Fighter's Journey to Success",
      line: "Clifford's podcast. Free.", detail: "Spotify", cta: "Listen",
      url: "https://open.spotify.com/show/0T1DZxgfYEy5maMntUd6jS",
    },
  ],
} as const;


export type FrameworkStep = { q: string; hint?: string };
export type FrameworkOutput = "goal" | "milestones" | "move-today" | "evidence" | "reset" | "ownership" | "alignment" | "review" | "rehearsal";
export type Framework = {
  id: string; name: string; lens: string; minutes: number; when: string; description: string;
  steps: FrameworkStep[]; status: typeof DRAFT | "confirmed"; kind?: "questions" | "spar";
  /** What the member walks away with, shown before they start. */
  output: FrameworkOutput; outputLabel: string;
  /** What "items" means in the AI reflection for this exercise (e.g. milestones, evidence). */
  itemsAre?: string;
  example?: { answers: string[]; summary: string; insight: string; move: string; items?: string[] };
};

/**
 * Guided deep-work exercises. Questions are the coach's; AI only reflects at the end. DRAFT until Clifford confirms.
 * Sources (public): the six phases from The Fighter's Formula course/book descriptions (Clarity, Game Plan, Passionate
 * Action, Unshakable Faith, Extreme Responsibility, Self-Mastery); "aligning mind, heart and skillset" and
 * "what's the one action that will move me forward?" from his podcast interviews (2025).
 */
export const frameworks: Framework[] = [
  {
    id: "define-the-win", name: "Define the Win", lens: "clarity", minutes: 8,
    when: "A goal or decision feels fuzzy.", description: "Get crystal clear on what winning actually looks like, before you plan anything.",
    steps: [
      { q: "What do you want? Say it in one sentence, as if it's already done.", hint: "Specific beats inspiring." },
      { q: "Why does it matter to you, personally? Go one level deeper than the business reason." },
      { q: "How will you know you've won? What can you see, count or point to?" },
      { q: "What are you not willing to sacrifice to get there?", hint: "Family, health, integrity, your people." },
      { q: "On a scale of 1–10, how committed are you? What would make it a 10?" },
    ], output: "goal", outputLabel: "A goal with a clear finish line, ready to track",
    example: {"answers": ["$24M ARR in 18 months, and I'm still home for dinner most nights.", "The early team bet their careers on this. I want them to get the outcome they were promised.", "$24M ARR on the dashboard, gross margin above 75%, and four dinners a week.", "My evenings with my kids. My health.", "8. A 10 would be a plan that doesn't depend on me working nights."], "summary": "You defined the win as $24M ARR in 18 months without giving up your evenings, driven by what you owe the early team.", "insight": "Your commitment is capped by a plan that depends on you working nights. Is the real constraint the team around you?", "move": "Turn this into a goal, then list the three decisions only you can make this month, by Friday."},
    status: DRAFT,
  },
  {
    id: "game-plan", name: "Build the Game Plan", lens: "game-plan", minutes: 10,
    when: "You know the goal but not the sequence.", description: "Turn the goal into rounds: the first move, the likely obstacles, and your counters.",
    steps: [
      { q: "Which goal are we planning for, and by when?" },
      { q: "What are the three biggest moves that get you there?" },
      { q: "What's most likely to knock you off course?" },
      { q: "What's your counter when that happens?" },
      { q: "What's the first move you'll make in the next 48 hours?" },
    ], output: "milestones", outputLabel: "Milestones added to your goal", itemsAre: "the 3 to 5 milestones (short, concrete, in order) that get them to the goal",
    example: {"answers": ["Double ARR to $24M in 18 months.", "Land 6 enterprise deals, launch self-serve, cut churn below 1%.", "Hiring before the operating system is fixed, and me becoming the bottleneck.", "Hiring triggers tied to cycle time, and a VP Eng so I'm not in every decision.", "Send the board the one-page operating plan with the triggers."], "summary": "Your plan runs through three moves (enterprise deals, self-serve, churn), with your own bandwidth as the biggest risk.", "insight": "Two of your three counters are about removing yourself from decisions. That might be the real game plan.", "move": "Send the board the operating plan by Thursday.", "items": ["Board approves one-quarter operating plan", "Hire a VP of Engineering", "Close 6 enterprise deals", "Launch the self-serve tier", "Churn below 1% monthly"]},
    status: DRAFT,
  },
  {
    id: "pressure-into-power", name: "Pressure into Power", lens: "self-mastery", minutes: 5,
    when: "You're stressed, triggered or about to react.", description: "A short reset between rounds: name the pressure, find your footing, choose your response.",
    steps: [
      { q: "What's the pressure right now? Name it plainly." },
      { q: "What's in your control here, and what isn't?" },
      { q: "How do you want to show up in the next hour?" },
      { q: "What's one move that turns this pressure into fuel?" },
    ], output: "reset", outputLabel: "A reset: how you'll show up in the next hour",
    example: {"answers": ["Board call in 20 minutes and Richard is going to push on hiring again.", "In control: my position, my numbers, my tone. Not: what Richard thinks.", "Calm, clear, and not defensive. Short answers.", "Open with the operating numbers before he can frame it."], "summary": "The pressure is the board call; you've separated what you control from what you don't.", "insight": "You said 'not defensive'. What's the first sign you're getting defensive, and what will you do when you notice it?", "move": "Open the call with the cycle-time numbers, in your first two minutes."},
    status: DRAFT,
  },
  {
    id: "extreme-responsibility", name: "Extreme Responsibility Audit", lens: "extreme-responsibility", minutes: 8,
    when: "Something went wrong, or you're waiting on someone else.", description: "Own your part fully, without blame, and find the move that's yours to make.",
    steps: [
      { q: "What happened? Just the facts." },
      { q: "What story are you telling yourself about it?" },
      { q: "What part of this is yours to own, even if it's small?" },
      { q: "If nothing about the other person changed, what would you do differently?" },
      { q: "What will you do, and by when?" },
    ], output: "ownership", outputLabel: "An ownership statement and your move",
    example: {"answers": ["Two of my execs heard about the CTO decision before Daniel did.", "That I had to check with them first, so it's fine.", "I chose the order. I could have gone to Daniel first.", "I'd tell him myself, first, even before I had every detail figured out.", "Tell Daniel this week and own the order in the first two minutes."], "summary": "You've stopped calling the order 'necessary' and named it as a choice you made.", "insight": "Is the discomfort about the decision itself, or about admitting the order to Daniel?", "move": "Tell Daniel this week, and say 'you should have heard it from me first' early."},
    status: DRAFT,
  },
  {
    id: "evidence-file", name: "Unshakable Faith: Evidence File", lens: "unshakable-faith", minutes: 6,
    when: "Doubt is creeping in.", description: "Build the case for yourself from what you've already done.",
    steps: [
      { q: "What's the doubt? Write it the way it sounds in your head." },
      { q: "What hard thing have you already done that proves you can handle this?" },
      { q: "Who believes in you, and what would they say right now?" },
      { q: "What's the next small action that would prove the doubt wrong?" },
    ], output: "evidence", outputLabel: "Your Evidence File, saved to reread when doubt hits", itemsAre: "3 to 5 pieces of concrete evidence from their own answers that they can handle this",
    example: {"answers": ["I'm not the right CEO for the next stage.", "Grew the company from 0 to $12M. Held the line with the board last month.", "Priya. She'd say I always figure it out, just later than I should.", "Send the operating plan this week."], "summary": "Your doubt is about scale; your record says you've handled every stage so far.", "insight": "The doubt shows up loudest right before a hard conversation. Is it about being the CEO, or about this conversation?", "move": "Send the operating plan by Thursday.", "items": ["Grew the company from zero to $12M", "Held my position with the board on hiring", "Priya: 'You always figure it out'", "Closed three enterprise deals this year"]},
    status: DRAFT,
  },
  {
    id: "one-action-forward", name: "One Action Forward", lens: "passionate-action", minutes: 4,
    when: "The goal feels too big and you're frozen.", description: "Skip the big scary move. Find the one action that actually gets you moving today.",
    steps: [
      { q: "What's the big move that's freaking you out right now?" },
      { q: "What's the smallest version of it you could do today?" },
      { q: "What's the one action that will actually move you forward? When will you do it?" },
    ], output: "move-today", outputLabel: "One move for today, on your list",
    example: {"answers": ["Telling Daniel we're hiring a VP of Engineering.", "Send him a calendar invite for this week.", "Send the invite before my 10am call, titled 'Engineering, next 12 months'."], "summary": "The big move is the conversation; the action that gets it moving is just the invite.", "insight": "You don't have to be ready for the conversation to send the invite. Which part are you actually avoiding?", "move": "Send Daniel the invite before 10am today."},
    status: DRAFT,
  },
  {
    id: "mind-heart-skill", name: "Mind · Heart · Skill Check", lens: "self-mastery", minutes: 6,
    when: "You're working hard but something feels out of sync.", description: "Performance comes from alignment. Check each one and find where you're out of line.",
    steps: [
      { q: "Mind: what story are you telling yourself about this right now?" },
      { q: "Heart: what do you actually care about here? Is it driving you or pulling against you?" },
      { q: "Skill: what skill or capability is this situation asking of you?" },
      { q: "Which of the three is out of line, and what would bring it back?" },
    ], output: "alignment", outputLabel: "An alignment snapshot: Mind, Heart, Skill", itemsAre: "exactly three short lines, starting with Mind:, Heart:, Skill:, each saying where that one stands",
    example: {"answers": ["That if I tell Daniel, I'll lose him.", "The early team, and Daniel. It's pulling against me.", "Delivering hard news clearly and kindly.", "Heart. I care so much about the relationship I'm avoiding the conversation that protects it."], "summary": "Your skill isn't the gap; your heart is pulling against the move.", "insight": "What if caring about Daniel is the reason to have the conversation, not the reason to delay it?", "move": "Write the first two sentences you'll say to Daniel, tonight.", "items": ["Mind: telling yourself the conversation ends the relationship", "Heart: care for Daniel is pulling against the move", "Skill: you can deliver hard news; you've done it"]},
    status: DRAFT,
  },
  {
    id: "weekly-film-review", name: "Weekly Film Review", lens: "self-mastery", minutes: 10,
    when: "End of the week, before the live session.", description: "Like reviewing fight tape: what worked, what didn't, and what you'll change next round.",
    steps: [
      { q: "What was your biggest win this week?" },
      { q: "Where did you leave points on the table?" },
      { q: "Which moves did you make, and which did you avoid?" },
      { q: "What will you change next week?" },
      { q: "What do you want to bring to the live session?" },
    ], output: "review", outputLabel: "Your week on tape, feeding your log and Walk-in Brief",
    example: {"answers": ["Board accepted the operating plan.", "Avoided Daniel again.", "Made the board move. Avoided the CTO one.", "Book hard conversations within 24 hours of deciding.", "How to stop over-preparing."], "summary": "Your biggest win was holding your position with the board; the point you left on the table was the Daniel conversation.", "insight": "You act fast when the stakes are business, and slow when they're personal.", "move": "Book the Daniel conversation within 24 hours."},
    status: DRAFT,
  },
  {
    id: "spar", name: "Practice a Hard Conversation", lens: "game-plan", minutes: 12, kind: "spar",
    when: "There's a conversation you keep putting off.", description: "Rehearse it in three rounds with a realistic counterpart. Notes between rounds on what landed and what to try next.",
    steps: [], output: "rehearsal", outputLabel: "Your opening line, the pushback to expect, and a move",
    status: DRAFT,
  },
];

export type CheckinPrompt = { id: string; kind: "morning" | "evening" | "goal" | "weekly"; q: string; placeholder: string };
export const checkins: CheckinPrompt[] = [
  { id: "morning", kind: "morning", q: "What's the one move that would make today a win?", placeholder: "Today, I'll…" },
  { id: "evening", kind: "evening", q: "How did today go? What did you learn?", placeholder: "Today…" },
  { id: "weekly", kind: "weekly", q: "Looking back at this week, what are you proud of, and what will you change?", placeholder: "This week…" },
  { id: "goal", kind: "goal", q: "Where's this goal at? What moved it, or what's in the way?", placeholder: "Progress…" },
];

export function checkinFor(date = new Date()): CheckinPrompt {
  const h = date.getHours();
  if (date.getDay() === 0 && h >= 12) return checkins[2];
  return h < 14 ? checkins[0] : checkins[1];
}

export type CoachConfig = typeof coachConfig;

export function lensById(id: string) {
  return coachConfig.methodology.lenses.find((l) => l.id === id);
}
