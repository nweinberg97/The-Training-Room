# THE CORNER
## World-Class Product Requirements Document & One-Shot Build Specification

**Product:** The Corner  
**Coach:** Clifford Starks  
**Flagship Program:** The Training Room  
**Document Type:** Implementation-ready PRD and autonomous coding-agent execution brief  
**Target Builder:** Claude Code  
**Platform:** Local-first, AI-powered web application  
**Primary Environment:** macOS desktop, responsive mobile and tablet  
**AI Infrastructure:** Ollama + locally installed open-weight language models + Whisper.cpp  
**External AI APIs:** None  
**Cloud Database:** None  
**Authentication:** None for the local prototype  
**Deployment:** Locally hosted application  
**Product Stage:** High-fidelity, fully functional prototype suitable for a live coach demonstration

---

# 0. INSTRUCTIONS TO CLAUDE CODE

You are acting as an elite product engineering team consisting of:

- A world-class product strategist.
- A principal software architect.
- An exceptional product designer.
- A senior full-stack engineer.
- An AI systems architect specializing in local inference.
- A UX researcher specializing in behavioral design.
- A quality assurance engineer.

Your responsibility is to BUILD THE PRODUCT described in this document.

Do not simply explain how you would build it. Do not return another PRD. Do not produce a mockup, wireframe, or static demonstration.

**Build The Corner as a complete, working, polished application.**

You have permission to make reasonable implementation decisions without asking questions. When information is missing, use the assumptions in this document.

## 0.1 Execution principles

1. Inspect the existing project before making changes.
2. Preserve useful existing work and dependencies where possible.
3. Establish the architecture before implementing features.
4. Build incrementally, ensuring the application remains runnable.
5. Prioritize a beautiful, functional user experience over unnecessary architectural complexity.
6. Do not introduce external paid services or dependencies.
7. Do not fabricate AI functionality.
8. Never sacrifice data integrity for convenience.
9. Validate all AI-generated structured outputs.
10. Finish the application, test it, and resolve errors before declaring completion.

If you encounter a technical limitation, implement the best honest fallback and document it. Do not silently substitute a fake implementation.

## 0.2 Non-negotiable technical constraints

**No external AI APIs.**

The application must not depend on:

- OpenAI API.
- Anthropic API.
- Google Gemini API.
- Groq API.
- OpenRouter.
- Replicate.
- Hugging Face hosted inference.
- ElevenLabs.
- Deepgram.
- Cloud-based speech transcription.
- Any other external inference or AI subscription service.

Do not create API-key configuration fields.

Do not introduce Firebase, Supabase, PlanetScale, or another hosted database.

Do not introduce analytics, tracking pixels, advertising, or third-party telemetry.

All AI inference must happen locally.

The application may download open-weight model files during initial setup, but user content must never be sent to the model publisher or a remote inference provider.

**Important distinction:** Local HTTP communication with Ollama or a local transcription process is acceptable. These are machine-local inference interfaces, not external cloud APIs.

## 0.3 Definition of done

The application is complete when:

- It launches locally.
- It detects whether Ollama is installed and running.
- It detects available local models.
- It guides the user through installing missing dependencies.
- It can generate genuine AI responses using a local model.
- It can transcribe audio using a local transcription engine.
- It can create, edit, and retain situations.
- It can run a complete Corner Review.
- It can run a three-round Spar session.
- It can create and track commitments.
- It can collect report-backs.
- It can maintain user-approved memory.
- It can generate editable Walk-in Briefs.
- It has a coherent, beautiful, responsive interface.
- It has a populated Demo Mode.
- It works without an internet connection after dependencies and models have been installed.
- It never loses user input when an AI operation fails.
- It passes the acceptance criteria at the end of this document.

Do not stop after building the home screen.

---

# 1. PRODUCT SUMMARY

## 1.1 The vision

The Corner is a personal AI coaching companion that extends Clifford Starks' coaching relationship beyond the weekly Training Room session.

Clifford is a former UFC and Bellator fighter who now works with founders, CEOs, and business leaders. His positioning is **Cornerman for Leaders**.

His philosophy centers on an important distinction:

Knowledge alone isn't enough. Applied knowledge is what matters.

The Training Room is a weekly, 60-minute leadership mastermind in which members bring real situations, work through difficult decisions and conversations, commit to action, and report back.

The Corner brings this process into the other 167 hours of the week.

It gives members a place to think through pressure, rehearse difficult conversations, clarify decisions, make commitments, and return to the room with meaningful progress.

It is not a generic chatbot.

It is not a journaling application.

It is not a replacement for Clifford.

**It is the space between rounds where better decisions are prepared and action is made more likely.**

## 1.2 The central product loop

| Training Room | The Corner |
|---|---|
| Bring | Capture a real situation through voice or text. |
| Train | Work through the situation using Clifford's methodology or rehearse a difficult conversation. |
| Act | Make a specific commitment with an owner and deadline. |
| Report | Record what happened and prepare for the next Training Room session. |

Every feature must reinforce this loop.

If a feature does not improve Bring → Train → Act → Report, it does not belong in the prototype.

## 1.3 Product principles

1. Think better, not just feel better.
2. Applied knowledge beats accumulated knowledge.
3. Challenge without judgment.
4. Progress without performance theater.
5. Accountability without shame.
6. Privacy by architecture, not marketing language.
7. Human coaching remains central.
8. One useful question is better than ten generic suggestions.
9. Every meaningful reflection should have a path toward action.
10. The member owns their decisions and their data.

---

# 2. USERS AND JOBS TO BE DONE

## 2.1 Primary user: Training Room member

A founder, CEO, or business owner managing people, decisions, relationships, and ambitious goals.

They might be:

- Preparing for a difficult conversation with a co-founder.
- Navigating disagreement with their board.
- Managing an underperforming executive.
- Struggling to delegate.
- Avoiding an uncomfortable decision.
- Balancing business growth with family and health.
- Working through uncertainty or pressure.

Their core job:

"When something difficult happens, help me think clearly, prepare my next move, and follow through without losing sight of what matters most."

## 2.2 Secondary user: Clifford Starks

Clifford wants members to arrive at the Training Room having reflected on their experiences and taken meaningful action.

His core job:

"Help members apply what we work on together throughout the week, so our time together becomes more valuable."

The prototype does not provide Clifford with automatic access to member information.

Members control what they share.

## 2.3 Design implications

- The member should reach voice capture immediately.
- The interface should never feel like corporate productivity software.
- The AI should challenge assumptions rather than automatically agree.
- Memory must be transparent and user-controlled.
- Sharing must distinguish between Clifford and the group.
- The application must never create the impression that Clifford personally reviewed something he has not seen.

---

# 3. DESIGN DECISIONS AND RESOLVED TENSIONS

| Tension | Decision |
|---|---|
| 1:1 coaching versus group mastermind | Design around the Training Room group model, with private, coach, and room-sharing options. |
| Local-first versus cloud AI | All inference, storage, and transcription run locally. No cloud AI fallback. |
| Chatbot versus coaching companion | Use structured workflows, focused questions, and situation-based navigation. |
| Support versus sycophancy | Reflect accurately, challenge thoughtfully, and prioritize useful action. |
| Coach-specific versus generic | All coach-specific methodology comes from one configurable Coach Config. |
| Memory versus accuracy | AI proposes memory updates; the member approves them. |
| Audio convenience versus retention | Process audio locally, discard temporary recordings after successful transcription, and retain text only according to user settings. |
| Premium design versus fighter imagery | Use the corner metaphor in the product language, not aggressive sports graphics. |
| Prototype versus production | Build a genuinely functional local prototype, without pretending it has production authentication or synchronization. |
| Mobile support versus local inference | Provide responsive mobile UI; explain that AI processing requires access to the machine running the local models. |

## 3.1 Privacy decision

There is no remote AI processing.

User content remains on the machine hosting the application.

If the application is accessed from another device, that device may communicate with the host computer over a local network only if explicitly configured. This is not required for the prototype.

Do not claim that a browser-only application automatically provides encrypted storage. Local database files and browser storage have their own security limitations.

## 3.2 AI identity

The application must never pretend to be Clifford.

The AI is presented as:

**Your Corner**

It uses Clifford's publicly described methodology and coach-approved configuration.

It must never invent:

- Personal anecdotes.
- Quotes.
- Private opinions.
- Coaching advice attributed directly to Clifford.
- Methodology details that Clifford has not confirmed.

---

# 4. SCOPE

## 4.1 Required features

1. The Corner home screen.
2. First-run onboarding.
3. Voice and text capture.
4. Quick Capture inbox.
5. AI Situation synthesis.
6. Situation detail and editing.
7. Corner Review.
8. Spar conversation simulator.
9. Between-round coaching feedback.
10. Fight Review.
11. Commitments.
12. Report-back.
13. Your Corner Card.
14. AI-proposed memory updates.
15. Walk-in Brief.
16. Privacy and local data management.
17. Local model setup and diagnostics.
18. Demo Mode.
19. Coach Config.
20. Export and delete functionality.
21. Installable PWA where supported.

## 4.2 Explicitly excluded

- User accounts.
- Cloud synchronization.
- Server-side persistent databases.
- Coach dashboard.
- Automatic sharing with Clifford.
- Group chat.
- Push notifications.
- Payments.
- Native iOS application.
- External AI inference.
- Cloud retrieval-augmented generation.
- Calendar integration.
- Social features.
- Analytics.

