require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const admin = require('firebase-admin');

// ─── Firebase Initialization ────────────────────────────────────────────────

try {
  if (process.env.FUNCTIONS_EMULATOR || process.env.NODE_ENV === 'production') {
    admin.initializeApp();
    console.log('✅ Firebase Admin Initialized (Cloud/Emulator)');
  } else {
    const serviceAccount = require('./serviceAccountKey.json');
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('✅ Firebase Admin Initialized (Local)');
  }
} catch (error) {
  console.warn('⚠️ Firebase initialization failed:', error.message);
}

const db = admin.apps.length ? admin.firestore() : null;

const path = require('path');
const app = express();
const server = http.createServer(app);

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

const io = new Server(server, {
  cors: {
    origin: FRONTEND_URL,
    methods: ['GET', 'POST'],
  },
});

app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());

// ─── Production Static Serving ───────────────────────────────────────────────

if (process.env.NODE_ENV === 'production') {
  // Serve static files from the frontend/dist folder
  app.use(express.static(path.join(__dirname, '../frontend/dist')));

  // For any other route, serve the index.html (SPA support)
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api') && !req.path.startsWith('/socket.io')) {
      res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
    }
  });
}

// ─── Simulated Venue Data ────────────────────────────────────────────────────

const VENUE_ZONES = [
  { id: 'gate-a',    name: 'Gate A (North)',      capacity: 500, x: 50,  y: 10,  w: 15, h: 10 },
  { id: 'gate-b',    name: 'Gate B (South)',      capacity: 500, x: 50,  y: 80,  w: 15, h: 10 },
  { id: 'gate-c',    name: 'Gate C (East)',       capacity: 400, x: 82,  y: 45,  w: 12, h: 10 },
  { id: 'gate-d',    name: 'Gate D (West)',       capacity: 400, x: 6,   y: 45,  w: 12, h: 10 },
  { id: 'north-stand',  name: 'North Stand',      capacity: 3000, x: 30, y: 12,  w: 40,  h: 14 },
  { id: 'south-stand',  name: 'South Stand',      capacity: 3000, x: 30, y: 74,  w: 40,  h: 14 },
  { id: 'east-stand',   name: 'East Stand',       capacity: 2000, x: 75, y: 28,  w: 14,  h: 44 },
  { id: 'west-stand',   name: 'West Stand',       capacity: 2000, x: 11, y: 28,  w: 14,  h: 44 },
  { id: 'concourse-n',  name: 'North Concourse',  capacity: 800,  x: 30, y: 26,  w: 40,  h: 8  },
  { id: 'concourse-s',  name: 'South Concourse',  capacity: 800,  x: 30, y: 66,  w: 40,  h: 8  },
  { id: 'food-row-1',   name: 'Food Row (East)',  capacity: 200,  x: 62, y: 42,  w: 12,  h: 16 },
  { id: 'food-row-2',   name: 'Food Row (West)',  capacity: 200,  x: 26, y: 42,  w: 12,  h: 16 },
  { id: 'pitch',        name: 'Playing Field',    capacity: 50,   x: 26, y: 28,  w: 48,  h: 44 },
];

const FOOD_STALLS = [
  { id: 'stall-1', name: 'Hot Dogs & Nachos',  zone: 'food-row-1', rating: 4.5, speciality: 'Nachos' },
  { id: 'stall-2', name: 'Pizza Corner',        zone: 'food-row-1', rating: 4.2, speciality: 'Pizza'   },
  { id: 'stall-3', name: 'Burger  Barn',        zone: 'food-row-2', rating: 4.7, speciality: 'Burgers' },
  { id: 'stall-4', name: 'Drinks & Snacks',     zone: 'food-row-2', rating: 4.0, speciality: 'Drinks'  },
  { id: 'stall-5', name: 'Noodle Bar',          zone: 'concourse-n', rating: 4.3, speciality: 'Noodles' },
  { id: 'stall-6', name: 'Ice Cream & Waffles', zone: 'concourse-s', rating: 4.8, speciality: 'Dessert' },
];

