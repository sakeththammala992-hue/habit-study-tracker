# Deployment

## Database — MongoDB Atlas
1. Create a free cluster (M0) at https://cloud.mongodb.com.
2. Add a database user and allow network access (Render's IPs, or `0.0.0.0/0`).
3. Copy the `mongodb+srv://…` connection string.

## Backend — Render
1. Push the repo to GitHub.
2. Render → New → Web Service → select the repo.
3. Root directory: `backend`. Build command: `npm install`. Start command: `npm start`.
4. Environment variables (from `backend/.env.example`):
   `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL` (your Vercel URL),
   `AI_API_KEY`, `AI_API_URL`, `AI_MODEL` (optional).
5. Deploy and note the URL, e.g. `https://habit-tracker-api.onrender.com`.
6. Health check: `GET https://<your-render-url>/api/health`.

## Frontend — Vercel
1. Vercel → Add New → Project → import the same GitHub repo.
2. Root directory: `frontend`. Framework preset: Vite.
3. Build command: `npm run build`. Output directory: `dist`.
4. Environment variable: `VITE_API_URL=https://<your-render-url>/api`.
5. Deploy. Update `FRONTEND_URL` in Render to the Vercel URL and redeploy the backend.

## Notes
- Free Render instances sleep after inactivity; the first request after a pause can take ~30–60s.
- Never put secrets in Vercel/Render build logs or in the repo. Rotate `JWT_SECRET` if it ever leaks.
- The AI features work without `AI_API_KEY` (transparent local data engine), and upgrade to a live model when the key is set.
