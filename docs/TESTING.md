# Testing

## Automated smoke tests (backend)
```bash
cd backend
npm test   # node --test, tests/ — see backend/tests/smoke.test.js
```
The smoke test covers the pure helpers (stats date helpers, garden stages,
voice-command parsing is frontend-only) without needing a database.

## Manual test checklist (do this on a fresh account — the app starts empty)
- [ ] Register → login → logout → login again. Protected routes redirect to /login without a token.
- [ ] Forgot password → reset with the token from the server log (dev) → login with the new password.
- [ ] Dashboard shows 0 habits / 0% until you log something (no fake stats).
- [ ] Add a habit in each category, edit it, delete one. Toggle one complete — streak and daily % update.
- [ ] Heatmap: complete a habit, reload, the day is coloured. Click the day on the Calendar page.
- [ ] Study: add a subject, start the timer, stop after 1 minute, check session history and totals.
- [ ] Focus: run a 1-minute focus session (set focus to 1 min in the UI), check history and XP.
- [ ] Analytics: switch Daily / Weekly / Monthly / Yearly — charts update from the same stored records.
- [ ] Coach: ask "How productive was I this week?" — the answer names your real numbers.
- [ ] Planner: generate a schedule, edit a block, regenerate, approve.
- [ ] Garden: complete habits and watch the stage advance. Skip a day — earned stages are kept.
- [ ] Achievements: complete your first habit → "First Step" unlocks.
- [ ] Goals: add a goal with an image URL, add a milestone, tick it — progress % moves.
- [ ] Friends: add a friend by email, create a 7-day challenge, check the leaderboard (opt-in only).
- [ ] Voice: in Chrome, use the Mic button — "Mark my reading habit complete" asks for confirmation first.
- [ ] Themes: switch Dark/Light/Purple/Blue/Green/Pink, change accent, reload — theme persists.
- [ ] Settings: toggle a dashboard widget off, log out, log in — the widget stays off. Export data (JSON) and confirm it contains your records.
- [ ] Weekly report: open Achievements → Weekly AI Growth Report, export it.

## Edge cases worth checking
- Habit with a weekly schedule only counts on its scheduled days.
- Duplicate habit toggle for the same day undoes the completion (no double XP).
- A study session stopped after <1 minute records 1 minute (never 0).
- Deleting your account (Settings) removes all personal data.
