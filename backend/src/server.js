// cricket-broadcast/backend/src/server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { MatchEngine } = require('./matchEngine');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

const engine = new MatchEngine();

// Helper to broadcast state to all clients
function broadcast(event, data) {
  io.emit(event, data);
}

function broadcastState() {
  broadcast('STATE_UPDATE', engine.getState());
}

// ─── REST API ───────────────────────────────────────────────────────────────

app.get('/api/state', (req, res) => {
  res.json(engine.getState());
});

app.post('/api/match/start', (req, res) => {
  try {
    const state = engine.startMatch(req.body);
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/match/reset', (req, res) => {
  try {
    const state = engine.resetMatch();
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/match/end', (req, res) => {
  try {
    const state = engine.endMatch();
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/innings/next', (req, res) => {
  try {
    const state = engine.startNextInnings(req.body);
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/openers', (req, res) => {
  try {
    const state = engine.setOpeners(req.body);
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/bowler', (req, res) => {
  try {
    const state = engine.setBowler(req.body);
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/ball', (req, res) => {
  try {
    const state = engine.addBall(req.body);
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/ball/undo', (req, res) => {
  try {
    const state = engine.undoLastBall();
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/strike/swap', (req, res) => {
  try {
    const state = engine.swapStrike();
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/striker', (req, res) => {
  try {
    const state = engine.changeStriker(req.body);
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/nonstriker', (req, res) => {
  try {
    const state = engine.changeNonStriker(req.body);
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/overlay/scorecard', (req, res) => {
  try {
    const state = engine.toggleScorecard(req.body);
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

app.post('/api/overlay/toggle', (req, res) => {
  try {
    const state = engine.toggleOverlay(req.body);
    broadcastState();
    res.json({ success: true, state });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

// ─── SOCKET.IO ────────────────────────────────────────────────────────────

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  // Send current state on connect
  socket.emit('STATE_UPDATE', engine.getState());

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// ─── START ────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Cricket Broadcast Backend running on port ${PORT}`);
});
