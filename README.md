# Full-Stack Notes App — React + FastAPI (JWT, SQLite)

## Routes & Shapes

### Auth
- **POST /auth/register** — Body `{ email, password }` -> `{ id, email }`
- **POST /auth/login** — Body `{ email, password }` -> `{ access_token, token_type }`
- **GET /auth/me** — Bearer token -> `{ id, email }`

### Notes (Bearer token required)
- **GET /notes** -> `[{ id, title, content, owner_id, created_at, updated_at, version }]`
- **POST /notes** — Body `{ title, content }` -> `NoteRead`
- **GET /notes/{id}`** -> `NoteRead`
- **PUT /notes/{id}`** — Body `{ title?, content?, version }` -> updated `NoteRead`
- **DELETE /notes/{id}`** -> 204 No Content

### Auth Choice
- **JWT Bearer** with `python-jose` and `passlib[bcrypt]`. Simple for SPAs, stateless, works across domains.

### DB Schema (SQLite via SQLModel)
- **users**: `id (PK), email (unique), hashed_password, created_at`
- **note**: `id (PK), title, content, owner_id (FK -> users.id), created_at, updated_at, version`

### One Failure Mode + Mitigation
- **Lost updates** when two clients edit the same note.
- **Mitigation**: **Optimistic concurrency control** with `version` field.
  - Client must send current `version` in PUT.
  - API compares and returns `409 Conflict` on mismatch. Frontend refreshes data and asks user to retry.

## Prereqs
- Python 3.10+
- Node.js 18+ and npm

## Quickstart (two terminals)
**Terminal A**
```bash
cd backend
./run.sh       
```
**Terminal B**
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and start using the app. The API runs on http://localhost:8000.

## Single-command setup (Unix/macOS)
```bash
bash setup.sh
```
This will create a Python venv, install backend deps, copy `.env`, install frontend deps, and start both servers (backend on 8000, frontend on 5173) using background jobs in the same shell.

## Single-command setup (Windows PowerShell)
```powershell
./setup.ps1
```
Same as above using PowerShell jobs. If scripts are blocked, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` for the current shell.

---

### Security notes (dev only)
- The `.env.example` has a weak `SECRET_KEY`. Change it for anything beyond local testing.
- HTTPS, refresh tokens, and password complexity checks are omitted for brevity.
