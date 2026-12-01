# Barangay Helpdesk – Complaint Management

A full-stack complaint management web application where barangay personnel record, search, review, update, and remove resident complaints. It replaces paper logbooks with a normalized PostgreSQL database behind an Express REST API and a responsive React interface.

---

## Live Deployment

> **Status:** Local verification gates (Gates 1–4) are complete. Live Vercel deployment follows the Phase 5 steps (`D0–D6`).

| Service | URL | Root Directory |
|---|---|---|
| Frontend (`client`) | `https://<your-client-app>.vercel.app` *(pending Vercel D2)* | `client` |
| Backend API (`server`) | `https://<your-api-app>.vercel.app/api` *(pending Vercel D1)* | `server` |

---

## Team & Roles

| Member | Role |
|---|---|
| Janelle Cara V. Paraiso | Full-Stack Development, UI/UX & Database Implementation |
| Angel Mae C. Patoc | Full-Stack Development, API & Documentation |

---

## Architecture & Technology Stack

```
React + Vite (client) ──fetch (src/api.js)──▶ Express REST API (server) ──pg Pool──▶ Supabase PostgreSQL
https://<app>.vercel.app                       https://<api>.vercel.app/api          (Transaction Pooler :6543)
```

- **Frontend:** React 19, Vite, JavaScript, React Router DOM, plain CSS (`client/src/index.css` following the Week 14 civic style guide), native `fetch` encapsulated exclusively inside `client/src/api.js`.
- **Backend:** Node.js (ESM), Express.js, `pg`, `cors`, `helmet`, `dotenv`.
- **Database:** Supabase PostgreSQL accessed **only** by the Express API. Row Level Security (`ENABLE ROW LEVEL SECURITY`) is enabled on all tables so Supabase's public Data API cannot expose records without policies, while Express connects directly via `DATABASE_URL`.
- **Note on Auth:** Authentication/login is outside the WS1 complaint-management scope and intentionally not built. `barangay_staff.username`, `password_hash`, and `role` are retained in the schema for a future role-based login extension and are **never** returned by `/api/staff`.

---

## Database Schema Overview

The system implements all **10 BCNF tables** from the Barangay Helpdesk database design:

- **Major CRUD table:** `complaint`
- **Lookup tables (read-only):** `complaint_category`, `resident`, `barangay_staff`
- **Detail-view tables (read-only):** `respondent`, `complaint_respondent`, `complaint_status_history`
- **Out-of-scope schema tables (created and lightly seeded; no routes/screens):** `request_type`, `service_request`, `request_status_history`

### `complaint` Table Structure

| Column | Type | Null / Default | Constraints & Notes |
|---|---|---|---|
| `complaint_id` | `SERIAL` | `PRIMARY KEY` | Auto-increment complaint identifier |
| `resident_id` | `INT` | `NOT NULL` | `FK -> resident(resident_id)` `ON DELETE RESTRICT ON UPDATE CASCADE` |
| `category_id` | `INT` | `NOT NULL` | `FK -> complaint_category(category_id)` `ON DELETE RESTRICT ON UPDATE CASCADE` |
| `assigned_staff_id` | `INT` | Nullable | `FK -> barangay_staff(staff_id)` `ON DELETE SET NULL ON UPDATE CASCADE` |
| `complaint_title` | `VARCHAR(150)` | `NOT NULL` | Required short summary (1–150 chars) |
| `complaint_description` | `TEXT` | `NOT NULL` | Detailed account (up to 2,000 chars validated in API) |
| `incident_location` | `VARCHAR(255)` | `NOT NULL` | Street / purok / landmark (up to 255 chars) |
| `incident_date` | `DATE` | `NOT NULL` | Date of incident (`YYYY-MM-DD`, cannot be future) |
| `submission_date` | `TIMESTAMP` | `NOT NULL DEFAULT NOW()` | Recorded filing timestamp |

