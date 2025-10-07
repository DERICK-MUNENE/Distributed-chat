const WebSocket = require('ws');
const readline = require('readline');

const SERVERS = ['ws://localhost:5000', 'ws://localhost:5001'];
let ws;
let currentServerIndex = 0;
let username = '';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function connectToServer() {
  ws = new WebSocket(SERVERS[currentServerIndex]);

  ws.on('open', () => {
    console.log(`✅ Connected to ${SERVERS[currentServerIndex]}`);
    startChat();
  });

  ws.on('message', (data) => {
    console.log(`\n📩 ${data.toString()}`);
    process.stdout.write('You: ');
  });

  ws.on('close', () => {
    console.log(`⚠️ Disconnected from ${SERVERS[currentServerIndex]}`);
    currentServerIndex = (currentServerIndex + 1) % SERVERS.length;
    console.log(`🔁 Attempting to reconnect to ${SERVERS[currentServerIndex]}...`);
    setTimeout(connectToServer, 2000);
  });

  ws.on('error', () => {
    console.log('❌ Connection failed, switching server...');
    currentServerIndex = (currentServerIndex + 1) % SERVERS.length;
    setTimeout(connectToServer, 2000);
  });
}

function startChat() {
  // Ask for username once
  if (!username) {
    rl.question('Enter your name: ', (name) => {
      username = name.trim() || 'Anonymous';
      console.log(`👋 Welcome, ${username}! Type your messages below.`);
      rl.setPrompt('You: ');
      rl.prompt();

      rl.on('line', (message) => {
        if (message.trim() !== '') {
          const formattedMsg = `${username}: ${message}`;
          ws.send(formattedMsg);
        }
        rl.prompt();
      });
    });
  }
}

connectToServer();
