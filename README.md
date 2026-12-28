# HAL Component File & Approval Hub — Prototype

Component Records · Departmental Files · Approval & Traceability

A professional web application for organising engineering component files and
managing departmental file submissions, rectifications, and approvals across
three departments: **Design**, **Manufacturing**, and **Quality**.

This build is a **functional prototype**. It runs entirely in the browser —
users, components, files (as binary blobs), and the full activity log are
persisted in IndexedDB (via Dexie) so everything survives reloads without any
cloud accounts.

---

## Quick start

```bash
npm install
npm run dev
```

The app will open on http://localhost:5173.

A seed script runs automatically on first launch and inserts the three
departmental accounts plus three sample components.

### Seeded prototype accounts

| Login ID        | Password     | Department     |
| --------------- | ------------ | -------------- |
| `design`        | `design123`  | Design         |
| `manufacturing` | `mfg123`     | Manufacturing  |
| `quality`       | `quality123` | Quality        |

Sessions persist across reloads via localStorage. Use **Sign out** in the
sidebar to clear.

To reset everything (users, components, files, activities), open DevTools →
Application → IndexedDB and delete the `hal-hub` database, then reload.

---

## Features (prototype scope)

- Login with manual Login ID / Password (no OAuth, no signup).
- Session persistence across reloads.
- Dashboard listing every component with status, file count, and dept coverage.
- Create new components (any signed-in user).
- Component detail page with three independent departmental sections
  (Design / Manufacturing / Quality).
- Per-department upload with a **25 MB** limit (clear inline error on
  overflow).
- Versioned file chains (`v1`, `v2`, …). Rectifications create a new version
  — prior history is preserved.
- Download any file; print images / PDF / text (non-printable formats fall
  back to download).
- Approve / Reject / Request Rectification (owning department only).
- Withdraw with a required audit reason — no silent hard delete.
- Cross-department scoping: a department can only act on its own files;
  everyone else gets read-only download / print.
- Full **Activity Log** page with unique `ACT-000001`-style IDs, timestamps,
  actor, department, and the affected component.
- Per-component activity panel on the component detail page.
- Loading skeletons, empty states with primary CTAs, dismissible error
  banners.
- Compact rows with filename truncation + hover tooltips — no horizontal
  table blowouts.
- Dedicated `@media print` rules: sidebar / toolbars hidden; HAL header,
  component metadata, status, and activity IDs are preserved on A4.
- Responsive navigation: persistent sidebar on desktop, drawer on mobile.

---

## Tech stack

- **Vite + React + TypeScript**
- **Tailwind CSS v3**
- **Dexie** (IndexedDB) for persistence of users, components, file blobs, and
  activity log
- **Zustand** (+ persist middleware) for auth state
- **React Router** for routing

---

## Project structure

```
src/
  App.tsx                  Routes + bootstrap
  main.tsx                 Entry
  index.css                Tailwind + print CSS
  db/
    index.ts               Dexie schema + activity-code counter
    seed.ts                Seed users + sample components
  store/
    auth.ts                Zustand auth store (persisted)
  lib/
    activity.ts            logActivity helper
    constants.ts           Departments, file-size limit, dept palette
    fileActions.ts         Upload / revise / withdraw / approve / reject / rectification
    format.ts              Byte + date formatters
    status.ts              Component + file status helpers
  components/
    Layout.tsx             Sidebar + header + print header
    Logo.tsx
    EmptyState.tsx
    Skeleton.tsx
    Modal.tsx
    ErrorBanner.tsx
    StatusChip.tsx
    FileRow.tsx            One file with actions + history
    DepartmentSection.tsx  One departmental section inside a component
  pages/
    Login.tsx
    Dashboard.tsx          Component list + create modal
    ComponentDetail.tsx    Three dept sections + activity panel
    ActivityLog.tsx        Global activity log with filters
```

---

## Replacing prototype auth with real server-side auth

The prototype stores user credentials as plaintext in IndexedDB. **Do not ship
this as-is to production.** Before any production use, replace it as follows:

1. Move users out of IndexedDB into a real backend (e.g. Postgres + a
   Node/Python API, or a managed auth service).
2. Store only **salted password hashes** server-side (bcrypt / argon2).
3. Replace the `login()` call in `src/store/auth.ts` with a `fetch()` to a
   real `/auth/login` endpoint that returns a short-lived signed token (JWT
   or session cookie with `HttpOnly` + `Secure` + `SameSite=Strict`).
4. Move file blobs to object storage (S3, Azure Blob, etc.) and keep only
   metadata in the database.
5. Enforce department-scoped actions on the server as well — the client
   checks in this prototype are for UX only.
6. Add CSRF protection for cookie auth; wire a refresh-token flow if using
   short-lived JWTs.
7. Audit log writes should happen server-side and be append-only.
