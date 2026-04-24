#  Cricket Live Scoring & Broadcast Overlay System

A professional-grade cricket scoring and livestream overlay system for use with Streamlabs / OBS via Browser Source.

---

##  Project Structure

```
cricket-broadcast/
├── backend/
│   ├── src/
│   │   ├── server.js          # Express + Socket.IO server
│   │   └── matchEngine.js     # Cricket logic & state engine
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminUI.jsx            # Shared UI primitives
│   │   │   │   ├── ConnectionStatus.jsx   # WS connection indicator
│   │   │   │   ├── InningsTransition.jsx  # 2nd innings setup
│   │   │   │   ├── LiveStatus.jsx         # Sidebar live stats
│   │   │   │   ├── MatchSetup.jsx         # New match form
│   │   │   │   ├── OverlayControls.jsx    # Scorecard toggle
│   │   │   │   └── ScoringPanel.jsx       # Ball-by-ball input
│   │   │   └── overlay/
│   │   │       ├── EventFlash.jsx         # FOUR/SIX/WICKET animation
│   │   │       ├── ScoreStrip.jsx         # Bottom broadcast bar
│   │   │       └── ScorecardOverlay.jsx   # Full scorecard display
│   │   ├── context/
│   │   │   └── MatchContext.jsx           # Socket.IO + API state
│   │   ├── pages/
│   │   │   ├── AdminPage.jsx              # /admin route
│   │   │   └── OverlayPage.jsx            # /overlay route
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── nginx.conf
│   └── Dockerfile
└── docker-compose.yml
```

---

##  Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone / enter the project
cd cricket-broadcast

# Build and run everything
docker-compose up --build

# Admin Panel:  http://localhost:3000/admin
# OBS Overlay:  http://localhost:3000/overlay
```

### Option 2: Local Development

**Backend:**
```bash
cd backend
npm install
npm start
# Runs on http://localhost:4000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

---

##  OBS / Streamlabs Setup

1. Open OBS or Streamlabs
2. Add a **Browser Source**
3. Set URL to: `http://localhost:3000/overlay` (or your server IP)
4. Set Width: `1920`, Height: `1080`
5. Check **"Shutdown source when not visible"**
6. Check **"Refresh browser when scene becomes active"**
7. Background: The overlay uses a transparent background by default

---

## Usage Guide

### Starting a Match
1. Go to `http://localhost:3000/admin`
2. Fill in **Team 1** and **Team 2** names
3. Set number of overs
4. Select which team bats first
5. Click **START MATCH**

### Setting Up Innings
1. Enter **Striker** and **Non-Striker** names → CONFIRM
2. Enter **Bowler** name → SET BOWLER

### Scoring
- Click run buttons (0, 1, 2, 3, 4, 6) for legal deliveries
- Use **WIDE / NO BALL / BYE / LEG BYE** for extras
- Click **WICKET** → select wicket type → enter new batsman name

### Other Controls
- **⇄ SWAP STRIKE** — manually rotate strike
- **↩ UNDO BALL** — remove last delivery
- **CHANGE BOWLER** — select new bowler for next over
- **SHOW SCORECARD** — toggle full scorecard on overlay

---

## API Reference

| Endpoint | Method | Body | Description |
|---|---|---|---|
| `/api/state` | GET | — | Current match state |
| `/api/match/start` | POST | `{team1Name, team2Name, totalOvers, battingTeam}` | Start new match |
| `/api/match/reset` | POST | — | Reset match |
| `/api/match/end` | POST | — | End match |
| `/api/openers` | POST | `{striker, nonStriker}` | Set opening batsmen |
| `/api/bowler` | POST | `{name}` | Set current bowler |
| `/api/ball` | POST | `{type, runs, extraType?, wicketType?, outBatsmanName?, newBatsmanName?}` | Record delivery |
| `/api/ball/undo` | POST | — | Undo last delivery |
| `/api/strike/swap` | POST | — | Rotate strike |
| `/api/innings/next` | POST | `{striker, nonStriker, bowler}` | Start 2nd innings |
| `/api/overlay/scorecard` | POST | `{show: bool}` | Toggle scorecard |

### Ball Types
- `NORMAL` — legal delivery (set `runs: 0-6`)
- `WIDE` — wide ball
- `NO_BALL` — no ball (set `extraType: 'BAT'` if bat runs)
- `BYE` — bye (set `runs`)
- `LEG_BYE` — leg bye (set `runs`)
- `WICKET` — wicket (set `wicketType`, `outBatsmanName`, `newBatsmanName`)

---

## WebSocket Events

Connect to `ws://localhost:4000` via Socket.IO.

**Server → Client:**
- `STATE_UPDATE` — full match state object (broadcast on every change)

---

##  Architecture

```
Admin Browser → POST /api/* → Express → MatchEngine → Socket.IO broadcast
OBS Browser Source → /overlay → React → Socket.IO listener → ScoreStrip/Scorecard
```

The match state is held entirely in-memory on the backend. All connected clients (admin panel + overlay) receive real-time updates via WebSocket whenever any scoring action occurs.
