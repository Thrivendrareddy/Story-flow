# StoryFlow - AI Inspired English Learning Platform

StoryFlow is built on a full MERN architecture (Express + MongoDB + Mongoose + JWT) in `backend/src`.

## Stack (Free Tier)
- Frontend: Next.js + Tailwind CSS + Chart.js (`/frontend`)
- Backend + Database: Node.js + Express + MongoDB (`/backend/src`)
- Hosting:
  - Frontend: Vercel (free)
  - Database/backend: Node server / MongoDB Atlas (free)
- Notifications: Firebase Cloud Messaging (optional, free tier)

## What Changed
- Completely migrated to a custom TypeScript MERN stack in `backend/src`.
- Removed Supabase and Convex dependencies from the active app path.
- All core data models and business logic now run in Express controllers.

## Key Features
- Secure email/password auth with bcrypt hashing and JWT access/refresh tokens
- CSRF protection (double-submit token), input validation, and API rate limiting
- Cinematic upward-scrolling daily lessons
- Daily streak tracking with reset-on-miss behavior
- Dashboard analytics: daily, weekly, monthly, total read
- Push reminder token storage + optional email reminder preferences
- 240 original A2-B1 inspirational paragraphs

## Project Structure
- `/frontend`: Next.js app and UI components
- `/backend/src`: MERN backend (Express + Node + MongoDB)
- `/backend/app`: legacy FastAPI reference
- `/frontend/data/learning_content.json`: seed content

## 1. Backend Setup
1. In `backend`, run:
   ```bash
   npm install
   ```
2. Set `MONGODB_URI` and other values in `backend/.env`.
3. Start the Express server:
   ```bash
   npm run dev
   ```

## 2. Seed Learning Content
From `backend`:
```bash
npm run seed:content
```

This loads `frontend/data/learning_content.json` into the MongoDB `learningContents` collection.

## 3. Run Locally
From `frontend`:
```bash
npm run dev
```

Open `http://localhost:3000`.

If you want to run production build locally over HTTP (for testing):
```bash
npm run build
npm run start:local-prod
```
This enables `ALLOW_INSECURE_LOCAL_COOKIES=true` only for local HTTP startup.

## 4. Environment Variables (`frontend/.env.local`)
- `NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1`
- `JWT_SECRET_KEY=...`
- `JWT_ACCESS_TOKEN_MINUTES=20`
- `JWT_REFRESH_TOKEN_DAYS=7`
- `SECURE_COOKIES=false` (true in production)
- `ALLOW_INSECURE_LOCAL_COOKIES=false` (local-only override for HTTP testing with `next start`)
- `PUBLIC_APP_URL=http://localhost:3000`
- `REQUIRE_EMAIL_VERIFICATION=false` (set true in production if email provider is configured)
- `TRUST_PROXY_IP_HEADER=` (optional trusted proxy header for production rate limiting)
- `BREVO_API_KEY=` (optional, preferred provider for verification/reset emails)
- `RESEND_API_KEY=` (optional fallback provider)
- `MAIL_FROM=` (required for email sending, ex: `StoryFlow <noreply@mail.yourdomain.com>`)
- Firebase vars (optional)
- AI guardrail vars (optional):
  - `OPENAI_FALLBACK_MODEL=gpt-4.1`
  - `OPENAI_MODERATION_MODEL=omni-moderation-latest`
  - `MODERATION_FAIL_CLOSED=false`
  - `CUSTOM_TOPIC_DAILY_QUOTA=10` (strict per-user/day request cap, including cached custom-topic responses)

## 5. Deploy (Free Tier)

### Step 1: Database (MongoDB Atlas)
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Get your connection string (e.g. `mongodb+srv://user:pass@cluster.xxx.mongodb.net/storyflow`).
3. Set Network Access to `0.0.0.0/0` (allows Render backend connections).

### Step 2: Express Backend (Render)
1. Go to [Render](https://render.com) and create a **Web Service** linked to your GitHub repo.
2. Select `backend/render.yaml` or set root directory to `backend`.
3. Add Environment Variables:
   - `MONGODB_URI`: *Your MongoDB Atlas connection string*
   - `JWT_SECRET_KEY`: *Random 64-char secret*
   - `FRONTEND_URL`: `https://<your-app>.vercel.app`
   - `ALLOWED_ORIGINS`: `https://<your-app>.vercel.app`
   - `SECURE_COOKIES`: `true`
4. Copy your deployed API URL (e.g. `https://storyflow-api.onrender.com`).

### Step 3: Frontend (Vercel)
1. Go to [Vercel](https://vercel.com) and import your repository.
2. Set Root Directory to `frontend`.
3. Add Environment Variables:
   - `NEXT_PUBLIC_API_BASE_URL`: `https://storyflow-api.onrender.com/api/v1`
   - `PUBLIC_APP_URL`: `https://<your-app>.vercel.app`
   - `SECURE_COOKIES`: `true`
4. Click **Deploy**.

## 6. CI Security Smoke (GitHub Actions)
Workflow file:~
- `.github/workflows/security-smoke.yml`

What it runs on each push/PR to `main`/`master`:
- `npm ci`
- `npm run build`
- `npm run security:smoke`

Required repository secrets (`Settings -> Secrets and variables -> Actions`):
- `JWT_SECRET_KEY`

If any secret is missing, the workflow fails immediately with an explicit error.

You can also run it manually:
- GitHub Actions -> `Security Smoke` -> `Run workflow`

## Active API Endpoints
- `GET /api/health`
- `GET /api/v1/auth/csrf-token`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`
- `POST /api/v1/auth/verify`
- `POST /api/v1/auth/resend-verification`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `GET /api/v1/content/daily?count=6`
- `POST /api/v1/progress/mark-read`
- `GET /api/v1/progress/summary`
- `GET /api/v1/progress/activity?days=30`
- `GET /api/v1/analytics/overview`
- `POST /api/v1/reminders/push-token`
- `POST /api/v1/reminders/email`

## Notes
- The frontend UI uses standard fetch wrappers in `frontend/lib/api.ts` to call the Express backend.
- Legacy backend deployment is safety-locked by default; set `ALLOW_LEGACY_BACKEND=true` only if you intentionally run the old FastAPI stack.
# StoryFlow-AI-Inspired-Cinematic-English-Learning-Platform-
# StoryFlow
# StoryFlow
# StoryFlow
# StoryFlow
