# Pet Care App

This repository now uses a simple two-folder layout:

- `backend/` &mdash; Express + MongoDB API (runs on `http://localhost:5000`)
- `frontend/` &mdash; React client created with Create React App (runs on `http://localhost:3000`)

## Quick Start

```bash
# Backend
cd pet-care-app/backend
npm install
npm start

# Frontend (new location)
cd pet-care-app/frontend
npm install
npm start
```

Set `REACT_APP_API_BASE_URL` in `frontend/.env` when the backend is not running on `http://localhost:5000`.

For more detailed setup notes, see `SETUP.md` and `ADMIN_SETUP_GUIDE.md`.