**Additional rules:**
- **Unique natural key:** `uq_complaint_natural (resident_id, category_id, complaint_title, submission_date)` prevents accidental duplicate filing.
- **Derived status:** `complaint` has no `status` column to preserve BCNF and avoid update anomalies. Current status is derived dynamically via `LEFT JOIN LATERAL` against the highest `history_no` in `complaint_status_history`.
- **Cascading delete:** `complaint_status_history` and `complaint_respondent` reference `complaint(complaint_id)` with `ON DELETE CASCADE`, cleanly removing child history and respondent links when a complaint is deleted.

---

## REST API Endpoints

All routes are served under `/api`:

| Method | Endpoint | Success Response | Error Codes | Purpose |
|---|---|---|---|---|
| `GET` | `/api/health` | `200` `{ "ok": true }` | — | Health check |
| `GET` | `/api/complaints?q=&category_id=&status=` | `200` JSON array (newest first) | `400`, `500` | List, search, and filter complaints with joined names & latest status |
| `GET` | `/api/complaints/:id` | `200` complaint detail (`+ respondents[], history[]`) | `400`, `404`, `500` | View full complaint, respondents, and status timeline |
| `POST` | `/api/complaints` | `201` created complaint detail | `400`, `500` | Transactional insert into `complaint` + history row `#1` (`Submitted`) |
| `PUT` | `/api/complaints/:id` | `200` updated complaint detail | `400`, `404`, `500` | Update complaint; optionally append `history_no = MAX + 1` |
| `DELETE` | `/api/complaints/:id` | `204` empty body | `400`, `404`, `500` | Delete complaint (`ON DELETE CASCADE` clears child rows) |
| `GET` | `/api/categories` | `200` `[{ category_id, category_name }]` | `500` | Populate category filters and dropdowns |
| `GET` | `/api/residents` | `200` `[{ resident_id, full_name, purok }]` | `500` | Populate resident dropdown |
| `GET` | `/api/staff` | `200` `[{ staff_id, full_name, position }]` | `500` | Populate staff assignment, receiving, and status-update dropdowns |
| `GET` | `/api/statuses` | `200` `["Submitted", "Under Review", "In Progress", "Resolved", "Closed"]` | `500` | Populate status filter and edit dropdown |

---

## Environment Variables

Only variable **names** are listed here. Real credentials belong strictly in untracked local `.env` files or Vercel project settings.

| Project / File | Variable Name | Where Set in Production | Purpose |
|---|---|---|---|
| `server/.env` | `PORT` | Managed by Vercel | Local Express listening port (default `3000`) |
| `server/.env` | `NODE_ENV` | `server` Vercel project | Runtime environment (`development` / `production`) |
| `server/.env` | `CLIENT_URL` | `server` Vercel project | Exact frontend origin allowed by CORS (`http://localhost:5173` locally, `https://<app>.vercel.app` in prod) |
| `server/.env` | `DATABASE_URL` | `server` Vercel project | Supabase Transaction Pooler connection string (port `6543`) |
| `client/.env` | `VITE_API_URL` | `client` Vercel project | Backend base URL without trailing slash or `/api` (`http://localhost:3000` locally, `https://<api>.vercel.app` in prod) |

> **Security check:** Neither project uses `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_*`, or `@supabase/supabase-js`. `.env` files are excluded in `.gitignore`, `client/.gitignore`, and `server/.gitignore`.

---

## Running Locally

### 1. Database Setup (Supabase SQL Editor)
Run these two scripts in order in the Supabase SQL Editor on an empty database:
1. `database/supabase_schema.sql` — creates all 10 tables, constraints, indexes, and enables RLS.
2. `database/supabase_seed.sql` — inserts sample categories, staff (throwaway seed hashes), residents, respondents, 18 complaints, 43 history rows, service requests, and resets all `SERIAL` sequences.

*(For local MySQL 8.4 reference/reconstruction, `database/db_project.sql` contains the original MySQL DDL and matching seed data.)*

### 2. Backend API (`server/`)
```bash
cd barangay-helpdesk/server
npm install
cp .env.example .env    # Fill in your Supabase Transaction Pooler DATABASE_URL (port 6543)
npm run dev             # Starts Express at http://localhost:3000
```