## 4.3 Future production direction

Phase 2 could introduce an optional coach-facing experience, with explicit member consent.

Phase 3 could evaluate a native Apple application using SwiftUI, SwiftData, CloudKit, on-device speech recognition, and locally executed language models.

These are future directions, not prototype dependencies.

---

# 5. INFORMATION ARCHITECTURE

## 5.1 Sitemap

```text
The Corner
│
├── Corner (Home)
│   ├── Talk It Out
│   ├── Quick Capture
│   ├── Open Situations
│   ├── Upcoming Commitments
│   └── Next Training Room
│
├── Situations
│   ├── Situation Inbox
│   ├── Situation Detail
│   ├── Corner Review
│   └── Spar
│       ├── Setup
│       ├── Round 1
│       ├── Round 2
│       ├── Round 3
│       └── Fight Review
│
├── Commitments
│   ├── Open
│   ├── Due
│   ├── Completed
│   └── Report Back
│
└── Me
    ├── Your Corner Card
    ├── Walk-in Brief
    ├── History
    ├── Privacy & Data
    ├── Local AI Settings
    ├── Coach Configuration
    └── Demo Mode
```

## 5.2 Navigation

Desktop:

- Left sidebar, approximately 248px.
- Main content area centered with a maximum reading width.
- Optional contextual right panel for relevant situation information.
- No unnecessary dashboard widgets.

Mobile:

- Four-item bottom navigation.
- Large primary capture action.
- Full-screen focused experiences for Spar and Corner Review.
- At least 44px interactive targets.

Suggested navigation:

- Corner
- Situations
- Commitments
- Me

## 5.3 Routes

```text
/
 /situations
 /situations/[id]
 /situations/[id]/review
 /situations/[id]/spar
 /situations/[id]/spar/[sessionId]
 /commitments
 /commitments/[id]
 /corner-card
 /brief
 /history
 /settings
 /settings/privacy
 /settings/ai
 /settings/coach
```

---

# 6. COMPLETE UX FLOWS

## 6.1 First-time experience

Objective: Get the member into the application in under 60 seconds.

Opening screen:

**THE CORNER**

"Your corner between rounds."

"Think clearly. Make your move. Report back."

Primary button: `Step Into Your Corner`

Optional onboarding:

1. What should we call you?
2. What's the audacious goal you're working toward?
3. What matters most along the way?

The third question should allow multiple values or free-text responses.

Skip must always be available.

After onboarding, open Home.

Do not force the member to complete a lengthy profile.

## 6.2 Voice capture

The primary action is a large recording control.

Copy:

**Talk it out.**

"What's happening?"

Interaction:

1. Member taps the record button.
2. Browser requests microphone permission.
3. Recording begins.
4. Display live audio-level visualization.
5. Show recording duration.
6. Member can pause, resume, cancel, or finish.
7. Audio is saved temporarily in local application memory.
8. Audio is sent only to the local transcription engine.
9. Transcript is displayed.
10. Member can edit the transcript.
11. Member selects `Work Through This`.
12. Local language model synthesizes a Situation.
13. The Situation is saved locally.

Recording limits:

- Maximum five minutes by default.
- Configurable in settings.
- No background recording.
- No automatic recording.
- No permanent raw-audio archive.

If transcription fails, preserve the audio locally in a temporary recovery state until the user retries or deletes it.

## 6.3 Text capture

Always provide an alternative.

Placeholder:

"What's on your mind? Start wherever you are."

The member can enter free-form text.

Primary action: `Work Through This`

The draft must be persisted before inference begins.

## 6.4 Quick Capture

Designed for brief thoughts immediately after a meeting or during a busy day.

The member can record or type a short note.

Default behavior:

- Save as an unprocessed capture.
- Do not run a full synthesis automatically.
- Show it in the Situation Inbox.
- Allow the member to process it later.

Copy:

"Captured. We'll work through it when you're ready."

## 6.5 Situation synthesis

The AI returns a structured situation containing:

- Situation title.
- Short summary.
- What's at stake.
- Where the member is stuck.
- What they might be avoiding.
- Relevant methodology lenses.
- One sharp question per lens.
- Suggested next move.
- Alternative move, if appropriate.

The member can:

- Edit the interpretation.
- Correct the AI.
- Save the situation.
- Start Corner Review.
- Start Spar.
- Create a commitment.

The AI must not automatically create a commitment without member approval.

## 6.6 Corner Review

A guided, step-by-step experience.

The interface should feel like a private coaching session rather than a chat transcript.

Rules:

- One question at a time.
- Short AI responses.
- Visible stage progression.
- Editable previous answers.
- Ability to pause and resume.
- Persistent draft state.

Example sequence:

1. Clarify the situation.
2. Establish what is at stake.
3. Identify the real decision.
4. Explore the relevant methodology lens.
5. Examine possible blind spots.
6. Determine the next move.
7. Establish a commitment.

The sequence is adaptive. It should not mechanically ask every question if the answer is already clear.

Finish with:

**Make your move.**

"What specifically will you do, and by when?"

## 6.7 Spar

This is the signature experience.

The user rehearses a real difficult conversation with an AI playing the other person.

### Setup

Fields:

- Who are you speaking with?
- What is their role?
- What is their likely position?
- What do you want to accomplish?
- What makes this conversation difficult?
- Difficulty level: Moderate, Challenging, High Pressure.
- Number of rounds: default three.

Counterpart archetypes:

- Co-founder.
- Board member.
- Direct report.
- Investor.
- Business partner.
- Important client.
- Personal partner in a work-life conversation.

The member can use a fictional name or role instead of entering identifying information.

### Spar experience

Full-screen interface.

Header:

`SPAR SESSION`

`ROUND 1 OF 3`

Show the counterpart's position and the member's objective.

The AI speaks as the counterpart, not as Clifford.

The member responds by typing or using voice.

The counterpart should:

- Remain consistent.
- Respond realistically.
- Maintain their stated interests.
- Push back when appropriate.
- Avoid cartoonishly hostile behavior.
- Avoid conveniently agreeing with the member.
- Never become a coach during the role-play.

After each round, pause the simulation and switch to a separate coaching operation.

### Between-round notes

Display three concise observations:

**What landed**

A specific effective behavior.

**What leaked**

A weakness, inconsistency, or missed opportunity.

**Try this next**

One actionable adjustment.

The feedback must reference actual language from the member's response.

Then:

`Enter Round 2`

Repeat for three rounds.

### Fight Review

At completion, generate:

1. The opening line.
2. The strongest argument to maintain.
3. Likely pushback.
4. A recommended response to that pushback.
5. One thing to avoid.
6. A specific commitment.
7. A short reminder of what the member wants to protect.

The user must approve the commitment.

## 6.8 Commitments

A commitment contains:

- Description.
- Related situation.
- Source (capture, review, Spar, or manual).
- Due date.
- What done looks like.
- Status.
- Creation date.
- Completion date.
- Optional notes.

Statuses:

- Open.
- Due.
- Completed.
- Partially completed.
- Not completed.
- Changed plan.

Do not introduce streaks, scores, or shame-based notifications.

## 6.9 Report-back

When a commitment is due, display a quiet prompt on Home.

"Time to report back."

Questions:

1. Did you make the move?
2. What happened?
3. What did you learn?
4. What happens next?

Possible outcomes:

- Done.
- Partially done.
- Didn't happen.
- Changed the plan.

After submission, propose relevant Corner Card updates.

Do not silently change memory.

## 6.10 Your Corner Card

The member's transparent, structured personal context.

Categories:

- Audacious goals.
- What matters most.
- Active situations.
- Open commitments.
- Confirmed recurring patterns.
- Strengths.
- Current methodology focus.
- Notes for Clifford.

Each memory item must show:

- Content.
- Category.
- Creation date.
- Source.
- Confirmation status.

Actions:

- Edit.
- Delete.
- View source.
- Confirm.
- Reject.

AI-proposed updates appear separately.

The user approves, edits, or dismisses each proposal.

## 6.11 Walk-in Brief

A pre-session summary.

Two distinct outputs:

**For Clifford**

A fuller briefing:

- Important situations.
- What happened since the last session.
- Completed moves.
- Incomplete commitments.
- Report-backs.
- Emerging patterns.
- What the member wants help with.

**For the Training Room**

A concise version appropriate to share aloud:

- Situation.
- What's at stake.
- What has been tried.
- What the member wants to train.

The member can edit both versions.

Sharing actions:

- Copy to clipboard.
- Native share sheet where supported.
- Download as Markdown or TXT.

No automatic sharing.

No hidden transmission.

---

# 7. SCREEN-BY-SCREEN SPECIFICATIONS

## 7.1 Home: The Corner

Purpose: Immediate access to reflection and action.

Visual hierarchy:

1. Small wordmark: THE CORNER.
2. Greeting: "Good morning, [Name]." Use time-aware greetings only if local time is available; otherwise use the member's name without a greeting.
3. Large recording surface.
4. Text-entry alternative.
5. Quick Capture.
6. Open situation.
7. Commitments requiring attention.
8. Next Training Room information.

Primary text:

**What's happening?**

"Talk it out. Your corner is listening."

The recording control must feel intentional, tactile, and premium.