// Graph edges for Dijkstra routing (zone-id pairs with distance weights)
const GRAPH_EDGES = [
  ['gate-a',   'north-stand',  1],
  ['gate-a',   'concourse-n',  2],
  ['gate-b',   'south-stand',  1],
  ['gate-b',   'concourse-s',  2],
  ['gate-c',   'east-stand',   1],
  ['gate-c',   'food-row-1',   2],
  ['gate-d',   'west-stand',   1],
  ['gate-d',   'food-row-2',   2],
  ['north-stand',  'concourse-n', 1],
  ['south-stand',  'concourse-s', 1],
  ['east-stand',   'food-row-1',  2],
  ['west-stand',   'food-row-2',  2],
  ['concourse-n',  'food-row-1',  3],
  ['concourse-n',  'food-row-2',  3],
  ['concourse-s',  'food-row-1',  3],
  ['concourse-s',  'food-row-2',  3],
  ['concourse-n',  'concourse-s', 4],
  ['food-row-1',   'food-row-2',  3],
  ['concourse-n',  'stall-5',     1],
  ['concourse-s',  'stall-6',     1],
  ['food-row-1',   'stall-1',     1],
  ['food-row-1',   'stall-2',     1],
  ['food-row-2',   'stall-3',     1],
  ['food-row-2',   'stall-4',     1],
];

// ─── State ────────────────────────────────────────────────────────────────────

let zoneState = {};
let queueState = {};
let alertLog = [];

async function initState() {
  // 1. Initial Local State
  VENUE_ZONES.forEach(z => {
    zoneState[z.id] = { ...z, count: 0, density: 'low' };
  });

  FOOD_STALLS.forEach(s => {
    queueState[s.id] = { ...s, queueLength: 0, waitMinutes: 0 };
  });

  // 2. Try to sync from Firestore if available
  if (db) {
    try {
      const zonesSnapshot = await db.collection('zones').get();
      zonesSnapshot.forEach(doc => {
        if (zoneState[doc.id]) zoneState[doc.id] = { ...zoneState[doc.id], ...doc.data() };
      });

      const queuesSnapshot = await db.collection('queues').get();
      queuesSnapshot.forEach(doc => {
        if (queueState[doc.id]) queueState[doc.id] = { ...queueState[doc.id], ...doc.data() };
      });
      console.log('📦 State synced from Firestore');
    } catch (e) {
      console.error('❌ Failed to fetch from Firestore:', e);
    }
  }

  // 3. Fallback to random if counts are still 0 (first run)
  Object.keys(zoneState).forEach(id => {
    if (zoneState[id].count === 0) {
      zoneState[id].count = Math.floor(zoneState[id].capacity * Math.random() * 0.4);
      zoneState[id].density = getDensity(zoneState[id].count, zoneState[id].capacity);
    }
  });
}

function getDensity(count, capacity) {
  const ratio = count / capacity;
  if (ratio < 0.4) return 'low';
  if (ratio < 0.75) return 'medium';
  return 'high';
}

// ─── Crowd Simulation ─────────────────────────────────────────────────────────

