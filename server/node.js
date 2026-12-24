// Node 版：自己的電腦、Render、任何能跑 Node 的主機。執行：npm install && npm start
import http from 'node:http';
import { WebSocketServer } from 'ws';
import { Room, roomName, hello } from './room.js';

const rooms = new Map();
const web = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }); r.end(hello([...rooms.values()].reduce((a, x) => a + x.size, 0))); });
const wss = new WebSocketServer({ server: web, maxPayload: 16384 });
wss.on('connection', (ws, q) => {
  const n = roomName(new URL(q.url, 'http://x').searchParams.get('room'));
  if (n.length < 3 || rooms.size > 200 && !rooms.has(n)) return ws.close();
  let room = rooms.get(n); if (!room) rooms.set(n, room = new Room());
  room.open(ws); ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', b => room.message(ws, b.toString()));
  ws.on('error', () => {});
  ws.on('close', () => { room.close(ws); if (!room.size && rooms.get(n) === room) rooms.delete(n); });
});
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 25000);
const port = +process.env.PORT || 8787;
web.listen(port, () => console.log(`星屑大陸伺服器已啟動：http://localhost:${port}`));
