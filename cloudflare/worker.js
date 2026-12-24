// TIME PARADOX 게임 서버 (Cloudflare용). server.js와 같은 규칙으로 온라인 방을 운영합니다.
import { DurableObject } from 'cloudflare:workers';
import { TimeRoom, roomText, EDITION } from './logic.gen.js';
import { serveMedia } from './media.js';

const json = d => new Response(JSON.stringify(d), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const KEEP = 3 * 3600000; // 3시간 동안 쓰지 않은 방은 지웁니다.
const HOLD = 4500;        // 바뀐 것이 없으면 이만큼 기다렸다 답합니다(요청 수 절약).

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/healthz') return new Response('ok');
    if (url.pathname !== '/room') return await serveMedia(request, env, ctx) || env.ASSETS.fetch(request);
    if (request.method !== 'POST') return new Response(null, { status: 404 });
    try {
      const origin = request.headers.get('Origin');
      if (!request.headers.get('Content-Type')?.startsWith('application/json') || origin && new URL(origin).host !== url.host) throw Error('같은 게임 주소에서 접속하세요.');
      if (Number(request.headers.get('Content-Length')) > 8192) throw Error('요청이 너무 큽니다.');
      const text = await request.text();
      if (text.length > 8192) throw Error('요청이 너무 큽니다.');
      const m = JSON.parse(text);
      if (m?.edition !== EDITION) throw Error('참가자 모두 최신 버전으로 새로고침한 뒤 다시 접속해 주세요.');
      const title = roomText(m.title, 24);
      if (!title || typeof m.id !== 'string' || !/^[a-f0-9]{40}$/.test(m.id)) throw Error('서버명과 연결 정보를 확인하세요.');
      return json(await env.ROOMS.get(env.ROOMS.idFromName(title)).api(title, m));
    } catch (e) { return json({ error: e.message }); }
  }
};

// 방 하나가 객체 하나입니다. 방 상태를 저장하므로 서버가 다시 시작돼도 게임이 이어집니다.
export class GameRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.room = null; this.last = new Map(); this.live = 0; this.saved = -1; this.waiting = new Set();
    ctx.blockConcurrencyWhile(async () => {
      const s = await ctx.storage.get('room'); if (!s) return;
      const d = JSON.parse(s.data);
      this.room = Object.assign(new TimeRoom(d.title, d.pin), d); this.saved = d.version; this.live = s.live;
      for (const p of d.players) if (!p.ai && p.online) this.last.set(p.id, Date.now());
    });
  }
  async api(title, m) {
    try { return await this.run(title, m); } catch (e) { return { error: e.message }; }
  }
  async run(title, m) {
    if (this.room?.closed || this.live && Date.now() - this.live > KEEP) this.room = null;
    if (m.kind === 'create') {
      if (this.room) throw Error('같은 이름의 서버가 있습니다. 다른 이름으로 만들어 주세요.');
      if (typeof m.pin !== 'string' || m.pin.length > 24) throw Error('입장 암호를 확인하세요.');
      const room = new TimeRoom(title, m.pin);
      room.enter(m.name, m.id, m.pin, m.look);
      this.room = room; this.last = new Map(); this.saved = -1;
    } else {
      if (!this.room) return { closed: true };
      if (m.kind === 'join') this.room.enter(m.name, m.id, m.pin, m.look);
      else if (!this.room.players.some(p => !p.ai && p.id === m.id)) return { closed: true };
    }
    const room = this.room;
    this.last.set(m.id, this.live = Date.now()); this.stale(); room.presence(m.id, true);
    try {
      if (!['join', 'create', 'poll'].includes(m.kind)) room.command(m.id, m);
    } finally { this.changed(); }
    room.scheduleAI(() => this.changed(), () => { this.stale(); return this.room === room; });
    if (m.kind === 'poll' && m.version === room.version) {
      await this.change();
      if (this.room === room) { this.stale(); this.changed(); }
      if (m.version === room.version) return { same: true };
    }
    return room.packet(m.id);
  }
  change() {
    return new Promise(done => {
      const end = () => { clearTimeout(t); this.waiting.delete(end); done(); }, t = setTimeout(end, HOLD);
      this.waiting.add(end);
    });
  }
  stale() {
    for (const p of this.room?.players || []) if (!p.ai && Date.now() - (this.last.get(p.id) || 0) > 18000) this.room.presence(p.id, false);
  }
  // 방이 바뀌었으면 저장하고, 기다리던 참가자에게 알립니다.
  changed() {
    const r = this.room; if (!r || r.version === this.saved) return;
    this.saved = r.version;
    if (r.closed) this.ctx.storage.deleteAll();
    else {
      const { title, pin, players, game, version, botSerial } = r;
      this.ctx.storage.put('room', { live: this.live, data: JSON.stringify({ title, pin, players, game, version, botSerial }) });
      this.ctx.storage.setAlarm(Date.now() + KEEP);
    }
    for (const f of [...this.waiting]) f();
  }
  async alarm() {
    if (Date.now() - this.live >= KEEP) { this.room = null; await this.ctx.storage.deleteAll(); }
    else await this.ctx.storage.setAlarm(this.live + KEEP);
  }
}
