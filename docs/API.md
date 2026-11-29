# API Reference

Base URL: `http://localhost:5000/api` (or your Render URL). All routes except
auth register/login/forgot/reset and `/health` require
`Authorization: Bearer <JWT>`.

## Auth — `/api/auth`
| Method | Route | Description |
|---|---|---|
| POST | `/register` | `{name, email, password}` → token + user |
| POST | `/login` | `{email, password}` → token + user |
| POST | `/forgot-password` | `{email}` — always returns success (no account probing) |
| POST | `/reset-password/:token` | `{password}` — token hashed, 1h expiry |
| GET | `/me` | Current user |
| PUT | `/me` | Update profile (name, username, bio, avatar, timezone) |
| DELETE | `/me` | Delete account + all personal data |

## Habits — `/api/habits`
| Method | Route | Description |
|---|---|---|
| GET | `/` | List user's habits |
| POST | `/` | Create habit |
| PUT | `/:id` | Update habit |
| DELETE | `/:id` | Delete habit + its history |
| POST | `/:id/toggle` | Toggle completion for a date (default today), +10 XP |
| GET | `/:id/history` | Completion history |
| GET | `/logs/range?from&to` | Completions in a date range |

## Study & Focus — `/api/study`
| Method | Route | Description |
|---|---|---|
| GET/POST | `/subjects` | List / create study subjects |
| PUT/DELETE | `/subjects/:id` | Update / delete subject |
| POST | `/subjects/:id/topics` | Add a topic |
| PUT | `/subjects/:id/topics/:topicId` | Toggle topic complete |
| GET | `/sessions?from&to` | Study session history |
| POST | `/sessions/start` | Start live timer session |
| POST | `/sessions/:id/stop` | Stop session (duration computed) |
| POST | `/sessions/manual` | Manual entry (incl. voice) |
| GET | `/focus` | Focus session history |
| POST | `/focus` | Log a completed Pomodoro session |

## Dashboard / AI — `/api`
| Method | Route | Description |
|---|---|---|
| GET | `/dashboard` | All dashboard numbers (computed from records) |
| GET | `/analytics?period=daily\|weekly\|monthly\|yearly` | Charts, consistency, habit rates |
| GET | `/heatmap?year=` | Heatmap counts + study minutes |
| GET | `/timeline?from&to&category=` | Life timeline entries |
| POST | `/coach/chat` | `{message}` — answers from the user's real data |
| GET | `/coach/recommendations` | AI recommendations |
| GET | `/coach/predictions` | Predictions, labelled `type: "estimate"` |
| POST | `/planner/generate` | `{goals, tasks, availableHours, studyTargetMinutes}` |
| GET | `/reports/weekly` | Weekly AI growth report (view/export) |
| GET | `/garden` | Growth garden state |
| GET | `/achievements` | XP, level, unlocked + all badges |
| GET | `/life-balance` | Radar scores + disclaimer |
| GET | `/notifications` | Notifications |
| GET | `/goals` (+POST/PUT/DELETE) | Goals & vision board |
| POST | `/goals/:id/milestones` | Add milestone |
| GET | `/friends`, POST `/friends` | Friends (by email) |
| GET/POST | `/challenges` | 7-day / 30-day challenges |
| GET | `/leaderboard` | Opt-in users only |
| GET/PUT | `/preferences` | Theme, accent, targets, privacy, dashboard widgets |
| GET | `/export` | Full personal data export (JSON) |
