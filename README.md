# The Training Room

**Your cornerman between rounds.** A private, local-first AI companion for Clifford Starks' one-on-one Training Room clients. Members bring a real situation, train it (Corner Review or Spar), act on one specific move, and report back. That's the same loop as the live room, running all week.

- `/`: landing page (credibility, the method, how it works)
- `/app`: the app itself
- `/app?demo=1`: Demo Mode with a fictional member, Marcus Bell, and two weeks of history. It uses a separate database, so your real data is never touched.

## What's inside

The flow is deliberately simple: **speak → summary → goals → log → check-ins → frameworks.**

| | |
|---|---|
| **Today** | A big mic button (typing is one tap away), pinned goals with real status lines, your open moves as check-offs, recent entries, and a check-in card only when a reminder is due. |
| **Voice** | Tap the mic and talk. The mic stays on and your words appear live as you speak (MLX Whisper transcribes 6-second segments on your Mac while you keep talking). Tap stop and you land on the summary, with no edit box in between. The browser's own dictation is a disclosed fallback. |
| **Summary** | Every entry becomes: what you said as 2 to 6 bullet points, one thing worth thinking about, one next step, and the goal it connects to. The full transcript is tucked behind a link. |
| **Goals** | Each goal is tracked by something real: **a number** (start → target, e.g. 16.2 of 24 $M ARR), **milestones** (checklist), or **a weekly habit** (e.g. 3 of 4 dinners at home this week, with a 6-week chart). Progress is calculated, never guessed. |
| **Moves** | The specific things you said you'd do, with a date. Tick the circle when it's done; use … for "didn't happen", "changed the plan" or a new date. |
| **Log** | The last 14 days as daily bullet points ("Summarize day" on demand). Older weeks collapse to one summary each, with what you said one tap away. Session prep is one tap away. |
| **Check-in reminders** | Morning and evening times (default 7:30 am / 8:30 pm) in Settings, weekly on Sunday evening. The card appears on Today at that time, with **Later** to snooze, and can raise a system notification while the app is open. |
| **Frameworks** | Built on the six phases Clifford teaches in his book and course; the questions are drafts for his review. Each shows what you walk away with and has a worked example. Results become something concrete: Define the Win → a tracked goal; Game Plan → milestones added to a goal; One Action Forward → today's move; Evidence File → saved to the About you; Mind · Heart · Skill → an alignment snapshot; Weekly Film Review → feeds the log and brief. **Spar** can start directly: say who and what, then three rounds with notes and a Fight Review. |
| **Work with Clifford** | In-app upsell: demo banner "Book a call with Clifford", a sidebar card, a page with The Training Room membership, the Fighter's Formula course and the book, plus quiet nudges after frameworks, Spar and on Today. Links are in `config/coach.config.ts → offers`. |
| **Me** | Moves, About you (transparent memory you approve), Session prep, Work with Clifford, settings, privacy, export and delete. |
| **Demo** | `/app?demo=1`: Marcus Bell (fictional founder) with typed goals, check-ins, logs and a completed Spar. The banner has **Reset demo**, **Exit demo** and **Back to site**. |

### Which AI model, and why

- **Mac app (default):** Google's **Gemma 4 E4B**, quantization-aware 4-bit MLX build (`mlx-community/gemma-4-E4B-it-qat-4bit`, about 3 GB, Apache 2.0). With Ollama: `gemma4:12b` (16 GB+ RAM) or `gemma4:e4b`. Override with `MLX_MODEL` / `OLLAMA_MODEL`.
- **Web preview (GitHub Pages):** "Turn on private AI" downloads **Gemma 4 E2B** (about 1.5 GB, once) and runs it in the browser on the device's GPU with Transformers.js and WebGPU. Nothing leaves the device.
- **Claude artifact preview:** summaries run through Claude.
- **No AI available:** a rules-based quick summary, clearly labelled, with a button to get the real one.
- Safety does not rest on the model alone: official checkpoints only (no "abliterated" builds), a crisis screen before any model call, one narrow task per prompt, JSON output validated against a schema, and all data kept on the device.

