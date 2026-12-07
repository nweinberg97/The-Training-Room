# The Training Room

**Your corner between rounds.** A private, local-first AI companion for members of Clifford Starks' Training Room mastermind. Members bring a real situation, train it (Corner Review or Spar), act on one specific move, and report back. That's the same loop as the live room, running all week.

- `/`: landing page (credibility, the method, how it works)
- `/app`: the app itself
- `/app?demo=1`: Demo Mode with a fictional member, Marcus Bell, and two weeks of history. It uses a separate database, so your real data is never touched.

## What's inside

The flow is deliberately simple: **speak → summary → goals → log → check-ins → frameworks.**

| | |
|---|---|
| **Today** | A big mic button (typing is one tap away), today's check-in prompt, pinned goals with progress, moves due for report-back, and recent entries. |
| **Voice** | Transcribed privately on your Mac with MLX Whisper. If that isn't installed, the browser's own dictation is used as a fallback, and the app says so. |
| **Summary** | Every entry becomes: what's happening, what's at stake, where you're stuck, your corner's question, and your next move. It's auto-linked to a goal when one clearly fits. |
| **Goals** | Pinned to Today. Progress bar, milestones, check-ins that move the bar, and a history of everything related. |
| **Log** | Daily and weekly views of entries, check-ins and progress, with on-demand AI summaries (wins, themes, next focus). The Walk-in Brief for the live session is one tap away. |
| **Check-ins** | Morning ("the one move that makes today a win"), evening, weekly, and per-goal prompts. Answer by voice or typing. |
| **Frameworks** | Clifford's exercises, one question at a time: Define the Win, Build the Game Plan, One Action Forward, Pressure into Power, Extreme Responsibility Audit, Evidence File, Mind · Heart · Skill Check, Weekly Film Review, and Spar (rehearse a hard conversation over three rounds with coaching notes). |
| **Me** | Moves and report-backs, Corner Card (transparent memory you approve), Walk-in Brief, settings, privacy, export and delete. |
| **Demo** | `/app?demo=1`: Marcus Bell (fictional founder) with goals, check-ins, logs and a completed Spar. The banner has **Reset demo**, **Exit demo** and **Back to site**. |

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
                                # (first run downloads Qwen3-8B-4bit, ~4.7 GB; on 8 GB RAM set MLX_MODEL=mlx-community/Qwen3-4B-4bit)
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
