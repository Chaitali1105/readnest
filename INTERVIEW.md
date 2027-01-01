# ReadNest — Interview walkthrough

**30-second explanation:** ReadNest is a React/TypeScript frontend backed by an Express REST API. A user can add a title and author, toggle reading status, remove a book and filter or search their collection. The server owns the data, so it survives a refresh. I separated storage from HTTP routes so the same app can use a local JSON file during development and a persistent cloud store in deployment.

## Key questions

- **Why React and TypeScript?** React state lets the UI re-render when books change; TypeScript checks the Book structure and filter values at compile time. Tailwind utilities simplify responsive layout.
- **Explain adding a book.** Form submit calls preventDefault, checks trimmed values, then POSTs JSON. Express parses JSON, validates title and author again, creates a UUID and writes the record. The frontend shows a temporary Saving row immediately, then replaces it with the server-returned book after HTTP 201; failures remove the temporary row.
- **Why validate twice?** Client validation provides quick feedback but can be bypassed. Server validation is authoritative.
- **What is REST?** Resources are books; GET reads, POST creates, PATCH partially updates, DELETE removes. HTTP status indicates the outcome.
- **How is persistence implemented?** Local JSON is read from disk and updated through queued atomic writes. PostgreSQL is optional and uses parameterized queries. Private Blob is another cloud option with conditional updates using ETags. No client-side storage is used for books.
- **Why not use a file on Vercel?** Serverless instances are ephemeral; files written there may disappear. Cloud storage persists independently of the function.
- **How are filters/search calculated?** Array.filter checks status and case-insensitive title/author matches. Progress is finished divided by total × 100, or 0 for an empty list.
- **How do you handle errors?** The request helper checks response.ok, extracts the API error and displays it. Pending buttons are disabled during writes; a temporary saving row is separate from confirmed server state.
- **What would you improve?** Authentication, separate user lists, edit/pagination, request rate limiting and more browser tests. This public demo is intentionally shared and should not hold private information.
- **Did you use AI?** Yes. ChatGPT/Codex assisted with planning, designing, writing and testing the code. Be honest about that; read the files before the interview and explain how the implementation works in your own words.

## Files to read
- src/main.tsx: UI, state, request helper, CRUD handlers
- src/style.css: responsive layouts, theme variables
- server/app.js: validation, endpoints and errors
- server/store.js: file, PostgreSQL and Blob implementations
- server/index.js: local server and static frontend
- api/index.js + vercel.json: deployment entry and API routing
- tests/api.test.js: integration checks

## Added experience features

The next-read picker selects a random unread book; no API mutation is needed. Sort and shelf/list toggle derive from server-loaded books. The reading goal and animation preference are device-local display settings. Export uses a browser-generated JSON download. Original lightweight GIFs are bundled with the frontend, and users can pause animations or use reduced-motion preferences.

The Discover section uses a static curated catalog grouped by genre. One-click additions call the same POST endpoint and show a pending row until the response arrives. A warm Blob instance can reuse its latest snapshot to avoid a read before a conditional write; an ETag mismatch triggers a fresh read and retry. This speeds up eligible writes without trusting stale data.
