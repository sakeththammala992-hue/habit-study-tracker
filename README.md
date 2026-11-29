# AI-Powered Habit & Study Tracker

A complete, production-quality personal productivity platform: habit tracking,
study planning, AI assistance, productivity analytics, gamification and
personal development — built exactly to the original project specification.

**Stack:** React + Vite + TypeScript (frontend) · Node.js + Express REST APIs
(backend) · MongoDB + Mongoose (database) · JWT + bcrypt auth · Recharts ·
Framer Motion · Lucide React · React Router.

**Deployment targets:** Frontend — Vercel · Backend — Render · Database —
MongoDB Atlas.

> All dashboard statistics are computed from real stored records. There are
> no hardcoded statistics, no placeholder pages and no fake progress. The
> app starts empty; numbers appear only as you log habits, study sessions
> and focus sessions.

## Quick start

```bash
# 1. Backend
cd backend
cp .env.example .env        # fill in MONGO_URI, JWT_SECRET, AI_API_KEY
npm install
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                 # http://localhost:5173
```

Register an account, then start adding habits and study subjects. See
`docs/SETUP.md` for full installation, database, GitHub, deployment and
testing instructions.

## Features

- **Auth:** registration, login/logout, password hashing (bcrypt), forgot /
  reset password, JWT, profile management, protected routes, per-user data.
- **Dashboard:** welcome, date/time, total habits, completed/pending today,
  daily %, current/longest streak, total study hours, weekly productivity
  score, monthly progress, Today's Habits, Productivity Overview, Weekly
  Performance, Monthly Progress, Activity Heatmap, Study Statistics,
  AI Recommendations, Upcoming Goals, Recent Activities.
- **Habits:** add/edit/delete, 9 categories, custom icons/colors, daily /
  weekly / custom schedules, start dates, reminders, history.
- **Calendar:** GitHub-style heatmap, monthly/yearly views, clickable dates.
- **Study Tracker:** subjects, live start/stop timer, daily targets,
  completed topics, subject-wise progress, weekly/monthly reports, charts.
- **Analytics:** daily/weekly/monthly/yearly filters, productivity, habit
  completion, study hours, habit-wise rates, trends, best days, missed
  analysis, streak stats, consistency score.
- **15 advanced features:** AI Habit Coach · AI Productivity Prediction
  (estimates labelled as estimates) · AI Daily Planner (edit / regenerate /
  approve) · Chat With Your Productivity Data · Life Progress Heatmap ·
  Deep Focus Mode (Pomodoro 25/5, customisable) · Life Balance Score radar
  (explicitly not a medical/psychological assessment) · Weekly AI Growth
  Report (view/export) · XP, Levels & Achievements · Virtual Growth Garden ·
  Friends & Productivity Challenges · Personal Life Timeline · Future Self
  Vision Board · Voice-Controlled Habit Management · Fully Customizable
  Dashboard.
- **Themes:** Dark (default), Light, Purple, Blue, Green, Pink + custom accent.
- **Settings:** profile, preferences, theme, notifications, reminders,
  privacy, dashboard customisation, account management, JSON data export.

## Project structure

```
habit-tracker-code/
  frontend/   React + Vite + TypeScript app
  backend/    Node.js + Express API + Mongoose models
  docs/       SETUP.md, FOLDER_STRUCTURE.md, DEPLOYMENT.md, TESTING.md, API.md
```

## AI features

The coach, planner, predictions, chat and weekly report are served by
`backend/src/utils/ai.js`. With `AI_API_KEY` set it calls the configured AI
provider; without a key it falls back to a transparent, data-driven local
engine that analyses only the user's own stored records and labels its
output as rule-based (never pretending to be a live model). The chat endpoint
always answers from the authenticated user's actual stored data.

## Security notes

- Never commit `.env`. Copy `.env.example` and fill in your own values.
- JWT secret must be long and random in production. Password-reset tokens
  are hashed in the database and expire after 1 hour.
- The Life Balance Score is a productivity visualisation, not a medical or
  psychological assessment.
- Gamification is designed to motivate consistency without encouraging
  unhealthy overwork: daily XP is capped and challenges include rest days.
