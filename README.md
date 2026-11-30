# WashDesk

An owner-facing app for a car wash: set up bays, employees, supplies, packages, and cameras, then track time, variable cost, and profit per car.

## Sign in

- Username: `owner`
- Default password: `wash-demo` (shown on the sign-in screen; change it in Settings)

A first launch can load the **Harbor Shine** example shop (clearly labeled as demo data) or walk you through a setup wizard for your own wash.

## Run it

From this folder:

```bash
python -m venv .venv
.venv/bin/pip install -r requirements-deploy.txt
.venv/bin/python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

Or: `./run.sh`

Open http://localhost:8000

Data is stored in `data/washdesk.db`. Photos go in `backend/uploads/`.

For a free public demo (Render), see [HOSTING.md](HOSTING.md). Use `requirements-deploy.txt` on hosts — the full `requirements.txt` is only for later camera / face-recognition work.

## What it calculates

- **Labor** = wash minutes ÷ 60 × each assigned worker’s hourly wage × (1 + payroll overhead %)
- **Supplies** = cost per unit × usage for that car size, only for supplies included in the wash package
- **Revenue** = package price
- **Profit** = revenue − labor − supplies
- **Alerts** fire when a wash runs past the bay’s standard minutes for that car size

## Later extensions (not built yet)

Live camera preview needs a real RTSP/HTTP stream on your network. Automatic car detection (YOLO) and employee face recognition are placeholders for a later phase.
