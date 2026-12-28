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

## Run this on your laptop (step-by-step for non-technical users)

No coding experience needed. Follow these steps exactly and the app will open
in your web browser.

### Step 1 — Install Node.js (one time only)

Node.js is the free runtime the app uses.

1. Go to **https://nodejs.org**
2. Download the **LTS** version (the big green button on the left).
3. Run the downloaded installer. Keep clicking **Next / Agree** with the
   default options. On the last screen click **Install** (you may be asked
   for an administrator password — that's fine).
4. When it finishes, **close any PowerShell / Command Prompt windows you
   already have open**, then open a fresh one (so it picks up the new Node
   installation).

To confirm Node is ready, type this in the new terminal and press Enter:

```powershell
node --version
```

You should see something like `v22.x.x`. If you see "not recognized", close
the terminal and open a brand-new one — Windows needs a fresh window after
installing Node.

### Step 2 — Download the project

**Easiest way (no Git needed):**

1. Open https://github.com/Md-Guffran/hal-component-hub in your browser.
2. Click the green **`< > Code`** button.
3. Click **Download ZIP**.
4. Extract the ZIP (right-click → **Extract All…**) to a folder you'll
   remember, for example `C:\Projects\hal-component-hub`.

**Or, if you have Git installed:**

```powershell
git clone https://github.com/Md-Guffran/hal-component-hub.git
cd hal-component-hub
```

### Step 3 — Open the folder in a terminal

1. Open the project folder in File Explorer.
2. Click the **address bar** at the top (the box that shows the folder
   path), type `powershell`, and press **Enter**. A blue terminal window
   will open, already pointing at the right folder.

### Step 4 — Install the app's parts (one time only — may take 1–2 minutes)

In that terminal, type:

```powershell
npm install
```

Press Enter. You'll see a progress bar and some text scroll past. When it
finishes you'll see a summary like `added 113 packages`. That's it.

### Step 5 — Start the app

In the same terminal, type:

```powershell
npm run dev
```

After 1–2 seconds you'll see something like:

```
  VITE v8.4.6  ready in 599 ms
  ➜  Local:   http://localhost:5173/
```

### Step 6 — Open the app

Open your web browser (Chrome, Edge, Firefox — any modern one) and go to:

**http://localhost:5173**

You'll see the HAL Component File & Approval Hub login page.

### Step 7 — Sign in

Use any of these test accounts (they are already loaded for you):

| Login ID        | Password     | Department     |
| --------------- | ------------ | -------------- |
| `design`        | `design123`  | Design         |
| `manufacturing` | `mfg123`     | Manufacturing  |
| `quality`       | `quality123` | Quality        |

### Everyday use after the first run

You only install things once (steps 1, 2, 4). Each time you want to use the
app again, just:

1. Open the project folder in File Explorer.
2. Click the address bar, type `powershell`, press Enter.
3. Type `npm run dev` and press Enter.
4. Open http://localhost:5173 in your browser.

### How to stop the app

In the terminal where `npm run dev` is running, press **`Ctrl` + `C`**. If
it asks "Terminate batch job (Y/N)?", type `Y` and press Enter. You can
then close the terminal window.

### How to reset all data (fresh start)

Everything the app remembers (components, files you uploaded, approvals,
activity log) is stored only on your laptop in the browser. To wipe it:

1. In the browser, press **`F12`** to open DevTools.
2. Click the **Application** tab (you may need to click `»` to find it).
3. On the left, expand **IndexedDB** and find `hal-hub`.
4. Right-click `hal-hub` → **Delete database**.
5. Refresh the page (`F5`). The seed data will be recreated automatically.

### Common issues

- **"'npm' is not recognized"** — Node.js isn't installed, or you didn't
  open a fresh terminal after installing it. Redo Step 1 and open a new
  terminal window.
- **Port 5173 already in use** — another copy of the app is already
  running. Close the other terminal window (or press `Ctrl` + `C` in it)
  and try `npm run dev` again.
- **Browser says "This site can't be reached"** — make sure the terminal
  still shows `Local: http://localhost:5173/` and that you haven't closed
  it. If you closed it, run `npm run dev` again.
- **The app looks broken / nothing loads** — refresh the page with
  `Ctrl` + `F5` to force a reload.

> This is a prototype for demonstration. All data stays on your own
> laptop — nothing is uploaded anywhere.

---

## Quick start (developers)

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