### 3. Frontend (`client/`)
```bash
cd barangay-helpdesk/client
npm install
cp .env.example .env    # Default VITE_API_URL=http://localhost:3000
npm run dev             # Starts Vite at http://localhost:5173
```

---

## Changes from the Database Project and Why

### Reconstructed DDL Assumptions (`-- ASSUMPTION:` in `db_project.sql` & `supabase_schema.sql`)
1. **`complaint_category` table DDL:** Omitted from the source DDL screenshots; reconstructed as `category_id` (`PRIMARY KEY`), `category_name VARCHAR(100) NOT NULL UNIQUE`, and `description VARCHAR(255)` nullable based on the entity design and category list.
2. **`updated_by` foreign-key policy:** Cut off in the source screenshots for `complaint_status_history` and `request_status_history`; assumed `ON DELETE RESTRICT ON UPDATE CASCADE` so staff members who logged historical status changes cannot be orphaned or silently removed from the audit trail.
3. **Status domain constraint:** The original MySQL DDL did not enforce allowed status strings via `CHECK` constraint (documented as an assumption in `db_project.sql` and enforced via `CHECK` in `supabase_schema.sql`).
4. **Respondent table version:** Uses the **final** `respondent` DDL with `CONSTRAINT uq_respondent_identity UNIQUE (first_name, last_name, contact_number)`, rather than the earlier draft without identity uniqueness.

### PostgreSQL & Web Spec Changes (`-- CHANGE` & Conflict Resolutions)
- **-- CHANGE 1 (`supabase_schema.sql`):** Added `CONSTRAINT chk_csh_status CHECK (status IN ('Submitted', 'Under Review', 'In Progress', 'Resolved', 'Closed'))` on `complaint_status_history` so the database enforces the exact 5 workflow states defined in WS1.
- **MySQL-to-PostgreSQL dialect conversion:** Converted `INT UNSIGNED AUTO_INCREMENT` to `SERIAL`, `DATETIME` to `TIMESTAMP`, `CURRENT_TIMESTAMP` to `NOW()`, removed backticks/InnoDB/collation clauses, and added explicit performance indexes (`idx_complaint_category`, `idx_complaint_staff`, `idx_complaint_submit`).
- **Row Level Security (`RLS`) enabled on all 10 tables:** Prevents unauthenticated PostgREST Data API reads/writes while allowing Express to query Supabase over PostgreSQL directly.
- **Spec conflict resolutions (WS1 vs. Database Project / Week 14 Prototype):**
  - *Scope & Authentication (WS1 wins for web app):* Earlier prototypes included resident/staff login and `service_request` screens. Following WS1, the web app omits login and restricts CRUD routes/screens to `complaint` (plus complaint lookup/detail tables), while keeping `service_request`, `request_type`, `request_status_history`, and staff auth columns intact in SQL for future expansion.
  - *Status Storage & Authorship (Database doc wins for data meaning):* Instead of storing a duplicate `status` column on `complaint`, `current_status` is derived from `complaint_status_history`. Because `updated_by` is `NOT NULL` on history rows, the Add Complaint form collects a required **Received by (staff)** field so initial `'Submitted'` status rows preserve accountability.

---

## Screenshots Checklist (To Capture After Deployment)

- [ ] Desktop Complaints List & Filter Bar (`/` — no secrets visible)
- [ ] Add / Edit Complaint Form (`/complaints/new` or `/complaints/:id/edit` showing validation / status section)
- [ ] Mobile `360px` Viewport (`/` stacked cards cleanly fitting without horizontal scrolling)

---

## Known Limitations

- **No authentication UI:** Designed for trusted internal barangay personnel workstation use per WS1 scope; `role` and `password_hash` exist in `barangay_staff` for future login implementation.
- **Read-only respondents & out-of-scope requests:** Existing respondent links render on the complaint detail page, and service request tables exist in PostgreSQL without web CRUD routes.
- **Single-page status remarks:** Remarks in Edit mode require choosing a new workflow status different from the current status (`complaintController.js`) to avoid redundant duplicate history entries.
