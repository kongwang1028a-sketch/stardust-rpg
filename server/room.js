// 一個房間的邏輯：只負責轉送訊息，不存任何資料。
// 每個房間由其中一位玩家當「主機」計算怪物，其他人跟著同步。
export const PROTO = 1, MAX = 8;
const HOST_ONLY = new Set(['m', 'ma', 'k', 'sl', 'pd']);
const RELAY = new Set(['s', 'a', 'c', 'look']);
const LOOK = v => typeof v === 'string' && /^[a-z0-9+]{1,14}$/.test(v) ? v : null;
const look = l => ({ w: LOOK(l && l.w), a: LOOK(l && l.a), h: LOOK(l && l.h), j: l && l.j ? 1 : 0, f: LOOK(l && l.f), g: LOOK(l && l.g), b: LOOK(l && l.b), e: LOOK(l && l.e), r: LOOK(l && l.r), s: LOOK(l && l.s) });

export class Room {
  constructor() { this.p = new Map(); this.host = 0; this.seq = 0; this.hostAt = 0; }
  get size() { return this.p.size; }
  // conn 需要有 send(文字) 和 close()
  open(conn) { conn.st = { id: 0, tok: 60, at: Date.now(), last: Date.now() }; }
  tx(c, o) { try { c.send(JSON.stringify(o)); } catch {} }
  all(o, except) { const s = JSON.stringify(o); for (const c of this.p.values()) if (c !== except) try { c.send(s); } catch {} }

  message(c, raw) {
    const st = c.st, now = Date.now();
    if (!st || typeof raw !== 'string' || raw.length > 16000) return;
    // 流量限制：平均每秒 40 則，最多累積 60 則
    st.tok = Math.min(60, st.tok + (now - st.at) * .04); st.at = now;
    if (st.tok < 1) return; st.tok--;
    let d; try { d = JSON.parse(raw); } catch { return; }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return;
    if (!st.id) { if (d.t === 'hello') this.hello(c, d); return; }
    st.last = now;
    if (st.id === this.host) this.hostAt = now;
    else if (now - this.hostAt > 3000) this.elect(now);

    if (d.t === 'h') { // 打怪：只交給主機
      const h = this.p.get(this.host);
      if (h && h !== c) this.tx(h, { t: 'h', i: d.i | 0, d: Math.max(1, Math.min(9999, d.d | 0)), id: st.id });
    } else if (HOST_ONLY.has(d.t)) {
      if (st.id !== this.host) return;
      if (d.t === 'pd') { const q = this.p.get(d.to | 0); if (q) this.tx(q, d); }
      else this.all(d, c);
    } else if (RELAY.has(d.t)) {
      d.id = st.id;
      if (d.t === 'c') { d.m = String(d.m || '').slice(0, 80); if (!d.m) return; }
      if (d.t === 's') { st.info.lv = Math.max(1, Math.min(99, d.l | 0)); st.s = d; }
      if (d.t === 'look') { d.look = look(d.look); st.info.look = d.look; }
      this.all(d, c);
    }
  }
  hello(c, d) {
    const bad = e => { this.tx(c, { t: 'err', e }); try { c.close(); } catch {} };
    if (d.v !== PROTO) return bad('ver');
    if (this.p.size >= MAX) return bad('full');
    if (!['sword', 'mage', 'archer', 'thief', 'priest', 'monk'].includes(d.cls)) return bad('name');
    const id = ++this.seq, st = c.st;
    st.id = id;
    st.info = { id, name: String(d.name || '冒險者').replace(/[\u0000-\u001f]/g, '').slice(0, 10) || '冒險者', cls: d.cls, look: look(d.look), lv: Math.max(1, Math.min(99, d.lv | 0)) };
    const peers = [...this.p.values()].map(x => x.st.info), states = [...this.p.values()].map(x => x.st.s).filter(Boolean);
    this.p.set(id, c);
    if (!this.p.has(this.host)) { this.host = id; this.hostAt = Date.now(); }
    this.tx(c, { t: 'welcome', id, host: this.host, peers });
    for (const s of states) this.tx(c, s);
    this.all({ t: 'join', p: st.info }, c);
  }
  // 主機沒反應（例如手機切到背景）就換人
  elect(now = Date.now()) {
    let best = 0, at = 0;
    for (const [id, c] of this.p) if (c.st.last > at && (id !== this.host || this.p.size === 1)) { best = id; at = c.st.last; }
    if (!best || best === this.host) return;
    this.host = best; this.hostAt = now; this.all({ t: 'host', h: best });
  }
  close(c) {
    const id = c.st && c.st.id; if (!id || !this.p.delete(id)) return;
    c.st.id = 0; this.all({ t: 'leave', id });
    if (id === this.host) { this.host = 0; this.elect(); }
  }
}
export const roomName = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
export const hello = n => `星屑大陸伺服器運作中${n == null ? '' : `，目前 ${n} 人在線`}。`;
