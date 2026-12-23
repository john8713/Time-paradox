// 규칙 엔진 — 룰북 v3.5.1. 화면과 완전히 분리되어 있고, 사람의 선택이 필요하면 io에 물어본다.
//   io.act(p)                차례인 사람의 행동 {t:'move'|'invest'|'warp'|'token'|'draw'|'purify'|'card'|'end', ...}
//   io.react(p, info, 목록)   즉시 방어. 고른 카드 {c, n} 또는 null
//   io.choose(p, step)       개변 등에서 대상 고르기
//   io.revise(p, 두 장, 가능) 미래 개변 카드 고르기
//   io.discard(p, n)         손패 8장 제한
//   io.fx(ev)                화면 연출 (없어도 됨)
let S = null, io = null
const RND = { f: Math.random }
const ri = n => Math.floor(RND.f() * n), pick = a => a[ri(a.length)]
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1);[a[i], a[j]] = [a[j], a[i]] } return a }
const clone = o => JSON.parse(JSON.stringify(o))

/* ── 조회 ── */
const eraName = e => PAIRS[e.pair][e.face]
const isNow = e => e.pair === NOW
const alive = () => S.eras.filter(e => !e.dead)
const eraOf = uid => S.eras.find(e => e.uid === uid)
const idx = e => S.eras.indexOf(e)
const now22 = () => S.eras.find(isNow)
const dist = (a, b) => { const l = alive(); return Math.abs(l.indexOf(a) - l.indexOf(b)) }
const isPast = (a, b) => idx(a) < idx(b) // a가 b보다 과거인가
const here = p => eraOf(p.era)
const K = (e, pos) => e.uid + '.' + (pos < 0 ? 'c' : pos)
const unK = k => { const [u, r] = k.split('.'); return { e: eraOf(+u), pos: r === 'c' ? -1 : +r } }
const regAt = k => { const { e, pos } = unK(k); return e.regions[pos] }
const near = pos => pos < 0 ? [0, 1, 2, 3, 4, 5] : [-1, (pos + 1) % 6, (pos + 5) % 6]
const allRegs = f => alive().flatMap(e => e.regions.map((r, i) => ({ e, r, i }))).filter(f)
const mine = i => allRegs(o => o.r.owner === i)
const ruled = i => alive().filter(e => e.ruler === i)
const foes = p => S.ps.filter(q => q !== p && !q.lost)
const foesHere = p => foes(p).filter(q => q.era === p.era)
const after = i => S.ps.map((_, k) => S.ps[(i + k) % S.ps.length]) // i부터 시계 방향
const nearestPast = e => { for (let k = idx(e) - 1; k >= 0; k--) { const x = S.eras[k]; if (!x.dead && x.open) return x } return null }
const eraYear = e => { if (e.pair <= NOW) return YEAR[e.pair]; const L = S.eras, i = idx(e); let a = i, b = i; while (a >= 0 && L[a].pair > NOW) a--; while (L[b].pair > NOW) b++; const y0 = a < 0 ? -3000 : YEAR[L[a].pair], y1 = YEAR[L[b].pair]; return Math.round(y0 + (y1 - y0) * (i - a) / (b - a)) }
const canInf = p => p.cont < 7
const openTo = (p, r) => !r.block || r.block.by === p.i || r.block.free.includes(p.i)

/* ── 준비 ── */
const newReg = t => ({ t, owner: -1, inf: 0, wall: -1, fort: false, keep: false, block: null })
function drawType() { if (!S.tiles.length) S.tiles = shuf(TYPES.map((_, i) => i)); return S.tiles.pop() } // 부족하면 추가 출력
const backTiles = rs => { S.tiles = shuf([...S.tiles, ...rs.map(r => r.t)]) }
const layTiles = e => { e.regions = Array.from({ length: 6 }, () => newReg(drawType())); e.open = true }
function setupGame(n) {
  const deck = shuf(ofType('jam', 'spec', 'inst', 'set', 'warp', 'coord').flatMap(c => Array(card(c).n).fill(c)))
  S = { n, round: 0, turn: 0, uid: 0, eras: [], tiles: shuf(TYPES.flatMap((_, i) => [i, i, i])), deck, disc: [], rev: shuf(ofType('rev')), revDisc: [], first: ri(n), order: [], doms: [], revLog: [], snaps: [], gift: 0, log: [], robbed: [], splits: shuf(PAIRS.map((_, i) => i).filter(i => i > NOW)), pub: pick(ofType('pub')), over: false, ps: [] }
  const slots = shuf([0, 1, 2, 3, 4, 5, 6]).slice(0, { 2: 3, 3: 5, 4: 7 }[n]).sort((a, b) => a - b)
  S.eras = [...slots, NOW].map(pair => ({ uid: ++S.uid, pair, face: 0, open: false, regions: [], ruler: -1, prot: false, stasis: 0, dead: false }))
  layTiles(now22())
  const m = shuf(ofType('mine')), take = c => S.deck.splice(S.deck.indexOf(c), 1)[0]
  S.ps = Array.from({ length: n }, (_, i) => ({ i, tok: 15 + (i - S.first + n) % n, cont: 0, hand: [take('warp'), take('coord')], mission: m[i], era: now22().uid, pos: -1, lost: null, ap: 0, next: {}, now: {}, veil: false, boost: false }))
  S.ps.forEach(p => { for (let k = 0; k < 3; k++) p.hand.push(S.deck.pop()) })
  S.order = after(S.first).map(p => p.i)
}
const say = (...t) => { (S.log[0]?.r === S.round ? S.log[0] : (S.log.unshift({ r: S.round, l: [] }), S.log[0])).l.push(t.join('')) }
const T = p => `{${p.i}}`, N = c => `[${card(c).name}]`
const fx = ev => io.fx ? io.fx(ev) : 0

/* ── 기본 처리 ── */
function drawCards(p, n) { let k = 0; for (; k < n; k++) { if (!S.deck.length) { S.deck = shuf(S.disc); S.disc = [] } if (!S.deck.length) break; p.hand.push(S.deck.pop()) } return k }
async function trim(p) { const n = p.hand.length - 8; if (n > 0) { const l = await io.discard(p, n); l.forEach(c => spend(p, c)); say(T(p), ' 손패 정리 ', n, '장') } }
const spend = (p, c) => { p.hand.splice(p.hand.indexOf(c), 1); S.disc.push(c) }
const addCont = (p, n) => { p.cont = Math.max(0, p.cont + n) }
const clearReg = r => Object.assign(r, { owner: -1, inf: 0, wall: -1, fort: false, keep: false })
function reduce(r, n) { const was = r.inf; r.inf = Math.max(0, r.inf - n); if (!r.inf) clearReg(r); return was - r.inf }

