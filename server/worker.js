// Cloudflare Workers 版：每個房間是一個 Durable Object
import { DurableObject } from 'cloudflare:workers';
import { Room, roomName, hello } from './room.js';

export class GameRoom extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.room = new Room(); }
  async fetch() {
    const { 0: client, 1: server } = new WebSocketPair();
    server.accept();
    this.room.open(server);
    server.addEventListener('message', e => this.room.message(server, e.data));
    const bye = () => this.room.close(server);
    server.addEventListener('close', bye); server.addEventListener('error', bye);
    return new Response(null, { status: 101, webSocket: client });
  }
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/ws' && req.headers.get('Upgrade') === 'websocket') {
      const n = roomName(u.searchParams.get('room'));
      if (n.length < 3) return new Response('room?', { status: 400 });
      return env.ROOMS.get(env.ROOMS.idFromName(n)).fetch(req);
    }
    return new Response(hello(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
};
