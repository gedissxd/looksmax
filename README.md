# Looksmax

A free 30-day glow-up planner. Users answer six quick questions (age, goals, skin, hair, body, time and budget) and get:

- **Their five biggest wins**: the highest-impact changes for them, ranked, with what each costs at their budget.
- **A daily checklist** (morning, during the day, evening) that builds week by week. For example, skin actives start in week 2 and ramp up slowly.
- **A 30-day tracker** where each day fills up as its checklist is ticked off, plus a tip of the day and what to expect by week 1, 2 and day 30.

Everything runs in the browser. There's no account, no server and no AI API cost. Progress is saved in `localStorage`.

## Safety

The plan engine (`src/lib/plan.ts`) only suggests safe, evidence-based habits:

- Nothing like bone smashing, steroids, crash diets or jaw myths.
- Under-18s get age-appropriate plans: no retinol, calorie targets or whitening, and 8–10 hours of sleep.
- Salicylic acid and retinol never land on the same night.
- Thinning hair and severe acne are routed to a doctor or dermatologist.

These rules are covered by unit tests.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

```bash
npm test
```

## Deploy

Push to GitHub and import the repo on [Vercel](https://vercel.com/new). No environment variables are needed.

## Project layout

| Path | What it is |
| --- | --- |
| `src/lib/plan.ts` | Plan engine: focus-area ranking, daily tasks, tips and milestones |
| `src/lib/content.ts` | Focus-area descriptions, costs and the tip library |
| `src/lib/store.ts` | Saves profile and progress to `localStorage` |
| `src/app/onboarding` | The six-step questionnaire |
| `src/app/plan` | Today's checklist, the 30-day grid, focus areas and milestones |
| `src/app/profile` | Edit answers, restart the plan, delete data |
| `prompts/system-prompt.md` | System prompt for adding an AI coach chat later |

## Adding an AI coach later

`prompts/system-prompt.md` is ready to use as a system prompt for a chat feature. Free tiers such as Google Gemini or Groq work well for this. You'd add a route handler that sends the user's profile plus the prompt to the model.