// 즉시 방어를 물어본다. 가진 방어가 없어도 손패가 있으면 묻는다(가진 카드가 드러나지 않도록).
async function askReact(p, info, opts) {
  if (!p.hand.length) return null
  const list = [...new Set(p.hand)].filter(c => opts.includes(c)); const a = await io.react(p, info, list)
  if (!a || !list.includes(a.c)) return null
  spend(p, a.c); addCont(p, card(a.c).cont); say(T(p), ' 대응 ', N(a.c)); return a
}

// 영향력 행사: 투자, 증폭기, 초공간 도약, 비밀 조직, 동맹
async function exert(p, k, amount, o = {}) {
  const { e, pos } = unK(k), r = e.regions[pos], name = TYPES[r.t]
  if (r.owner === p.i) { r.inf += amount; say(T(p), ' ', eraName(e), ' ', name, ' 강화 → ', r.inf); await fx({ t: 'grow', i: p.i, k, n: amount }); return true }
  if (r.owner < 0) { r.owner = p.i; r.inf = amount; say(T(p), ' ', eraName(e), ' ', name, ' 점령 (', amount, ')'); await fx({ t: 'take', i: p.i, k, n: amount }); return true }
  const v = S.ps[r.owner], old = r.inf, opts = ['retract']
  if (canInf(v)) { opts.push('resist'); if (v.tok) opts.push('reinforce') }
  const a = await askReact(v, { t: 'seize', by: p.i, k, amount: o.ally ? old + 1 : amount, inf: old, card: o.card, max: Math.min(5, v.tok) }, opts)
  if (a && a.c === 'reinforce') { const n = Math.max(1, Math.min(5, v.tok, a.n || 1)); v.tok -= n; r.inf += n; await fx({ t: 'guard', i: v.i, c: a.c, k, n }) }
  if (a && a.c === 'resist') { r.inf += 5; await fx({ t: 'guard', i: v.i, c: a.c, k, n: 5 }) }
  const force = o.ally ? (r.inf <= 5 ? r.inf + 1 : 0) : amount
  if (force <= r.inf) { say(T(p), ' ', eraName(e), ' ', name, ' 탈취 실패 (', force, ' 대 ', r.inf, ')'); await fx({ t: 'repel', i: p.i, v: v.i, k }); return false }
  if (a && a.c === 'retract') { const b = Math.floor(old / 2); v.tok += b; say(T(v), ' 철회로 토큰 ', b, '개 회수'); await fx({ t: 'guard', i: v.i, c: a.c, k, n: b }) }
  clearReg(r); r.owner = p.i; r.inf = force; say(T(p), ' ', T(v), '의 ', eraName(e), ' ', name, ' 탈취 (', force, ')'); await fx({ t: 'seize', i: p.i, v: v.i, k, n: force }); return true
}

/* ── 방해 카드 공통 판정 ── */
const PLAYERHIT = ['lock', 'jail', 'freeze', 'rob', 'exile', 'push', 'plunder', 'forget', 'trans', 'bomb']
const futureOpen = e => S.eras.filter(x => !x.dead && x.open && idx(x) > idx(e))
const pushTo = v => near(v.pos).filter(q => q < 0 || openTo(v, here(v).regions[q])).map(q => K(here(v), q))
const mirrorOK = (p, v, h) => ({ exile: () => futureOpen(here(p)).length > 0, push: () => pushTo(p).length > 0, plunder: () => p.tok > 0, forget: () => p.hand.length > 0, trans: () => v.cont > 0, bomb: () => !p.veil, rob: () => !S.robbed.includes(p.i) }[h.k] || (() => true))()
function defenses(p, v, hs) {
  const o = ['ward'], has = (...k) => hs.some(h => k.includes(h.k))
  if (hs.every(h => h.v === v.i && h.k === 'space' && !h.own)) o.length = 0 // 공간 봉쇄: 주인만 무효화할 수 있다
  if (hs.every(h => PLAYERHIT.includes(h.k)) && hs.every(h => mirrorOK(p, v, h))) o.push('mirror')
  if (has('inf')) o.push('preserve'); if (has('plunder')) o.push('vault'); if (has('forget')) o.push('memory')
  if (has('trans', 'bomb')) o.push('filter'); if (has('lock', 'jail', 'exile', 'push', 'space')) o.push('escape')
  return o
}
async function attack(p, c, hits, spot) {
  let live = []
  for (const h of hits) { // 설치한 방어 먼저
    if (h.r) {
      const r = regAt(h.r)
      if (r.fort && r.owner !== p.i) { r.fort = false; say('요새가 ', N(c), '을(를) 막음'); await fx({ t: 'guard', i: r.owner, c: 'fort', k: h.r }); if (h.k === 'space') return; continue }
      if (h.k === 'inf' && r.keep) { r.keep = false; say('역사 보존 장치가 ', N(c), '을(를) 막음'); await fx({ t: 'guard', i: r.owner, c: 'keeper', k: h.r }); continue }
    }
    if ((h.k === 'bomb' || h.k === 'trans') && S.ps[h.v].veil) { say(T(S.ps[h.v]), ' 시간 보호막'); await fx({ t: 'guard', i: h.v, c: 'veil' }); continue }
    live.push(h)
  }
  for (const v of after(p.i)) {
    const hs = live.filter(h => h.v === v.i); if (!hs.length || v === p) continue
    const a = await askReact(v, { t: 'jam', by: p.i, card: c, hits: hs }, defenses(p, v, hs)); if (!a) continue
    await fx({ t: 'guard', i: v.i, c: a.c, k: hs[0].r })
    if (a.c === 'ward') { if (hs[0].k === 'space') return; live = live.filter(h => h.v !== v.i) }
    else if (a.c === 'mirror') { live = live.filter(h => h.v !== v.i); for (const h of hs) await strike(v, { ...h, v: p.i, back: true }, c) }
    else if (a.c === 'preserve') hs.forEach(h => { h.half = true })
    else if (a.c === 'escape' && hs[0].k === 'space') hs[0].free = true
    else live = live.filter(h => h.v !== v.i)
  }
  if (spot) { regAt(spot).block = { by: p.i, free: live.filter(h => h.free).map(h => h.v) }; say(eraName(here(p)), ' ', TYPES[regAt(spot).t], ' 공간 봉쇄'); await fx({ t: 'block', i: p.i, k: spot }); return }
  for (const h of live) await strike(p, h, c)
}
async function strike(p, h, c) {
  const v = S.ps[h.v]
  if (h.k === 'inf') { const r = regAt(h.r); if (r.owner < 0) return; const was = r.inf, tgt = h.n === 'all' ? 0 : h.n === 'half' ? Math.floor(was / 2) : Math.max(0, was - h.n); let d = was - tgt; if (h.half) d = Math.floor(d / 2); reduce(r, d); say(T(v), '의 ', eraName(unK(h.r).e), ' ', TYPES[r.t], ' ', was, ' → ', r.inf); return fx({ t: 'hit', i: p.i, v: v.i, k: h.r, c, was, now: r.inf }) }
  if (h.k === 'lock' || h.k === 'jail' || h.k === 'freeze') { v.next[h.k] = true; say(T(v), ' ', { lock: '다음 차례 시대 이동 불가', jail: '다음 차례 타일 이동 불가', freeze: '다음 차례 토큰 획득 불가' }[h.k]) }
  if (h.k === 'rob') { v.next.rob = true; S.robbed.push(v.i); say(T(v), ' 다음 차례 행동력 −1') }
  if (h.k === 'exile') { const from = here(v), f = futureOpen(from); if (!f.length) return; const to = pick(f); v.era = to.uid; v.pos = -1; say(T(v), ' ', eraName(to), '(으)로 추방'); return fx({ t: 'exile', i: v.i, from: from.uid, to: to.uid }) }
  if (h.k === 'push') { let to = h.to; if (h.back) to = await io.choose(p, { k: 'tile', msg: `${WHO[v.i]}를 어디로 밀어낼까요?`, opts: pushTo(v) }); const o = K(here(v), v.pos); v.pos = unK(to).pos; say(T(v), ' 인접 타일로 밀려남'); return fx({ t: 'shove', i: v.i, from: o, to }) }
  if (h.k === 'plunder') { const n = Math.min(3, v.tok); v.tok -= n; p.tok += n; h.n = n; say(T(p), ' ', T(v), '의 토큰 ', n, '개 약탈') }
  if (h.k === 'forget') { if (!v.hand.length) return; const x = pick(v.hand); spend(v, x); h.lost = x; say(T(v), ' 손패에서 ', N(x), ' 버림') }
  if (h.k === 'trans') { const n = Math.min(h.n, p.cont); addCont(p, -n); addCont(v, n); h.n = n; say(T(p), ' → ', T(v), ' 오염 ', n, ' 전이') }
  if (h.k === 'bomb') { addCont(v, 3); say(T(v), ' 오염 +3') }
  return fx({ t: 'curse', i: p.i, v: v.i, c, kind: h.k, n: h.n, lost: h.lost })
}

