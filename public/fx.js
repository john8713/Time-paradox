// ── 그림 창고: art.js와 scenes.js가 내려받아지는 대로 채워진다 ──
const SEAT=['#35b8aa','#f0a040','#a681e6','#ec5f77'];
const pictures={},BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function art(n){
 n=String(n);let m;
 if(/^\d+$/.test(n))n='c'+n;
 else if(m=/^t(\d+)$/.exec(n))n='reg'+(m[1]%5*4+Math.floor(m[1]/5)%4);
 else if(m=/^e(\d+)$/.exec(n))n='mid'+m[1]%8+'_'+Number(m[1]>7);
 else if(m=/^branch(\d+)-(\d)$/.exec(n))n='mid'+(+m[1]+8)+'_'+m[2];
 return pictures[n]||BLANK+'#'+n
}
function artPack(pack){
 for(const n in pack){
  const b=atob(pack[n]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
  pictures[n]=URL.createObjectURL(new Blob([a],{type:'image/webp'}));
  if(n.startsWith('u_')||n==='room')document.documentElement.style.setProperty('--'+n,`url("${pictures[n]}")`)
 }
 document.querySelectorAll('img[src^="data:image/gif"]').forEach(i=>{const n=i.getAttribute('src').split('#')[1];if(n&&pictures[n])i.src=pictures[n]})
}
// 연출 — 사건 하나당 장면 하나. FX.play(사건목록)으로 재생한다.
const FX = (() => {
  const INK = '#0a1220', CREAM = '#f6e7c8'
  const yearText = y => y < 0 ? '기원전 ' + -Math.round(y) : '서기 ' + Math.round(y)
  const imgs = {}
  const img = n => imgs[n] || (imgs[n] = Object.assign(new Image(), { src: art(n) }))
  const LITE_ = matchMedia('(pointer: coarse)').matches
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  let speed = 1, root, stage, cv, g, dpr, W, H, tok, loop = null, last = 0
  const SKIP = {}
  const q = (s, e = stage) => e.querySelector(s)
  const el = (cls, html = '', st = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = st; return d }
  const put = (cls, html, st, to = stage) => to.appendChild(el(cls, html, st))
  const pic = (n, cls = '', st = '') => `<img class="${cls}" src="${art(n)}" alt="" style="${st}" draggable="false">`
  // 받침에 맞춘 조사: 일·삼은 받침이 있고 이·사는 없다
  
  let cur, prev
  const E = u => cur.es[u]
  const pos_ = u => cur.path.indexOf(u)
  const eraName = e => eraTitle(e), poster = e => posterKey(e)
  const YEAR = [-2500, 100, 750, 1300, 1650, 1850, 2000, 2150]
  const eraYear = e => { if (e.branch == null) return YEAR[e.id]; const i = pos_(e.id); let a = i, b = i; while (a > 0 && cur.path[a] > 7) a--; while (b < cur.path.length - 1 && cur.path[b] > 7) b++; const ya = YEAR[cur.path[a]] ?? -2500, yb = YEAR[cur.path[b]] ?? 2150; return ya + (yb - ya) * (i - a) / Math.max(1, b - a) }
  const isPast = (b, a) => pos_(b.id) < pos_(a.id)
  const now22 = () => E(7), alive = () => cur.path.map(E).filter(e => e.inPlay && !e.destroyed)
  const unK = k => { const [e, x] = k.split(':').map(Number); return { e: E(e), pos: x } }
  const card = c => { const d = CARD[c]; return { id: c, name: d.name, text: d.desc, type: TYPE[d.type] || 'spec' } }
  const CARD = {}; D.forEach(d => { CARD[d.key] ??= d })
  const TYPE = { 방해: 'jam', 특수: 'spec', '즉시 방어': 'inst', '사전 방어': 'set', 워프: 'warp', 시간대: 'warp', '미래 개변': 'rev' }
  const who = i => cur.ps[i].name === '나' ? '나' : cur.ps[i].name
  const COL = SEAT, LITE = ['#a8f0e6', '#ffdba8', '#dcc4ff', '#ffb8c0']
  // 한 시대를 화면 가득
  const scene = e => `<div class="scene">${pic(poster(e))}</div>`
  const pawn = (i, cls = '', st = '') => pic('pawn' + i, 'pawn ' + cls, st)

  // 시간 제어: 건너뛰면 모든 대기가 즉시 끊긴다
  const wait = ms => new Promise((ok, no) => { const t = tok; if (t.dead) return no(SKIP); const id = setTimeout(ok, ms / speed); t.kill.push(() => { clearTimeout(id); no(SKIP) }) })
  const go = (e, kf, ms, o = {}) => { const a = e.animate(kf, { duration: ms / speed, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both', ...o, delay: (o.delay || 0) / speed }); return a }
  const shake = (amt = 10, ms = 380) => { if (!calm) go(stage, Array.from({ length: 9 }, (_, i) => ({ transform: i === 8 ? 'none' : `translate(${(Math.random() - .5) * amt * 2 * (1 - i / 8)}px,${(Math.random() - .5) * amt * 2 * (1 - i / 8)}px)` })), ms, { easing: 'linear', fill: 'none' }) }
  const draw = f => { const t0 = performance.now(), t = tok; cancelAnimationFrame(loop); last = t0; const step = n => { if (t.dead) return; const dt = Math.min(50, n - last) / 1000 * speed; last = n; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); if (f((n - t0) / 1000 * speed, dt) !== false) loop = requestAnimationFrame(step) }; loop = requestAnimationFrame(step) }
  const still = () => { cancelAnimationFrame(loop); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height) }
  const size = () => { dpr = Math.min(LITE_ ? 1.25 : 2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr }
  const u = () => Math.min(innerWidth / 1280, innerHeight / 720) // 장면 기준 배율
  // 하단 표제: 인쇄된 표처럼
  const title = (big, small = '', c = '#ff7a5c') => { const o = q('.fx-title'); if (o) o.remove(); const t = put('fx-title', `<b style="--c:${c}">${big}</b>${small ? `<i>${small}</i>` : ''}`); go(t, [{ transform: 'translate(-50%,140%) rotate(-3deg)' }, { transform: 'translate(-50%,0) rotate(-1deg)' }], 420); return t }
  const stamp = (txt, c, st) => { const s = put('fx-stamp', txt, `--c:${c};${st}`); go(s, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(3) rotate(4deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-9deg)' }], 260, { easing: 'cubic-bezier(.6,0,1,1)' }); return s }

  // 종잇조각·톱니 입자
  function burst(n, x, y, cols, o = {}) {
    const list = Array.from({ length: calm ? n / 4 | 0 : n }, () => { const a = o.dir === undefined ? Math.random() * 6.283 : o.dir + (Math.random() - .5) * (o.arc || 1), v = (o.v || 420) * (.3 + Math.random()); return { x: x + (Math.random() - .5) * (o.w || 0), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), r: Math.random() * 6, w: (Math.random() - .5) * 12, s: (o.s || 9) * (.5 + Math.random()), c: cols[Math.random() * cols.length | 0], k: Math.random() < .25, life: (o.life || 1.6) * (.6 + Math.random() * .6) } })
    return dt => { g.save(); g.lineCap = 'round'; for (const p of list) { p.life -= dt; if (p.life <= 0) continue; p.vy += (o.g ?? 700) * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; const al = Math.min(1, p.life * 2.4); g.globalCompositeOperation = 'lighter'; const v = Math.min(.09, 44 / (Math.hypot(p.vx, p.vy) + 1)); g.globalAlpha = al * .22; g.strokeStyle = p.c; g.lineWidth = p.s * .7; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * v, p.y - p.vy * v); g.stroke(); g.globalAlpha = al; g.lineWidth = p.s * .2; g.stroke(); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(p.x, p.y, p.s * .2, 0, 7); g.fill() } g.restore() }
  }
  const BRASS = ['#f3cf7a', '#c8923a', CREAM, '#ff7a5c']


  const drop = (el, ms = 300) => go(el, [{ transform: 'translate(-50%,-50%) scale(3.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }], ms, { easing: 'cubic-bezier(.7,0,1,1)' })
  const rise = (el, ms = 420) => go(el, [{ transform: 'translate(-50%,-50%) scale(.8)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], ms)
  const side = (i, s) => { const e = put('fx-side ' + s, pawn(i)); go(e, [{ transform: `translateX(${s === 'l' ? -60 : 60}vw)` }, { transform: 'none' }], 380); return e }
  const spark = (n, x, y, c, o) => { const b = burst(n, x, y, c, o); draw((t, dt) => b(dt)) }
  const chains = async (as, st = '') => { for (const [k, a] of as.entries()) { const c = put('fx-chain', pic('p_chain') + pic('p_chain') + pic('p_chain') + pic('p_chain'), `transform:translate(-50%,-50%) rotate(${a}deg);${st}`); go(c, [{ clipPath: k % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 220, { easing: 'cubic-bezier(.7,0,1,1)' }); await wait(130); shake(5, 140) } }
  const TC = { jam: '#ff7a5c', spec: '#5fe0cc', inst: '#7fb4ff', set: '#a9c0e0', warp: '#6fd6ff', rev: '#e39af0' }
  const cardFace = c => `<div><div class="cback">${pic('medal0')}</div><div class="face">${playCard(c)}</div></div>`
  // 카드를 들어 보인다
  async function show(c, i, small) {
    const d = card(c), r = put('fx-rays', '', `--c:${TC[d.type] || '#c8923a'}`); go(r, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(30deg)' }], 1500)
    const f = put('fx-show', cardFace(c)); go(f, [{ transform: 'translate(-50%,-50%) translateY(80vh) rotate(14deg)' }, { transform: 'translate(-50%,-50%) rotate(-2deg)' }], 460); go(f.firstChild, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(180deg)' }], 520, { delay: 120 })
    if (i !== undefined) side(i, 'l'); await wait(420); title(d.name, d.text, TC[d.type]); await wait(small ? 750 : 1050); return [f, r]
  }
  // 번개: a에서 b로
  function lightning(ax, ay, bx, by, parts) {
    let bolt = null, seed = -1
    draw((t, dt) => {
      const k = t * 9 | 0
      if (t < .55) {
        if (k !== seed) { seed = k; bolt = Array.from({ length: 9 }, (_, n) => { const f = n / 8, z = n && n < 8 ? (n % 2 ? 1 : -1) * (26 + Math.random() * 34) * u() * 1.3 : 0, d = Math.hypot(bx - ax, by - ay); return [ax + (bx - ax) * f - (by - ay) / d * z, ay + (by - ay) * f + (bx - ax) / d * z] }) }
        const tip = Math.min(1, t * 7), pts = bolt.slice(0, Math.max(2, Math.ceil(bolt.length * tip))), w = 15 * u() + 5
        for (const [c, e] of [['rgba(255,120,40,.35)', 16], ['#ff9a3c', 0], ['#fff2c8', -w * .4]]) { g.beginPath(); pts.forEach(([x, y], n) => g.lineTo(x - (w + e) * .5 * (1 - n / 11), y - (w + e) * (1 - n / 11))); [...pts].reverse().forEach(([x, y], n) => { const j = pts.length - 1 - n; g.lineTo(x + (w + e) * .5 * (1 - j / 11), y + (w + e) * (1 - j / 11)) }); g.closePath(); g.fillStyle = c; g.fill() }
      }
      if (t > .14) parts(dt)
    })
  }
  const tileBig = (k, n) => { const { e, pos } = unK(k); const p = put('fx-tile', pic(pos < 6 ? 'reg' + placeId(e.tiles[pos]) : midKey(e)) + (n === undefined ? '' : `<b class="big">${n}</b>`)); rise(p); return p }
  const placeOf = k => { const { e, pos } = unK(k); return eraName(e) + ' ' + (pos > 5 ? '중앙' : place(e.tiles[pos])) }
  const smoke = (x, y, dir = -1) => { const l = Array.from({ length: calm ? 10 : 34 }, () => ({ x: x + (Math.random() - .5) * 160, y: y + (Math.random() - .5) * 60, r: 14 + Math.random() * 40, v: 40 + Math.random() * 120, c: ['#c08af0', '#54246e', '#a878c8', '#33125a'][Math.random() * 4 | 0], d: Math.random() * .4 })); draw((t, dt) => l.forEach(p => { if (t < p.d) return; p.y += p.v * dir * dt; const a = Math.max(0, 1 - (t - p.d) / 1.4); if (!a) return; const X = p.x + Math.sin(t * 3 + p.r) * 12, R = p.r * 1.9 * (.6 + (1 - a) * .9), q = g.createRadialGradient(X, p.y, 0, X, p.y, R); q.addColorStop(0, p.c); q.addColorStop(1, p.c + '00'); g.globalAlpha = a * .8; g.fillStyle = q; g.beginPath(); g.arc(X, p.y, R, 0, 7); g.fill(); g.globalAlpha = 1 })) }
  const pan = (l, cls = '') => put('fx-pan ' + cls, l.map(e => `<div class="${e.tiles.length ? '' : 'hid'}">${pic(poster(e), 'old')}${pic(poster(e), 'new')}<span>${eraName(e)}</span></div>`).join(''), `--n:${l.length};--m:${Math.ceil(l.length / 2)}`)
  const boardBig = e => { const f = put('fx-full dim', scene(e)); go(f, [{ opacity: 0 }, { opacity: 1 }], 240); return put('fx-hex', board(e, { ps: cur.ps }), '', f) }

  const SC = {
    // 라운드 시작과 시대 공개: 닫힌 셔터가 열린다
    async round({ r, e, order }) {
      if (e) { const x = E(e), f = put('fx-poster', pic(poster(x)) + '<i class="sh a"></i><i class="sh b"></i>'); rise(f); title(`${r}라운드`, '시간선이 열립니다', '#ffd890'); await wait(620); shake(5, 200); go(q('.a', f), [{ transform: 'none' }, { transform: 'translateX(-101%)' }], 620, { easing: 'cubic-bezier(.7,0,.3,1)' }); go(q('.b', f), [{ transform: 'none' }, { transform: 'translateX(101%)' }], 620, { easing: 'cubic-bezier(.7,0,.3,1)' }); await wait(420); title(eraName(x) + ' 공개', `차례 ${order.map(who).join(' → ')}`, '#6fd6e8'); await wait(1150) }
      else { const b = put('fx-who mid', order.map(i => pawn(i)).join('')); go(b, [{ transform: 'translate(-50%,70vh)' }, { transform: 'translate(-50%,0)' }], 480); title(`${r}라운드`, `차례 ${order.map(who).join(' → ')}`, '#ffd890'); await wait(1300) }
    },
    async open({ e }) { const x = E(e), f = put('fx-poster', pic(poster(x)) + '<i class="sh a"></i><i class="sh b"></i>'); rise(f); await wait(500); go(q('.a', f), [{ transform: 'none' }, { transform: 'translateX(-101%)' }], 560); go(q('.b', f), [{ transform: 'none' }, { transform: 'translateX(101%)' }], 560); title(eraName(x) + ' 공개', '역사가 앞당겨집니다', '#e39af0'); await wait(1300) },
    async cast({ i, c }) { await show(c, i) },

    // 방해: 영향력 공격
    async hit({ i, k, was, now, c }) {
      const p = tileBig(k, was); side(i, 'l'); await wait(420); const b = p.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * .55, l = q('.fx-side.l').getBoundingClientRect()
      go(q('.fx-side.l .pawn'), [{ transform: 'none' }, { transform: 'translateX(-8%) rotate(-9deg)', offset: .5 }, { transform: 'translateX(16%) rotate(12deg)' }], 380); await wait(240)
      lightning(l.left + l.width * .8, l.top + l.height * .4, x, y, burst(50, x, y, [CREAM, '#ffd24a', '#ff7a5c', '#8a5a3a'], { v: 520 })); await wait(140); shake(14, 420)
      go(q('img', p), [{ transform: 'none' }, { transform: 'translate(-4%,3%) rotate(-5deg)', offset: .3 }, { transform: 'translate(3%,-2%) rotate(3deg)', offset: .6 }, { transform: 'none' }], 460); const n = q('.big', p); go(n, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) skewX(28deg) scale(1.3)', offset: .4 }, { transform: 'translate(-50%,-50%) rotate(-5deg)' }], 440, { easing: 'steps(6)' }); await wait(230)
      n.textContent = now; n.classList.add('hurt'); if (was > now) stamp('−' + (was - now), '#ff7a5c', 'left:69%;top:24%'); if (!now) go(q('img', p), [{ filter: 'none' }, { filter: 'grayscale(1) brightness(.7)' }], 300); title(card(c).name, now ? `${placeOf(k)} 영향력 ${was} → ${now}` : `${placeOf(k)} 중립이 됩니다`); await wait(1100)
    },
    // 방해: 사람에게 거는 효과
    async curse({ i, v, c, kind, n, lost }) {
      const t = put('fx-mid', pawn(v)); rise(t, 340); await wait(320); const b = t.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * .5, d = card(c)
      let msg = `${who(v)} · ` + { lock: '다음 차례에 시대를 넘을 수 없습니다', jail: '다음 차례에 타일을 옮길 수 없습니다', freeze: '다음 차례에 토큰을 얻을 수 없습니다', rob: '다음 차례 행동력 −1', plunder: `토큰 ${n}개를 빼앗김`, forget: '카드 1장을 잃음', trans: `시간오염 +${n}`, bomb: '시간오염 +3' }[kind]
      if (kind === 'lock') { await chains([32, -32]); const s = put('fx-ic low', pic('p_lock')); drop(s); await wait(280); shake(14); spark(34, x, y, BRASS) }
      if (kind === 'jail') { const s = put('fx-ic xl', pic('p_cage')); go(s, [{ transform: 'translate(-50%,-170%)' }, { transform: 'translate(-50%,-50%)' }], 320, { easing: 'cubic-bezier(.7,0,1,1)' }); await wait(320); shake(18); spark(30, x, b.bottom, ['#8a96b4', CREAM, '#4a5578'], { up: 200 }) }
      if (kind === 'freeze') { const s = put('fx-ic xl', pic('p_ice')); go(s, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], 520); go(q('.pawn', t), [{ filter: 'none' }, { filter: 'hue-rotate(20deg) saturate(.4) brightness(1.1)' }], 500); spark(40, x, y, ['#d8f4ff', '#8fc8e8', '#fff'], { g: 200 }); await wait(420) }
      if (kind === 'rob') { const s = put('fx-ic', pic('p_hourglass')); go(s, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) rotate(180deg) scale(1.2)', offset: .5 }, { transform: 'translate(-90vw,-50%) rotate(540deg) scale(.4)' }], 900, { easing: 'ease-in' }); await wait(640); stamp('−1 AP', '#ff7a5c', 'left:62%;top:26%') }
      if (kind === 'plunder') { side(i, 'l'); await wait(260); const l = q('.fx-side.l').getBoundingClientRect(); for (let m = 0; m < Math.max(1, n); m++) { const s = put('fx-coinfly', pic('p_coin'), `left:${x}px;top:${y}px`); go(s, [{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: `translate(${(l.left + l.width / 2 - x) / 2}px,-30vh) rotate(200deg)`, offset: .5 }, { transform: `translate(${l.left + l.width / 2 - x}px,${l.top + l.height * .5 - y}px) scale(.6) rotate(420deg)` }], 620, { delay: m * 130, easing: 'ease-in-out' }) } go(q('.pawn', t), [{ transform: 'none' }, { transform: 'rotate(8deg)', offset: .3 }, { transform: 'rotate(-6deg)', offset: .6 }, { transform: 'none' }], 600); await wait(700) }
      if (kind === 'forget') { const s = put('fx-ic', pic('p_cards3')); rise(s, 260); await wait(420); go(s, [{ clipPath: 'inset(0)', filter: 'none' }, { clipPath: 'inset(0)', filter: 'sepia(1) brightness(.6)', offset: .4 }, { clipPath: 'inset(0 0 100% 0)', filter: 'brightness(.2)' }], 800, { easing: 'linear' }); spark(46, x, y, ['#ffb43a', '#e8522f', '#4a2a2a'], { up: 260, g: 100 }); await wait(560) }
      if (kind === 'trans' || kind === 'bomb') { if (kind === 'bomb') { const s = put('fx-ic', pic('p_bomb')); drop(s, 260); await wait(260); s.remove(); shake(20, 420) } else { side(i, 'l'); await wait(200) } smoke(x, b.bottom - 30); go(q('.pawn', t), [{ filter: 'none' }, { filter: 'hue-rotate(60deg) saturate(1.5) brightness(.8)', offset: .5 }, { filter: 'none' }], 1300); await wait(240); stamp('+' + n || 3, '#c08af0', 'left:64%;top:26%'); if (kind === 'bomb') q('.fx-stamp').textContent = '+3' }
      title(d.name, msg); await wait(1150)
    },
    async block({ i, k }) { const p = tileBig(k); await wait(260); await chains([18, -18], 'top:46%'); const s = put('fx-ic', pic('p_lock')); drop(s); await wait(290); shake(14); const b = p.getBoundingClientRect(); spark(34, b.left + b.width / 2, b.top + b.height / 2, BRASS); title('공간 봉쇄', `${placeOf(k)}에 ${who(i)} 말고는 들어올 수 없습니다`, '#ff7a5c'); await wait(1200) },

    // 방어
    async guard({ i, c, k, n, set }) {
      const d = card(c), f = put('fx-show l', cardFace(c)); f.firstChild.style.transform = 'rotateY(180deg)'; go(f, [{ transform: 'translate(-50%,-50%) translateX(-70vw) rotate(-20deg)' }, { transform: 'translate(-50%,-50%) rotate(-4deg)' }], 380)
      if (k) { const t = tileBig(k); t.classList.add('rt') } else { const t = put('fx-mid rt', pawn(i)); rise(t, 300) } await wait(380)
      const s = put('fx-shield rt', pic('p_shield')); drop(s); await wait(290); shake(14); const b = s.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, p = burst(44, x, y, BRASS)
      draw((t, dt) => { p(dt); if (t < .5) { g.strokeStyle = '#8fe0cf'; g.lineWidth = 16 * (1 - t * 2); g.beginPath(); g.arc(x, y, 60 + t * W * .7, 0, 7); g.stroke() } })
      const m = { fort: set ? '이 지역은 방해 카드에 당하지 않습니다' : '요새가 방해 카드를 막았습니다', keeper: set ? '다음 영향력 감소를 한 번 막습니다' : '보존 장치가 영향력을 지켰습니다', veil: set ? '다음 차례까지 시간오염이 오르지 않습니다' : '보호막이 오염을 막았습니다', reinforce: `토큰 ${n}개를 더 투자`, resist: '기존 영향력 +5', retract: `토큰 ${n}개를 돌려받음` }[c] || d.text
      title(d.name, `${who(i)} · ${m}`, '#7fb4ff'); await wait(1150)
    },

    // 타임워프
    async tunnel(i, from, x, back) {
      const a0 = E(from), b0 = E(x), cx = W / 2, cy = H * .46, dir = isPast(b0, a0) ? -1 : 1, v = img('void'), ring = img('portal'), big = Math.hypot(W, H)
      const L = alive(), fly = Array.from({ length: LITE_ ? 6 : 9 }, (_, k) => ({ z: .3 + k * .34, a: k * 2.4, n: poster(L[k % L.length]), s: Math.random() - .5 })), st = Array.from({ length: calm ? 30 : LITE_ ? 60 : 130 }, () => ({ a: Math.random() * 6.283, z: Math.random(), w: Math.random() }))
      draw(t => {
        const T = t * (.55 + t * .22); g.fillStyle = '#050b18'; g.fillRect(0, 0, W, H); if (v.naturalWidth) { g.save(); g.globalAlpha = .55; g.translate(cx, cy); g.rotate(T * .7 * dir); g.drawImage(v, -big * .72, -big * .72, big * 1.44, big * 1.44); g.restore() } const f = ((T * dir) % 1 + 1) % 1
        for (let k = 0; k < 4; k++) { const e = k + f, sc = big * .32 * Math.pow(2, e), al = Math.min(1, e * .9) * Math.min(1, Math.max(0, 4 - e)); g.save(); g.globalAlpha = al * .5; g.globalCompositeOperation = k === 1 || k === 2 ? 'lighter' : 'source-over'; g.translate(cx, cy); g.rotate(T * 1.1 * dir + k * 1.3); if (ring.naturalWidth) g.drawImage(ring, -sc / 2, -sc / 2, sc, sc); g.restore() }
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'
        for (const p of st) { const z = ((p.z - T * .8 * dir) % 1 + 1) % 1, r = big * .06 / (z + .05), r2 = big * .06 / (z + .05 + .02 + t * .012); g.strokeStyle = p.w > .6 ? '#ffd890' : '#9fdcff'; g.globalAlpha = (1 - z) * .8; g.lineWidth = 1 + (1 - z) * 2.4; g.beginPath(); g.moveTo(cx + Math.cos(p.a + T) * r, cy + Math.sin(p.a + T) * r); g.lineTo(cx + Math.cos(p.a + T - .02) * r2, cy + Math.sin(p.a + T - .02) * r2); g.stroke() }
        g.restore()
        fly.map(f => ({ f, z: (((f.z - T * .9 * dir) % 3.1) + 3.1) % 3.1 })).sort((a, b) => b.z - a.z).forEach(({ f, z }) => {
          if (z < .1 || z > 2.9) return; const p = .3 / z, a = f.a + T * .8, d = big * .36 * p + 30, im = img(f.n); if (!im.complete || !im.naturalWidth) return
          const w = Math.min(W, 1000) * .4 * p, h = w * im.naturalHeight / im.naturalWidth
          g.save(); g.globalAlpha = Math.min(1, (2.9 - z) * 1.6) * Math.min(1, (z - .1) * 7); g.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8); g.rotate(f.s * 1.4 + T * f.s * 2); if (!LITE_) { g.shadowColor = '#ffb347'; g.shadowBlur = 24 * p } g.fillStyle = '#c98f3c'; g.fillRect(-w / 2 - w * .025, -h / 2 - w * .025, w * 1.05, h + w * .05); g.shadowBlur = 0; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore()
        })
        const gl = g.createRadialGradient(cx, cy, 0, cx, cy, big * .3); gl.addColorStop(0, 'rgba(255,230,180,.62)'); gl.addColorStop(.12, 'rgba(255,190,100,.26)'); gl.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H)
      })
      const p = put('fx-fall', pawn(i)); go(p, [{ transform: 'translate(-50%,-50%) scale(.2) rotate(-200deg)' }, { transform: 'translate(-50%,-50%) scale(1) rotate(-20deg)', offset: .25 }, { transform: 'translate(-54%,-46%) scale(.9) rotate(24deg)', offset: .5 }, { transform: 'translate(-46%,-54%) scale(1) rotate(-14deg)', offset: .75 }, { transform: 'translate(-50%,-50%) scale(.95) rotate(10deg)' }], 2100, { easing: 'ease-in-out' })
      const y = put('fx-year', '<b></b>'), yb = q('b', y), Y0 = eraYear(a0), Y1 = eraYear(b0), ms = back ? 1300 : 1900, t0 = performance.now(), t = tok
      const tick = () => { if (t.dead || !y.isConnected) return; const f = Math.min(1, (performance.now() - t0) * speed / ms), e = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; yb.textContent = yearText(Y0 + (Y1 - Y0) * (back ? e * .8 : e)); if (f < 1) requestAnimationFrame(tick) }; tick()
      await wait(ms + 60); return p
    },
    async depart(i, e, forced) {
      const f = put('fx-full', scene(e) + pawn(i)); go(f, [{ opacity: 0 }, { opacity: 1 }], 200); title(forced ? '강제 추방' : '타임워프', `${who(i)} · ${eraName(e)} 출발`, forced ? '#ff7a5c' : '#6fd6e8'); await wait(260)
      const o = put('fx-portal', pic('portal'), '', f); f.insertBefore(o, q('.pawn', f)); go(o, [{ transform: 'translate(-50%,-50%) scale(0) rotate(0)' }, { transform: 'translate(-50%,-50%) scale(1) rotate(-240deg)' }], 520); go(q('img', o), [{ transform: 'rotate(0)' }, { transform: 'rotate(-720deg)' }], 2000, { easing: 'linear' })
      await wait(440); go(q('.pawn', f), [{ transform: 'translateX(-50%)' }, { transform: 'translate(-50%,-26%) rotate(-30deg) scale(1.08)', offset: .35 }, { transform: 'translate(-50%,-30%) rotate(-540deg) scale(0)' }], 620, { easing: 'ease-in' })
      await wait(480); go(o, [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(9)' }], 380, { easing: 'cubic-bezier(.7,0,1,1)' }); await wait(330); f.remove()
    },
    async warp({ i, from, to, cont, forced }) {
      await SC.depart(i, E(from), forced); const p = await SC.tunnel(i, from, to), e = E(to)
      const f = put('fx-full', scene(e)); go(f, [{ clipPath: 'circle(0% at 50% 46%)' }, { clipPath: 'circle(120% at 50% 46%)' }], 500, { easing: 'cubic-bezier(.6,0,.4,1)' }); stage.append(q('.fx-year')); go(p, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) scale(.1)', opacity: 0 }], 280); await wait(420); still(); p.remove()
      const l = SC.enter(f, e, i); await wait(560); l.style.visibility = ''; go(l, [{ transform: 'translate(-50%,-110vh) rotate(-24deg)' }, { transform: 'translate(-50%,0)', offset: .55, easing: 'ease-out' }, { transform: 'translate(-50%,0) scale(1.16,.82)', offset: .66 }, { transform: 'translate(-50%,-5%) scale(.95,1.06)', offset: .82 }, { transform: 'translate(-50%,0)' }], 700, { easing: 'cubic-bezier(.5,0,1,1)' })
      await wait(400); shake(9, 240); const b = l.getBoundingClientRect(); spark(28, b.left + b.width / 2, b.bottom, ['#ecd3a0', '#c79a62', CREAM], { v: 300, up: 120, w: 90, life: .9 }); title(eraName(e), forced ? `${who(i)} 추방됨` : `${who(i)} 도착 · 시간오염 ${cont}`, '#6fd6e8'); await wait(1000)
    },
    // 시대 안으로: 육각타일이 한 장씩 맞춰지고 말은 중앙에 내려선다
    enter(f, e, i) {
      go(q('.scene', f), [{ filter: 'none' }, { filter: 'brightness(.5) saturate(.75)' }], 400); const y = q('.fx-year'); if (y) go(y, [{ opacity: 1 }, { opacity: 0 }], 240, { delay: 260 })
      const h = put('fx-hex', board(e, { ps: cur.ps }), '', f); h.querySelectorAll('.hx').forEach(t => go(t, [{ transform: 'translateY(60vh) scale(.6)', opacity: 0 }, { transform: 'translateY(-9%)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], 420, { delay: +t.style.getPropertyValue('--o') * 55 }))
      const p = q(`.hp[src*="pawn${i}."]`, h) || q('.core', h).appendChild(el('', pawn(i, 'hp', 'left:50%;bottom:29%'))).firstChild; p.style.visibility = 'hidden'; return p
    },
    async exile(ev) { await SC.warp({ ...ev, forced: true }) },

    // 시대 지배
    async rule({ i, e, first, plus, cont }) {
      const x = E(e), f = put('fx-full', scene(x)); go(f, [{ opacity: 0 }, { opacity: 1 }], 240); const l = put('fx-land', pawn(i), '', f); go(l, [{ transform: 'translate(-50%,60vh)' }, { transform: 'translate(-50%,0)' }], 460); const fl = put('fx-flag2', pic('p_flag' + i), '', f); go(fl, [{ transform: 'translateY(-120vh)' }, { transform: 'none' }], 420, { delay: 260, easing: 'cubic-bezier(.6,0,1,1)' }); await wait(640); shake(10, 240)
      const k = put('fx-crown', pic('p_crown'), '', f); go(k, [{ transform: 'translate(-50%,-90vh) rotate(-40deg)' }, { transform: 'translate(-50%,0)', offset: .7 }, { transform: 'translate(-50%,-14%)', offset: .84 }, { transform: 'translate(-50%,0)' }], 620, { easing: 'ease-in' }); await wait(430); const b = k.getBoundingClientRect(); spark(70, b.left + b.width / 2, b.top + b.height / 2, [COL[i], LITE[i], ...BRASS], { v: 560, up: 160, life: 2.2 })
      title('시대 지배', `${who(i)} · ${eraName(x)}${first ? ` · 최초 지배! · 시간오염 +${plus} (${cont})` : ''}`, COL[i]); await wait(1500)
    },

    // 시간 개변: 색의 물결이 지배한 시대에서 미래로 번진다
    async revise({ i, c, e }) {
      const l = alive(), p = pan(l), cells = [...p.children], s = l.findIndex(x => x.id === e); go(p, [{ transform: 'translate(-50%,-50%) scale(1.14)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], 380)
      cells.forEach((x, k) => { if (k < s) x.classList.add('idle'); else q('.new', x).style.clipPath = 'inset(0 100% 0 0)' }); title('시간 개변', `${who(i)} · ${eraName(l[Math.max(0, s)])}에서 미래를 고쳐 씁니다`, COL[i]); await wait(420)
      const pw = put('fx-plant', pawn(i), '', cells[s]); go(pw, [{ transform: 'translate(-50%,-160%)' }, { transform: 'translate(-50%,0)' }], 320, { easing: 'cubic-bezier(.5,0,1,1)' }); await wait(330); shake(9, 220); const wave = []
      draw((t, dt) => { for (const w of wave) { w.t += dt * 2.6; if (w.t > 1.15) continue; const X = w.r.left + w.r.width * Math.min(1, w.t); g.globalAlpha = Math.min(1, (1.15 - w.t) * 4); for (const [o, c, wd] of [[-10, COL[i], 30], [4, LITE[i], 16], [12, CREAM, 6]]) { g.fillStyle = c; g.beginPath(); for (let k = 0; k <= 12; k++) g.lineTo(X + o + Math.sin(k * 1.7 + w.t * 14) * 9 + (k % 2 ? 6 : -3), w.r.top + w.r.height * k / 12); for (let k = 12; k >= 0; k--) g.lineTo(X + o - wd * u() * 1.2 - Math.sin(k * 2.1 + w.t * 9) * 8, w.r.top + w.r.height * k / 12); g.fill() } g.globalAlpha = 1 } })
      for (let k = s; k < l.length; k++) { wave.push({ t: 0, r: cells[k].getBoundingClientRect() }); go(q('.new', cells[k]), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 380, { easing: 'linear' }); go(cells[k], [{ transform: 'none' }, { transform: 'translateY(-4%) scale(1.05)', offset: .5 }, { transform: 'none' }], 440); await wait(190) }
      await wait(260); go(p, [{ filter: 'none' }, { filter: 'brightness(.35)' }], 300); await show(c, undefined, true); await wait(350)
    },
    async norev({ i, two }) { two.forEach((c, k) => { const f = put('fx-ic', pic('c' + c), `left:${k ? 64 : 36}%`); go(f, [{ transform: 'translate(-50%,-50%) rotateY(90deg)' }, { transform: 'translate(-50%,-50%)' }], 340); go(f, [{ filter: 'none' }, { filter: 'grayscale(1) brightness(.6)' }], 400, { delay: 700 }) }); title('개변 불발', `${who(i)} · 적용할 수 있는 미래가 없습니다`, '#b99ae8'); await wait(1700) },
    async split({ add }) { add.forEach((a, k) => { const x = E(a), f = put('fx-poster half', pic(poster(x)) + `<span>${eraName(x)}</span>`, `left:${add.length > 1 ? (k ? 72 : 28) : 50}%`); go(f, [{ transform: `translate(-50%,-50%) translateX(${add.length > 1 ? (k ? -22 : 22) : 0}vw) scaleX(.02)` }, { transform: 'translate(-50%,-50%)' }], 760, { delay: 200 }) }); await wait(260); shake(12, 400); const b = burst(60, W / 2, H * .44, ['#e8a0d0', '#e39af0', ...BRASS], { v: 620 }); draw((t, dt) => { b(dt); if (t < .5) { g.fillStyle = CREAM; const w = 10 * (1 - t * 2); g.beginPath(); for (let k = 0; k <= 10; k++) g.lineTo(W / 2 + (k % 2 ? 22 : -18) - w, H * k / 10); for (let k = 10; k >= 0; k--) g.lineTo(W / 2 + (k % 2 ? 22 : -18) + w, H * k / 10); g.fill() } }); title('분열', add.map(a => eraName(E(a))).join(' · ') + ' 시간선에 추가', '#e39af0'); await wait(1900) },
    async protect({ e }) { const f = put('fx-poster', pic(poster(E(e)))); rise(f); await wait(380); const s = put('fx-shield', pic('p_shield')); drop(s); await wait(290); shake(10); spark(40, W / 2, H * .46, BRASS); title('예정된 분기', `${eraName(E(e))} · 게임 끝까지 보호`, '#6fe0cc'); await wait(1300) },
    async stasis({ e }) { const f = put('fx-poster', pic(poster(E(e)))); rise(f); await wait(380); go(f, [{ filter: 'none' }, { filter: 'saturate(.3) brightness(1.1) hue-rotate(160deg)' }], 700); const s = put('fx-ic xl', pic('p_ice')); go(s, [{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: .95 }], 620); spark(50, W / 2, H * .44, ['#d8f4ff', '#8fc8e8', '#fff'], { g: 160 }); title('역사의 정체', `${eraName(E(e))} · 다음 라운드 끝까지 멈춤`, '#7fb4ff'); await wait(1600) },
    async restore({ e }) { const x = E(e), f = put('fx-poster', pic(poster(x))); rise(f); go(q('img', f), [{ filter: 'sepia(1) brightness(.7)', transform: 'scale(1.3)' }, { filter: 'none', transform: 'none' }], 1500); const y = put('fx-ic', pic('p_clock')); go(y, [{ transform: 'translate(-50%,-50%) rotate(0)' }, { transform: 'translate(-50%,-50%) rotate(-1080deg)', offset: .8 }, { transform: 'translate(-50%,-50%) rotate(-1080deg) scale(0)' }], 1500, { easing: 'ease-in-out' }); title('역사의 복원', `${eraName(x)} · 한 라운드 전으로`, '#e39af0'); await wait(1900) },
    async retile({ e, ks, own }) { const h = boardBig(E(e)); await wait(260); ks.forEach((k, n) => { const t = q(`[data-k="${k}"]`, h); if (t) go(t, [{ transform: 'rotateX(0) translateY(0)' }, { transform: 'rotateX(90deg) translateY(-30%)', offset: .5 }, { transform: 'none' }], 620, { delay: n * 90 }) }); await wait(ks.length * 90 + 300); shake(8, 240); title(eraName(E(e)), own != null ? `지역 ${ks.length}곳이 ${who(own)}의 지역이 되었습니다` : `지역 ${ks.length}곳이 바뀌었습니다`, '#e39af0'); await wait(1200) },
    async neutral({ e, ks }) { const h = boardBig(E(e)); await wait(300); for (const k of ks) { const t = q(`[data-k="${k}"]`, h); if (!t) continue; const b = t.getBoundingClientRect(); go(t, [{ filter: 'none' }, { filter: 'brightness(2) grayscale(1)', offset: .3 }, { filter: 'grayscale(.8)' }], 700); spark(26, b.left + b.width / 2, b.top + b.height * .6, ['#5a2f6a', '#c8a8ea', CREAM], { up: 160 }); shake(6, 160); await wait(300) } title(eraName(E(e)), ks.length ? `지역 ${ks.length}곳이 중립이 되었습니다` : '청색 지역이 없습니다', '#e39af0'); await wait(1200) },
    async butterfly({ ks }) { const f = put('fx-ic', pic('p_butterfly')); go(f, [{ transform: 'translate(-90vw,-20%) rotate(-20deg) scale(.6)' }, { transform: 'translate(-50%,-50%) rotate(6deg)', offset: .5 }, { transform: 'translate(70vw,-90%) rotate(20deg) scale(.5)' }], 1700, { easing: 'ease-in-out' }); for (const k of ks) { await wait(1500 / ks.length); const c = k; void c; spark(26, W * Math.random(), H * (.2 + Math.random() * .4), ['#e8842f', '#7b57ab', '#ffe08a'], { g: 80 }) } title('나비효과', ks.map(placeOf).slice(0, 4).join(', ') + ' 흔들림', '#e39af0'); await wait(1300) },
    async gift() { const f = put('fx-full', scene(now22())); go(f, [{ opacity: 0 }, { opacity: 1 }], 240); const s = put('fx-ic', pic('p_gift')); go(s, [{ transform: 'translate(-50%,-120vh) rotate(-20deg)' }, { transform: 'translate(-50%,-50%)', offset: .6 }, { transform: 'translate(-50%,-50%) scale(1.15,.84)', offset: .75 }, { transform: 'translate(-50%,-50%)' }], 760, { easing: 'ease-in' }); await wait(480); shake(8, 220); spark(50, W / 2, H * .5, BRASS, { up: 200 }); title('내일의 유산', '22세기에 가장 먼저 워프하면 토큰 3개', '#ffc46a'); await wait(1300) },
    async flow({ who: who_, from, to }) { const f = put('fx-full', scene(E(from))); go(f, [{ opacity: 0 }, { opacity: 1 }], 200); const w = put('fx-who', who_.map(i => pawn(i)).join(''), '', f); await wait(420); go(w, [{ transform: 'translate(-50%,0)' }, { transform: 'translate(-50%,-10%) rotate(-10deg)', offset: .3 }, { transform: 'translate(-160vw,-20%) rotate(-60deg)' }], 1000, { easing: 'ease-in' }); draw(t => { g.save(); g.globalCompositeOperation = 'lighter'; const x0 = W * 1.15 - t * W * 1.7; for (let k = 0; k < 46; k++) { const y = H * (.18 + k * .0165), h = (k * 37 % 11) / 11; g.strokeStyle = ['#2f8fd8', '#5fd8ff', '#bfefff', '#ffcf80'][k % 7 === 0 ? 3 : k % 3]; g.globalAlpha = .28 + h * .4; g.lineWidth = 1.5 + h * 9; g.beginPath(); const xs = x0 + h * W * .35; for (let n = 0; n <= 26; n++) { const x = xs + (W * 1.2) * n / 26; g.lineTo(x, y + Math.sin(n * .5 + t * 7 + k * .35) * 26 * (1 - n / 40)) } g.stroke() } g.restore() }); await wait(900); still(); const n = put('fx-full', scene(E(to))); go(n, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0)' }], 420); title('시간의 역류', `${who_.map(who).join(', ')} → ${eraName(E(to))}`, '#7fb4ff'); await wait(1200) },
    // 대격변: 시대가 카드처럼 뒤집혀 분기 문명으로 바뀐다
    async cataclysm({ was }) {
      const p = put('fx-pan', was.map(x => { const e = E(x.id); return `<div class="flipc"><div>${pic(poster(x))}${pic(poster(e), 'bk')}</div><span>${eraName(x)}</span></div>` }).join(''), `--n:${Math.max(3, was.length)};--m:${Math.max(2, Math.ceil(was.length / 2))}`); rise(p); title('대격변', '미래가 다른 문명으로 뒤집힙니다', '#e39af0'); await wait(620); const a = burst(90, W / 2, H * .45, ['#e8a0d0', '#e39af0', CREAM, '#ffd24a'], { v: 700, life: 2.2 }); draw((t, dt) => a(dt)); shake(20, 900)
      for (const [k, c] of [...p.children].entries()) { go(c.firstChild, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg) scale(1.16)', offset: .5 }, { transform: 'rotateY(180deg)' }], 640); setTimeout(() => { const s = c.querySelector('span'); if (s) s.textContent = eraName(E(was[k].id)) }, 320 / speed); await wait(200) } await wait(1500)
    },
    async collapse({ e }) {
      const X = E(e), vo = put('fx-poster tall', pic('void')), f = put('fx-poster tall', pic(poster(X))); go(f, [{ opacity: 0 }, { opacity: 1 }], 260)
      title('파괴', `${eraName(X)}의 시간이 무너집니다`); const im = img(poster(X)); await (im.decode ? im.decode().catch(() => { }) : 0); await wait(620)
      const b = f.getBoundingClientRect(), ox = b.left + b.width * .55, oy = b.top + b.height * .42, cr = Array.from({ length: 13 }, (_, k) => { let a = k * .4833 + Math.random() * .25, p = [[ox, oy]], r = 0; while (r < b.height) { r += 22 + Math.random() * 44; a += (Math.random() - .5) * .42; p.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]) } return p })
      draw(t => { g.save(); g.beginPath(); g.rect(b.left, b.top, b.width, b.height); g.clip(); const st = t < .35 ? .22 : t < .7 ? .5 : 1; for (const [c, w] of [[INK, 7], ['#ffcf80', 2.4]]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; for (const p of cr) { g.beginPath(); p.slice(0, Math.max(2, p.length * st | 0)).forEach(q => g.lineTo(...q)); g.stroke() } } g.restore() })
      for (const a of [5, 9, 16]) { shake(a, 240); await wait(340) }
      const nx = 6, ny = 10, pt = []; for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++) pt.push([(k + (k && k < nx ? (Math.random() - .5) * .7 : 0)) / nx, (j + (j && j < ny ? (Math.random() - .5) * .7 : 0)) / ny])
      const sh = []; for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const a = j * (nx + 1) + k, c = a + nx + 1; for (const t of [[a, a + 1, c], [a + 1, c + 1, c]]) { const v = t.map(n => pt[n]), mx = (v[0][0] + v[1][0] + v[2][0]) / 3, my = (v[0][1] + v[1][1] + v[2][1]) / 3, dx = (mx - .55) * b.width, dy = (my - .42) * b.height, d = Math.hypot(dx, dy) + 20; sh.push({ v, mx, my, x: b.left + mx * b.width, y: b.top + my * b.height, vx: dx / d * (260 + Math.random() * 420), vy: dy / d * (260 + Math.random() * 420), r: 0, w: (Math.random() - .5) * 9, d }) } }
      f.style.visibility = 'hidden'; q('.fx-title').remove(); shake(22, 520); const cx = b.left + b.width / 2, cy = b.top + b.height * .46
      draw((t, dt) => { let live = 0; for (const s of sh) { const pull = Math.max(0, t - .45); s.vx += (cx - s.x) * pull * 9 * dt; s.vy += (cy - s.y) * pull * 9 * dt; s.vx *= 1 - 1.5 * dt; s.vy *= 1 - 1.5 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.w * dt; const k = Math.max(0, 1 - Math.max(0, t - .55) / 1.15); if (!k) continue; live = 1; g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.scale(k, k); g.beginPath(); s.v.forEach(p => g.lineTo((p[0] - s.mx) * b.width, (p[1] - s.my) * b.height)); g.closePath(); g.strokeStyle = CREAM; g.lineWidth = 2.5; g.stroke(); g.clip(); g.drawImage(im, -s.mx * b.width, -s.my * b.height, b.width, b.height); g.restore() } })
      go(q('img', vo), [{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 1800); await wait(1300); stamp('소멸', '#ff7a5c', 'left:50%;top:46%'); shake(8, 200)
      title(eraName(X) + ' 소멸', '시간선에서 영구히 사라졌습니다'); await wait(1650)
    },

    async destroy({ e }) { await SC.collapse({ e }) },
    async shove() { }, async boost({ i }) { const t = put('fx-mid', pawn(i)); rise(t, 260); const s = put('fx-ic', pic('p_clock')); go(s, [{ transform: 'translate(-50%,-50%) scale(.3) rotate(0)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1.5) rotate(1440deg)', opacity: 0 }], 1000); await wait(260); stamp('+2 AP', '#5fe0cc', 'left:64%;top:26%'); title('행동력 증가', `${who(i)} · 이번 차례 행동력 +2`, '#5fe0cc'); await wait(1000) },
    async pure({ i }) { const t = put('fx-mid', pawn(i)); rise(t, 260); await wait(200); const b = t.getBoundingClientRect(); const l = Array.from({ length: 36 }, () => ({ x: b.left + Math.random() * b.width, y: b.bottom, r: 5 + Math.random() * 20, v: 160 + Math.random() * 260, d: Math.random() * .5 })); draw((t, dt) => l.forEach(p => { if (t < p.d) return; p.y -= p.v * dt; g.globalAlpha = Math.max(0, 1 - (t - p.d) / 1.2); g.fillStyle = '#bff0e0'; g.beginPath(); g.arc(p.x + Math.sin(t * 4 + p.r) * 10, p.y, p.r, 0, 7); g.fill(); g.strokeStyle = '#2f9a8a'; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1 })); go(q('.pawn', t), [{ filter: 'hue-rotate(60deg) brightness(.7)' }, { filter: 'none' }], 800); title('정화', `${who(i)} · 시간오염 ${cur.ps[i].dirt}`, '#6fe0a8'); await wait(1250) },
    async gain({ i, n }) { const t = put('fx-mid', pawn(i)); rise(t, 260); const b = t.getBoundingClientRect(); for (let k = 0; k < Math.min(n, 12); k++) { const s = put('fx-coinfly', pic('p_coin'), `left:${W / 2}px;top:${H * .5}px`), x = (Math.random() - .5) * W * .5; go(s, [{ transform: `translate(${x}px,-80vh) rotate(0)` }, { transform: `translate(${x * .3}px,${H * .08}px) rotate(500deg) scale(.7)` }], 520, { delay: k * 70, easing: 'cubic-bezier(.5,0,1,1)' }) } await wait(420 + Math.min(n, 12) * 50); stamp('+' + n, '#ffc46a', 'left:64%;top:26%'); spark(26, W / 2, H * .6, BRASS, { up: 200 }); title('토큰 획득', `${who(i)} · 토큰 ${n}개`, '#ffc46a'); await wait(950); void b },

    async lost({ i }) { put('fx-full', pic('void')); go(q('.fx-full img'), [{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.5) rotate(9deg)' }], 2800, { easing: 'linear' }); const p = put('fx-fall', pawn(i)); go(p, [{ transform: 'translate(-50%,-90vh) rotate(-60deg) scale(1.5)' }, { transform: 'translate(-50%,-50%) rotate(160deg) scale(1)', offset: .45 }, { transform: 'translate(-20%,-70%) rotate(330deg) scale(.42)' }], 2600, { easing: 'ease-out' }); title('시간미아', `${who(i)} · 다음 차례를 쉽니다`, '#b99ae8'); await wait(2000) },
    async rest({ i }) { put('fx-full', pic('void')); const p = put('fx-fall', pawn(i)); go(p, [{ transform: 'translate(-50%,-50%) rotate(0) scale(.8)' }, { transform: 'translate(-50%,-50%) rotate(360deg) scale(.7)' }], 5000, { easing: 'linear' }); title('시간미아', `${who(i)} · 이번 차례를 쉽니다`, '#b99ae8'); await wait(1500) },
    async return({ i, e }) { const f = put('fx-full', scene(E(e))); go(f, [{ clipPath: 'circle(0% at 50% 30%)' }, { clipPath: 'circle(120% at 50% 30%)' }], 460); await wait(240); const l = SC.enter(f, E(e), i); await wait(520); l.style.visibility = ''; go(l, [{ transform: 'translate(-50%,-110vh) rotate(-260deg)' }, { transform: 'translate(-50%,0)', offset: .7 }, { transform: 'translate(-50%,0) scale(1.14,.84)', offset: .8 }, { transform: 'translate(-50%,0)' }], 820, { easing: 'ease-in' }); await wait(590); shake(8, 220); title('귀환', `${who(i)} · ${eraName(E(e))}`, '#ffc46a'); await wait(1100) },

    // 업적·미션
    async medal(who_, big, small, face) {
      const m = put('fx-medal' + (face ? ' honorFace' : ''), pic(face || 'p_medal')); stage.insertBefore(put('fx-rays', '', '--c:#c8923a'), m); go(m, [{ transform: 'translate(-50%,-130vh) rotate(-16deg)' }, { transform: 'translate(-50%,-50%) rotate(9deg)', offset: .45 }, { transform: 'translate(-50%,-50%) rotate(-6deg)', offset: .68 }, { transform: 'translate(-50%,-50%) rotate(3deg)', offset: .86 }, { transform: 'translate(-50%,-50%)' }], 1200, { easing: 'ease-in-out' }); go(q('.fx-rays'), [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(40deg)' }], 2800, { delay: 450 })
      await wait(560); shake(6, 200); spark(90, W / 2, H * .42, [...BRASS, ...who_.map(i => COL[i])], { v: 700, up: 200, life: 2.6, g: 520 }); const w = put('fx-who', who_.map(i => pawn(i)).join('')); go(w, [{ transform: 'translate(-50%,70vh)' }, { transform: 'translate(-50%,0)' }], 480); await wait(240); title(big, small, '#ffc46a'); await wait(1900)
    },
    async honor({ id, name, desc }) { await SC.medal([], '훈장 · ' + name, desc, 'honor' + id) },
    async feat({ i, n }) { await SC.medal([i], n === 1 ? '최초의 시간 개변' : '두 번째 시간 개변', `${who(i)} · 업적 달성 +${bonusValues[n - 1]}점`) },
    async mission({ who: who_, name, desc }) { await SC.medal(who_, '공통 미션 달성 · ' + name, `${who_.map(who).join(', ')} · ${desc}`) },
    async family({ who: who_, list }) { await SC.medal([who_], '계열 업적', `${who(who_)} · ${list.join(', ')} · +${list.length * 4}점`) },
    async goal({ i, name, desc, final }) {
      const e = put('fx-letter', `<div class="paper"><small>개인 미션 달성</small><strong>${name}</strong><span>${desc}</span><em>+8점</em></div>${pic('p_letter')}<div class="wax">${pic('p_wax')}</div>`)
      go(e, [{ transform: 'translate(-50%,-50%) translateY(80vh) rotate(-20deg)' }, { transform: 'translate(-50%,-50%) rotate(-3deg)' }], 560); if (final) { put('fx-side l small', pawn(i)); go(q('.fx-side'), [{ transform: 'translateX(-60vw)' }, { transform: 'none' }], 480) } await wait(760)
      const x = q('.wax'); go(x, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) scale(1.3)', offset: .5 }, { transform: 'translate(-50%,-50%) scale(.2) rotate(50deg)', opacity: 0 }], 420); await wait(230); shake(6, 180)
      const b = e.getBoundingClientRect(), p = burst(44, b.left + b.width / 2, b.top + b.height * .56, ['#ff7a5c', '#8f2f2a', '#f2a08a', '#f3cf7a'], { v: 460 }), c = burst(70, W / 2, H * .3, [...BRASS, COL[i], LITE[i]], { v: 620, up: 220, life: 2.6, g: 460 }); draw((t, dt) => { p(dt); if (t > .4) c(dt) })
      go(q('.paper'), [{ transform: 'translate(-50%,0) scale(.9)' }, { transform: 'translate(-50%,-54%) scale(1)' }], 700, { delay: 120 }); await wait(500); q('.paper').style.zIndex = 3; title('개인 미션 달성', final ? `${who(i)} · +8점` : '이 화면은 당신에게만 보입니다', COL[i]); await wait(2300)
    }
  }
  Object.assign(SC, {
    // 지역 탈취: 깃발이 바뀐다
    async seize({ i, k, v, was, now }) {
      const p = tileBig(k, was); if (v >= 0) { const o = put('fx-flag3', pic('p_flag' + v)); await wait(420); go(o, [{ transform: 'none' }, { transform: 'translateY(60vh) rotate(70deg)' }], 520, { easing: 'cubic-bezier(.6,0,1,1)' }) }
      side(i, 'l'); await wait(320); const f = put('fx-flag3', pic('p_flag' + i)); go(f, [{ transform: 'translateY(-100vh)' }, { transform: 'none' }], 380, { easing: 'cubic-bezier(.6,0,1,1)' }); await wait(370); shake(13, 340)
      const b = p.getBoundingClientRect(); spark(54, b.left + b.width / 2, b.top + b.height * .6, [COL[i], LITE[i], ...BRASS], { v: 520, up: 160 }); q('.big', p).textContent = now; title('지역 탈취', `${who(i)} · ${placeOf(k)} 영향력 ${now}`, COL[i]); await wait(1200)
    },
    async push({ i, v }) { const t = put('fx-mid', pawn(v)); rise(t, 260); side(i, 'l'); await wait(420); go(t, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-20%,-58%) rotate(24deg)', offset: .5 }, { transform: 'translate(10%,-50%)' }], 520); shake(12, 300); spark(30, W / 2, H * .5, BRASS); title('역행 충격', `${who(v)} · 옆 칸으로 밀려남`, '#ff7a5c'); await wait(1200) },
    async ward({ i, c }) { await SC.guard({ i, c }) },
    async finale() { const f = put('fx-full', `<div class="scene">${pic('void')}</div>`); go(q('.scene img', f), [{ transform: 'scale(1.6) rotate(0)' }, { transform: 'scale(1.2) rotate(24deg)' }], 3200, { easing: 'linear' }); const c = put('fx-ic xl', pic('p_clock')); rise(c, 500); await wait(500); title(lastRound() + '라운드 종료', '모든 기록을 펼쳐 최종 점수를 계산합니다', '#ffd890'); await wait(1500) }
  })

  /* ── 게임 상태의 변화를 읽어 장면으로 바꾼다. 공개된 기록과 판 위의 상태만 쓰므로
        AI 대전과 온라인에서 똑같이 동작하고, 남의 손패나 미션은 드러나지 않는다. ── */
  const LEVELS = ['전부', '중요한 장면만', '끄기']
  let level = 0; try { level = +(localStorage.getItem('tp-fx') || 0) || 0 } catch { }
  let queue = [], playing = false, later_ = null, jam = null, seenEv = 0, stopAll = () => { }
  const BIG = new Set(['warp', 'rule', 'revise', 'feat', 'collapse', 'cataclysm', 'split', 'lost', 'return', 'goal', 'mission', 'family', 'honor', 'finale', 'curse', 'seize'])
  const snap = () => ({ es: structuredClone(G.es), ps: G.ps.map(({ hand, goal, ...p }) => structuredClone({ ...p, hand: hand.length })), path: G.path.slice(), queue: G.queue.map(t => ({ kind: t.kind, who: t.who })), log: G.log.slice(0, 60), turn: G.turn, done: !!G.done, legacy: G.legacy, round: G.round, step: G.step, lead: G.lead })
  const keyOf = {}; D.forEach(d => { keyOf[d.name] ??= d.key })
  const FROZEN = [9, 13, 14, 15, 16, 17, 18, 19], KIND = { 9: 'lock', 14: 'jail', 15: 'freeze', 13: 'rob', 16: 'plunder', 17: 'forget', 18: 'trans', 19: 'bomb' }
  function fresh_(log, old) { // 지난번 이후 새로 쌓인 기록만
    if (!old?.length) return []
    const s = r => r.join('|')
    for (let n = 0; n < log.length; n++) { let ok = true; for (let k = 0; k < Math.min(6, old.length, log.length - n); k++)if (s(log[n + k]) !== s(old[k])) { ok = false; break } if (ok) return log.slice(0, n).reverse() }
    return []
  }
  function derive() {
    const out = [], P0 = prev.ps, P1 = cur.ps, at = P0.map(p => p.e), names = P1.map(p => p.name), late = []
    const eraBy = n => { const t = s => s.es.find(e => e.inPlay && eraTitle(e) === n); return (t(cur) || t(prev))?.id }
    const locId = (e, name) => { for (let x = 0; x < 7; x++)if (cur.es[e]?.tiles.length && loc(e, x) === name) return x; return -1 }
    const evs = G.events.filter(e => e.id > seenEv); seenEv = Math.max(seenEv, ...G.events.map(e => e.id), 0)
    const takeEv = (i, k) => { const n = evs.findIndex(e => e.by === i && D[e.card].key === k); return n < 0 ? null : evs.splice(n, 1)[0] }
    const endJam = () => {
      if (!jam) return; const { i, k, v, def } = jam; jam = null
      if (def != null) { out.push({ t: 'guard', i: v, c: def }); if (def !== 46) return; if (KIND[k]) out.push({ t: 'curse', i: v, v: i, c: k, kind: KIND[k], n: k === 18 ? '' : 3 }); return }
      if (v == null || v < 0) return
      if (KIND[k]) { const n = k === 16 ? Math.max(0, P0[v].money - P1[v].money) : k === 18 ? Math.max(1, P1[v].dirt - P0[v].dirt) : 3; out.push({ t: 'curse', i, v, c: k, kind: KIND[k], n }) }
      if (k === 12) out.push({ t: 'push', i, v })
    }
    for (const [, L] of fresh_(cur.log, prev.log)) {
      let m
      if (/라운드 순서/.test(L)) { const e = out.at(-1)?.t === 'open' ? out.pop().e : undefined; out.push({ t: 'round', r: cur.round, e, order: P1.map((_, n) => (cur.lead + n) % P1.length) }); continue }
      if (m = /^(.+) 공개$/.exec(L)) { const e = eraBy(m[1]); if (e != null && !prev.es[e]?.tiles.length && !out.some(o => o.t === 'split' || o.t === 'cataclysm')) out.push({ t: 'open', e }); continue }
      const i = names.findIndex(n => L.startsWith(n + ' · ')); if (i < 0) continue
      const r = L.slice(names[i].length + 3)
      if (/시간 개변 달성/.test(r)) { late.push({ t: 'feat', i, n: r.startsWith('최초') ? 1 : 2 }); continue }
      if (m = /^(.+) 지배!(?: 오염 \+(\d))?/.exec(r)) { const e = eraBy(m[1]); if (e != null) out.push({ t: 'rule', i, e, first: m[2] != null, plus: +(m[2] || 0), cont: P1[i].dirt + (cur.queue.some(t => t.kind === 'taint' && t.who === i) ? 3 : 0) }); continue }
      if (m = /^(.+) 워프 · 토큰/.exec(r)) { endJam(); const to = eraBy(m[1]); if (to != null) { out.push({ t: 'warp', i, from: at[i], to, cont: P1[i].dirt }); at[i] = to } continue }
      if (m = /^(.+) 중앙으로 추방$/.exec(r)) { const to = eraBy(m[1]); jam = null; if (to != null) { out.push({ t: 'exile', i, from: at[i], to }); at[i] = to } continue }
      if (m = /^(.+) 중앙으로 복귀$/.exec(r)) { const e = eraBy(m[1]); if (e != null) { out.push({ t: 'return', i, e }); at[i] = e } continue }
      if (/^시간미아가 됨/.test(r)) { out.push({ t: 'lost', i }); continue }
      if (/한 차례 휴식/.test(r)) { out.push({ t: 'rest', i }); continue }
      if (m = /^(.+?) · (.+) 탈취 성공 · 공격 (\d+) · 방어 (\d+)/.exec(r)) { const e = eraBy(m[1]), x = locId(e, m[2]); if (x >= 0) out.push({ t: 'seize', i, k: e + ':' + x, v: prev.es[e]?.tiles[x]?.owner ?? -1, was: +m[4], now: +m[3] }); continue }
      if (/방어 성공/.test(r)) { const p = r.split(' · '), c = keyOf[p.find(s => keyOf[s] != null)], e = eraBy(p[0]), x = e == null ? -1 : [0, 1, 2, 3, 4, 5].find(x => r.includes(' · ' + loc(e, x) + ' · ')) ?? -1; out.push({ t: 'guard', i, c: c ?? 47, k: x >= 0 ? e + ':' + x : undefined, n: Math.max(0, P0[i].money - P1[i].money) }); continue }
      if (/효과로 무효화/.test(r)) { const c = [59, 57, 56, 58].find(k => r.includes(CARD[k].name)); if (jam) jam = { ...jam, v: null }; out.push({ t: 'guard', i, c }); continue }
      if (m = /^(.+) 영향력 −(\d+) · 남은 영향력 (−?-?\d+)/.exec(r)) { const e = jam?.e ?? at[i], x = locId(e, m[1]); if (x >= 0) out.push({ t: 'hit', i: jam?.i ?? i, k: e + ':' + x, was: prev.es[e]?.tiles[x]?.v ?? +m[3] + +m[2], now: Math.max(0, +m[3]), c: jam?.k ?? 2 }); continue }
      if (m = /^보급 \+(\d+)/.exec(r)) { out.push({ t: 'gain', i, n: +m[1] }); continue }
      if (m = /^(.+) \/ /.exec(r)) {
        const c = keyOf[m[1]]; if (c == null || CARD[c].type !== '미래 개변') continue
        const target = r.slice(m[0].length), e = eraBy(target), open = cur.path.map(E).filter(z => z.tiles.length && !z.destroyed), from = [...cur.path].reverse().find(id => cur.es[id].king === i && id !== 7) ?? cur.path[0]; takeEv(i, c); out.push({ t: 'revise', i, c, e: from })
        const diff = f => prev.es[e]?.tiles.map((t, x) => f(t, cur.es[e].tiles[x]) ? e + ':' + x : null).filter(Boolean) || []
        if (c === 122) out.push({ t: 'protect', e }); if (c === 124) out.push({ t: 'restore', e }); if (c === 130) out.push({ t: 'gift' }); if (c === 148) out.push({ t: 'stasis', e }); if (c === 151) out.push({ t: 'collapse', e })
        if (c === 128) out.push({ t: 'retile', e, ks: diff((a, b) => a.id !== b?.id) }); if (c === 144) out.push({ t: 'retile', e, ks: diff((a, b) => a.owner !== b?.owner), own: i }); if (c === 146 || c === 147) out.push({ t: 'neutral', e, ks: diff((a, b) => a.owner >= 0 && b?.owner < 0) })
        if (c === 145) { const mv = P0.filter(p => p.e === e && !p.lost).map(p => p.id), to = P1[mv[0]]?.e; if (mv.length && to != null) out.push({ t: 'flow', who: mv, from: e, to }) }
        if (c === 149) out.push({ t: 'butterfly', ks: open.flatMap(z => z.tiles.map((t, x) => prev.es[z.id]?.tiles[x] && prev.es[z.id].tiles[x].v > t.v ? z.id + ':' + x : null).filter(Boolean)) })
        if (c === 150) { const was = prev.es.filter(z => cur.es[z.id] && z.inPlay && z.alt !== cur.es[z.id].alt); if (was.length) out.push({ t: 'cataclysm', was }) }
        if (c === 156) out.push({ t: 'split', add: cur.es.filter(z => !prev.es[z.id]).map(z => z.id) })
        continue
      }
      const c = keyOf[r]; if (c == null) continue // 카드 한 장을 냈다
      const ev = takeEv(i, c), ty = CARD[c].type
      if (ty === '방해') { endJam(); const v = names.indexOf(ev?.detail ?? ''); jam = { i, k: c, v: v < 0 ? null : v, e: at[i] }; out.push({ t: 'cast', i, c }); if (c === 10) { const e = at[i], x = cur.es[e].tiles.findIndex((t, x) => t.block === i && prev.es[e].tiles[x]?.block !== i); if (x >= 0) { jam = null; out.push({ t: 'block', i, k: e + ':' + x }) } } }
      else if (ty === '즉시 방어') { if ([47, 48].includes(c)) continue; if (jam && c !== 53 && c !== 55 && c !== 49) jam.def = c, jam.v = i; else out.push({ t: 'guard', i, c, n: c === 55 ? Math.max(0, P1[i].money - P0[i].money) : 0 }) }
      else if (ty === '사전 방어') { let k; for (const z of cur.es) z.tiles.forEach((t, x) => { if (t.guard.includes(c) && !prev.es[z.id]?.tiles[x]?.guard.includes(c)) k = z.id + ':' + x }); out.push({ t: 'guard', i, c, k, set: 1 }) }
      else if (ty === '특수' && ![28, 29, 30, 31].includes(c)) { out.push({ t: 'cast', i, c }); if ([20, 21, 22, 23, 24, 43].includes(c)) { const n = P1[i].money - P0[i].money; if (n > 0) out.push({ t: 'gain', i, n }) } if ([39, 40].includes(c)) out.push({ t: 'boost', i }); if ([41, 42].includes(c)) out.push({ t: 'pure', i }) }
    }
    if (cur.queue[0]?.kind !== 'hit') endJam()
    out.push(...late)
    if (cur.done && !prev.done) {
      out.push({ t: 'finale' }); const s = G.ps.map(stats)
      for (const c of commonCards()) { const w = s.filter(x => x.achieved.includes(c)).map(x => x.p.id); if (w.length) out.push({ t: 'mission', who: w, name: D[c].name, desc: '+5점' }) }
      for (const x of s) { if (x.expert.length) out.push({ t: 'family', who: x.p.id, list: x.expert.map(k => fields[k]) }); if (x.goal && x.p.goal != null) out.push({ t: 'goal', i: x.p.id, name: D[x.p.goal].name, desc: D[x.p.goal].desc, final: true }) }
    }
    return out
  }
  // 화면을 그릴 때마다 불린다. 장면은 줄을 서서 차례로 나오고, 그동안 AI는 기다린다.
  let tip = null
  function watch() {
    const old = tip, keep = [cur, prev]; tip = snap(); cur = tip; prev = old
    if (!old) {
      seenEv = Math.max(0, ...G.events.map(e => e.id)); jam = null
      if (level === 0 && cur.round === 1 && cur.step === 0 && !cur.done && cur.log.length < 12) { const e = cur.path.map(E).find(z => z.tiles.length && z.id !== 7)?.id; add([{ t: 'round', r: 1, e, order: cur.ps.map((_, n) => (cur.lead + n) % cur.ps.length) }]) }
      else if (!playing) [cur, prev] = keep
      return
    }
    let l = []; if (tip.ps.length === old.ps.length) try { l = derive() } catch (e) { console.error(e) }
    const hid = level === 2 || modal && reading && !tip.done, seen = e => !hid && (level === 0 || BIG.has(e.t))
    noises(fresh_(tip.log, old.log), l.filter(e => !seen(e)), old); add(l.filter(seen))
    if (playing && keep[0]) [cur, prev] = keep
  }
  // 장면이 없는 행동과, 연출을 꺼서 보이지 않는 사건에도 소리는 난다
  function noises(lines, off, old) {
    if (api.trace) return
    const mine = i => i === viewer, q = []
    for (const [, L] of lines) {
      const i = tip.ps.findIndex(p => L.startsWith(p.name + ' · ')); if (i < 0) continue; const r = L.slice(tip.ps[i].name.length + 3), v = mine(i) ? 1 : .55
      const n = / 이동$/.test(r) && !/강제/.test(r) ? 'move' : r === '토큰 +3' ? 'coins' : r === '카드 2장 뽑기' ? 'draw' : /^정화 /.test(r) ? 'clean' : /영향력 \d+ 행사$/.test(r) ? 'bid' : null
      if (n) q.push(() => SFX.play(n, { v, delay: .05 }))
    }
    off.slice(0, 3).forEach((e, k) => q.push(() => SFX.scene(e, 1.6, { v: mine(e.i) ? .8 : .5, delay: k * .5 })))
    q.slice(-4).forEach(f => f())
    const was = old.queue[0]?.who ?? old.turn, now_ = G.queue[0]?.who ?? G.turn
    if (tip.done || now_ !== viewer) { if (was === viewer && now_ !== viewer && !q.length && !tip.done) SFX.play('end', { v: .8 }); return }
    if (was !== viewer || G.queue[0]?.who === viewer && old.queue[0]?.who !== viewer) { const k = G.queue[0]?.kind; api.cue = k === 'bid' || k === 'hit' || k === 'lost' || k === 'taint' ? 'alert' : k ? 'select' : 'turn' }
  }
  function add(l) {
    if (!l.length) return; if (api.trace) { l.forEach(e => api.trace(e, tip, prev)); return } const st = tip, pv = prev; queue.push(...l.map(ev => ({ ev, st, pv })))
    if (queue.length > 14) queue = queue.filter((q, n) => n >= queue.length - 6 || BIG.has(q.ev.t)).slice(-14) // 온라인에서 밀리면 굵직한 장면만
    if (!playing) run()
  }
  const names_ = ev => { const n = new Set(['void', 'portal', 'p_shield', 'p_chain', 'p_lock']); for (const u of [ev.e, ev.from, ev.to, ...(ev.add || [])]) if (E(u)) n.add(poster(E(u))); if (ev.c != null) n.add('c' + ev.c); return [...n] }
  async function run() {
    playing = true; root = document.getElementById('fx'); root.hidden = false; root.innerHTML = '<div class="fx-stage"></div><canvas></canvas><div class="fx-bars"></div><button class="fx-skip" type="button">모두 건너뛰기</button><p class="fx-hint">화면을 누르면 다음 장면</p>'
    stage = root.firstChild; cv = q('canvas', root); g = cv.getContext('2d'); size(); addEventListener('resize', size)
    let all = false; const live = { on: true }, kill = () => { if (tok && !tok.dead) { SFX.cut(); tok.dead = true; tok.kill.splice(0).forEach(f => f()) } }
    root.onclick = e => { if (e.target.closest('.fx-skip')) all = true; kill() }; stopAll = () => { all = true; live.on = false; queue = []; kill() }
    const key = e => { if (e.key === 'Escape') { all = true; kill() } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); kill() } }; addEventListener('keydown', key)
    go(root, [{ opacity: 0 }, { opacity: 1 }], 200)
    while (queue.length) {
      if (all) { queue = []; break }
      const { ev, st, pv } = queue.shift(); cur = st; prev = pv; tok = { dead: false, kill: [] }; speed = (cur.ps[ev.i ?? 0]?.ai ? 1.25 : 1) * (fast ? 1.7 : 1)
      root.dataset.scene = ev.t === 'exile' ? 'warp' : ev.t; preload(names_(ev)); SFX.scene(ev, speed)
      try { await SC[ev.t](ev) } catch (e) { if (e !== SKIP) console.error(e) }
      const t = tok; tok = { dead: false, kill: [] }; t.dead = true; still(); stage.getAnimations().forEach(a => a.cancel()); stage.innerHTML = ''
    }
    removeEventListener('keydown', key); removeEventListener('resize', size); root.onclick = null; root.hidden = true; root.innerHTML = ''; playing = false
    const f = later_; later_ = null; if (live.on) f?.()
  }
  const need = new Set(), preload = l => l.forEach(n => { if (!need.has(n)) { need.add(n); img(n) } })
  const api = {
    watch,
    after(f) { const g_ = () => { const c = api.cue; api.cue = null; if (c) SFX.play(c, { delay: .1 }); f() }; if (playing) later_ = g_; else g_() },
    reset() { stopAll(); queue = []; later_ = null; tip = null; jam = null },
    forget(l) { for (const n of l) delete imgs[n] },
    push(l) { if (!tip) tip = snap(); add(l) },
    test(ev) { tip = snap(); prev = tip; add([ev]) }, stop() { stopAll() },
    get busy() { return playing }, get on() { return level < 2 }, get level() { return level }, LEVELS,
    next() { level = (level + 1) % 3; try { localStorage.setItem('tp-fx', level) } catch { } return level }, preload
  }
  return api
})()