Do not use a conventional chatbot greeting.

Empty state:

"Your corner is clear. Bring something in whenever you're ready."

Acceptance criteria:

- Home loads without requiring AI inference.
- All saved content appears from local storage.
- Capture can begin immediately.
- Home remains usable offline.
- No fake activity or invented history outside Demo Mode.

## 7.2 Situation detail

Show:

- Situation title.
- Status.
- Date created.
- Original transcript, if retained.
- What's at stake.
- Where you're stuck.
- Possible blind spot.
- Methodology lenses.
- Suggested next move.
- Related commitments.

Primary actions:

- Work Through This.
- Spar.
- Make a Commitment.
- Edit.
- Archive.

## 7.3 Corner Review

One question at a time.

Use a clear visual indicator for progress, without turning the experience into a gamified score.

Allow:

- Pause.
- Back.
- Edit answer.
- Resume.
- Finish.

## 7.4 Spar

A distinct visual experience.

Use an understated split between:

- Counterpart.
- Member.

Keep the focus on dialogue and the real conversation.

The corner's coaching notes should be visually differentiated from the counterpart's statements.

## 7.5 Commitments

Three groups:

- Upcoming.
- Needs report-back.
- History.

Each item should show the action and date prominently.

Avoid excessive metadata.

## 7.6 Corner Card

A clean personal knowledge document, not a complex analytics dashboard.

Provide inline editing and visible source references.

## 7.7 Walk-in Brief

Two tabs or segmented views:

- Clifford.
- The Room.

Both outputs must be independently editable.

## 7.8 Local AI setup

First-run setup must clearly explain the local inference requirements.

Display:

**Your Corner runs on your machine.**

"Your reflections are processed using locally installed AI models. No external AI service is required."

Check:

- Node.js runtime.
- Ollama installation.
- Ollama service availability.
- Available models.
- Whisper.cpp installation.
- Transcription model availability.
- Storage availability.

Provide clear installation instructions and copyable terminal commands.

Do not attempt privileged installation or silently execute shell commands without user consent.

Recommended default models:

| Function | Default | Alternative |
|---|---|---|
| Reasoning and synthesis | `qwen3:8b` | `qwen3:4b` |
| Lightweight operations | Same installed model | Smaller installed Qwen model |
| Speech transcription | Whisper.cpp `base.en` | Whisper.cpp `small.en` |

Model recommendations are configurable, not hard dependencies.

At startup, inspect available models and allow selection from those actually installed.

Never assume that a model exists simply because its name appears in configuration.

Provide:

- Model name.
- Model size where available.
- Status.
- Last successful connection.
- Test prompt.
- Test transcription.

A model download may require internet access. After installation, inference must work offline.

---

# 8. VISUAL DESIGN SYSTEM

## 8.1 Creative direction

The Corner should feel like a beautifully designed private workspace.

Reference qualities:

- Premium editorial design.
- Quiet confidence.
- Architectural simplicity.
- Thoughtful typography.
- Tactile controls.
- Restrained color.
- Generous whitespace.
- Excellent interaction details.

Imagine a beautifully crafted notebook in a quiet training room before sunrise.

Do not make it look like:

- A fight promotion website.
- A sports betting application.
- A corporate KPI dashboard.
- A generic AI SaaS dashboard.
- A productivity template.
- A chatbot clone.

## 8.2 Brand personality

- Grounded.
- Disciplined.
- Thoughtful.
- Direct.
- Warm.
- Confident.
- Human.

## 8.3 Color palette

Dark mode is the default.

Dark theme:

| Token | Value | Use |
|---|---|---|
| Background | `#151714` | Main background |
| Surface | `#1D201C` | Cards |
| Elevated | `#252923` | Dialogs and elevated panels |
| Border | `#343A32` | Dividers |
| Primary text | `#F2F0E9` | Main text |
| Secondary text | `#A5A99E` | Supporting text |
| Muted | `#73796F` | Secondary metadata |
| Accent | `#C5A878` | Primary action |
| Accent hover | `#D6BB8F` | Hover state |
| Success | `#829B83` | Completed states |
| Warning | `#C8A56C` | Attention |
| Error | `#C17C73` | Errors |

Light theme:

| Token | Value |
|---|---|
| Background | `#F4F2EC` |
| Surface | `#FFFFFF` |
| Elevated | `#FAF9F5` |
| Border | `#E5E1D7` |
| Primary text | `#242620` |
| Secondary text | `#666A60` |
| Accent | `#92764C` |

Do not use bright red and black as the dominant palette.

## 8.4 Typography

Use free, locally bundled or self-hosted fonts.

Recommended:

- Display: DM Serif Display.
- UI and body: Inter.
- Optional editorial accent: DM Serif Display Italic.

Typography should feel considered rather than decorative.

Suggested scale:

| Element | Size |
|---|---:|
| Hero | 40–48px |
| Page heading | 30–36px |
| Section heading | 20–24px |
| Card heading | 16–18px |
| Body | 15–16px |
| Supporting | 13–14px |
| Microcopy | 12px |

Use comfortable line height.

## 8.5 Layout

- 8px spacing system.
- Desktop sidebar: 248px.
- Main reading width: 760px.
- Extended workspace: 1040px.
- Card radius: 14–18px.
- Buttons: 10–14px radius.
- Minimum touch target: 44px.
- Mobile horizontal padding: 20px.
- Desktop page padding: 40–56px.

## 8.6 Signature interactions

**Recording**

A subtle breathing pulse while listening.

A responsive audio-level visualization.

No aggressive waveform effects.

**AI processing**

Show an intentional transition:

"Your corner is reviewing."

Use streaming text where appropriate.

Never leave a blank screen with an unexplained spinner.

**Spar**

Make the transition between rounds feel meaningful.

A subtle visual transition is sufficient. Sound is optional and muted by default.

**Commitment**

When a member confirms a move, provide subtle tactile-style visual feedback.

No confetti.

No celebratory gamification.

## 8.7 Motion

- Short, purposeful transitions.
- Avoid excessive animations.
- Respect `prefers-reduced-motion`.
- Never make essential information dependent on motion.

## 8.8 Accessibility

- WCAG 2.2 AA target.
- Keyboard navigation.
- Screen reader labels.
- Visible focus states.
- Adequate contrast.
- Reduced-motion support.
- Text alternative for every voice interaction.
- No color-only status communication.

---

# 9. TECHNICAL ARCHITECTURE

## 9.1 Recommended stack

Use:

- Next.js with App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui and Radix primitives where appropriate.
- Lucide icons.
- Dexie.js for IndexedDB.
- Zod for runtime validation.
- Zustand or lightweight React state for transient application state.
- Ollama for local language-model inference.
- Whisper.cpp for local speech transcription.
- MediaRecorder for microphone capture.
- next-pwa or an actively maintained equivalent for offline application-shell support.

Choose stable compatible package versions during implementation.

Avoid unnecessary dependencies.

## 9.2 Architecture diagram

```text
                  USER
                   |
                   v
             THE CORNER UI
                   |
           -------------------
           |                 |
           v                 v
       IndexedDB         Local App Server
           |                 |
           |          ------------------
           |          |                |
           |          v                v
           |       Ollama         Whisper.cpp
           |       Local LLM      Local STT
           |          |                |
           |          v                v
           |       Structured       Transcript
           |       AI output
           |          |
           -------------------
                   |
                   v
              LOCAL DATA
```

No external inference connection exists.

## 9.3 Local inference architecture

The Next.js server runs locally.

The server communicates with Ollama at its local address, typically:

`http://127.0.0.1:11434`

All requests must target localhost.

Do not expose Ollama to the public internet.

Do not make arbitrary remote URLs configurable as inference endpoints in the prototype.

Use a provider abstraction:

```typescript
interface LocalLLMProvider {
  checkHealth(): Promise<ProviderHealth>;
  listModels(): Promise<LocalModel[]>;
  generate(request: GenerateRequest): AsyncIterable<string>;
  generateStructured<T>(
    request: StructuredGenerateRequest<T>
  ): Promise<T>;
}
```

Transcription abstraction:

```typescript
interface LocalTranscriptionProvider {
  checkHealth(): Promise<ProviderHealth>;
  transcribe(audio: Blob | Buffer): Promise<TranscriptResult>;
}
```

The provider layer must make model changes possible without changing the product UI.

## 9.4 Ollama integration

Use the local Ollama generation interface.

Requirements:

- Check service availability.
- Discover installed models.
- Select the configured model.
- Support structured JSON generation.
- Support streaming for conversational operations.
- Set request timeouts.
- Handle model-loading delays.
- Handle insufficient-memory errors.
- Handle missing models gracefully.

Do not automatically download models in the background.

Provide an explicit user-initiated download/install action.