/* ── 이동 ── */
async function warpTo(p, e, cost, how) {
  const from = here(p); p.tok -= cost; p.era = e.uid; p.pos = -1
  say(T(p), ' ', eraName(from), ' → ', eraName(e), how ? ' ' + N(how) : '', cost ? ` · 토큰 ${cost}개` : ''); await fx({ t: 'warp', i: p.i, from: from.uid, to: e.uid, cont: p.cont })
  if (isNow(e) && S.gift) { const g = S.gift; S.gift = 0; p.tok += g; say(T(p), ' 내일의 유산 토큰 ', g, '개 획득'); await fx({ t: 'gain', i: p.i, n: g }) }
}
const toll = (p, e) => isPast(e, here(p)) ? dist(e, here(p)) : 0
// 타임워프로 갈 수 있는 곳. 인접하지 않으면 자유 좌표가 필요하다
const warpList = p => alive().filter(e => e.open && e.uid !== p.era && p.hand.includes('warp') && (dist(e, here(p)) === 1 || p.hand.includes('coord')) && toll(p, e) <= p.tok).map(e => e.uid)
const payWarp = (p, e) => { const far = dist(e, here(p)) > 1; spend(p, 'warp'); if (far) spend(p, 'coord') }
const walkList = p => near(p.pos).filter(q => q < 0 || openTo(p, here(p).regions[q])).map(q => K(here(p), q))

// 말이 있던 시대가 사라졌을 때
async function vanish(e, ps) {
  for (const p of after(S.actor ?? 0)) {
    if (!ps.includes(p)) continue
    const a = await askReact(p, { t: 'vanish', e: e.uid, by: S.actor }, ['anchor'])
    if (a) { const to = nearestPast(e) || now22(); p.era = to.uid; p.pos = -1; say(T(p), ' 시간의 닻 → ', eraName(to)); await fx({ t: 'guard', i: p.i, c: 'anchor' }); continue }
    p.lost = { at: e.uid, st: 0 }; say(T(p), ' 시간미아가 됨'); await fx({ t: 'lost', i: p.i, e: e.uid })
  }
}
const at = e => S.ps.filter(p => !p.lost && p.era === e.uid)

/* ── 지배 ── */
async function settle(actor) {
  for (let guard = 0; guard < 60; guard++) {
    const gains = []
    for (const e of alive()) {
      const cnt = S.ps.map(p => e.regions.filter(r => r.owner === p.i).length)
      if (e.ruler >= 0 && cnt[e.ruler] < 3) { say(T(S.ps[e.ruler]), ' ', eraName(e), ' 지배 상실'); e.ruler = -1 }
      if (e.ruler < 0) after(actor).forEach((p, o) => { if (cnt[p.i] >= 3) gains.push({ e, p, o }) })
    }
    if (!gains.length) return
    gains.sort((a, b) => a.o - b.o || idx(a.e) - idx(b.e)); const { e, p } = gains[0], key = e.pair + '_' + e.face, first = !isNow(e) && !S.doms.includes(key)
    e.ruler = p.i; addCont(p, 3); say(T(p), ' ', eraName(e), ' 지배! 오염 +3'); if (first) S.doms.push(key)
    await fx({ t: 'rule', i: p.i, e: e.uid, first, cont: p.cont }); if (first) await revise(p, e)
  }
}

