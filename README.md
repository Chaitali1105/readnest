# ReadNest

A small reading-list manager for adding books, tracking reading progress, and keeping your next reads organized. Built as a practical assessment by Chaitali Mhetras with AI assistance.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:5173. Express runs on port 3001 and Vite proxies /api requests to it. The server automatically creates data/books.json when you add your first book; no external service is required. The JSON file survives browser and server restarts. For a production-style local run: `npm run build && npm start`, then open http://localhost:3001.

```bash
npm test
npm run build
```

## Features

Add a title and author, mark books read or unread, delete with confirmation, filter all/unread/read, search by title or author, see reading counts and progress, and switch light/dark mode. Blank and whitespace-only titles are rejected independently in the browser and server. Errors and empty/loading states are visible.

### Extra features

- Browse 24 curated recommendations across eight genres, with one-click addition and a saved-book indicator. No external recommendation service or API key is required.
- New books appear immediately with a saving indicator while the server confirms the write; failed saves remove the temporary row and preserve manual form input.
- A next-read picker randomly chooses one unread book; it avoids the previous suggestion when another is available.
- A personal reading goal (5–50 finished books) and live progress indicator keep the collection motivating. The goal, theme and animation preference are saved locally on the current browser.
- Sort by title, author or addition date, switch between a compact list and illustrated shelf, and export the complete list as JSON.
- Original animated reading-room and fluttering-book GIFs, book-completion celebration and reduced-motion support. The assets are bundled locally; the animation source is in scripts/generate-art.py (optional Pillow dependency to regenerate them).

## How it works

React + TypeScript and Tailwind CSS handle the UI. Express provides a JSON REST API. The store abstraction supports the local JSON file, PostgreSQL (including Supabase) via DATABASE_URL, or a private Vercel Blob JSON file via BLOB_READ_WRITE_TOKEN. Only theme, reading goal and animation preferences use browser storage; all books are stored by the server. The local store serializes changes and atomically replaces its file; PostgreSQL uses parameterized SQL; the Blob adapter uses ETag conditional writes and retries conflicts. A short-lived warm-instance snapshot may avoid an additional storage read on writes; reads still fetch current data.

### API

| Method | Endpoint | Body / response |
|---|---|---|
| GET | /api/health | 200 status |
| GET | /api/books | 200 array |
| GET | /api/books?read=false | 200 unread array |
| POST | /api/books | {"title":"Book","author":"Author"} -> 201 book |
| PATCH | /api/books/:id | {"read":true} -> 200 book |
| DELETE | /api/books/:id | 204 no content |

Books contain id (UUID), title, author, read (boolean), and createdAt (ISO timestamp). Invalid input returns 400 with a human-readable message; unknown IDs return 404.

## Hosting

Import the repository into a Vercel Hobby project. Build command: npm run build; output: dist. The Express app is exposed by api/index.js. Connect a private Vercel Blob store (Hobby allowance) to the project so BLOB_READ_WRITE_TOKEN is set automatically, or configure a free PostgreSQL instance with DATABASE_URL. Redeploy after attaching storage. Do not use a serverless local filesystem for data.

On a traditional single-instance Node host, npm run build && npm start serves both the UI and API. Use a persistent disk or PostgreSQL for production. Never commit credentials or local data.

## Tests

The included Node integration test runs a real Express server with an isolated temporary JSON file. It checks create/list, missing and whitespace title, author validation, length validation, read/unread, unread filtering, restart persistence, delete, and missing IDs. A second test checks the Blob write optimization and simulated concurrent-write conflict recovery.

## AI disclosure

I used OpenAI ChatGPT/Codex to assist with architecture, UI design, implementation, original programmatic animation artwork, documentation, automated tests and deployment preparation. The generated code is available here for review. I will review the implementation and be prepared to explain and modify it during the assessment.

## Next steps

- Introduce authentication and per-user lists; this assessment intentionally provides a shared demo list.
- Add edit-book functionality, pagination and optional book cover metadata.
- Add frontend end-to-end tests, rate limits and basic observability.
- Move to a relational database for larger collections and multi-user usage if using the JSON store.
