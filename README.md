# BriefReady

BriefReady converts vague client project requests into clear, structured, and actionable project briefs for freelancers and small teams.

## Core Principles
- **No fabricated requirements**: Never invents deadlines, page counts, features, or responsibilities.
- **Exact text grounding**: Confirmed and Unclear items always cite verbatim supporting phrases from the original request.
- **Clear Unclear vs. Missing distinction**: Ambiguous statements in the request are flagged as **Unclear**; omitted project dimensions are flagged as **Missing**.
- **Explicit uncertainty**: Unresolved brief sections are clearly marked `To be confirmed`.
- **Honest backend engine**: Uses a built-in deterministic NLP analyzer by default (never fakes an external AI connection). Optionally supports backend-only `OPENAI_API_KEY` or `GEMINI_API_KEY` via `server/.env`.

## Architecture
- `client/` — React + Vite + Tailwind CSS SaaS dashboard
- `server/` — Node.js + Express API (`/api/health`, `/api/analyze`)

## Running Locally
```bash
npm run install:all
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3001`

## Running Backend Tests
```bash
npm test
```