/* ── 미래 개변 ── */
const later = (e, f = () => true) => S.eras.filter(x => !x.dead && idx(x) > idx(e) && !x.prot && f(x))
const oldSnap = x => { const s = S.snaps[S.round - 1]?.[S.turn]; return s && s[x.uid] }
const eraStep = (l, msg) => ({ k: 'era', msg, opts: l.map(x => x.uid) })
const REV = { // list: 고를 수 있는 시대, more: 추가로 고를 것, run: 효과
  r_split: { ok: () => S.splits.length > 0, async run(p, e) {
    const add = S.splits.splice(-2).map(pair => ({ uid: ++S.uid, pair, face: 0, open: false, regions: [], ruler: -1, prot: false, stasis: 0, dead: false }))
    const gaps = shuf(Array.from({ length: idx(now22()) - idx(e) }, (_, k) => idx(e) + 1 + k)), g = add.map((_, k) => gaps[k % gaps.length]).sort((a, b) => b - a)
    add.forEach((x, k) => { S.eras.splice(g[k], 0, x); layTiles(x) }); say('분열: ', add.map(eraName).join(', '), ' 추가'); await fx({ t: 'split', i: p.i, e: e.uid, add: add.map(x => x.uid) }) } },
  r_guard: { list: e => later(e, x => !isNow(x)), msg: '보호할 미래 시대를 고르세요', async run(p, e, a) { const x = eraOf(a[0]); x.prot = true; say(eraName(x), ' 보호'); await fx({ t: 'protect', i: p.i, e: x.uid }) } },
  r_restore: { list: e => later(e, x => !!oldSnap(x)), msg: '되돌릴 미래 시대를 고르세요', async run(p, e, a) {
    const x = eraOf(a[0]), o = clone(oldSnap(x)), swap = o.face !== x.face || !o.open; backTiles(x.regions); o.regions.forEach(r => { const k = S.tiles.indexOf(r.t); if (k >= 0) S.tiles.splice(k, 1) })
    const v = swap ? at(x) : []; Object.assign(x, { open: o.open, face: o.face, regions: o.regions, ruler: o.ruler, stasis: o.stasis }); say(eraName(x), ' 지난 라운드 상태로 복원'); await fx({ t: 'restore', i: p.i, e: x.uid }); await vanish(x, v) } },
  r_haste: { list: e => later(e, x => !x.open), msg: '공개할 미래 시대를 고르세요', async run(p, e, a) {
    const x = eraOf(a[0]); layTiles(x); say(eraName(x), ' 공개'); await fx({ t: 'open', e: x.uid }); const l = await io.choose(p, { k: 'region', msg: '영향력 1을 놓을 지역 두 곳을 고르세요', opts: x.regions.map((_, k) => K(x, k)), min: 2, max: 2 }); for (const k of l) await exert(p, k, 1) } },
  r_city: { list: e => later(e, x => x.open), msg: '재편할 미래 시대를 고르세요', more: a => { const x = eraOf(a[0]); return { k: 'region', msg: '새 중립 타일로 바꿀 지역을 3곳까지 고르세요', opts: x.regions.map((_, k) => K(x, k)), min: 1, max: 3 } }, async run(p, e, a) {
    const x = eraOf(a[0]), ks = a[1].map(k => unK(k).pos), old = ks.map(k => x.regions[k]), nu = ks.map(() => drawType()); ks.forEach((k, j) => { x.regions[k] = newReg(nu[j]) }); backTiles(old); say(eraName(x), ' 지역 ', ks.length, '곳 재편'); await fx({ t: 'retile', i: p.i, e: x.uid, ks: a[1] }) } },
  r_gift: { ok: () => true, async run(p) { S.gift += 3; say('22세기 중앙에 보급 토큰 3개'); await fx({ t: 'gift', i: p.i }) } },
  r_turn: { list: e => later(e, x => x.open), msg: '대전환을 일으킬 미래 시대를 고르세요', async run(p, e, a) {
    const x = eraOf(a[0]), old = x.regions, nu = old.map(() => drawType()); x.regions = old.map((r, k) => Object.assign(newReg(nu[k]), r.owner >= 0 ? { owner: p.i, inf: 1 } : {})); backTiles(old); say(eraName(x), ' 문명의 대전환'); await fx({ t: 'retile', i: p.i, e: x.uid, ks: x.regions.map((_, k) => K(x, k)) }) } },
  r_flow: { list: e => later(e, x => x.open && at(x).length > 0 && nearestPast(x)), msg: '말을 되돌려 보낼 미래 시대를 고르세요', async run(p, e, a) { const x = eraOf(a[0]), to = nearestPast(x), v = at(x); v.forEach(q => { q.era = to.uid; q.pos = -1 }); say(eraName(x), '의 말이 ', eraName(to), '(으)로 역류'); await fx({ t: 'flow', who: v.map(q => q.i), from: x.uid, to: to.uid }) } },
  r_fade: { list: e => later(e, x => x.open && x.regions.some(r => r.owner >= 0)), msg: '권력을 잊힐 미래 시대를 고르세요', async run(p, e, a) { const x = eraOf(a[0]), l = shuf(x.regions.map((r, k) => ({ r, k })).filter(o => o.r.owner >= 0)).sort((m, n) => n.r.inf - m.r.inf).slice(0, 2); l.forEach(o => clearReg(o.r)); say(eraName(x), ' 지역 ', l.length, '곳 중립화'); await fx({ t: 'neutral', i: p.i, e: x.uid, ks: l.map(o => K(x, o.k)) }) } },
  r_tech: { list: e => later(e, x => x.open && (x.regions.some(r => cat(r.t) === 2 && r.owner >= 0) || at(x).length)), msg: '특이점을 일으킬 미래 시대를 고르세요', async run(p, e, a) { const x = eraOf(a[0]), l = x.regions.map((r, k) => ({ r, k })).filter(o => cat(o.r.t) === 2); l.forEach(o => clearReg(o.r)); const v = at(x); v.forEach(q => drawCards(q, 2)); say(eraName(x), ' 청색 지역 중립화', v.length ? ` · ${v.map(T).join(' ')} 카드 2장` : ''); await fx({ t: 'neutral', i: p.i, e: x.uid, ks: l.map(o => K(x, o.k)) }) } },
  r_stasis: { list: e => later(e, x => x.open), msg: '시간을 멈출 미래 시대를 고르세요', async run(p, e, a) { const x = eraOf(a[0]); x.stasis = S.round + 1; say(eraName(x), ' 다음 라운드 끝까지 정체'); await fx({ t: 'stasis', i: p.i, e: x.uid }) } },
  r_butterfly: { ok: e => later(e, x => x.open).length > 0, async run(p, e) { const ks = []; for (const x of later(e, y => y.open)) { const k = ri(6), r = x.regions[k]; ks.push(K(x, k)); if (r.owner < 0) continue; if (r.keep) { r.keep = false; continue } const was = r.inf; reduce(r, 3); say(eraName(x), ' ', TYPES[r.t], ' ', was, ' → ', r.inf) } await fx({ t: 'butterfly', i: p.i, e: e.uid, ks }) } },
  r_cataclysm: { ok: e => later(e, x => !isNow(x)).length > 0, async run(p, e) {
    const l = later(e, x => !isNow(x)), v = l.map(at), was = l.map(x => ({ uid: x.uid, pair: x.pair, face: x.face })); l.forEach(x => { x.face = 1 - x.face; x.ruler = -1; x.stasis = 0; if (x.open) { backTiles(x.regions); layTiles(x) } }); say('대격변: ', l.map(eraName).join(', '), '(으)로 교체'); await fx({ t: 'cataclysm', i: p.i, was }); for (let k = 0; k < l.length; k++) await vanish(l[k], v[k]) } },
  r_destroy: { list: e => later(e, x => !isNow(x)), msg: '파괴할 미래 시대를 고르세요', async run(p, e, a) { const x = eraOf(a[0]), v = at(x), name = eraName(x); backTiles(x.regions); x.dead = true; x.regions = []; x.ruler = -1; say(name, ' 파괴'); await fx({ t: 'destroy', i: p.i, e: x.uid }); await vanish(x, v) } }
}
const revOK = (c, e) => { const d = REV[c]; return d.list ? d.list(e).length > 0 : !!d.ok(e) }
async function revise(p, e) {
  const two = []; for (let k = 0; k < 2; k++) { if (!S.rev.length) { S.rev = shuf(S.revDisc); S.revDisc = [] } two.push(S.rev.pop()) }
  const ok = two.map(c => revOK(c, e)), k = ok.some(Boolean) ? await io.revise(p, two, ok, e) : -1; S.revDisc.push(...two)
  if (k < 0 || !ok[k]) { say(T(p), ' 적용할 수 있는 개변이 없음'); await fx({ t: 'norev', i: p.i, two }); return }
  const c = two[k], d = REV[c], a = []
  if (d.list) { a.push(await io.choose(p, eraStep(d.list(e), d.msg))); if (d.more) a.push(await io.choose(p, d.more(a))) }
  S.revLog.push(p.i); const n = S.revLog.length; say(T(p), ' 미래 개변 ', N(c)); await fx({ t: 'revise', i: p.i, c, e: e.uid }); await d.run(p, e, a)
  if (n <= 2) { say(T(p), n === 1 ? ' 업적: 최초의 시간 개변 +5점' : ' 업적: 두 번째 시간 개변 +3점'); await fx({ t: 'feat', i: p.i, n }) }
}

