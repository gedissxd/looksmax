# Looksmax

Live at **https://looksmax-zeta.vercel.app**

A free 30-day glow-up planner. Users answer six quick questions (age, goals, skin, hair, body, time and budget) and get:

- **Their five biggest wins**: the highest-impact changes for them, ranked, with what each costs at their budget.
- **A daily checklist** (morning, during the day, evening) that builds week by week. For example, skin actives start in week 2 and ramp up slowly.
- **A 30-day tracker** where each day fills up as its checklist is ticked off, plus a tip of the day and what to expect by week 1, 2 and day 30.
- **Customize routine**: add your own daily tasks, hide tasks that don't apply, and move tasks between morning, day and evening. The checklist, stats and shopping list all follow.
- **Daily check-in**: rate skin, sleep, energy and confidence from 1 to 5, with trend charts (and a table view) on the Progress page.
- **How-to guides** with diagrams: haircuts by face shape, skincare order, beard lines, clothes fit, photo angles and brows, linked from the related tasks.
- **Backup and restore**: download one file with the plan, progress, check-ins, chat and photos, and restore it on another phone or browser.
- **Progress photos** saved only on the device (IndexedDB), with a drag slider to compare any two days.
- **A shopping list** of exactly the products the plan uses, matched to skin, hair and budget, with price ranges and an "I have this" checklist.
- **Calendar reminders**: a downloadable `.ics` file with daily morning and evening routine reminders for the rest of the plan.
- **Streaks and stats**, an "Ask Max" shortcut on every task, and install-to-home-screen support with a bottom tab bar on phones.
- **Max, an AI coach chat** powered by Google Gemini's free tier. It knows the user's profile and plan day, streams replies, and gives photo feedback to users 18 and over.

There's no account. The plan and progress work entirely in the browser and are saved in `localStorage`, along with the chat history and progress photos. Only coach messages leave the device; they go to Gemini through the app's `/api/chat` route.

## Safety

The plan engine (`src/lib/plan.ts`) only suggests safe, evidence-based habits:

- Nothing like bone smashing, steroids, crash diets or jaw myths.
- Under-18s get age-appropriate plans: no retinol, calorie targets or whitening, and 8–10 hours of sleep.
- Salicylic acid and retinol never land on the same night.
- Thinning hair and severe acne are routed to a doctor or dermatologist.

The coach's system prompt (`src/lib/coachPrompt.ts`) repeats these rules for the AI. It also bans attractiveness ratings and degrading slang, and responds supportively to signs of body dysmorphia or distress. The server checks every request before it reaches Gemini, blocks photos for under-18s, and limits how fast one visitor can send messages.

These rules are covered by unit tests.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

### Switch on the AI coach (free)

1. Get a free API key at [Google AI Studio](https://aistudio.google.com/apikey). No credit card is needed.
2. Copy `.env.example` to `.env.local` and paste the key after `GEMINI_API_KEY=`.
3. Restart `npm run dev`.

Without a key, the rest of the app works normally and the Coach page explains that the coach isn't switched on yet.

The coach uses `gemini-3.8-flash`. If that model is overloaded, out of free quota or unavailable, the server automatically tries `gemini-3.5-flash-lite`, then `gemini-3.1-flash-lite`, so users still get a reply. Override these with `GEMINI_MODEL` and `GEMINI_FALLBACK_MODELS` (comma-separated); no code change is needed.

On the free tier, Google may use prompts to improve its products, and there are per-minute and per-day request limits. When a limit is hit, users see "The free AI limit has been reached for now".

```bash
npm test
```

## Deploy

The app is deployed to Vercel as the `looksmax` project. To deploy a new version from the command line:

```bash
npx vercel deploy --prod
```

To switch on the coach in production, add `GEMINI_API_KEY` in the Vercel project under Settings → Environment Variables, then redeploy. To deploy automatically on every push, connect the GitHub repo under Settings → Git.

## Project layout

| Path | What it is |
| --- | --- |
| `src/lib/plan.ts` | Plan engine: focus-area ranking, daily tasks, tips and milestones |
| `src/lib/content.ts` | Focus-area descriptions, costs and the tip library |
| `src/lib/store.ts` | Saves profile and progress to `localStorage` |
| `src/app/onboarding` | The six-step questionnaire |
| `src/app/plan` | Today's checklist, the 30-day grid, focus areas and milestones |
| `src/app/profile` | Edit answers, restart the plan, delete data |
| `src/app/progress` | Check-in trends, progress photos and before/after compare |
| `src/app/routine` | Customize routine |
| `src/app/guides` | How-to guides (content in `src/lib/guides.ts`) |
| `src/lib/customize.ts` | Applies hidden, moved and custom tasks |
| `src/lib/checkins.ts` | Check-in metrics, series and trends |
| `src/lib/backup.ts`, `src/lib/backupFormat.ts` | Backup file creation, validation and restore |
| `src/app/shop` | Shopping list built from the plan |
| `src/lib/shopping.ts` | Maps plan tasks to products and prices |
| `src/lib/photos.ts` | On-device photo storage (IndexedDB) |
| `src/lib/calendar.ts` | Builds the reminders calendar file |
| `src/app/coach` | The AI coach chat |
| `src/app/api/chat/route.ts` | Server route that checks requests and streams replies from Gemini |
| `src/lib/coachPrompt.ts` | The coach's system prompt, filled with the user's profile |
| `src/lib/chat.ts` | Request validation and conversion to Gemini's format |
| `prompts/system-prompt.md` | The original prompt, for reuse with other AI tools |