## Web preview

Visit the GitHub Pages site (`index.html` at the repo root) to see the landing page and browse the demo. Live AI isn't available there because it runs on your Mac.

## Run it (Mac with Apple silicon)

AI runs on **Apple's open-source [MLX](https://github.com/ml-explore/mlx)**: `mlx-lm` for the language model and `mlx-whisper` for voice.

```bash
brew install uv ffmpeg
uv tool install mlx-lm
uv tool install mlx-whisper

npm install
cp .env.example .env.local

npm run ai                      # terminal 1: starts mlx_lm.server on 127.0.0.1:8080
                                # (first run downloads Google's Gemma 4 E4B, QAT 4-bit, ~3 GB)
npm run build && npm start      # terminal 2: http://127.0.0.1:3000
```

`npm run check:ai` checks the local stack from the terminal. **Settings → Local AI** does the same in the app and can run a test prompt. After the models download, everything works offline. There are no API keys, no cloud database and no analytics.

Prefer Ollama + Whisper.cpp? Set `AI_BACKEND=ollama` and `TRANSCRIBE_BACKEND=whispercpp` (see `.env.example`).

## Architecture

```
Browser (Next.js UI) ── IndexedDB (Dexie): all member data
        │
        └── local Next.js server (127.0.0.1)
              ├── /api/ai/[op]   → Apple MLX (mlx_lm.server) on loopback only; Zod-validated JSON, 1 repair retry
              ├── /api/transcribe → ffmpeg → mlx_whisper → temp files deleted
              └── provider layer: lib/ai/provider.ts (mlx | ollama)
              └── /api/health
```

- **All coach-specific content** lives in `config/coach.config.ts` (methodology, voice, banned phrases, scope, crisis copy, spar archetypes). Swapping the file gives you another coach's version.
- **Prompts** are in `lib/ai/prompts.ts`, with one named operation each and a strict output schema (`lib/ai/schemas.ts`).
- **Safety:** a deterministic crisis screen (`lib/safety.ts`) runs client- and server-side before every coaching operation, plus a model `scope` flag. When it triggers, the exercise stops and crisis resources are shown. Nobody is notified automatically.
- Model server URLs are pinned to loopback, cross-origin requests to `/api` are refused, and no prompt or transcript content is logged.

## Before using it with real clients

- **Methodology is a draft.** The six lenses come from Clifford's public book, course and site descriptions and are marked as drafts in the config. Clifford needs to confirm: the canonical phase names and order, key questions per phase, declarations, phrases he does and doesn't use, and off-limits topics.
- **Photos:** `public/images/` holds photos of Clifford supplied for this prototype. Confirm he owns or has licensed them before any public use. Fight photos in particular are often owned by the photographer or promotion.
- Browser storage isn't an encrypted vault. The privacy screen says so.

## Testing

`node tests/mock-ollama.mjs` starts a **test-only** stand-in for Ollama, so UI flows can be exercised without a model. The app never uses it.

## Roadmap

1. **Now:** web app on Apple MLX (this repo).
2. **Next: native Apple app (SwiftUI, iPhone and Mac)**, so the AI runs on the client's own phone:
   - Apple's **Foundation Models framework** (on-device Apple Intelligence model, guided generation for structured output) for synthesis, review questions and memory proposals.
   - **MLX Swift** with a larger open model for Spar, where realism needs more than a ~3B model.
   - Apple's on-device speech framework for voice, SwiftData for storage, CloudKit private database for optional sync.
   - Carries over: `config/coach.config.ts`, the prompts and schemas, the data model and the demo seed.
   - Ships via TestFlight to pilot clients; builds in Xcode on a Mac.
3. **Later:** coach portal and shareable Coach Packs for other coaches.