/* ── 카드 효과 ── */
const foeReg = (p, f = () => true) => here(p).regions.map((r, k) => ({ r, k })).filter(({ r }) => r.owner >= 0 && r.owner !== p.i && r.wall < 0 && f(r)).map(({ k }) => K(here(p), k))
const myReg = (p, f = () => true) => here(p).regions.map((r, k) => ({ r, k })).filter(({ r }) => r.owner === p.i && f(r)).map(({ k }) => K(here(p), k))
const cur = p => p.pos < 0 ? null : here(p).regions[p.pos], curK = p => K(here(p), p.pos)
const frozenEra = p => here(p).stasis >= S.round
const R1 = (msg, f) => p => ({ k: 'region', msg, opts: f(p) }), P1 = (msg, f) => p => ({ k: 'player', msg, opts: f(p).map(q => q.i) })
const hit = (n, f) => ({ ask: [R1('공격할 지역을 고르세요', p => foeReg(p, f))], run: (p, a, c) => attack(p, c, [{ v: regAt(a[0]).owner, k: 'inf', r: a[0], n }]) })
const curse = (k, f, msg) => ({ ask: [P1(msg || '상대를 고르세요', p => foesHere(p).filter(q => !f || f(p, q)))], run: (p, a, c) => attack(p, c, [{ v: a[0], k }]) })
const gain = n => ({ run: async p => { const x = typeof n === 'number' ? n : n(p); p.tok += x; say(T(p), ' 토큰 ', x, '개 획득'); await fx({ t: 'gain', i: p.i, n: x }) } })
const seizeMin = (p, r) => r.owner >= 0 && r.owner !== p.i ? r.inf + 1 : 1
const investable = (p, r) => !(r.owner >= 0 && r.owner !== p.i && r.wall >= 0) && seizeMin(p, r) <= p.tok
const ACT = {
  erase: hit('all'), distort: hit('half'), revolt: hit(4), regress: hit(5, r => cat(r.t) === 2), panic: hit(5, r => cat(r.t) === 3), topple: hit(5, r => cat(r.t) === 0),
  chain: { ask: [p => ({ k: 'region', msg: '상대 지역을 3곳까지 고르세요', opts: foeReg(p), min: 1, max: 3 })], run: (p, a, c) => attack(p, c, a[0].map(r => ({ v: regAt(r).owner, k: 'inf', r, n: 2 }))) },
  rift: { can: p => p.pos >= 0 && foeReg(p).includes(curK(p)) ? '' : '상대가 가진 지역 위에 있어야 합니다', run: (p, a, c) => attack(p, c, [{ v: cur(p).owner, k: 'inf', r: curK(p), n: 6 }]) },
  unrest: { ask: [R1('지배자의 지역을 고르세요', p => here(p).ruler >= 0 && here(p).ruler !== p.i ? foeReg(p, r => r.owner === here(p).ruler) : [])], run: (p, a, c) => attack(p, c, [{ v: regAt(a[0]).owner, k: 'inf', r: a[0], n: 5 }]) },
  tlock: curse('lock'), jail: curse('jail'), freeze: curse('freeze'), bomb: curse('bomb'), rob: curse('rob', (p, q) => !S.robbed.includes(q.i)), exile: curse('exile', p => futureOpen(here(p)).length > 0), plunder: curse('plunder', (p, q) => q.tok > 0), forget: curse('forget', (p, q) => q.hand.length > 0),
  push: { ask: [P1('밀어낼 상대를 고르세요', p => foesHere(p).filter(q => pushTo(q).length)), (p, a) => ({ k: 'tile', msg: '어느 타일로 밀어낼까요?', opts: pushTo(S.ps[a[0]]) })], run: (p, a, c) => attack(p, c, [{ v: a[0], k: 'push', to: a[1] }]) },
  transfer: { can: p => p.cont ? '' : '옮길 시간오염이 없습니다', ask: [P1('오염을 옮길 상대를 고르세요', foesHere), p => ({ k: 'num', msg: '옮길 시간오염', min: 1, max: Math.min(2, p.cont) })], run: (p, a, c) => attack(p, c, [{ v: a[0], k: 'trans', n: a[1] }]) },
  slock: { ask: [R1('봉쇄할 지역을 고르세요', p => here(p).regions.map((r, k) => ({ r, k })).filter(({ r }) => !(r.wall >= 0 && r.owner !== p.i)).map(({ k }) => K(here(p), k)))], run: (p, a, c) => { const o = regAt(a[0]).owner; return attack(p, c, S.ps.filter(q => q !== p && !q.lost && (q.era === p.era || q.i === o)).map(q => ({ v: q.i, k: 'space', r: a[0], own: q.i === o })), a[0]) } },
  capital: gain(8), fund: gain(5), yield: { can: p => mine(p.i).length ? '' : '보유한 지역이 없습니다', ...gain(p => Math.min(8, mine(p.i).length)) }, legacy: { can: p => ruled(p.i).length ? '' : '지배하는 시대가 없습니다', ...gain(p => Math.min(12, ruled(p.i).length * 4)) },
  energy: { can: p => p.cont ? '' : '시간오염이 0입니다', ...gain(p => Math.min(10, p.was)) },
  reclaim: { ask: [R1('영향력을 거둘 내 지역을 고르세요', p => myReg(p)), (p, a) => ({ k: 'num', msg: '거둘 영향력', min: 1, max: regAt(a[0]).inf })], run: async (p, a) => { const n = reduce(regAt(a[0]), a[1]); p.tok += n; say(T(p), ' 토큰 ', n, '개 회수'); await fx({ t: 'gain', i: p.i, n }) } },
  lore: { pre: () => { if (S.deck.length < 5) { S.deck = [...shuf(S.disc), ...S.deck]; S.disc = [] } }, can: () => S.deck.length + S.disc.length ? '' : '덱이 비었습니다', late: () => { const l = S.deck.slice(-5).reverse(); return { k: 'cards', msg: '가져갈 카드 2장을 고르세요', opts: l, min: Math.min(2, l.length), max: Math.min(2, l.length) } }, run: async (p, a) => { const l = S.deck.splice(-5); a[0].forEach(c => { l.splice(l.indexOf(c), 1); p.hand.push(c) }); S.deck.unshift(...l); say(T(p), ' 카드 ', a[0].length, '장 획득'); await trim(p) } },
  taboo: { pre: () => { if (!S.deck.length) { S.deck = shuf(S.disc); S.disc = [] } }, can: () => S.deck.length + S.disc.length ? '' : '덱이 비었습니다', late: () => ({ k: 'cards', msg: '덱에서 가져올 카드 1장을 고르세요', opts: [...S.deck].sort((a, b) => Object.keys(CARDS).indexOf(a) - Object.keys(CARDS).indexOf(b)), min: 1, max: 1, one: true }), run: async (p, a) => { const c = a[0][0]; S.deck.splice(S.deck.indexOf(c), 1); p.hand.push(c); S.deck = shuf(S.deck); say(T(p), ' 덱에서 카드 1장 획득'); await trim(p) } },
  leap: { can: p => p.now.jail ? '시간 감옥에 갇혀 있습니다' : '', ask: [p => ({ k: 'tile', msg: '이동할 타일을 고르세요', opts: [-1, 0, 1, 2, 3, 4, 5].filter(q => q !== p.pos && (q < 0 || openTo(p, here(p).regions[q]))).map(q => K(here(p), q)) })], run: async (p, a) => { const f = curK(p); p.pos = unK(a[0]).pos; say(T(p), ' 공간 도약'); await fx({ t: 'step', i: p.i, from: f, to: a[0], leap: true }) } },
  hyper: { inf: true, can: p => p.now.jail ? '시간 감옥에 갇혀 있습니다' : frozenEra(p) ? '시대가 정체되어 있습니다' : '', ask: [p => ({ k: 'region', msg: '이동해 투자할 지역을 고르세요', opts: here(p).regions.map((r, k) => ({ r, k })).filter(({ r, k }) => (k === p.pos || openTo(p, r)) && investable(p, r)).map(({ k }) => K(here(p), k)) }), (p, a) => ({ k: 'num', msg: '투자할 토큰', min: seizeMin(p, regAt(a[0])), max: p.tok })], run: async (p, a, c) => { const f = curK(p); p.pos = unK(a[0]).pos; await fx({ t: 'step', i: p.i, from: f, to: a[0], leap: true }); p.tok -= a[1]; await exert(p, a[0], a[1], { card: c }) } },
  shortcut: { warp: true, ask: [p => eraStep(alive().filter(e => e.open && isPast(e, here(p)) && Math.ceil(dist(e, here(p)) / 2) <= p.tok), '워프할 과거 시대를 고르세요')], run: (p, a, c) => { const e = eraOf(a[0]); return warpTo(p, e, Math.ceil(dist(e, here(p)) / 2), c) } },
  homing: { warp: true, can: p => isNow(here(p)) ? '이미 22세기에 있습니다' : '', run: (p, a, c) => warpTo(p, now22(), 0, c) },
  key: { warp: true, ask: [p => eraStep(alive().filter(e => e.open && e.uid !== p.era), '워프할 시대를 고르세요')], run: (p, a, c) => warpTo(p, eraOf(a[0]), 0, c) },
  faulty: { can: p => p.now.lock ? '시간 봉쇄에 걸려 있습니다' : p.hand.includes('warp') ? '' : '타임워프 카드가 필요합니다', ask: [p => eraStep(warpList(p).map(eraOf), '워프할 시대를 고르세요')], run: (p, a, c) => { const e = eraOf(a[0]), t = toll(p, e); payWarp(p, e); return warpTo(p, e, t, c) } },
  tech: own(5), hero: own(8),
  propaganda: { inf: true, can: p => frozenEra(p) ? '시대가 정체되어 있습니다' : myReg(p).length ? '' : '이 시대에 내 지역이 없습니다', run: async p => { const l = myReg(p); l.forEach(k => { regAt(k).inf += 2 }); say(T(p), ' ', eraName(here(p)), ' 지역 ', l.length, '곳 +2'); await fx({ t: 'grow', i: p.i, k: l[0], ks: l, n: 2 }) } },
  secret: { inf: true, can: p => frozenEra(p) ? '시대가 정체되어 있습니다' : cur(p) && cur(p).owner < 0 ? '' : '중립 지역 위에 있어야 합니다', run: (p, a, c) => exert(p, curK(p), 4, { card: c }) },
  amp: { inf: true, can: p => frozenEra(p) ? '시대가 정체되어 있습니다' : !cur(p) ? '지역 위에 있어야 합니다' : ampMin(p) <= Math.min(5, p.tok) && !(cur(p).owner !== p.i && cur(p).wall >= 0) ? '' : '토큰이 모자라거나 뚫을 수 없습니다', ask: [p => ({ k: 'num', msg: '투자할 토큰 (영향력은 2배)', min: ampMin(p), max: Math.min(5, p.tok) })], run: (p, a, c) => { p.tok -= a[0]; return exert(p, curK(p), a[0] * 2, { card: c }) } },
  shift: { inf: true, can: p => frozenEra(p) ? '시대가 정체되어 있습니다' : myReg(p).length > 1 ? '' : '이 시대에 내 지역이 두 곳 필요합니다', ask: [R1('영향력을 덜어낼 지역을 고르세요', p => myReg(p)), (p, a) => ({ k: 'region', msg: '영향력을 받을 지역을 고르세요', opts: myReg(p).filter(k => k !== a[0]) }), (p, a) => ({ k: 'num', msg: '옮길 영향력', min: 1, max: regAt(a[0]).inf })], run: async (p, a) => { reduce(regAt(a[0]), a[2]); regAt(a[1]).inf += a[2]; say(T(p), ' 영향력 ', a[2], ' 재배치'); await fx({ t: 'grow', i: p.i, k: a[1], n: a[2] }) } },
  ally: { inf: true, can: p => frozenEra(p) ? '시대가 정체되어 있습니다' : cur(p) && cur(p).owner >= 0 && cur(p).owner !== p.i && cur(p).inf <= 5 && cur(p).wall < 0 ? '' : '영향력 5 이하인 상대 지역 위에 있어야 합니다', run: (p, a, c) => exert(p, curK(p), 0, { ally: true, card: c }) },
  haste: { can: p => p.boost ? '행동력 증가는 차례당 한 번입니다' : '', run: async p => { p.ap += 2; p.boost = true; await fx({ t: 'boost', i: p.i }) } },
  overtime: { can: p => p.boost ? '행동력 증가는 차례당 한 번입니다' : p.tok < 2 ? '토큰 2개가 필요합니다' : '', run: async p => { p.tok -= 2; p.ap += 2; p.boost = true; await fx({ t: 'boost', i: p.i }) } },
  cleanse: { can: p => p.cont ? '' : '시간오염이 0입니다', run: async p => { addCont(p, -4); say(T(p), ' 오염 → ', p.cont); await fx({ t: 'pure', i: p.i }) } },
  purge: { can: p => p.cont ? '' : '시간오염이 0입니다', run: async p => { p.cont = 0; say(T(p), ' 오염 → 0'); await fx({ t: 'pure', i: p.i }) } },
  wall: { ask: [R1('방벽을 세울 내 지역을 고르세요', p => myReg(p, r => r.wall < 0))], run: async (p, a, c) => { regAt(a[0]).wall = p.i; await fx({ t: 'guard', i: p.i, c, k: a[0], set: true }) } },
  keeper: { ask: [R1('보존 장치를 둘 내 지역을 고르세요', p => myReg(p, r => !r.keep))], run: async (p, a, c) => { regAt(a[0]).keep = true; await fx({ t: 'guard', i: p.i, c, k: a[0], set: true }) } },
  fort: { inf: true, can: p => frozenEra(p) ? '시대가 정체되어 있습니다' : cur(p) && cur(p).owner === p.i ? '' : '내 지역 위에 있어야 합니다', run: async (p, a, c) => { cur(p).inf += 3; cur(p).fort = true; await fx({ t: 'guard', i: p.i, c, k: curK(p), set: true }) } },
  veil: { can: p => p.veil ? '이미 보호막이 있습니다' : '', run: async (p, a, c) => { p.veil = true; await fx({ t: 'guard', i: p.i, c, set: true }) } }
}
function own(n) { return { inf: true, can: p => frozenEra(p) ? '시대가 정체되어 있습니다' : cur(p) && cur(p).owner === p.i ? '' : '내 지역 위에 있어야 합니다', run: (p, a, c) => exert(p, curK(p), n, { card: c }) } }
function ampMin(p) { const r = cur(p); return r.owner >= 0 && r.owner !== p.i ? Math.floor(r.inf / 2) + 1 : 1 }

