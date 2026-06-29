# MalScan v3.0 — Defensive Intelligence Platform

Production-ready cybersecurity web application with sidebar layout, dark navy theme, and full threat intelligence stack.

---

## Quick Start

### Backend (Terminal 1)
```bash
cd malscan3/backend

# Windows PowerShell
python -m venv venv
.\venv\Scripts\Activate.ps1
# If blocked: Set-ExecutionPolicy RemoteSigned -Scope CurrentUser

pip install -r requirements.txt
copy .env.example .env        # then edit .env and set SECRET_KEY
python -m uvicorn app.main:app --reload --port 8000
```

### Frontend (Terminal 2)
```bash
cd malscan3/frontend
npm install
npm run dev
```

Open: **http://localhost:3000**

API Docs: **http://localhost:8000/docs**

---

## Environment Variables (`backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLite default: `sqlite:///./malscan.db` |
| `SECRET_KEY` | JWT secret — change to 32+ random chars |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token TTL (default 60) |
| `MAX_FILE_SIZE_MB` | Upload limit (default 50) |
| `VIRUSTOTAL_API_KEY` | Optional — get free at virustotal.com |

---

## Windows Troubleshooting

| Error | Fix |
|---|---|
| `Activate.ps1 cannot be loaded` | `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` |
| `uvicorn not recognized` | Use `python -m uvicorn` |
| `bcrypt error on register` | `pip install bcrypt==4.0.1 passlib==1.7.4` |
| Port 8000 in use | `python -m uvicorn app.main:app --reload --port 8001` then update vite.config.js proxy |

---

## Pages

| Route | Description |
|---|---|
| `/` | Landing page |
| `/login` | Sign in |
| `/register` | Create account |
| `/dashboard` | Stats, charts, quick actions |
| `/scan` | Upload and analyze files |
| `/history` | Full scan history with search/filter |
| `/history/:id` | Individual scan detail |
| `/profile` | Account settings |

## API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Register |
| POST | `/auth/login` | Login (OAuth2) |
| GET | `/user/profile` | Get profile |
| PUT | `/user/profile` | Update profile/password |
| DELETE | `/user/profile` | Delete account |
| POST | `/scan/upload` | Upload + analyze file |
| GET | `/scan/stats` | Dashboard stats |
| GET | `/scan/history` | Paginated history |
| GET | `/scan/lookup/{hash}` | Hash lookup |
| GET | `/scan/{id}` | Scan detail |
| GET | `/scan/{id}/report` | Download PDF |
| DELETE | `/scan/{id}` | Delete record |
