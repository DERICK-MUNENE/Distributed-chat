const WebSocket = require('ws');
const fs = require('fs');
const PORT = 5000;
const LOG_FILE = 'chat_log_server1.txt';

const wss = new WebSocket.Server({ port: PORT });
let clients = new Set();

// Load existing messages when server starts
if (fs.existsSync(LOG_FILE)) {
  console.log('💾 Previous messages loaded from log file.');
}

// Broadcast a message to all clients
function broadcast(message, sender) {
  for (let client of clients) {
    if (client !== sender && client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
}

// Save a message to the log file
function saveMessage(message) {
  const timestamp = new Date().toLocaleString();
  fs.appendFileSync(LOG_FILE, `[${timestamp}] ${message}\n`);
}

wss.on('connection', (ws) => {
  console.log('Client connected to Server 1');
  clients.add(ws);

  ws.on('message', (message) => {
    const msg = message.toString();
    console.log(`Received: ${msg}`);
    saveMessage(msg); // persist message
    broadcast(msg, ws); // send to other clients
  });

  ws.on('close', () => {
    clients.delete(ws);
    console.log('Client disconnected');
  });
});

console.log(`✅ Server 1 running on ws://localhost:${PORT}`);