// 지금 낼 수 없는 까닭. 낼 수 있으면 빈 문자열
function whyNot(p, c) {
  const d = card(c), a = ACT[c]
  if (d.type === 'inst') return '상대가 공격할 때 내는 카드입니다'
  if (p.ap < d.ap) return '행동력이 없습니다'
  if (c === 'warp') return warpWhy(p) || (warpList(p).length ? '' : '갈 수 있는 공개 시대가 없습니다')
  if (c === 'coord') return '타임워프와 함께 쓰는 카드입니다'
  if (a.warp) { if (p.now.lock) return '시간 봉쇄에 걸려 있습니다'; if (p.cont >= 4) return '시간오염 4 이상은 워프할 수 없습니다' }
  if (a.inf && !canInf(p)) return '시간오염 7 이상은 영향력을 쓸 수 없습니다'
  const w = a.can ? a.can(p) : ''; if (w) return w
  const s = a.ask && a.ask[0](p, []); if (s && s.opts && !s.opts.length) return '고를 수 있는 대상이 없습니다'
  return ''
}
const warpWhy = p => p.now.lock ? '시간 봉쇄에 걸려 있습니다' : p.cont >= 4 ? '시간오염 4 이상은 워프할 수 없습니다' : p.hand.includes('warp') ? '' : '타임워프 카드가 없습니다'
const investWhy = p => { const r = cur(p); return !r ? '중앙에는 투자할 수 없습니다' : !canInf(p) ? '시간오염 7 이상은 영향력을 쓸 수 없습니다' : frozenEra(p) ? '시대가 정체되어 있습니다' : !investable(p, r) ? (r.wall >= 0 && r.owner !== p.i ? '절대 방벽이 서 있습니다' : '토큰이 모자랍니다') : '' }
const moveWhy = p => p.now.jail ? '시간 감옥에 갇혀 있습니다' : walkList(p).length ? '' : '갈 수 있는 타일이 없습니다'