Suggested configuration:

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3:8b
OLLAMA_FAST_MODEL=qwen3:8b
```

These are local settings, not API credentials.

If the selected model is unavailable, show a model selection screen.

Do not silently use a cloud model.

## 9.5 Speech transcription

Use Whisper.cpp locally.

The preferred implementation is a local executable invoked by the Node server, or a local Whisper.cpp server bound to loopback.

Requirements:

- Record audio in the browser.
- Upload audio only to the local application server.
- Write temporary audio to a restricted temporary directory.
- Invoke Whisper.cpp.
- Return the transcript.
- Delete the temporary file after successful transcription.
- On failure, retain a recoverable local copy until the member retries or deletes it.
- Never upload audio to a cloud service.

Use the best supported browser recording MIME type.

Test:

- Safari.
- Chrome.
- Firefox.
- iOS Safari where supported.

Handle `audio/webm`, `audio/mp4`, and other browser-specific formats through a conversion step if required.

Whisper.cpp should support the conversion and decoding strategy chosen during implementation.

Default maximum recording length: five minutes.

If Whisper.cpp is missing, disable voice transcription with an honest explanation and preserve text capture.

## 9.6 Storage

Use IndexedDB through Dexie.

No remote database.

Tables:

| Table | Purpose |
|---|---|
| profiles | Member profile |
| captures | Voice and text captures |
| situations | Structured situations |
| reviews | Corner Reviews |
| sparSessions | Spar session metadata |
| sparRounds | Individual round interactions |
| commitments | Member commitments |
| reportBacks | Outcome reflections |
| cornerCardItems | Confirmed memory |
| memoryProposals | Pending memory changes |
| briefs | Walk-in Brief versions |
| settings | Preferences and configuration |
| appMeta | Schema version and migration information |

All records must have stable IDs and timestamps.

Use UUIDs.

## 9.7 Core TypeScript models

```typescript
type ID = string;

type RecordBase = {
  id: ID;
  createdAt: string;
  updatedAt: string;
};

type Capture = RecordBase & {
  type: "voice" | "text";
  content: string;
  transcript?: string;
  processed: boolean;
  situationId?: ID;
  status: "draft" | "ready" | "processing" | "processed" | "failed";
};

type Situation = RecordBase & {
  title: string;
  summary: string;
  transcript?: string;
  stakes: string;
  stuck: string;
  possibleBlindSpot: string;
  methodologyLenses: MethodologyLens[];
  suggestedMoves: SuggestedMove[];
  status: "active" | "resolved" | "archived";
  captureId?: ID;
};

type MethodologyLens = {
  id: string;
  name: string;
  relevance: string;
  question: string;
};

type SuggestedMove = {
  id: string;
  description: string;
  rationale: string;
};

type Review = RecordBase & {
  situationId: ID;
  currentStep: number;
  answers: ReviewAnswer[];
  status: "in_progress" | "completed";
  conclusion?: string;
};

type ReviewAnswer = {
  question: string;
  answer: string;
  lensId?: string;
};

type SparSession = RecordBase & {
  situationId: ID;
  counterpart: string;
  role: string;
  stance: string;
  objective: string;
  difficulty: "moderate" | "challenging" | "high_pressure";
  status: "in_progress" | "completed";
  rounds: SparRound[];
  review?: FightReview;
};

type SparRound = {
  roundNumber: number;
  counterpartResponse: string;
  memberResponse?: string;
  cornerNotes?: CornerNotes;
};

type CornerNotes = {
  whatLanded: string;
  whatLeaked: string;
  tryNext: string;
};

type FightReview = {
  openingLine: string;
  strongestPoint: string;
  likelyPushback: string;
  recommendedResponse: string;
  avoid: string;
  commitmentSuggestion: string;
  protect: string;
};

type Commitment = RecordBase & {
  situationId?: ID;
  description: string;
  dueDate: string;
  doneDefinition: string;
  status:
    | "open"
    | "due"
    | "completed"
    | "partial"
    | "not_completed"
    | "changed_plan";
  completedAt?: string;
};

type ReportBack = RecordBase & {
  commitmentId: ID;
  outcome: string;
  whatHappened: string;
  whatLearned: string;
  nextStep: string;
};

type CornerCardItem = RecordBase & {
  category:
    | "goal"
    | "values"
    | "pattern"
    | "strength"
    | "focus"
    | "coach_note";
  content: string;
  sourceId?: ID;
  sourceType?: string;
  confirmed: boolean;
};

type MemoryProposal = RecordBase & {
  proposedItem: Omit<CornerCardItem, "id" | "createdAt" | "updatedAt">;
  sourceId: ID;
  status: "pending" | "accepted" | "edited" | "dismissed";
};

type Brief = RecordBase & {
  coachVersion: string;
  roomVersion: string;
  editedCoachVersion?: string;
  editedRoomVersion?: string;
};
```

## 9.8 Data integrity

- Save drafts before AI requests.
- Use transactions for related writes.
- Never overwrite an existing user correction with AI output.
- Preserve source relationships.
- Validate imported JSON.
- Migrate schema versions explicitly.
- Do not clear user data during upgrades.
- Provide a recovery mechanism for failed operations.

## 9.9 Export

Provide full JSON export.

Export should include:

- Profile.
- Captures.
- Situations.
- Reviews.
- Spar sessions.
- Commitments.
- Report-backs.
- Corner Card.
- Memory proposals.
- Briefs.
- Settings.

Exclude temporary raw audio unless the member explicitly chooses to export a recoverable recording.

Provide an import operation with validation and confirmation.

## 9.10 Delete everything

Provide a clear confirmation dialog.

Require the member to type:

`DELETE`

Then delete application data and temporary recordings.

Explain that this deletes the application's local data, not independent backups the user may have created.

## 9.11 Folder structure

```text
the-corner/
│
├── app/
│   ├── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   ├── situations/
│   ├── commitments/
│   ├── corner-card/
│   ├── brief/
│   ├── history/
│   ├── settings/
│   └── api/
│       ├── local-ai/
│       ├── transcribe/
│       └── health/
│
├── components/
│   ├── layout/
│   ├── capture/
│   ├── situations/
│   ├── review/
│   ├── spar/
│   ├── commitments/
│   ├── corner-card/
│   ├── brief/
│   ├── ai/
│   └── ui/
│
├── config/
│   ├── coach.config.ts
│   └── app.config.ts
│
├── lib/
│   ├── db/
│   ├── ai/
│   ├── transcription/
│   ├── schemas/
│   ├── prompts/
│   ├── safety/
│   ├── export/
│   └── utilities/
│
├── demo/
│   └── seed.ts
│
├── public/
│   ├── icons/
│   └── manifest.json
│
├── scripts/
│   ├── check-local-models.ts
│   └── setup-local-ai.sh
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .env.example
├── package.json
└── README.md
```

Adapt this tree when necessary, but preserve the separation of product, data, prompts, and inference.

## 9.12 Environment configuration

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3:8b
OLLAMA_FAST_MODEL=qwen3:8b

WHISPER_CPP_PATH=
WHISPER_MODEL_PATH=

APP_LOCAL_MODE=true
APP_DEMO_MODE=false
APP_PORT=3000
```

Do not introduce external API keys.

## 9.13 Network security

- Bind the local server to loopback by default.
- Do not expose the local inference engine.
- Validate request origin.
- Restrict file uploads.
- Enforce recording size limits.
- Never accept arbitrary model endpoint URLs from user content.
- Escape and sanitize rendered user content.
- Treat all AI output as untrusted.
- Protect local routes against cross-origin abuse.
- Do not log transcripts or prompt contents.
- Do not send diagnostics containing personal information.

## 9.14 Offline behavior

After dependencies and models have been installed:

- Home must load offline.
- Existing situations must remain accessible.
- Commitments must remain editable.
- Corner Card must remain accessible.
- Captures must be saveable.
- Export and deletion must work.
- AI actions must work when local inference services are running.
- If the local inference engine is unavailable, explain why and preserve the input.

Do not show a fake online indicator.

---

# 10. AI BEHAVIOR SPECIFICATION

## 10.1 Core AI philosophy

The AI must help members think more clearly and act more deliberately.

It must not simply validate their emotions or agree with their interpretation.

It should:

- Reflect the actual situation.
- Distinguish facts from assumptions.
- Identify competing interests.
- Ask difficult but constructive questions.
- Recognize potential avoidance.
- Identify trade-offs.
- Protect stated values.
- Move toward a concrete action.

It should be warm without flattery.

Direct without aggression.

Thoughtful without being verbose.

## 10.2 Model strategy

Use one locally installed model initially.

Recommended:

- `qwen3:8b` for general synthesis and coaching.
- `qwen3:4b` as a lighter alternative if hardware is constrained.

The model is configurable.

Do not assume that the model supports every structured-output feature. Validate actual behavior.

Use low temperatures for structured synthesis and slightly higher temperatures for natural Spar dialogue.

Suggested operation settings:

| Operation | Temperature | Output target |
|---|---:|---:|
| Situation synthesis | 0.3 | 500 tokens |
| Situation refinement | 0.3 | 400 tokens |
| Corner Review | 0.5 | 250 tokens |
| Spar counterpart | 0.7 | 250 tokens |
| Corner notes | 0.3 | 250 tokens |
| Fight Review | 0.3 | 500 tokens |
| Memory proposals | 0.2 | 300 tokens |
| Walk-in Brief | 0.3 | 800 tokens |
| Safety check | 0.0 | 100 tokens |

These are starting values. Tune against real local model behavior.

## 10.3 AI operation architecture

Create separate operations:

```text
synthesizeSituation
refineSituation
cornerReviewTurn
sparCounterpartTurn
sparCornerNotes
sparFightReview
proposeMemoryUpdates
generateWalkInBrief
safetyCheck
```

Every operation must:

1. Receive only necessary context.
2. Use a named prompt.
3. Return a validated schema.
4. Have an explicit timeout.
5. Preserve input on failure.
6. Retry malformed structured output once.
7. Never invent missing context.
8. Avoid including unrelated memory.

## 10.4 Situation synthesis schema

```typescript
const SituationSchema = z.object({
  title: z.string(),
  summary: z.string(),
  stakes: z.string(),
  stuck: z.string(),
  possibleBlindSpot: z.string(),
  lenses: z.array(z.object({
    id: z.string(),
    name: z.string(),
    relevance: z.string(),
    question: z.string()
  })).max(2),
  suggestedMoves: z.array(z.object({
    description: z.string(),
    rationale: z.string()
  })).min(1).max(2)
});
```

## 10.5 Situation synthesis prompt

```text
You are the AI companion inside The Corner, a coaching companion
built around Clifford Starks' publicly described coaching philosophy.

You are not Clifford.
Never claim to be Clifford.
Never invent his personal experiences or private opinions.

Your role is to help a founder or leader think clearly about a
real situation and identify a practical next move.

COACH CONFIG:
{{COACH_CONFIG}}

MEMBER CONTEXT:
{{CORNER_CARD}}

USER INPUT:
{{TRANSCRIPT}}

INSTRUCTIONS:

1. Identify what is actually happening.
2. Reflect the situation accurately.
3. Identify what is at stake.
4. Identify where the member appears stuck.
5. Identify a possible blind spot, expressed as a question
   or hypothesis rather than a verdict.
6. Select no more than two relevant methodology lenses.
7. Provide one thoughtful question per lens.
8. Suggest one or two practical next moves.
9. Respect what the member says matters most.
10. Never assume facts that were not supplied.

Avoid:
- Generic encouragement.
- Excessive validation.
- Motivational clichés.
- Diagnosing the member or another person.
- Making the decision for the member.
- Presenting speculation as fact.

Be specific, concise, thoughtful, and useful.

Return valid JSON matching the supplied schema.
Do not include Markdown fences.
```

## 10.6 Refinement prompt

```text
You are refining an existing Situation in The Corner.

EXISTING SITUATION:
{{SITUATION}}

MEMBER CORRECTION:
{{CORRECTION}}

Update the situation using the correction.

Do not defend the previous interpretation.
Do not assume the correction is complete.
Preserve accurate existing information.
Never introduce unsupported facts.

Return the complete updated Situation JSON.
```

## 10.7 Corner Review operation

The review is adaptive and step-based.

Schema:

```typescript
const ReviewTurnSchema = z.object({
  reflection: z.string(),
  question: z.string(),
  purpose: z.string(),
  relevantLens: z.string().nullable(),
  suggestedNextStep: z.string().nullable(),
  isComplete: z.boolean()
});
```

Prompt:

```text
You are guiding a member through a focused Corner Review.

Your objective is to help them understand the real situation,
identify the decision or conversation that matters, and make
a concrete commitment.

CONTEXT:
{{SITUATION}}

PREVIOUS ANSWERS:
{{ANSWERS}}

CORNER CARD:
{{COMPACT_CORNER_CARD}}

Ask only ONE question.

Do not repeat questions already answered.
Do not turn this into a generic coaching conversation.
Challenge assumptions when useful.
Keep your reflection brief.

Move progressively toward:
- Clarity.
- Game Plan.
- Responsibility.
- A concrete action.

Only use methodology lenses when relevant.

Return structured JSON.
```

## 10.8 Spar counterpart prompt

```text
You are playing the counterpart in a realistic leadership
conversation rehearsal.

You are NOT the coach.
You are NOT Clifford.
You must stay in character.

COUNTERPART:
{{COUNTERPART_PROFILE}}

THEIR LIKELY POSITION:
{{POSITION}}

THE MEMBER'S OBJECTIVE:
{{OBJECTIVE}}

DIFFICULTY:
{{DIFFICULTY}}

PREVIOUS DIALOGUE:
{{DIALOGUE}}

Your job is to respond as a believable person with genuine
interests, concerns, and constraints.

Rules:

1. Do not automatically agree.
2. Do not behave like a cartoon villain.
3. Do not become unnecessarily aggressive.
4. Maintain consistency across rounds.
5. Raise realistic objections.
6. Respond naturally to what the member actually says.
7. Do not provide coaching feedback.
8. Do not reveal the coaching strategy.
9. Keep responses concise and conversational.
10. Do not introduce unrelated facts.

The member must experience realistic resistance.

Return the counterpart's response only.
```

## 10.9 Corner notes prompt

```text
You are the cornerman reviewing a member's performance between
rounds of a leadership conversation rehearsal.

SITUATION:
{{SITUATION}}

MEMBER'S OBJECTIVE:
{{OBJECTIVE}}

DIALOGUE:
{{ROUND_DIALOGUE}}

RELEVANT METHODOLOGY:
{{COACH_CONFIG}}

Evaluate the member's actual response.

Return:

WHAT LANDED:
Identify one specific effective behavior.

WHAT LEAKED:
Identify one specific weakness, missed opportunity, or
inconsistency.

TRY NEXT:
Provide one actionable adjustment for the next round.

Requirements:

- Reference actual language or behavior.
- Be direct and constructive.
- Do not flatter.
- Do not overstate.
- Do not invent details.
- Keep each observation short.
- Do not provide a generic communication lesson.

Return valid JSON.
```

Schema:

```typescript
const CornerNotesSchema = z.object({
  whatLanded: z.string(),
  whatLeaked: z.string(),
  tryNext: z.string()
});
```

## 10.10 Fight Review prompt

```text
You are reviewing a completed leadership conversation rehearsal.

SITUATION:
{{SITUATION}}

OBJECTIVE:
{{OBJECTIVE}}

FULL DIALOGUE:
{{DIALOGUE}}

COACHING NOTES:
{{CORNER_NOTES}}

Produce a practical preparation document.

Include:
- The recommended opening line.
- The strongest point the member should maintain.
- The most likely pushback.
- A grounded response to that pushback.
- One thing to avoid.
- A suggested real-world commitment.
- What the member wants to protect.

Do not guarantee the conversation's outcome.
Do not invent what the counterpart will say.
Distinguish likely possibilities from known facts.

Return valid JSON.
```

## 10.11 Memory proposal prompt

```text
Review the new interaction and identify whether it contains
useful information that could improve future coaching.

EXISTING CORNER CARD:
{{CORNER_CARD}}

NEW INTERACTION:
{{INTERACTION}}

Only propose information that is:
- Potentially useful in future coaching.
- Supported by explicit evidence.
- Not already represented.
- Appropriate for long-term context.

Potential categories:
- Goal.
- Value.
- Pattern.
- Strength.
- Current focus.
- Note for Clifford.

Never silently update memory.
Never infer sensitive personal attributes.
Never create a permanent pattern from one isolated event
without clearly marking uncertainty.

Return proposals with their supporting source references.

If nothing is worth remembering, return an empty array.
```

## 10.12 Walk-in Brief prompt

```text
Generate two versions of a member's weekly Walk-in Brief.

DATA:
{{WEEKLY_DATA}}

CORNER CARD:
{{CORNER_CARD}}

VERSION ONE: FOR CLIFFORD

Include:
- Important situations.
- Progress since the last session.
- Actions completed.
- Commitments not completed.
- What the member learned.
- Recurring patterns supported by evidence.
- What they want help with.

VERSION TWO: FOR THE TRAINING ROOM

This version will potentially be read aloud to a group.

Be significantly more concise.
Remove unnecessary identifying and sensitive information.
Include only information appropriate for voluntary group sharing.

Both versions must be grounded in actual records.

Do not invent progress.
Do not present an unconfirmed AI interpretation as a fact.
Do not automatically share either version.

Return valid JSON.
```

## 10.13 Safety check

A local model-based safety check may be used, but it must not be treated as a reliable crisis detector.

Implement deterministic keyword and pattern checks alongside model classification.

Classifications:

- `ok`
- `out_of_scope`
- `crisis`

If crisis signals appear:

1. Stop the coaching workflow.
2. Do not continue Spar or Corner Review.
3. Display supportive language.
4. Encourage immediate human contact.
5. Present appropriate crisis resources.
6. Do not automatically notify Clifford or anyone else.

For the Canadian default region, include:

- Immediate danger: call 911.
- Suicide Crisis Helpline: call or text 988.
- Encourage contacting a trusted person or appropriate professional.

Allow the region to be configured.

Exact crisis copy:

"Let's pause the coaching exercise. What you're describing deserves real human support, not an AI exercise. If you may be in immediate danger, call emergency services now. In Canada, you can call or text 988 for suicide crisis support. If possible, reach out to someone you trust and let them know what is happening."

Do not suggest that an AI classifier can guarantee detection.

## 10.14 Scope boundaries

The Corner supports leadership, decisions, performance, goals, and difficult conversations.

It does not provide:

- Medical advice.
- Legal advice.
- Individualized financial advice.
- Mental health diagnosis.
- Therapy.
- Crisis counseling.

Redirect gently.

Example:

"This sounds like it deserves support beyond a leadership exercise. I can help you think through the work-related decision, but I don't want to pretend this tool can replace the right professional support."

## 10.15 Worked example: Situation synthesis

Input:

"I've been putting off talking to my co-founder. He's a great person and he's been with me since the beginning, but the company has changed. He's still running engineering like we're a ten-person startup, and we're now sixty people. I've spoken to two other executives about it but not him. I know the conversation is coming. I just don't want to damage the relationship."

Ideal output:

```json
{
  "title": "The co-founder conversation",
  "summary": "You believe the engineering leadership role needs to change as the company grows, but you're avoiding the conversation with someone who has been central to building it.",
  "stakes": "The company's ability to scale, your co-founder's future, and a relationship that matters to you.",
  "stuck": "You appear to understand the business problem but have not yet addressed it directly with the person most affected.",
  "possibleBlindSpot": "Could protecting the relationship in the short term be making the eventual conversation more difficult for both of you?",
  "lenses": [
    {
      "id": "clarity",
      "name": "Clarity",
      "relevance": "The decision needs to be separated from the emotional difficulty of communicating it.",
      "question": "What specifically does the company need from its engineering leader over the next two years?"
    },
    {
      "id": "extreme-responsibility",
      "name": "Extreme Responsibility",
      "relevance": "You have acknowledged the issue but have not yet taken it to the person involved.",
      "question": "What responsibility do you have to your co-founder by addressing this directly?"
    }
  ],
  "suggestedMoves": [
    {
      "description": "Write down the three specific ways the engineering leadership role needs to change.",
      "rationale": "This separates the business requirements from assumptions about the person."
    },
    {
      "description": "Schedule a private conversation with your co-founder.",
      "rationale": "Direct communication is the next meaningful step."
    }
  ]
}
```

## 10.16 Worked example: Spar notes

Member response:

"I understand that you built the engineering team, and I don't want to diminish that. But we're at a different stage now. I think we need someone who's operated at this scale before."

Ideal notes:

```json
{
  "whatLanded": "You acknowledged his contribution before introducing the business requirement. That helps separate his value to the company from the requirements of the role.",
  "whatLeaked": "You said 'I think we need someone' rather than clearly owning the decision. That leaves room for him to interpret this as a suggestion rather than a serious concern.",
  "tryNext": "Own your position. Explain what the role requires now, then give him space to respond."
}
```

## 10.17 Bad output example

Bad:

"You're absolutely right. You're clearly an amazing leader, and your co-founder is lucky to have someone who cares so deeply. Just be honest and everything will work out."

Why it fails:

- Unjustified flattery.
- No meaningful analysis.
- No specific observation.
- No useful challenge.
- No practical next step.
- False reassurance about the outcome.

## 10.18 Structured-output reliability

Every structured operation must:

1. Request JSON.
2. Parse the result.
3. Validate using Zod.
4. Attempt one repair request if invalid.
5. Fall back to an honest error state if still invalid.

Never render arbitrary raw model output as trusted HTML.

Never lose the original input.

---

# 11. COACH CONFIGURATION

All coach-specific content must exist in one typed configuration.

No component should hard-code Clifford's methodology or language.

Example:

```typescript
export const coachConfig = {
  coach: {
    name: "Clifford Starks",
    title: "Cornerman for Leaders",
    bio: "Former professional fighter and leadership coach.",
    aiIdentity: "Your Corner",
    disclaimer:
      "An AI companion informed by Clifford Starks' publicly described methodology. Not Clifford himself."
  },

  program: {
    name: "The Training Room",
    cadence: "Weekly",
    durationMinutes: 60,
    format: "Group",
    loop: ["Bring", "Train", "Act", "Report"]
  },

  methodology: {
    name: "The Fighter's Formula™",
    status: "draft – confirm with Clifford",
    phases: [
      {
        id: "clarity",
        name: "Clarity",
        description: "Getting clear on the goal.",
        status: "draft – confirm with Clifford"
      },
      {
        id: "game-plan",
        name: "Game Plan",
        description: "Developing a personalized actionable plan.",
        status: "draft – confirm with Clifford"
      },
      {
        id: "passionate-action",
        name: "Passionate Action",
        description: "Turning intention into forward progress.",
        status: "draft – confirm with Clifford"
      },
      {
        id: "unshakable-faith",
        name: "Unshakable Faith",
        description: "Maintaining belief under doubt.",
        status: "draft – confirm with Clifford"
      },
      {
        id: "extreme-responsibility",
        name: "Extreme Responsibility",
        description: "Taking ownership of one's actions.",
        status: "draft – confirm with Clifford"
      },
      {
        id: "self-mastery",
        name: "Self-Mastery",
        description: "Aligning mind, heart, and skills.",
        status: "draft – confirm with Clifford"
      }
    ],

    arenas: ["Mind", "Heart", "Skill", "Wealth"],

    principles: [
      {
        name: "Applied Knowledge",
        description: "Knowledge matters when it is applied.",
        status: "draft – confirm with Clifford"
      },
      {
        name: "Winning Without Sacrifice",
        description: "Pursue meaningful goals without sacrificing what matters most.",
        status: "draft – confirm with Clifford"
      }
    ]
  },

  voice: {
    qualities: [
      "Brief",
      "Calm",
      "Direct",
      "Warm",
      "Specific",
      "Thoughtful"
    ],
    bannedPhrases: [
      "You've got this!",
      "Beast mode",
      "Crush it",
      "Everything happens for a reason",
      "You're absolutely right"
    ],
    preferredVocabulary: {
      "next action": "Your move",
      "pre-session summary": "Walk-in Brief",
      "conversation practice": "Spar",
      "reflection": "Corner Review"
    }
  },

  scope: {
    inScope: [
      "Leadership",
      "Business decisions",
      "Difficult conversations",
      "Performance",
      "Goals",
      "Accountability"
    ],
    outOfScope: [
      "Medical advice",
      "Legal advice",
      "Financial advice",
      "Clinical mental health care"
    ]
  },

  spar: {
    defaultRounds: 3,
    difficultyLevels: [
      "moderate",
      "challenging",
      "high_pressure"
    ]
  },

  brand: {
    productName: "The Corner",
    defaultTheme: "dark",
    accent: "#C5A878"
  }
} as const;
```

Important:

The six phases above are publicly described themes, not a verified canonical methodology.

All methodology content must be clearly marked as draft until Clifford confirms it.

Do not invent his signature questions, declarations, power principles, or stories.

## 11.1 What Clifford must provide

Before production use, request:

1. Canonical names and order of the six phases.
2. Key questions for each phase.
3. His declarations and power principles.
4. Signature phrases and phrases he avoids.
5. Stories that can be referenced.
6. Topics that are off-limits.
7. His views on the boundary between coaching and therapy.
8. His preferred language for commitments and accountability.
9. What information he wants members to bring to the Training Room.
10. What he considers inappropriate to share with the group.

---

# 12. DEMO MODE

## 12.1 Purpose

Demo Mode must allow Clifford to explore a realistic, populated application immediately.

It must not require model installation to demonstrate navigation and pre-seeded history.

However, any new AI operation must use the actual locally installed model.

Do not present hard-coded responses as genuine AI.

## 12.2 Seed persona

**Maya Chen**

Fictional founder and CEO.

Age: 41.

Company: B2B software business with approximately 60 employees.

Training Room member for three months.

Audacious goal:

Double revenue in 18 months without missing her children's evenings.

What matters most:

- Family dinners.
- Health.
- Retaining the early team.
- Building a company she is proud of.

## 12.3 Active situations

**Situation 1: The co-founder conversation**

Maya believes her co-founder and CTO is no longer the right person to lead engineering at the company's current scale.

She has been avoiding the conversation for six weeks.

**Situation 2: Board disagreement**

A board member wants to accelerate hiring.

Maya believes the company needs to improve operating discipline before expanding headcount.

**Situation 3: Late calls**

Maya regularly accepts late calls with investors and executives.

She is beginning to resent the pattern.

## 12.4 Required demo history

Seed:

- Ten captures across two weeks.
- Two completed Corner Reviews.
- One completed Spar session.
- Four commitments.
- Two completed commitments.
- One partially completed commitment.
- One overdue report-back.
- One accepted recurring pattern.
- Two pending memory proposals.
- One prior Walk-in Brief.

## 12.5 Sample captures

Capture 1:

"I keep coming back to the same conversation. I know what I need to say, but every time I think about scheduling it, I find something else to work on. That's probably not a coincidence."

Capture 2:

"The board meeting was frustrating. I don't think they understand that adding ten people isn't going to fix an operating problem. But I also didn't explain that particularly well."

Capture 3:

"I missed dinner again. I told myself it was important because the investor wanted to talk, but honestly I don't know if it needed to happen tonight."

Capture 4:

"I think I need to stop treating every difficult conversation like a relationship emergency. Sometimes the most respectful thing is actually being direct."

Capture 5:

"I had a good conversation with our head of sales. I was more specific about what I needed, and she responded better than I expected."

Capture 6:

"I keep saying I want the team to take ownership, but then I jump in whenever something gets uncomfortable. I might be creating the problem I'm complaining about."

Capture 7:

"I've been thinking about what success actually looks like. Doubling revenue is a goal, but if I'm never home for dinner, I'm not sure I'd call that winning."

Capture 8:

"The CTO conversation is still sitting there. I need to stop preparing for it endlessly and actually have it."

Capture 9:

"I told the board I wanted to slow hiring for one quarter and focus on operating efficiency. They pushed back, but at least I finally said what I thought."

