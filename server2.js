const WebSocket = require('ws');
const fs = require('fs');
const PORT = 5001;
const LOG_FILE = 'chat_log_server2.txt';

const wss = new WebSocket.Server({ port: PORT });
let clients = new Set();

if (fs.existsSync(LOG_FILE)) {
  console.log('💾 Previous messages loaded from log file.');
}

function broadcast(message, sender) {
  for (let client of clients) {
    if (client !== sender && client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
}

function saveMessage(message) {
  const timestamp = new Date().toLocaleString();
  fs.appendFileSync(LOG_FILE, `[${timestamp}] ${message}\n`);
}

wss.on('connection', (ws) => {
  console.log('Client connected to Server 2');
  clients.add(ws);

  ws.on('message', (message) => {
    const msg = message.toString();
    console.log(`Received: ${msg}`);
    saveMessage(msg);
    broadcast(msg, ws);
  });

  ws.on('close', () => {
    clients.delete(ws);
    console.log('Client disconnected');
  });
});

console.log(`✅ Server 2 running on ws://localhost:${PORT}`);