/* ── 행동 ── */
async function doAct(p, m) {
  if (p.ap < 1 && m.t !== 'end') return false
  if (m.t === 'move') { if (moveWhy(p) || !walkList(p).includes(m.to)) return false; p.ap--; const f = curK(p); p.pos = unK(m.to).pos; await fx({ t: 'step', i: p.i, from: f, to: m.to }) }
  else if (m.t === 'invest') { const r = cur(p); if (investWhy(p) || m.n < seizeMin(p, r) || m.n > p.tok) return false; p.ap--; p.tok -= m.n; await exert(p, curK(p), m.n) }
  else if (m.t === 'warp') { if (warpWhy(p) || !warpList(p).includes(m.to)) return false; const e = eraOf(m.to), t = toll(p, e); p.ap--; payWarp(p, e); addCont(p, 1); await warpTo(p, e, t) }
  else if (m.t === 'token') { if (p.now.freeze) return false; p.ap--; p.tok += 3; say(T(p), ' 토큰 3개 획득'); await fx({ t: 'gain', i: p.i, n: 3, small: true }) }
  else if (m.t === 'draw') { p.ap--; const n = drawCards(p, 2); say(T(p), ' 카드 ', n, '장 뽑음'); await fx({ t: 'draw', i: p.i, n }); await trim(p) }
  else if (m.t === 'purify') { if (!p.cont) return false; p.ap--; addCont(p, -2); say(T(p), ' 오염 → ', p.cont); await fx({ t: 'pure', i: p.i, small: true }) }
  else if (m.t === 'card') {
    const c = m.c, d = card(c), a = ACT[c]; if (!p.hand.includes(c) || !a || whyNot(p, c)) return false
    const ans = m.a || []; p.was = p.cont; p.ap -= d.ap; spend(p, c); addCont(p, d.cont); say(T(p), ' ', N(c), ' 사용'); await fx({ t: 'cast', i: p.i, c })
    if (a.pre) a.pre(); if (a.late) ans.push([].concat(await io.choose(p, a.late())))
    await a.run(p, ans, c)
  } else return false
  await settle(p.i); return true
}

