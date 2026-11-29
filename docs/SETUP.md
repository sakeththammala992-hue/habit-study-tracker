# Setup Guide

## Prerequisites
- Node.js 18+ and npm
- A MongoDB database: local MongoDB, or a free MongoDB Atlas cluster
- (Optional) An AI provider API key for the coach/planner/chat

## 1. Clone the repository
```bash
git clone <your-repo-url>
cd habit-tracker-code
```

## 2. Backend
```bash
cd backend
cp .env.example .env
# Edit .env: set MONGO_URI, JWT_SECRET (long random string), FRONTEND_URL
npm install
npm run dev        # nodemon, http://localhost:5000
# or: npm start    # production
```
Health check: `GET http://localhost:5000/api/health` → `{"status":"ok"}`.

## 3. Frontend
```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api (or your Render URL in production)
npm install
npm run dev        # http://localhost:5173
npm run build      # production build (output: dist/)
```

## 4. Database setup (MongoDB Atlas)
1. Create a free cluster at https://cloud.mongodb.com.
2. Database Access → add a database user (username + password).
3. Network Access → allow your IP (or `0.0.0.0/0` for Render).
4. Copy the connection string into `MONGO_URI` in `backend/.env`.
5. Collections are created automatically by Mongoose on first use:
   `users, habits, habitcompletions, studysubjects, studysessions, goals,
   focussessions, achievements, notifications, productivityreports,
   friends, challenges, userpreferences`.
6. For local MongoDB instead: `MONGO_URI=mongodb://localhost:27017/habit-tracker`.

## 5. First run
Open http://localhost:5173 → Register → add a habit → mark it complete →
start a study timer → check the Dashboard, Calendar and Analytics. All
numbers come from the records you just created.

## 6. GitHub setup
```bash
git init
git add .
git commit -m "Initial commit: AI-Powered Habit & Study Tracker"
git branch -M main
git remote add origin https://github.com/<you>/habit-study-tracker.git
git push -u origin main
```
`.env` is gitignored — never commit secrets. Share `.env.example` instead.
