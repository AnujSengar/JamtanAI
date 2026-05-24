# JamTanai Pharmacy Drug Finder

Find medicines near you in Niamey. Search by typing or voice; results show the nearest pharmacies with stock, prices (CFA), and store details.

## Prerequisites

- Python 3.11+
- Node.js 20+
- [`Data/JamtanaiDataSheet.xlsx`](Data/JamtanaiDataSheet.xlsx)

## Setup

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS/Linux
pip install -r requirements.txt
python -m scripts.import_excel
uvicorn app.main:app --reload --port 8000
```

Re-import after updating the spreadsheet:

```bash
python -m scripts.import_excel --file ../Data/JamtanaiDataSheet.xlsx
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The dev server proxies `/api` to the backend.

## API

| Endpoint | Description |
|----------|-------------|
| `GET /api/health` | Health check |
| `GET /api/drugs/search?q=...` | Drug autocomplete |
| `GET /api/drugs/{drug_id}/availability` | All pharmacies where drug is available |

## Notes

- **Coordinates:** The spreadsheet `Length` column stores longitude as an offset from Niamey (~2.1°E). The importer converts these to WGS84. Pharmacies missing latitude/longitude are excluded from distance ranking.
- **Geolocation:** Allow location access in the browser. Production requires HTTPS for GPS.
- **Voice search:** Works best in Chrome/Edge; uses French (`fr-FR`) by default.
- **Inventory seed:** Only pharmacies with rows in `Inventory_Seed` show real stock; others show “availability not yet reported” with indicative catalog price.

## Stack

- Backend: FastAPI, SQLAlchemy, SQLite, pandas, rapidfuzz
- Frontend: React, TypeScript, Vite, Tailwind CSS, TanStack Query