/* ── 진행 ── */
const HOLD = ['wall', 'block'] // 내 차례가 시작되면 끝나는 설치 효과
async function startTurn(p) {
  S.actor = p.i; p.now = p.next; p.next = {}; p.veil = false; p.boost = false
  S.eras.forEach(e => e.regions.forEach(r => { if (r.wall === p.i) r.wall = -1; if (r.block?.by === p.i) r.block = null }))
  S.snaps[S.round] = S.snaps[S.round] || []; S.snaps[S.round][S.turn] = Object.fromEntries(alive().map(e => [e.uid, clone({ open: e.open, face: e.face, regions: e.regions, ruler: e.ruler, stasis: e.stasis })]))
  if (p.lost && p.lost.st === 0) { p.lost.st = 1; p.ap = 0; say(T(p), ' 시간미아 · 차례를 쉼'); await fx({ t: 'rest', i: p.i }); return false }
  if (p.lost) { const e = eraOf(p.lost.at), to = nearestPast(e) || now22(); p.lost = null; p.era = to.uid; p.pos = -1; say(T(p), ' ', eraName(to), '(으)로 귀환'); await fx({ t: 'return', i: p.i, e: to.uid }) }
  p.ap = 3 - (p.now.rob ? 1 : 0); return true
}
function nextFirst() { // 22세기에 가장 가까운 시대 → 토큰 적은 사람 → 직전 순서
  const c = S.order.map(i => S.ps[i]).filter(p => !p.lost); if (!c.length) return S.first
  return c.map((p, o) => ({ p, d: dist(here(p), now22()), o: S.order.indexOf(p.i) })).sort((a, b) => a.d - b.d || a.p.tok - b.p.tok || a.o - b.o)[0].p.i
}
async function playGame(handlers, n, rounds = 8) {
  io = handlers; setupGame(n)
  for (S.round = 1; S.round <= rounds; S.round++) {
    if (S.round > 1) S.first = nextFirst(); S.order = after(S.first).map(p => p.i); S.robbed = []
    const hid = alive().filter(e => !e.open), e = hid.length ? pick(hid) : null; if (e) { layTiles(e); say(eraName(e), ' 공개') }
    say('차례: ', S.order.map(i => `{${i}}`).join(' ')); await fx({ t: 'round', r: S.round, e: e && e.uid, order: S.order })
    for (S.turn = 0; S.turn < 2 * n; S.turn++) {
      const p = S.ps[S.order[S.turn % n]]; if (!await startTurn(p)) continue
      if (io.turn) await io.turn(p); await trim(p)
      while (p.ap > 0) { const m = await io.act(p); if (m.t === 'end') break; await doAct(p, m) } p.ap = 0; p.now = {}
    }
    if (S.round < rounds) { S.ps.forEach(p => drawCards(p, 2)); say('모두 카드 2장을 뽑음') }
    S.eras.forEach(x => { if (x.stasis === S.round) x.stasis = 0 })
  }
  S.round = rounds; S.over = true; return score()
}

/* ── 결산 ── */
const colors = i => { const c = [0, 0, 0, 0, 0]; mine(i).forEach(o => c[cat(o.r.t)]++); return c }
const byEra = i => alive().map(e => e.regions.filter(r => r.owner === i).length)
const GOAL = {
  m_empire: p => ruled(p.i).length >= 2, m_pioneer: p => alive().slice(0, 3).some(e => e.ruler === p.i), m_five: p => colors(p.i).every(Boolean), m_envoy: p => byEra(p.i).filter(Boolean).length >= 4,
  m_iron: p => mine(p.i).filter(o => o.r.inf >= 6).length >= 2, m_calm: p => ruled(p.i).length > 0 && p.cont <= 2, m_capital: p => { const a = mine(p.i), h = a.filter(o => isNow(o.e)).length; return h >= 2 && a.length - h >= 3 }, m_focus: p => Math.max(...colors(p.i)) >= 3,
  p_border: p => byEra(p.i).filter(n => n >= 2).length >= 2, p_clean: p => mine(p.i).length >= 3 && p.cont <= 3, p_trade: p => colors(p.i).filter(Boolean).length >= 4, p_master: p => ruled(p.i).some(e => !isNow(e)),
  p_expert: p => Math.max(...colors(p.i)) >= 4, p_rich: p => mine(p.i).length >= 3 && p.tok >= 10, p_architect: p => S.revLog.includes(p.i), p_solid: p => mine(p.i).filter(o => o.r.inf >= 5).length >= 3
}
const family = i => CATS.map((_, c) => new Set(mine(i).filter(o => cat(o.r.t) === c).map(o => o.r.t)).size)
function score() {
  const most = f => { const v = S.ps.map(f), m = Math.max(...v); return v.map(x => m > 0 && x === m ? 3 : 0) }, a = most(p => mine(p.i).length), b = most(p => Math.max(...colors(p.i)))
  return S.ps.map(p => { const o = { i: p.i, regs: mine(p.i).length, eras: ruled(p.i).length * 5, mine: GOAL[p.mission](p) ? 8 : 0, pub: GOAL[S.pub](p) ? 5 : 0, fam: family(p.i).filter(n => n >= 3).length * 4, rev: (S.revLog[0] === p.i ? 5 : 0) + (S.revLog[1] === p.i ? 3 : 0), most: a[p.i] + b[p.i] }; o.sum = o.regs + o.eras + o.mine + o.pub + o.fam + o.rev + o.most; return o })
    .sort((x, y) => y.sum - x.sum || y.eras - x.eras || y.regs - x.regs)
}
const winners = s => s.filter(o => o.sum === s[0].sum && o.eras === s[0].eras && o.regs === s[0].regs)