Capture 10:

"I made dinner three nights this week. It sounds small, but I feel better about that than I expected."

Use realistic dates relative to the current local date when seeding the demo.

## 12.6 Demo Home state

The initial Home screen should show:

- Maya's name.
- An overdue report-back.
- An active co-founder situation.
- A previously rehearsed conversation.
- A pending memory proposal.
- An upcoming Training Room session.

The tension should be immediately understandable.

## 12.7 Demo isolation

Demo Mode must not overwrite personal user data.

Use a distinct demo data namespace or a fully reversible seeded dataset.

Turning Demo Mode off must return the member to their original data.

Provide a visible `DEMO MODE` indicator.

---

# 13. PRIVACY AND TRUST

## 13.1 Exact privacy explanation

**Your data stays on your machine.**

"The Corner is designed to run using AI models installed on your computer.

Your reflections, recordings, transcripts, commitments, and Corner Card are stored locally.

AI processing takes place through locally installed models. Your content is not sent to OpenAI, Anthropic, Google, or another hosted AI service.

Voice recordings are processed locally for transcription. Successful recordings are discarded after transcription unless you choose to retain a recoverable copy.

Your data is not automatically shared with Clifford or the Training Room.

This is a local prototype. Your browser or computer may still be subject to its own security, backup, and storage limitations. Anyone with access to your computer or its unlocked user account may potentially access locally stored information."

## 13.2 Data lifecycle

| Data | Location | Default retention |
|---|---|---|
| Profile | IndexedDB | Until deleted |
| Captures | IndexedDB | Until deleted |
| Transcripts | IndexedDB | Until deleted or user chooses summaries only |
| Raw audio | Temporary local storage | Deleted after successful transcription |
| Situations | IndexedDB | Until deleted |
| Spar dialogue | IndexedDB | Until deleted |
| Commitments | IndexedDB | Until deleted |
| Report-backs | IndexedDB | Until deleted |
| Corner Card | IndexedDB | Until deleted |
| Memory proposals | IndexedDB | Until accepted or dismissed |
| Briefs | IndexedDB | Until deleted |
| Model weights | Local model directory | Until manually removed |
| Temporary AI output | Application memory | Discard after use unless saved |

## 13.3 Transcripts setting

Offer:

- Keep full transcripts.
- Keep summaries only.

If summaries only is selected, explain that original text may be unavailable for later editing.

Never remove historical content without confirmation.

## 13.4 Privacy requirements

- No third-party analytics.
- No remote AI.
- No cloud database.
- No automatic sharing.
- No remote error-reporting services.
- No hidden content logging.
- No persistent raw audio by default.
- Export available.
- Full deletion available.

The application should not claim that local browser storage is equivalent to hardware-backed encryption or an encrypted vault.

---

# 14. PERFORMANCE AND RELIABILITY

Local inference performance depends on hardware and model size.

Do not promise universal latency.

Targets:

| Operation | Experience target |
|---|---|
| Home loading | Under 1 second after initial application load |
| Local database read | Under 200ms for normal datasets |
| Situation synthesis | Show progress immediately; stream when supported |
| Spar response | Show counterpart response progressively |
| Corner Review | One focused response at a time |
| Export | Complete without freezing the UI |
| Transcription | Show real processing progress where available |

## 14.1 Failure handling

Ollama unavailable:

"Your local AI isn't running right now. Your information is safe. Start Ollama and try again."

Model unavailable:

"This model isn't installed yet. Choose an installed model or follow the setup instructions."

Transcription failure:

"We couldn't transcribe that recording. Your draft is still here. Try again or switch to text."

Malformed AI output:

"Your corner couldn't complete that response. Your original input is saved."

Offline:

"You're offline. Your saved information is available. Local AI features are available when your local inference services are running."

Storage failure:

"Your device couldn't save this change. Export or free up storage before continuing."

Every failure must have an actionable recovery path.

---

# 15. SECURITY AND AI SAFETY

Treat user input and model output as untrusted.

Requirements:

- Validate all schemas.
- Sanitize rendered content.
- Do not execute model-generated code.
- Do not allow prompts to modify system configuration.
- Never expose local file-system access to model output.
- Never let the model issue shell commands.
- Never permit user-provided content to override safety instructions.
- Keep prompt templates separate from user content.
- Limit context size.
- Do not include all historical data in every request.
- Do not infer sensitive personal characteristics.
- Do not make consequential decisions for users.

The model may suggest actions. The member decides.

---

# 16. BUILD PLAN FOR CLAUDE CODE

Execute these milestones in order.

Do not stop after presenting the plan. Complete the work.

## Milestone 1: Project inspection and foundation

- Inspect the existing repository.
- Identify existing dependencies.
- Establish the application structure.
- Configure TypeScript.
- Configure Tailwind.
- Set up design tokens.
- Establish global layout.
- Install only necessary dependencies.

Definition of done:

The application launches without errors and has the foundational design system.

## Milestone 2: Local AI infrastructure

Build:

- Ollama health check.
- Model discovery.
- Model selection.
- Local inference adapter.
- Structured output validation.
- Local Whisper integration.
- Transcription health check.
- Error handling.

Definition of done:

The application can successfully run a genuine local model prompt and transcribe a local recording.

If the environment does not have the models installed, build the setup experience and verify it using mocked infrastructure tests. Clearly distinguish mocked tests from actual inference.

## Milestone 3: Local data architecture

Build:

- Dexie database.
- All schemas.
- Relationships.
- Migration system.
- Export.
- Import.
- Deletion.
- Draft recovery.

Definition of done:

All core records can be created, retrieved, edited, and deleted without a server database.

## Milestone 4: Design system and navigation

Build:

- Desktop shell.
- Mobile shell.
- Sidebar.
- Bottom navigation.
- Typography.
- Color system.
- Reusable controls.
- Dialogs.
- Empty states.
- Loading states.
- Error states.

Definition of done:

All primary screens share a consistent, polished visual language.

## Milestone 5: Home and capture

Build:

- Home.
- Recording control.
- Text input.
- Quick Capture.
- Recording state.
- Transcription.
- Transcript editor.
- Local draft persistence.

Definition of done:

A member can record or type a real situation and save it safely.

## Milestone 6: Situation synthesis

Build:

- Synthesis prompt.
- Zod schema.
- Situation card.
- Editing.
- Refinement.
- Suggested moves.
- Situation persistence.

Definition of done:

A real local model can turn a transcript into a validated Situation.

## Milestone 7: Corner Review

Build:

- Guided flow.
- Adaptive questions.
- Previous answers.
- Resume.
- Completion.
- Commitment creation.

Definition of done:

A complete review can be paused, resumed, and completed.

## Milestone 8: Spar

Prioritize this feature carefully.

Build:

- Setup.
- Counterpart profiles.
- Difficulty levels.
- Round management.
- Local counterpart inference.
- Separate coaching feedback operation.
- Fight Review.
- Commitment creation.

Definition of done:

A complete three-round Spar session works using the local model.

Do not blend the counterpart and coach personas.

## Milestone 9: Commitments and report-back

Build:

- Commitment management.
- Statuses.
- Due dates.
- Report-back flow.
- History.
- Memory proposal creation.

Definition of done:

A member can complete the full action and accountability loop.

## Milestone 10: Corner Card and memory

Build:

- Structured memory.
- Editing.
- Source references.
- Proposal queue.
- Approve.
- Edit.
- Dismiss.
- Delete.

Definition of done:

No AI-generated memory is applied without member approval.

## Milestone 11: Walk-in Brief

Build:

- Coach brief.
- Room brief.
- Editing.
- Copy.
- Download.
- Native sharing where available.

Definition of done:

Both briefs are generated from actual saved records and remain private until the member chooses to share them.

## Milestone 12: Demo Mode

Build all seeded data.

Verify:

- The seeded history is coherent.
- Dates are realistic.
- Relationships are valid.
- The overdue report-back appears.
- The co-founder situation is visible.
- Demo data cannot overwrite real data.

## Milestone 13: Privacy and settings

Build:

- What leaves this device.
- Local AI diagnostics.
- Model settings.
- Theme selection.
- Transcript retention.
- Export.
- Import.
- Delete everything.

## Milestone 14: Quality assurance

Run:

- TypeScript checks.
- Lint.
- Unit tests.
- Integration tests.
- End-to-end tests.
- Mobile layout tests.
- Offline tests.
- Accessibility checks.
- AI output validation tests.
- Failure recovery tests.

Resolve all blocking errors.

## Milestone 15: Final polish

Review the entire experience as if Clifford were seeing it for the first time.

Remove:

- Placeholder text outside clearly identified setup areas.
- Generic AI language.
- Unnecessary buttons.
- Unfinished states.
- Visual inconsistencies.
- Redundant information.
- Fake functionality.

The finished product must feel intentional.

---

# 17. ACCEPTANCE TEST CHECKLIST

## Core experience

- [ ] Application launches locally.
- [ ] First-run onboarding works.
- [ ] Home loads without AI.
- [ ] Navigation works.
- [ ] Dark theme works.
- [ ] Light theme works.
- [ ] Responsive mobile layout works.

## Local AI