function simulateCrowd() {
  const now = new Date();
  const hour = now.getHours();
  const surgeFactor = (hour >= 17 && hour <= 21) ? 1.4 : 1.0;

  const updates = [];

  VENUE_ZONES.forEach(z => {
    const current = zoneState[z.id].count;
    const delta = Math.floor((Math.random() - 0.45) * 30 * surgeFactor);
    const newCount = Math.max(0, Math.min(z.capacity, current + delta));
    const prevDensity = zoneState[z.id].density;
    const newDensity = getDensity(newCount, z.capacity);

    zoneState[z.id] = { ...zoneState[z.id], count: newCount, density: newDensity };
    
    if (db) updates.push(db.collection('zones').doc(z.id).set({ count: newCount, density: newDensity }, { merge: true }));

    if (prevDensity !== 'high' && newDensity === 'high') {
      const alert = {
        id: uuidv4(),
        zoneId: z.id,
        zoneName: z.name,
        message: `⚠️ ${z.name} is now HIGHLY congested. Consider alternate routes.`,
        severity: 'high',
        timestamp: new Date().toISOString(),
      };
      alertLog.unshift(alert);
      if (alertLog.length > 50) alertLog.pop();
      io.emit('alert:new', alert);
      if (db) updates.push(db.collection('alerts').doc(alert.id).set(alert));
    }
  });

  FOOD_STALLS.forEach(s => {
    const delta = Math.floor((Math.random() - 0.45) * 5);
    const newQ = Math.max(0, Math.min(80, queueState[s.id].queueLength + delta));
    queueState[s.id] = {
      ...queueState[s.id],
      queueLength: newQ,
      waitMinutes: Math.ceil(newQ * 0.6),
    };
    if (db) updates.push(db.collection('queues').doc(s.id).set({ queueLength: newQ, waitMinutes: queueState[s.id].waitMinutes }, { merge: true }));
  });

  // Batch update Firestore in background
  if (db) Promise.all(updates).catch(e => console.error('Firestore Update Error:', e));

  io.emit('crowd:update', Object.values(zoneState));
  io.emit('queue:update', Object.values(queueState));
}

// ─── Dijkstra Routing ─────────────────────────────────────────────────────────

function buildGraph() {
  const graph = {};
  [...VENUE_ZONES.map(z => z.id), ...FOOD_STALLS.map(s => s.id)].forEach(id => {
    graph[id] = {};
  });
  GRAPH_EDGES.forEach(([a, b, w]) => {
    const densityPenalty = (id) => {
      const d = zoneState[id]?.density;
      return d === 'high' ? 10 : d === 'medium' ? 3 : 0;
    };
    const wA = w + densityPenalty(a);
    const wB = w + densityPenalty(b);
    if (graph[a]) graph[a][b] = wA;
    if (graph[b]) graph[b][a] = wB;
  });
  return graph;
}

function dijkstra(graph, start, end) {
  const dist = {};
  const prev = {};
  const visited = new Set();
  const nodes = Object.keys(graph);

  nodes.forEach(n => { dist[n] = Infinity; prev[n] = null; });
  dist[start] = 0;

  while (true) {
    const unvisited = nodes.filter(n => !visited.has(n) && dist[n] < Infinity);
    if (unvisited.length === 0) break;
    unvisited.sort((a, b) => dist[a] - dist[b]);
    const u = unvisited[0];
    if (u === end) break;
    visited.add(u);
    Object.entries(graph[u] || {}).forEach(([v, w]) => {
      const alt = dist[u] + w;
      if (alt < dist[v]) { dist[v] = alt; prev[v] = u; }
    });
  }

  const path = [];
  let cur = end;
  while (cur) { path.unshift(cur); cur = prev[cur]; }
  return path.length > 1 ? path : null;
}

// ─── REST API ─────────────────────────────────────────────────────────────────

app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

app.get('/api/zones', (_, res) => res.json(Object.values(zoneState)));

app.get('/api/zones/:id', (req, res) => {
  const z = zoneState[req.params.id];
  if (!z) return res.status(404).json({ error: 'Zone not found' });
  res.json(z);
});

app.get('/api/queues', (_, res) => res.json(Object.values(queueState)));

app.get('/api/queues/:id', (req, res) => {
  const q = queueState[req.params.id];
  if (!q) return res.status(404).json({ error: 'Queue not found' });
  res.json(q);
});

