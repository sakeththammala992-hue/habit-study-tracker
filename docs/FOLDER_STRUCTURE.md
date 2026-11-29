# Folder Structure

```
habit-tracker-code/
├── README.md
├── .gitignore
├── docs/
│   ├── SETUP.md            Installation, database, GitHub setup
│   ├── FOLDER_STRUCTURE.md This file
│   ├── DEPLOYMENT.md       Vercel / Render / MongoDB Atlas
│   ├── TESTING.md          How to test every feature
│   └── API.md              REST API reference
├── frontend/               React + Vite + TypeScript
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── postcss.config.cjs
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.tsx            Entry point
│       ├── App.tsx             Routes (protected + public)
│       ├── index.css           Tailwind + theme styles
│       ├── vite-env.d.ts
│       ├── contexts/
│       │   ├── AuthContext.tsx   JWT login state, user
│       │   └── ThemeContext.tsx  Theme + accent, saved to server
│       ├── services/
│       │   └── api.ts            Axios instance + all API wrappers
│       ├── hooks/
│       │   └── useVoice.ts       SpeechRecognition + command parser
│       ├── utils/
│       │   └── helpers.ts        Categories, colours, date/format helpers
│       ├── components/
│       │   ├── Sidebar.tsx       13-item sidebar (spec order)
│       │   ├── TopNav.tsx        Search, notifications, theme, quick-add, profile
│       │   ├── StatCard.tsx      Dashboard stat card
│       │   ├── Heatmap.tsx       GitHub-style activity heatmap
│       │   └── Layout.tsx        ProtectedRoute + app shell
│       └── pages/
│           ├── Auth.tsx          Login / Register / Forgot / Reset
│           ├── Dashboard.tsx     All 9 dashboard sections
│           ├── Habits.tsx        Habit CRUD, toggle, voice commands
│           ├── Study.tsx         Subjects, live timer, session history
│           ├── Focus.tsx         Pomodoro Deep Focus Mode
│           ├── Calendar.tsx      Activity Calendar + Timeline page
│           ├── Analytics.tsx     Charts, consistency, Life Balance radar
│           ├── Coach.tsx         AI coach chat, recommendations, predictions
│           ├── Planner.tsx       AI Daily Planner (edit/regenerate/approve)
│           ├── Garden.tsx        Growth Garden + Achievements + weekly report
│           ├── Goals.tsx         Goals & Future Self Vision Board
│           ├── Friends.tsx       Friends, challenges, leaderboard
│           └── Settings.tsx      Profile, theme, prefs, privacy, export
└── backend/                Node.js + Express + Mongoose
    ├── package.json
    ├── .env.example
    └── src/
        ├── index.js            Server entry, mounts all routes
        ├── config/db.js        MongoDB connection
        ├── middleware/auth.js  JWT protect + signToken
        ├── models/
        │   ├── User.js             Users (bcrypt, reset tokens, XP/level)
        │   ├── Habit.js            Habits + categories
        │   ├── HabitCompletion.js  Habit Completion History
        │   ├── Study.js            StudySubject + StudySession
        │   └── Misc.js             Goal, FocusSession, Achievement,
        │                           Notification, ProductivityReport,
        │                           Friend, Challenge, UserPreferences
        ├── routes/
        │   ├── auth.js         Register/login/forgot/reset/profile/delete
        │   ├── habits.js       Habit CRUD, toggle, history, logs range
        │   ├── study.js        Subjects/topics, sessions start/stop/manual, focus
        │   ├── dashboard.js    Dashboard, analytics, heatmap, timeline,
        │   │                   coach chat/recommendations/predictions,
        │   │                   planner, weekly report, garden,
        │   │                   achievements, life balance, notifications
        │   └── app.js          Goals, friends, challenges, leaderboard,
        │                       preferences, JSON export
        └── utils/
            ├── stats.js        Streaks, daily/weekly stats, heatmap (all from DB)
            ├── achievements.js Badge definitions + unlock checks
            ├── ai.js           AI provider call + transparent local engine
            └── garden.js       Growth Garden stages
```