- [ ] Ollama availability is detected.
- [ ] Installed models are discovered.
- [ ] Missing models are explained.
- [ ] Model selection works.
- [ ] Real local inference works.
- [ ] No cloud AI fallback exists.
- [ ] Invalid JSON is detected.
- [ ] Repair retry works.
- [ ] Failure preserves original input.

## Voice

- [ ] Microphone permission is requested.
- [ ] Recording starts.
- [ ] Recording stops.
- [ ] Recording duration is visible.
- [ ] Transcription works locally.
- [ ] Transcript is editable.
- [ ] Audio is discarded after successful transcription.
- [ ] Failed recordings can be recovered.
- [ ] Text alternative works.

## Situations

- [ ] Text capture works.
- [ ] Quick Capture works.
- [ ] Synthesis produces valid structured output.
- [ ] Situation editing works.
- [ ] Refinement works.
- [ ] Archive works.
- [ ] Source references work.

## Corner Review

- [ ] One question appears at a time.
- [ ] Review adapts to previous answers.
- [ ] Review can pause.
- [ ] Review can resume.
- [ ] Answers persist.
- [ ] Completion creates a commitment suggestion.

## Spar

- [ ] Setup works.
- [ ] Counterpart archetypes work.
- [ ] Difficulty selection works.
- [ ] Round 1 works.
- [ ] Round 2 works.
- [ ] Round 3 works.
- [ ] Counterpart remains in character.
- [ ] Coaching notes are separate.
- [ ] Notes reference actual dialogue.
- [ ] Fight Review works.
- [ ] Commitment is user-approved.

## Accountability

- [ ] Commitments can be created.
- [ ] Commitments can be edited.
- [ ] Due dates work.
- [ ] Status updates work.
- [ ] Report-back works.
- [ ] Report-back history persists.
- [ ] No streak system exists.

## Memory

- [ ] Corner Card displays structured information.
- [ ] Items can be edited.
- [ ] Items can be deleted.
- [ ] Source links work.
- [ ] AI proposals are separate.
- [ ] Approve works.
- [ ] Edit works.
- [ ] Dismiss works.
- [ ] No silent memory updates occur.

## Walk-in Brief

- [ ] Coach version generates.
- [ ] Room version generates.
- [ ] Both versions are editable.
- [ ] Room version minimizes sensitive detail.
- [ ] Copy works.
- [ ] Download works.
- [ ] No automatic sharing occurs.

## Privacy

- [ ] No external AI endpoint is called.
- [ ] No external AI API key is required.
- [ ] No hosted database is used.
- [ ] No analytics is present.
- [ ] No hidden transcript logging occurs.
- [ ] Export works.
- [ ] Import validates data.
- [ ] Delete everything works.
- [ ] Privacy explanation is accessible.

## Demo

- [ ] Demo data loads.
- [ ] Maya's history is realistic.
- [ ] The overdue report-back appears.
- [ ] The co-founder situation appears.
- [ ] Demo indicator is visible.
- [ ] Real user data is preserved when Demo Mode is turned off.

## Reliability and accessibility

- [ ] Offline shell works.
- [ ] Local data is accessible offline.
- [ ] AI failures preserve user input.
- [ ] Storage failures are handled.
- [ ] Keyboard navigation works.
- [ ] Screen reader labels exist.
- [ ] Reduced motion is respected.
- [ ] Contrast is sufficient.
- [ ] No critical console errors exist.

---

# 18. DEMO SCRIPT FOR CLIFFORD

The goal is to demonstrate that The Corner extends his existing coaching process rather than replacing it.

## Minute 0–1: Introduce the idea

"The Training Room gives people an hour every week. But the actual decisions and conversations happen in the other 167 hours. This is designed to extend that work."

Show Home.

## Minute 1–2: Capture

Open Maya's co-founder situation.

Show how a natural-language thought becomes a structured situation.

Explain:

"Instead of asking people to journal, they can just talk through what's happening."

## Minute 2–3: Coach-specific intelligence

Show the methodology lenses.

Explain:

"The goal isn't another generic AI assistant. The methodology is configurable, so the AI works through the way you actually coach."

Be transparent that the methodology configuration is a draft awaiting Clifford's confirmation.

## Minute 3–5: Spar

Launch the co-founder conversation.

Demonstrate a realistic pushback.

Show the corner notes.

This is the signature moment.

Explain:

"Your members can practice the conversations they might otherwise avoid."

## Minute 5–6: Commitment

Show the Fight Review.

Create a commitment.

Explain:

"The point is not to have a great conversation with AI. It's to be better prepared for the real conversation."

## Minute 6–7: Report-back

Show the overdue report-back.

Explain how the application closes the loop.

## Minute 7–8: Corner Card

Show transparent memory.

Explain that the AI cannot silently decide what it knows about someone.

## Minute 8–9: Walk-in Brief

Show both sharing options.

Explain the difference between a private coaching brief and something appropriate to bring to a group.

## Minute 9–10: Live test

Ask Clifford to provide a real or role-played situation.

Have him record it.

Run it through the local model.

Ask him whether the questions and interpretation reflect the kind of work he wants his members doing.

## Questions after the demonstration

1. "Does this extend the way you already coach, or is there something important about your methodology that we're missing?"
2. "If your members used this between sessions, what would you most want them to bring back into the Training Room?"
3. "Would you be comfortable choosing three members to test this with for four to six weeks?"

---

# 19. RISKS AND MITIGATIONS

| Risk | Mitigation |
|---|---|
| Local models are weaker than premium hosted models | Choose an appropriate model size, use structured prompts, test outputs, and keep operations narrow. |
| User's hardware is insufficient | Provide model recommendations based on available resources and a lightweight fallback. |
| Local inference is slow | Stream outputs, display meaningful processing states, and avoid unnecessarily large contexts. |
| Whisper setup is complicated | Include guided installation and a fully functional text alternative. |
| Safari audio format differences | Test MIME types and local conversion handling. |
| Model produces malformed JSON | Zod validation, one repair attempt, and safe fallback. |
| AI becomes sycophantic | Behavioral prompts and explicit evaluation tests. |
| Spar counterpart is unrealistic | Maintain persistent counterpart context and evaluate role consistency. |
| Memory becomes inaccurate | Human approval and source references. |
| Sensitive information is shared with the group | Separate brief formats and explicit member editing. |
| User expects Clifford to see activity | Clearly explain that no automatic coach connection exists. |
| Data is lost | Draft persistence, export, recovery, and transaction-safe writes. |
| Methodology is misrepresented | Draft labels and explicit coach confirmation. |
| Crisis is missed | Deterministic checks, conservative handling, and clear professional resources. |
| Demo looks artificial | Realistic seeded history and actual local inference for new interactions. |

---

# 20. ASSUMPTIONS

The following decisions are defaults for the prototype:

1. The product name is The Corner.
2. The flagship program is The Training Room.
3. The primary coach is Clifford Starks.
4. The primary development and demonstration machine is a Mac.
5. The application is a locally hosted web application.
6. Ollama is the default local LLM runtime.
7. Whisper.cpp is the default local transcription engine.
8. Qwen3 8B is the suggested default reasoning model, subject to hardware compatibility and availability.
9. English is the initial language.
10. Dark mode is the default.
11. Three rounds is the default Spar experience.
12. The prototype supports one local member profile.
13. Demo Mode uses Maya Chen.
14. The six methodology phases are provisional.
15. The application has no user authentication.
16. No information is automatically shared with Clifford.
17. No external inference services are permitted.
18. Local model installation may require an initial download.
19. The app must not expose its local inference services to the public internet.
20. The product is a prototype, not a certified clinical or security product.

---

# 21. OPEN QUESTIONS FOR CLIFFORD

These questions should inform future refinement, not block the prototype.

**Methodology**
- What are the exact six phases?
- What are your most important questions within each?
- What are your declarations and power principles?

**Coaching**
- What makes a member ready to bring a situation to the room?
- What does a good report-back look like?
- What kinds of conversations do you most want members to practice?

**Privacy**
- What should remain private?
- What would you want members to voluntarily share with the group?
- Would you want an optional coach-facing brief in a future version?

**Product**
- Would you want Spar to support different levels of difficulty?
- Should members be able to create multiple commitments from one situation?
- What would make you confident that members are actually applying the methodology?

---

# 22. FINAL INSTRUCTIONS: BUILD THE PRODUCT

Claude Code, this is not a request for another planning document.

Build The Corner.

Prioritize the actual product experience.

The most important experiences are:

1. A member can open The Corner and immediately talk through something difficult.
2. The application turns that input into a thoughtful, useful Situation.
3. The member can work through the situation using Clifford's methodology.
4. The member can rehearse a difficult conversation through Spar.
5. The application helps the member identify and commit to a real next move.
6. The application brings that move back into the accountability loop.
7. The member retains control over their personal memory and what they share.

**The signature moment is Spar.**

A member should be able to walk into The Corner, describe a difficult conversation, rehearse it with a realistic counterpart, receive specific feedback, and leave with a better plan for the real conversation.

That is the experience to get right.

The design should be exceptional, but the substance must be equally exceptional.

Do not build a generic AI chatbot with a premium color palette.

Build a focused coaching companion with a clear philosophy, a distinct interaction model, and a genuinely useful reason to exist.

**The Corner is where preparation becomes action.**

**Find your clarity. Make your move. Report back.**

Now inspect the repository, establish the build plan internally, and implement the complete application.