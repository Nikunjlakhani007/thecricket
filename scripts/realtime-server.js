// Simple WebSocket-based mock server for simulating real-time bid events
// Usage: node scripts/realtime-server.js

const WebSocket = require('ws');
const PORT = process.env.PORT || 4000;
const wss = new WebSocket.Server({ port: PORT });

console.log(`Realtime mock server starting on ws://localhost:${PORT}`);

// Simple player state for demo
let currentPlayer = {
  id: '1',
  name: 'Virat Kohli',
  currentPrice: 200,
};

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function broadcastJSON(obj) {
  const payload = JSON.stringify(obj);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

wss.on('connection', function connection(ws) {
  console.log('Client connected');

  // Send initial state
  ws.send(
    JSON.stringify({ type: 'hello', payload: { message: 'Connected to realtime mock server' } }),
  );
  ws.send(JSON.stringify({ type: 'currentPlayer', payload: currentPlayer }));

  ws.on('message', function incoming(message) {
    // Just log client messages
    console.log('received: %s', message);
  });

  ws.on('close', () => console.log('Client disconnected'));
});

// Simulate random bid updates every 3s
setInterval(() => {
  const increment = randomInt(10, 200);
  currentPlayer.currentPrice += increment;
  broadcastJSON({
    type: 'bid',
    payload: { id: currentPlayer.id, price: currentPlayer.currentPrice, increment },
  });
}, 3000);

// Simulate new player events occasionally
setInterval(() => {
  const id = Date.now().toString();
  const player = {
    id,
    name: `Player ${id.slice(-4)}`,
    basePrice: randomInt(50, 250),
    currentPrice: 0,
  };
  broadcastJSON({ type: 'new-player', payload: player });
}, 30000);