app.get('/api/routes', (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ error: 'from and to are required' });
  const graph = buildGraph();
  const path = dijkstra(graph, from, to);
  if (!path) return res.status(404).json({ error: 'No path found' });

  const steps = path.map(id => ({
    id,
    name: zoneState[id]?.name || queueState[id]?.name || id,
    density: zoneState[id]?.density || 'n/a',
  }));
  res.json({ path: steps, estimatedMinutes: Math.ceil(path.length * 1.5) });
});

app.get('/api/stalls', (_, res) => {
  const stalls = Object.values(queueState).sort((a, b) => a.waitMinutes - b.waitMinutes);
  res.json(stalls);
});

app.get('/api/alerts', (_, res) => res.json(alertLog.slice(0, 20)));

app.post('/api/alert', (req, res) => {
  const { zoneId, message, severity } = req.body;
  const zone = zoneState[zoneId];
  const alert = {
    id: uuidv4(),
    zoneId,
    zoneName: zone?.name || zoneId,
    message: message || `Alert for ${zone?.name || zoneId}`,
    severity: severity || 'medium',
    timestamp: new Date().toISOString(),
  };
  alertLog.unshift(alert);
  io.emit('alert:new', alert);
  res.json(alert);
});

app.post('/api/update-density', (req, res) => {
  const { data } = req.body; // Expecting array of {id, count}
  if (!Array.isArray(data)) return res.status(400).json({ error: 'Invalid data format' });

  data.forEach(item => {
    if (zoneState[item.id]) {
      const z = VENUE_ZONES.find(v => v.id === item.id);
      zoneState[item.id].count = item.count;
      zoneState[item.id].density = getDensity(item.count, z.capacity);
    }
  });

  io.emit('crowd:update', Object.values(zoneState));
  res.json({ status: 'success' });
});

app.get('/api/predict', (_, res) => {
  // Simple time-based surge prediction
  const predictions = [];
  for (let h = 0; h < 24; h++) {
    const surge = (h >= 17 && h <= 21) ? 'high' : (h >= 12 && h < 17) ? 'medium' : 'low';
    predictions.push({ hour: h, expectedDensity: surge });
  }
  res.json(predictions);
});

app.get('/api/history', (_, res) => {
  // Simulate 24h of historical data
  const data = [];
  for (let i = 0; i < 48; i++) {
    const time = new Date(Date.now() - (48 - i) * 30 * 60000);
    const h = time.getHours();
    const factor = (h >= 17 && h <= 21) ? 0.85 : (h >= 12 && h < 17) ? 0.55 : 0.25;
    data.push({
      timestamp: time.toISOString(),
      avgDensity: factor + (Math.random() * 0.1 - 0.05),
      totalCount: Math.floor(factor * 15000 + Math.random() * 500),
    });
  }
  res.json(data);
});

// ─── Socket.io ────────────────────────────────────────────────────────────────

io.on('connection', socket => {
  console.log(`[Socket] Client connected: ${socket.id}`);

  // Send initial state immediately
  socket.emit('crowd:update', Object.values(zoneState));
  socket.emit('queue:update', Object.values(queueState));
  socket.emit('alerts:init', alertLog.slice(0, 10));

  socket.on('navigation:request', ({ from, to }) => {
    const graph = buildGraph();
    const path = dijkstra(graph, from, to);
    const steps = path ? path.map(id => ({
      id,
      name: zoneState[id]?.name || queueState[id]?.name || id,
      density: zoneState[id]?.density || 'n/a',
    })) : null;
    socket.emit('navigation:route', { path: steps, estimatedMinutes: steps ? Math.ceil(steps.length * 1.5) : null });
  });

  socket.on('disconnect', () => console.log(`[Socket] Client disconnected: ${socket.id}`));
});

// ─── Boot ──────────────────────────────────────────────────────────────────────

initState();
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => console.log(`✅ CrowdCompanion Backend running on port ${PORT}`));
  // Simulate crowd every 4 seconds in standalone mode
  setInterval(simulateCrowd, 4000);
}

module.exports = { app, server, simulateCrowd };
