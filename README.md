# Demo Analytics Mini-Service

A stripped-down analytics service that tracks how users watch demo videos — who watched, how far they got, and where they dropped off.

## Project Structure

```
Tribore/
├── Backend/          # Node.js + Express API
│   ├── server.js     # API endpoints (POST /events, GET /demos/:demoId/stats)
│   ├── events.json   # Flat-file event storage
│   └── package.json
├── Tracker/
│   └── tracker.js    # Embeddable vanilla JS tracker (IIFE)
├── Frontend/         # React + Vite + Tailwind dashboard
│   └── src/
│       └── App.jsx   # Single-page dashboard
├── sampleTest.html   # Test page with embedded video + tracker
└── README.md
```

## How to Run

### 1. Backend

```bash
cd Backend
npm install
npm run dev
```

Server starts on `http://localhost:3000`

### 2. Frontend (Dashboard)

```bash
cd Frontend
npm install
npm run dev
```

Dashboard opens on `http://localhost:5173`

### 3. Test the Tracker

Open `sampleTest.html` in a browser (use Live Server or similar). Play the video — events will be sent to the backend. Then open the dashboard, type `demo-1`, and click **Get Stats**.

## API Endpoints

### `POST /events`

Ingests a tracking event.

```json
{
  "demoId": "demo-1",
  "viewerId": "uuid-here",
  "event": "play | pause | ended | quartile",
  "progress": 0-100,
  "timestamp": "2026-05-17T08:21:10.266Z"
}
```

### `GET /demos/:demoId/stats`

Returns aggregated stats for a given demo.

```json
{
  "demoId": "demo-1",
  "totalViews": 3,
  "uniqueViewers": 3,
  "avgCompletion": 73,
  "funnel": {
    "started": 3,
    "reached25": 3,
    "reached50": 2,
    "reached75": 2,
    "completed": 1
  }
}
```

## How It Works

1. **Tracker** (`tracker.js`) is embedded via a `<script>` tag with a `data-demo-id` attribute. It generates an anonymous `viewerId` (persisted in localStorage), listens to native `<video>` events (`play`, `pause`, `ended`, `timeupdate`), and POSTs event data to the backend.

2. **Backend** stores raw events in a JSON file. When the dashboard requests stats, it filters events by `demoId`, calculates each viewer's max progress, and returns aggregates: total views, unique viewers, average completion %, and a quartile drop-off funnel.

3. **Dashboard** lets you enter a `demoId` and displays headline stats (total views, unique viewers, avg completion) plus a color-coded funnel showing where viewers dropped off.


## AI Usage

- **Windsurf Cascade** — used as a reference for specific parts:
  - Helped with extracting `demoId` from the script tag using `document.currentScript` and querying the `<video>` element in `tracker.js`.
  - Gave a rough idea on how to approach the tracker implementation (IIFE pattern, event listeners structure).
  - Assisted with Tailwind CSS styling for the dashboard — stat cards layout and funnel bar colors.

The backend logic, API design, React state management, and overall architecture were implemented independently.
