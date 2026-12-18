# StoryFlow MERN Backend

This folder now contains the first MERN migration slice for StoryFlow.

## What is here
- `src/`: Express + MongoDB backend in TypeScript
- `src/routes/`: auth, content, progress, analytics, reminders, ops, health
- `src/scripts/seedContent.ts`: seeds MongoDB from `frontend/data/learning_content.json`
- `app/`: legacy FastAPI reference, kept in place during migration

## Quick start
1. Copy `.env.example` to `.env`
2. Install packages:
   ```bash
   npm install
   ```
3. Seed content:
   ```bash
   npm run seed:content
   ```
4. Start the backend:
   ```bash
   npm run dev
   ```

The backend listens on `http://localhost:4000` by default.

## Frontend wiring
Point the existing React/Next frontend to the new API with:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
```

The frontend UI can then keep rendering while the backend/data layer moves from Convex to MongoDB.
