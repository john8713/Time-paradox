// 연출 — 사건 하나당 장면 하나. FX.play(사건목록)으로 재생한다.
const FX = (() => {
  const A = 'assets/', INK = '#1b2038', CREAM = '#f6e7c8'
  const yearText = y => y < 0 ? '기원전 ' + -Math.round(y) : '서기 ' + Math.round(y)
  const imgs = {}
  const img = n => imgs[n] || (imgs[n] = Object.assign(new Image(), { src: A + n + '.webp' }))
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  let speed = 1, root, stage, cv, g, dpr, W, H, tok, loop = null, last = 0
  const SKIP = {}
  const q = (s, e = stage) => e.querySelector(s)
  const el = (cls, html = '', st = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = st; return d }
  const put = (cls, html, st, to = stage) => to.appendChild(el(cls, html, st))
  const pic = (n, cls = '', st = '') => `<img class="${cls}" src="${A + n}.webp" alt="" style="${st}" draggable="false">`
  // 받침에 맞춘 조사: 일·삼은 받침이 있고 이·사는 없다
  const ga = i => `P${i + 1}${i % 2 ? '가' : '이'}`, neun = i => `P${i + 1}${i % 2 ? '는' : '은'}`
  const E = u => eraOf(u)
  // 한 시대를 화면 가득. 넓은 화면에서는 거울상으로 양옆을 잇는다
  const scene = e => { const n = poster(e); return `<div class="scene">${pic(n, 'nb flip-x')}${pic(n)}${pic(n, 'nb flip-x')}</div>` }
  const pawn = (i, cls = '', st = '') => pic('pawn' + i, 'pawn ' + cls, st)

  // 시간 제어: 건너뛰면 모든 대기가 즉시 끊긴다
  const wait = ms => new Promise((ok, no) => { const t = tok; if (t.dead) return no(SKIP); const id = setTimeout(ok, ms / speed); t.kill.push(() => { clearTimeout(id); no(SKIP) }) })
  const go = (e, kf, ms, o = {}) => { const a = e.animate(kf, { duration: ms / speed, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both', ...o, delay: (o.delay || 0) / speed }); return a }
  const shake = (amt = 10, ms = 380) => { if (!calm) go(stage, Array.from({ length: 9 }, (_, i) => ({ transform: i === 8 ? 'none' : `translate(${(Math.random() - .5) * amt * 2 * (1 - i / 8)}px,${(Math.random() - .5) * amt * 2 * (1 - i / 8)}px)` })), ms, { easing: 'linear', fill: 'none' }) }
  const draw = f => { const t0 = performance.now(), t = tok; cancelAnimationFrame(loop); last = t0; const step = n => { if (t.dead) return; const dt = Math.min(50, n - last) / 1000 * speed; last = n; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); if (f((n - t0) / 1000 * speed, dt) !== false) loop = requestAnimationFrame(step) }; loop = requestAnimationFrame(step) }
  const still = () => { cancelAnimationFrame(loop); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height) }
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr }
  const u = () => Math.min(innerWidth / 1280, innerHeight / 720) // 장면 기준 배율
  // 하단 표제: 인쇄된 표처럼
  const title = (big, small = '', c = '#d4472c') => { const o = q('.fx-title'); if (o) o.remove(); const t = put('fx-title', `<b style="--c:${c}">${big}</b>${small ? `<i>${small}</i>` : ''}`); go(t, [{ transform: 'translate(-50%,140%) rotate(-3deg)' }, { transform: 'translate(-50%,0) rotate(-1deg)' }], 420); return t }
  const stamp = (txt, c, st) => { const s = put('fx-stamp', txt, `--c:${c};${st}`); go(s, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(3) rotate(4deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-9deg)' }], 260, { easing: 'cubic-bezier(.6,0,1,1)' }); return s }

  // 종잇조각·톱니 입자
  function burst(n, x, y, cols, o = {}) {
    const list = Array.from({ length: calm ? n / 4 | 0 : n }, () => { const a = o.dir === undefined ? Math.random() * 6.283 : o.dir + (Math.random() - .5) * (o.arc || 1), v = (o.v || 420) * (.3 + Math.random()); return { x: x + (Math.random() - .5) * (o.w || 0), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), r: Math.random() * 6, w: (Math.random() - .5) * 12, s: (o.s || 9) * (.5 + Math.random()), c: cols[Math.random() * cols.length | 0], k: Math.random() < .25, life: (o.life || 1.6) * (.6 + Math.random() * .6) } })
    return dt => { for (const p of list) { p.life -= dt; if (p.life <= 0) continue; p.vy += (o.g ?? 700) * dt; p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; g.save(); g.globalAlpha = Math.min(1, p.life * 3); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; if (p.k) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q = p.s * (i % 4 < 2 ? 1 : .72); g.lineTo(Math.cos(a) * q, Math.sin(a) * q) } g.moveTo(p.s * .3, 0); g.arc(0, 0, p.s * .3, 0, 6.283, true); g.fill() } else g.fillRect(-p.s, -p.s * .5 * Math.abs(Math.cos(p.r * 2)) - 1, p.s * 2, p.s * Math.abs(Math.cos(p.r * 2)) + 2); g.restore() } }
  }
  const BRASS = ['#f3cf7a', '#c8923a', CREAM, '#d4472c']


  const drop = (el, ms = 300) => go(el, [{ transform: 'translate(-50%,-50%) scale(3.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }], ms, { easing: 'cubic-bezier(.7,0,1,1)' })
  const rise = (el, ms = 420) => go(el, [{ transform: 'translate(-50%,-50%) scale(.8)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], ms)
  const side = (i, s) => { const e = put('fx-side ' + s, pawn(i)); go(e, [{ transform: `translateX(${s === 'l' ? -60 : 60}vw)` }, { transform: 'none' }], 380); return e }
  const spark = (n, x, y, c, o) => { const b = burst(n, x, y, c, o); draw((t, dt) => b(dt)) }
  const chains = async (as, st = '') => { for (const [k, a] of as.entries()) { const c = put('fx-chain', '', `transform:translate(-50%,-50%) rotate(${a}deg);${st}`); go(c, [{ clipPath: k % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 220, { easing: 'cubic-bezier(.7,0,1,1)' }); await wait(130); shake(5, 140) } }
  const TC = { jam: '#d4472c', spec: '#1f8a86', inst: '#3a5aa0', set: '#5a6a86', warp: '#2f7fa0', rev: '#9a3f86' }
  // 카드를 들어 보인다
  async function show(c, i, small) {
    const d = card(c), r = put('fx-rays', '', `--c:${TC[d.type] || '#c8923a'}`); go(r, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(30deg)' }], 1500)
    const f = put('fx-show', `<div>${pic(d.type === 'rev' ? 'back_rev' : 'back')}${pic('c_' + c, 'face')}</div>`); go(f, [{ transform: 'translate(-50%,-50%) translateY(80vh) rotate(14deg)' }, { transform: 'translate(-50%,-50%) rotate(-2deg)' }], 460); go(f.firstChild, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(180deg)' }], 520, { delay: 120 })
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
        for (const [c, e] of [[INK, 5], ['#e8702a', 0], ['#ffd24a', -w * .35]]) { g.beginPath(); pts.forEach(([x, y], n) => g.lineTo(x - (w + e) * .5 * (1 - n / 11), y - (w + e) * (1 - n / 11))); [...pts].reverse().forEach(([x, y], n) => { const j = pts.length - 1 - n; g.lineTo(x + (w + e) * .5 * (1 - j / 11), y + (w + e) * (1 - j / 11)) }); g.closePath(); g.fillStyle = c; g.fill() }
      }
      if (t > .14) parts(dt)
    })
  }
  const tileBig = (k, n) => { const { e, pos } = unK(k), r = e.regions[pos]; const p = put('fx-tile', pic(r ? 'reg' + r.t : center(e)) + (n === undefined ? '' : `<b class="big">${n}</b>`)); rise(p); return p }
  const placeOf = k => { const { e, pos } = unK(k); return eraName(e) + ' ' + (pos < 0 ? '중앙' : TYPES[e.regions[pos].t]) }
  const smoke = (x, y, dir = -1) => { const l = Array.from({ length: calm ? 10 : 34 }, () => ({ x: x + (Math.random() - .5) * 160, y: y + (Math.random() - .5) * 60, r: 14 + Math.random() * 40, v: 40 + Math.random() * 120, c: ['#7a4a9a', '#54246e', '#a878c8', '#33125a'][Math.random() * 4 | 0], d: Math.random() * .4 })); draw((t, dt) => l.forEach(p => { if (t < p.d) return; p.y += p.v * dir * dt; const a = Math.max(0, 1 - (t - p.d) / 1.4); if (!a) return; g.globalAlpha = a * .85; g.fillStyle = p.c; g.beginPath(); g.arc(p.x + Math.sin(t * 3 + p.r) * 12, p.y, p.r * (.6 + (1 - a) * .7), 0, 7); g.fill(); g.globalAlpha = 1 })) }
  const pan = (l, cls = '') => put('fx-pan ' + cls, l.map(e => `<div data-u="${e.uid}" class="${e.open ? '' : 'hid'}">${pic(poster(e), 'old')}${pic(poster(e), 'new')}<span>${eraName(e)}</span></div>`).join(''), `--n:${l.length};--m:${Math.ceil(l.length / 2)}`)
  const boardBig = e => { const f = put('fx-full dim', scene(e)); go(f, [{ opacity: 0 }, { opacity: 1 }], 240); return put('fx-hex', boardHTML(e), '', f) }

  const SC = {
    // 라운드 시작과 시대 공개: 닫힌 셔터가 열린다
    async round({ r, e, order }) {
      if (e) { const x = E(e), f = put('fx-poster', pic(poster(x)) + '<i class="sh a"></i><i class="sh b"></i>'); rise(f); title(`${r}라운드`, '시간선이 열립니다', '#27305a'); await wait(620); shake(5, 200); go(q('.a', f), [{ transform: 'none' }, { transform: 'translateX(-101%)' }], 620, { easing: 'cubic-bezier(.7,0,.3,1)' }); go(q('.b', f), [{ transform: 'none' }, { transform: 'translateX(101%)' }], 620, { easing: 'cubic-bezier(.7,0,.3,1)' }); await wait(420); title(eraName(x) + ' 공개', `차례 ${order.map(i => 'P' + (i + 1)).join(' → ')}`, '#1f7f86'); await wait(1150) }
      else { const b = put('fx-who mid', order.map(i => pawn(i)).join('')); go(b, [{ transform: 'translate(-50%,70vh)' }, { transform: 'translate(-50%,0)' }], 480); title(`${r}라운드`, `차례 ${order.map(i => 'P' + (i + 1)).join(' → ')}`, '#27305a'); await wait(1300) }
    },
    async open({ e }) { const x = E(e), f = put('fx-poster', pic(poster(x)) + '<i class="sh a"></i><i class="sh b"></i>'); rise(f); await wait(500); go(q('.a', f), [{ transform: 'none' }, { transform: 'translateX(-101%)' }], 560); go(q('.b', f), [{ transform: 'none' }, { transform: 'translateX(101%)' }], 560); title(eraName(x) + ' 공개', '역사가 앞당겨집니다', '#9a3f86'); await wait(1300) },
    async cast({ i, c }) { await show(c, i) },

    // 방해: 영향력 공격
    async hit({ i, k, was, now, c }) {
      const p = tileBig(k, was); side(i, 'l'); await wait(420); const b = p.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * .55, l = q('.fx-side.l').getBoundingClientRect()
      go(q('.fx-side.l .pawn'), [{ transform: 'none' }, { transform: 'translateX(-8%) rotate(-9deg)', offset: .5 }, { transform: 'translateX(16%) rotate(12deg)' }], 380); await wait(240)
      lightning(l.left + l.width * .8, l.top + l.height * .4, x, y, burst(50, x, y, [CREAM, '#ffd24a', '#d4472c', '#8a5a3a'], { v: 520 })); await wait(140); shake(14, 420)
      go(q('img', p), [{ transform: 'none' }, { transform: 'translate(-4%,3%) rotate(-5deg)', offset: .3 }, { transform: 'translate(3%,-2%) rotate(3deg)', offset: .6 }, { transform: 'none' }], 460); const n = q('.big', p); go(n, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) skewX(28deg) scale(1.3)', offset: .4 }, { transform: 'translate(-50%,-50%) rotate(-5deg)' }], 440, { easing: 'steps(6)' }); await wait(230)
      n.textContent = now; n.classList.add('hurt'); if (was > now) stamp('−' + (was - now), '#d4472c', 'left:69%;top:24%'); if (!now) go(q('img', p), [{ filter: 'none' }, { filter: 'grayscale(1) brightness(.7)' }], 300); title(card(c).name, now ? `${placeOf(k)} 영향력 ${was} → ${now}` : `${placeOf(k)} 중립이 됩니다`); await wait(1100)
    },
    // 방해: 사람에게 거는 효과
    async curse({ i, v, c, kind, n, lost }) {
      const t = put('fx-mid', pawn(v)); rise(t, 340); await wait(320); const b = t.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * .5, d = card(c)
      let msg = `P${v + 1} ` + { lock: '다음 차례에 시대를 넘을 수 없습니다', jail: '다음 차례에 타일을 옮길 수 없습니다', freeze: '다음 차례에 토큰을 얻을 수 없습니다', rob: '다음 차례 행동력 −1', plunder: `토큰 ${n}개를 빼앗김`, forget: '카드 1장을 잃음', trans: `시간오염 +${n}`, bomb: '시간오염 +3' }[kind]
      if (kind === 'lock') { await chains([32, -32]); const s = put('fx-ic low', pic('ic_lock')); drop(s); await wait(280); shake(14); spark(34, x, y, BRASS) }
      if (kind === 'jail') { const s = put('fx-ic xl', pic('ic_jail')); go(s, [{ transform: 'translate(-50%,-170%)' }, { transform: 'translate(-50%,-50%)' }], 320, { easing: 'cubic-bezier(.7,0,1,1)' }); await wait(320); shake(18); spark(30, x, b.bottom, ['#8a96b4', CREAM, '#4a5578'], { up: 200 }) }
      if (kind === 'freeze') { const s = put('fx-ic xl', pic('ic_ice')); go(s, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], 520); go(q('.pawn', t), [{ filter: 'none' }, { filter: 'hue-rotate(20deg) saturate(.4) brightness(1.1)' }], 500); spark(40, x, y, ['#d8f4ff', '#8fc8e8', '#fff'], { g: 200 }); await wait(420) }
      if (kind === 'rob') { const s = put('fx-ic', pic('ic_hour')); go(s, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) rotate(180deg) scale(1.2)', offset: .5 }, { transform: 'translate(-90vw,-50%) rotate(540deg) scale(.4)' }], 900, { easing: 'ease-in' }); await wait(640); stamp('−1 AP', '#d4472c', 'left:62%;top:26%') }
      if (kind === 'plunder') { side(i, 'l'); await wait(260); const l = q('.fx-side.l').getBoundingClientRect(); for (let m = 0; m < Math.max(1, n); m++) { const s = put('fx-coinfly', pic('ic_coin'), `left:${x}px;top:${y}px`); go(s, [{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: `translate(${(l.left + l.width / 2 - x) / 2}px,-30vh) rotate(200deg)`, offset: .5 }, { transform: `translate(${l.left + l.width / 2 - x}px,${l.top + l.height * .5 - y}px) scale(.6) rotate(420deg)` }], 620, { delay: m * 130, easing: 'ease-in-out' }) } go(q('.pawn', t), [{ transform: 'none' }, { transform: 'rotate(8deg)', offset: .3 }, { transform: 'rotate(-6deg)', offset: .6 }, { transform: 'none' }], 600); await wait(700) }
      if (kind === 'forget') { const s = put('fx-ic', pic('c_' + (lost || 'warp'))); rise(s, 260); await wait(420); go(s, [{ clipPath: 'inset(0)', filter: 'none' }, { clipPath: 'inset(0)', filter: 'sepia(1) brightness(.6)', offset: .4 }, { clipPath: 'inset(0 0 100% 0)', filter: 'brightness(.2)' }], 800, { easing: 'linear' }); spark(46, x, y, ['#ffb43a', '#e8522f', '#4a2a2a'], { up: 260, g: 100 }); await wait(560) }
      if (kind === 'trans' || kind === 'bomb') { if (kind === 'bomb') { const s = put('fx-ic', pic('c_bomb')); drop(s, 260); await wait(260); s.remove(); shake(20, 420) } else { side(i, 'l'); await wait(200) } smoke(x, b.bottom - 30); go(q('.pawn', t), [{ filter: 'none' }, { filter: 'hue-rotate(60deg) saturate(1.5) brightness(.8)', offset: .5 }, { filter: 'none' }], 1300); await wait(240); stamp('+' + n || 3, '#7a4a9a', 'left:64%;top:26%'); if (kind === 'bomb') q('.fx-stamp').textContent = '+3' }
      title(d.name, msg); await wait(1150)
    },
    async block({ i, k }) { const p = tileBig(k); await wait(260); await chains([18, -18], 'top:46%'); const s = put('fx-ic', pic('ic_lock')); drop(s); await wait(290); shake(14); const b = p.getBoundingClientRect(); spark(34, b.left + b.width / 2, b.top + b.height / 2, BRASS); title('공간 봉쇄', `${placeOf(k)}에 P${i + 1} 말고는 들어올 수 없습니다`, '#d4472c'); await wait(1200) },

    // 방어
    async guard({ i, c, k, n, set }) {
      const d = card(c), f = put('fx-show l', `<div>${pic('back')}${pic('c_' + c, 'face')}</div>`); f.firstChild.style.transform = 'rotateY(180deg)'; go(f, [{ transform: 'translate(-50%,-50%) translateX(-70vw) rotate(-20deg)' }, { transform: 'translate(-50%,-50%) rotate(-4deg)' }], 380)
      if (k) { const t = tileBig(k); t.classList.add('rt') } else { const t = put('fx-mid rt', pawn(i)); rise(t, 300) } await wait(380)
      const s = put('fx-shield rt', pic('fx_shield')); drop(s); await wait(290); shake(14); const b = s.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, p = burst(44, x, y, BRASS)
      draw((t, dt) => { p(dt); if (t < .5) { g.strokeStyle = '#8fe0cf'; g.lineWidth = 16 * (1 - t * 2); g.beginPath(); g.arc(x, y, 60 + t * W * .7, 0, 7); g.stroke() } })
      const m = { fort: set ? '영향력 +3, 첫 방해 카드를 막습니다' : '요새가 방해 카드를 막았습니다', keeper: set ? '다음 영향력 감소를 한 번 막습니다' : '보존 장치가 영향력을 지켰습니다', veil: set ? '다음 차례까지 오염 공격을 막습니다' : '보호막이 오염을 막았습니다', reinforce: `토큰 ${n}개를 더 투자`, resist: '기존 영향력 +5', retract: `토큰 ${n}개를 돌려받음` }[c] || d.text
      title(d.name, `P${i + 1} · ${m}`, '#2f6f9a'); await wait(1150)
    },

    // 타임워프
    async tunnel(i, from, x, back) {
      const a0 = E(from), b0 = E(x), cols = ['#ffe9a8', '#7fd3bd', '#2f8f96', '#27466e', '#5a3560', '#d4472c', '#e8932a'], cx = W / 2, cy = H * .46, R = Math.hypot(W, H) * .62, dir = isPast(b0, a0) ? 1 : -1
      const fly = Array.from({ length: 13 }, (_, k) => ({ z: .25 + k * .24, a: k * 2.4, n: k % 3 === 2 ? 'c_' + ['warp', 'key', 'haste', 'coord'][k % 4] : 'era' + (k * 5 % 8) + '_0', s: Math.random() - .5 }))
      let kick = 0
      draw((t) => {
        const T = t * (1.5 + t * .55) * dir; g.fillStyle = '#141631'; g.fillRect(0, 0, W, H)
        const N = 13, base = Math.floor(T * 1.7), fr = T * 1.7 - base
        for (let k = 0; k <= N; k++) { // 가까운 고리부터 안쪽으로
          const z = (k + 1 - fr) / N; if (z <= 0) continue
          const rad = R * Math.min(3, .11 / z), id = ((k + base) % 7 + 7) % 7, wob = 24 / z * .18
          const x0 = cx + Math.sin(T * 1.3 + z * 4) * wob * 2, y0 = cy + Math.cos(T * 1.1 + z * 4) * wob
          g.fillStyle = cols[id]; g.beginPath(); g.arc(x0, y0, rad, 0, 7); g.fill()
          g.fillStyle = 'rgba(20,22,49,.2)'
          for (let s = 0; s < 12; s++) { const a = s * Math.PI / 6 + T * .8 + (k + base) * .19; g.beginPath(); g.moveTo(x0, y0); g.arc(x0, y0, rad, a, a + .24); g.fill() }
          if (id % 2) { g.strokeStyle = 'rgba(27,32,56,.55)'; g.lineWidth = Math.max(1, rad * .018); g.beginPath(); g.arc(x0, y0, rad * .985, 0, 7); g.stroke(); for (let s = 0; s < 12; s++) { const a = s * Math.PI / 6 + (k + base) * .19; g.beginPath(); g.moveTo(x0 + Math.cos(a) * rad * .9, y0 + Math.sin(a) * rad * .9); g.lineTo(x0 + Math.cos(a) * rad * .98, y0 + Math.sin(a) * rad * .98); g.stroke() } }
        }
        fly.map(f => ({ f, z: (((f.z - T * .42) % 3.1) + 3.1) % 3.1 })).sort((a, b) => b.z - a.z).forEach(({ f, z }) => {
          if (z < .1 || z > 2.9) return; const p = .3 / z, a = f.a + T * .5, d = R * .62 * p + 30, im = img(f.n); if (!im.complete || !im.naturalWidth) return
          const w = Math.min(W, 900) * .26 * p, h = w * im.naturalHeight / im.naturalWidth
          g.save(); g.globalAlpha = Math.min(1, (2.9 - z) * 1.6) * Math.min(1, (z - .1) * 7); g.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8); g.rotate(f.s * 2 + T * f.s * 2); g.fillStyle = INK; g.fillRect(-w / 2 - w * .06, -h / 2 - w * .06, w * 1.12, h + w * .12); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore()
        })
      })
      const p = put('fx-fall', pawn(i)); go(p, [{ transform: 'translate(-50%,-50%) scale(.2) rotate(-200deg)' }, { transform: 'translate(-50%,-50%) scale(1) rotate(-20deg)', offset: .25 }, { transform: 'translate(-54%,-46%) scale(.9) rotate(24deg)', offset: .5 }, { transform: 'translate(-46%,-54%) scale(1) rotate(-14deg)', offset: .75 }, { transform: 'translate(-50%,-50%) scale(.95) rotate(10deg)' }], 2100, { easing: 'ease-in-out' })
      const y = put('fx-year', '<b></b>'), yb = q('b', y), Y0 = eraYear(a0), Y1 = eraYear(b0), ms = back ? 1300 : 1900, t0 = performance.now(), t = tok
      const tick = () => { if (t.dead || !y.isConnected) return; const f = Math.min(1, (performance.now() - t0) * speed / ms), e = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; yb.textContent = yearText(Y0 + (Y1 - Y0) * (back ? e * .8 : e)); if (f < 1) requestAnimationFrame(tick) }; tick()
      await wait(ms + 60); return p
    },
    async depart(i, e, forced) {
      const f = put('fx-full', scene(e) + pawn(i)); go(f, [{ opacity: 0 }, { opacity: 1 }], 200); title(forced ? '강제 추방' : '타임워프', `P${i + 1} · ${eraName(e)} 출발`, forced ? '#d4472c' : '#1f7f86'); await wait(260)
      const o = put('fx-portal', pic('fx_portal'), '', f); f.insertBefore(o, q('.pawn', f)); go(o, [{ transform: 'translate(-50%,-50%) scale(0) rotate(0)' }, { transform: 'translate(-50%,-50%) scale(1) rotate(-240deg)' }], 520); go(q('img', o), [{ transform: 'rotate(0)' }, { transform: 'rotate(-720deg)' }], 2000, { easing: 'linear' })
      await wait(440); go(q('.pawn', f), [{ transform: 'translateX(-50%)' }, { transform: 'translate(-50%,-26%) rotate(-30deg) scale(1.08)', offset: .35 }, { transform: 'translate(-50%,-30%) rotate(-540deg) scale(0)' }], 620, { easing: 'ease-in' })
      await wait(480); go(o, [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(9)' }], 380, { easing: 'cubic-bezier(.7,0,1,1)' }); await wait(330); f.remove()
    },
    async warp({ i, from, to, cont, forced }) {
      await SC.depart(i, E(from), forced); const p = await SC.tunnel(i, from, to), e = E(to)
      const f = put('fx-full', scene(e)); go(f, [{ clipPath: 'circle(0% at 50% 46%)' }, { clipPath: 'circle(120% at 50% 46%)' }], 500, { easing: 'cubic-bezier(.6,0,.4,1)' }); stage.append(q('.fx-year')); go(p, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) scale(.1)', opacity: 0 }], 280); await wait(420); still(); p.remove()
      const l = SC.enter(f, e, i); await wait(560); l.style.visibility = ''; go(l, [{ transform: 'translate(-50%,-110vh) rotate(-24deg)' }, { transform: 'translate(-50%,0)', offset: .55, easing: 'ease-out' }, { transform: 'translate(-50%,0) scale(1.16,.82)', offset: .66 }, { transform: 'translate(-50%,-5%) scale(.95,1.06)', offset: .82 }, { transform: 'translate(-50%,0)' }], 700, { easing: 'cubic-bezier(.5,0,1,1)' })
      await wait(400); shake(9, 240); const b = l.getBoundingClientRect(); spark(28, b.left + b.width / 2, b.bottom, ['#ecd3a0', '#c79a62', CREAM], { v: 300, up: 120, w: 90, life: .9 }); title(eraName(e), forced ? `P${i + 1} 추방됨` : `P${i + 1} 도착 · 시간오염 ${cont}`, '#1f7f86'); await wait(1000)
    },
    // 시대 안으로: 육각타일이 한 장씩 맞춰지고 말은 중앙에 내려선다
    enter(f, e, i) {
      go(q('.scene', f), [{ filter: 'none' }, { filter: 'brightness(.5) saturate(.75)' }], 400); const y = q('.fx-year'); if (y) go(y, [{ opacity: 1 }, { opacity: 0 }], 240, { delay: 260 })
      const h = put('fx-hex', boardHTML(e), '', f); h.querySelectorAll('.hx').forEach(t => go(t, [{ transform: 'translateY(60vh) scale(.6)', opacity: 0 }, { transform: 'translateY(-9%)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], 420, { delay: +t.style.getPropertyValue('--o') * 55 }))
      const p = q(`.hp[src*="pawn${i}."]`, h) || q('.core', h).appendChild(el('', pawn(i, 'hp', 'left:50%;bottom:29%'))).firstChild; p.style.visibility = 'hidden'; return p
    },
    async exile(ev) { await SC.warp({ ...ev, forced: true }) },

    // 시대 지배
    async rule({ i, e, first, cont }) {
      const x = E(e), f = put('fx-full', scene(x)); go(f, [{ opacity: 0 }, { opacity: 1 }], 240); const l = put('fx-land', pawn(i), '', f); go(l, [{ transform: 'translate(-50%,60vh)' }, { transform: 'translate(-50%,0)' }], 460); const fl = put('fx-flag2', pic('fx_flag' + i), '', f); go(fl, [{ transform: 'translateY(-120vh)' }, { transform: 'none' }], 420, { delay: 260, easing: 'cubic-bezier(.6,0,1,1)' }); await wait(640); shake(10, 240)
      const k = put('fx-crown', pic('ic_crown'), '', f); go(k, [{ transform: 'translate(-50%,-90vh) rotate(-40deg)' }, { transform: 'translate(-50%,0)', offset: .7 }, { transform: 'translate(-50%,-14%)', offset: .84 }, { transform: 'translate(-50%,0)' }], 620, { easing: 'ease-in' }); await wait(430); const b = k.getBoundingClientRect(); spark(70, b.left + b.width / 2, b.top + b.height / 2, [COL[i], LITE[i], ...BRASS], { v: 560, up: 160, life: 2.2 })
      title('시대 지배', `P${i + 1} · ${eraName(x)}${first ? ' · 최초 지배!' : ''} · 시간오염 +3 (${cont})`, COL[i]); await wait(1500)
    },

    // 시간 개변: 색의 물결이 지배한 시대에서 미래로 번진다
    async revise({ i, c, e }) {
      const l = alive(), p = pan(l), cells = [...p.children], s = l.findIndex(x => x.uid === e); go(p, [{ transform: 'translate(-50%,-50%) scale(1.14)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], 380)
      cells.forEach((x, k) => { if (k < s) x.classList.add('idle'); else q('.new', x).style.clipPath = 'inset(0 100% 0 0)' }); title('시간 개변', `P${i + 1}이 ${eraName(l[s])}에서 미래를 고쳐 씁니다`.replace(/P([24])이/, 'P$1가'), COL[i]); await wait(420)
      const pw = put('fx-plant', pawn(i), '', cells[s]); go(pw, [{ transform: 'translate(-50%,-160%)' }, { transform: 'translate(-50%,0)' }], 320, { easing: 'cubic-bezier(.5,0,1,1)' }); await wait(330); shake(9, 220); const wave = []
      draw((t, dt) => { for (const w of wave) { w.t += dt * 2.6; if (w.t > 1.15) continue; const X = w.r.left + w.r.width * Math.min(1, w.t); g.globalAlpha = Math.min(1, (1.15 - w.t) * 4); for (const [o, c, wd] of [[-10, COL[i], 30], [4, LITE[i], 16], [12, CREAM, 6]]) { g.fillStyle = c; g.beginPath(); for (let k = 0; k <= 12; k++) g.lineTo(X + o + Math.sin(k * 1.7 + w.t * 14) * 9 + (k % 2 ? 6 : -3), w.r.top + w.r.height * k / 12); for (let k = 12; k >= 0; k--) g.lineTo(X + o - wd * u() * 1.2 - Math.sin(k * 2.1 + w.t * 9) * 8, w.r.top + w.r.height * k / 12); g.fill() } g.globalAlpha = 1 } })
      for (let k = s; k < l.length; k++) { wave.push({ t: 0, r: cells[k].getBoundingClientRect() }); go(q('.new', cells[k]), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 380, { easing: 'linear' }); go(cells[k], [{ transform: 'none' }, { transform: 'translateY(-4%) scale(1.05)', offset: .5 }, { transform: 'none' }], 440); await wait(190) }
      await wait(260); go(p, [{ filter: 'none' }, { filter: 'brightness(.35)' }], 300); await show(c, undefined, true); await wait(350)
    },
    async norev({ i, two }) { two.forEach((c, k) => { const f = put('fx-ic', pic('c_' + c), `left:${k ? 64 : 36}%`); go(f, [{ transform: 'translate(-50%,-50%) rotateY(90deg)' }, { transform: 'translate(-50%,-50%)' }], 340); go(f, [{ filter: 'none' }, { filter: 'grayscale(1) brightness(.6)' }], 400, { delay: 700 }) }); title('개변 불발', `P${i + 1} · 적용할 수 있는 미래가 없습니다`, '#5a3560'); await wait(1700) },
    async split({ add }) { add.forEach((a, k) => { const x = E(a), f = put('fx-poster half', pic(poster(x)) + `<span>${eraName(x)}</span>`, `left:${add.length > 1 ? (k ? 72 : 28) : 50}%`); go(f, [{ transform: `translate(-50%,-50%) translateX(${add.length > 1 ? (k ? -22 : 22) : 0}vw) scaleX(.02)` }, { transform: 'translate(-50%,-50%)' }], 760, { delay: 200 }) }); await wait(260); shake(12, 400); const b = burst(60, W / 2, H * .44, ['#e8a0d0', '#9a3f86', ...BRASS], { v: 620 }); draw((t, dt) => { b(dt); if (t < .5) { g.fillStyle = CREAM; const w = 10 * (1 - t * 2); g.beginPath(); for (let k = 0; k <= 10; k++) g.lineTo(W / 2 + (k % 2 ? 22 : -18) - w, H * k / 10); for (let k = 10; k >= 0; k--) g.lineTo(W / 2 + (k % 2 ? 22 : -18) + w, H * k / 10); g.fill() } }); title('분열', add.map(a => eraName(E(a))).join(' · ') + ' 시간선에 추가', '#9a3f86'); await wait(1900) },
    async protect({ e }) { const f = put('fx-poster', pic(poster(E(e)))); rise(f); await wait(380); const s = put('fx-shield', pic('fx_shield')); drop(s); await wait(290); shake(10); spark(40, W / 2, H * .46, BRASS); title('예정된 분기', `${eraName(E(e))} · 게임 끝까지 보호`, '#2f8f86'); await wait(1300) },
    async stasis({ e }) { const f = put('fx-poster', pic(poster(E(e)))); rise(f); await wait(380); go(f, [{ filter: 'none' }, { filter: 'saturate(.3) brightness(1.1) hue-rotate(160deg)' }], 700); const s = put('fx-ic xl', pic('ic_ice')); go(s, [{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: .95 }], 620); spark(50, W / 2, H * .44, ['#d8f4ff', '#8fc8e8', '#fff'], { g: 160 }); title('역사의 정체', `${eraName(E(e))} · 다음 라운드 끝까지 멈춤`, '#2f6f9a'); await wait(1600) },
    async restore({ e }) { const x = E(e), f = put('fx-poster', pic(poster(x))); rise(f); go(q('img', f), [{ filter: 'sepia(1) brightness(.7)', transform: 'scale(1.3)' }, { filter: 'none', transform: 'none' }], 1500); const y = put('fx-ic', pic('ic_ap')); go(y, [{ transform: 'translate(-50%,-50%) rotate(0)' }, { transform: 'translate(-50%,-50%) rotate(-1080deg)', offset: .8 }, { transform: 'translate(-50%,-50%) rotate(-1080deg) scale(0)' }], 1500, { easing: 'ease-in-out' }); title('역사의 복원', `${eraName(x)} · 한 라운드 전으로`, '#9a3f86'); await wait(1900) },
    async retile({ e, ks }) { const h = boardBig(E(e)); await wait(260); ks.forEach((k, n) => { const t = q(`[data-k="${k}"]`, h); if (t) go(t, [{ transform: 'rotateX(0) translateY(0)' }, { transform: 'rotateX(90deg) translateY(-30%)', offset: .5 }, { transform: 'none' }], 620, { delay: n * 90 }) }); await wait(ks.length * 90 + 300); shake(8, 240); title(eraName(E(e)), `지역 ${ks.length}곳이 바뀌었습니다`, '#9a3f86'); await wait(1200) },
    async neutral({ e, ks }) { const h = boardBig(E(e)); await wait(300); for (const k of ks) { const t = q(`[data-k="${k}"]`, h); if (!t) continue; const b = t.getBoundingClientRect(); go(t, [{ filter: 'none' }, { filter: 'brightness(2) grayscale(1)', offset: .3 }, { filter: 'grayscale(.8)' }], 700); spark(26, b.left + b.width / 2, b.top + b.height * .6, ['#5a2f6a', '#c8a8ea', CREAM], { up: 160 }); shake(6, 160); await wait(300) } title(eraName(E(e)), ks.length ? `지역 ${ks.length}곳이 중립이 되었습니다` : '청색 지역이 없습니다', '#9a3f86'); await wait(1200) },
    async butterfly({ ks }) { const f = put('fx-ic', pic('c_r_butterfly')); go(f, [{ transform: 'translate(-90vw,-20%) rotate(-20deg) scale(.6)' }, { transform: 'translate(-50%,-50%) rotate(6deg)', offset: .5 }, { transform: 'translate(70vw,-90%) rotate(20deg) scale(.5)' }], 1700, { easing: 'ease-in-out' }); for (const k of ks) { await wait(1500 / ks.length); const c = k; void c; spark(26, W * Math.random(), H * (.2 + Math.random() * .4), ['#e8842f', '#7b57ab', '#ffe08a'], { g: 80 }) } title('나비효과', ks.map(placeOf).slice(0, 4).join(', ') + ' 흔들림', '#9a3f86'); await wait(1300) },
    async gift() { const f = put('fx-full', scene(now22())); go(f, [{ opacity: 0 }, { opacity: 1 }], 240); const s = put('fx-ic', pic('ic_gift')); go(s, [{ transform: 'translate(-50%,-120vh) rotate(-20deg)' }, { transform: 'translate(-50%,-50%)', offset: .6 }, { transform: 'translate(-50%,-50%) scale(1.15,.84)', offset: .75 }, { transform: 'translate(-50%,-50%)' }], 760, { easing: 'ease-in' }); await wait(480); shake(8, 220); spark(50, W / 2, H * .5, BRASS, { up: 200 }); title('내일의 유산', '22세기에 가장 먼저 워프하면 토큰 3개', '#c0651f'); await wait(1300) },
    async flow({ who, from, to }) { const f = put('fx-full', scene(E(from))); go(f, [{ opacity: 0 }, { opacity: 1 }], 200); const w = put('fx-who', who.map(i => pawn(i)).join(''), '', f); await wait(420); go(w, [{ transform: 'translate(-50%,0)' }, { transform: 'translate(-50%,-10%) rotate(-10deg)', offset: .3 }, { transform: 'translate(-160vw,-20%) rotate(-60deg)' }], 1000, { easing: 'ease-in' }); draw(t => { for (const [k, c] of ['#1f5a7a', '#2f8f96', '#8fe0cf'].entries()) { g.fillStyle = c; g.beginPath(); const y = H * (.62 + k * .1), x = W * 1.3 - t * W * 1.5 + k * 60; g.moveTo(W + 60, H); g.lineTo(x, H); for (let n = 0; n <= 20; n++) g.lineTo(x + (W + 60 - x) * n / 20, y + Math.sin(n * 1.1 + t * 9 + k) * 22 - (n < 3 ? 60 - n * 20 : 0)); g.fill() } }); await wait(900); still(); const n = put('fx-full', scene(E(to))); go(n, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0)' }], 420); title('시간의 역류', `${who.map(i => 'P' + (i + 1)).join(', ')} → ${eraName(E(to))}`, '#2f6f9a'); await wait(1200) },
    // 대격변: 시대가 카드처럼 뒤집혀 분기 문명으로 바뀐다
    async cataclysm({ was }) {
      const p = put('fx-pan', was.map(x => { const e = E(x.uid); return `<div class="flipc"><div>${pic(`era${x.pair}_${x.face}`)}${pic(poster(e), 'bk')}</div><span>${PAIRS[x.pair][x.face]}</span></div>` }).join(''), `--n:${Math.max(3, was.length)};--m:${Math.max(2, Math.ceil(was.length / 2))}`); rise(p); title('대격변', '미래가 다른 문명으로 뒤집힙니다', '#9a3f86'); await wait(620); const a = burst(90, W / 2, H * .45, ['#e8a0d0', '#9a3f86', CREAM, '#ffd24a'], { v: 700, life: 2.2 }); draw((t, dt) => a(dt)); shake(20, 900)
      for (const [k, c] of [...p.children].entries()) { go(c.firstChild, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg) scale(1.16)', offset: .5 }, { transform: 'rotateY(180deg)' }], 640); setTimeout(() => { const s = c.querySelector('span'); if (s) s.textContent = eraName(E(was[k].uid)) }, 320 / speed); await wait(200) } await wait(1500)
    },
    async collapse({ e }) {
      const X = E(e), vo = put('fx-poster tall', pic('fx_void')), f = put('fx-poster tall', pic(poster(X))); go(f, [{ opacity: 0 }, { opacity: 1 }], 260)
      title('파괴', `${eraName(X)}의 시간이 무너집니다`); const im = img(poster(X)); await (im.decode ? im.decode().catch(() => { }) : 0); await wait(620)
      const b = f.getBoundingClientRect(), ox = b.left + b.width * .55, oy = b.top + b.height * .42, cr = Array.from({ length: 13 }, (_, k) => { let a = k * .4833 + Math.random() * .25, p = [[ox, oy]], r = 0; while (r < b.height) { r += 22 + Math.random() * 44; a += (Math.random() - .5) * .42; p.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]) } return p })
      draw(t => { g.save(); g.beginPath(); g.rect(b.left, b.top, b.width, b.height); g.clip(); const st = t < .35 ? .22 : t < .7 ? .5 : 1; for (const [c, w] of [[INK, 7], [CREAM, 2.4]]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; for (const p of cr) { g.beginPath(); p.slice(0, Math.max(2, p.length * st | 0)).forEach(q => g.lineTo(...q)); g.stroke() } } g.restore() })
      for (const a of [5, 9, 16]) { shake(a, 240); await wait(340) }
      const nx = 6, ny = 10, pt = []; for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++) pt.push([(k + (k && k < nx ? (Math.random() - .5) * .7 : 0)) / nx, (j + (j && j < ny ? (Math.random() - .5) * .7 : 0)) / ny])
      const sh = []; for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const a = j * (nx + 1) + k, c = a + nx + 1; for (const t of [[a, a + 1, c], [a + 1, c + 1, c]]) { const v = t.map(n => pt[n]), mx = (v[0][0] + v[1][0] + v[2][0]) / 3, my = (v[0][1] + v[1][1] + v[2][1]) / 3, dx = (mx - .55) * b.width, dy = (my - .42) * b.height, d = Math.hypot(dx, dy) + 20; sh.push({ v, mx, my, x: b.left + mx * b.width, y: b.top + my * b.height, vx: dx / d * (260 + Math.random() * 420), vy: dy / d * (260 + Math.random() * 420), r: 0, w: (Math.random() - .5) * 9, d }) } }
      f.style.visibility = 'hidden'; q('.fx-title').remove(); shake(22, 520); const cx = b.left + b.width / 2, cy = b.top + b.height * .46
      draw((t, dt) => { let live = 0; for (const s of sh) { const pull = Math.max(0, t - .45); s.vx += (cx - s.x) * pull * 9 * dt; s.vy += (cy - s.y) * pull * 9 * dt; s.vx *= 1 - 1.5 * dt; s.vy *= 1 - 1.5 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.w * dt; const k = Math.max(0, 1 - Math.max(0, t - .55) / 1.15); if (!k) continue; live = 1; g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.scale(k, k); g.beginPath(); s.v.forEach(p => g.lineTo((p[0] - s.mx) * b.width, (p[1] - s.my) * b.height)); g.closePath(); g.strokeStyle = CREAM; g.lineWidth = 2.5; g.stroke(); g.clip(); g.drawImage(im, -s.mx * b.width, -s.my * b.height, b.width, b.height); g.restore() } })
      go(q('img', vo), [{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 1800); await wait(1300); stamp('소멸', '#d4472c', 'left:50%;top:46%'); shake(8, 200)
      title(eraName(X) + ' 소멸', '시간선에서 영구히 사라졌습니다'); await wait(1650)
    },

    async destroy({ e }) { await SC.collapse({ e }) },
    async shove() { }, async boost({ i }) { const t = put('fx-mid', pawn(i)); rise(t, 260); const s = put('fx-ic', pic('ic_ap')); go(s, [{ transform: 'translate(-50%,-50%) scale(.3) rotate(0)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1.5) rotate(1440deg)', opacity: 0 }], 1000); await wait(260); stamp('+2 AP', '#1f8a86', 'left:64%;top:26%'); title('행동력 증가', `P${i + 1} · 이번 차례 행동력 +2`, '#1f8a86'); await wait(1000) },
    async pure({ i }) { const t = put('fx-mid', pawn(i)); rise(t, 260); await wait(200); const b = t.getBoundingClientRect(); const l = Array.from({ length: 36 }, () => ({ x: b.left + Math.random() * b.width, y: b.bottom, r: 5 + Math.random() * 20, v: 160 + Math.random() * 260, d: Math.random() * .5 })); draw((t, dt) => l.forEach(p => { if (t < p.d) return; p.y -= p.v * dt; g.globalAlpha = Math.max(0, 1 - (t - p.d) / 1.2); g.fillStyle = '#bff0e0'; g.beginPath(); g.arc(p.x + Math.sin(t * 4 + p.r) * 10, p.y, p.r, 0, 7); g.fill(); g.strokeStyle = '#2f9a8a'; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1 })); go(q('.pawn', t), [{ filter: 'hue-rotate(60deg) brightness(.7)' }, { filter: 'none' }], 800); title('정화', `P${i + 1}의 시간오염 ${S.ps[i].cont}`, '#2f9a6a'); await wait(1250) },
    async gain({ i, n }) { const t = put('fx-mid', pawn(i)); rise(t, 260); const b = t.getBoundingClientRect(); for (let k = 0; k < Math.min(n, 12); k++) { const s = put('fx-coinfly', pic('ic_coin'), `left:${W / 2}px;top:${H * .5}px`), x = (Math.random() - .5) * W * .5; go(s, [{ transform: `translate(${x}px,-80vh) rotate(0)` }, { transform: `translate(${x * .3}px,${H * .08}px) rotate(500deg) scale(.7)` }], 520, { delay: k * 70, easing: 'cubic-bezier(.5,0,1,1)' }) } await wait(420 + Math.min(n, 12) * 50); stamp('+' + n, '#c0651f', 'left:64%;top:26%'); spark(26, W / 2, H * .6, BRASS, { up: 200 }); title('토큰 획득', `P${i + 1} · 토큰 ${n}개`, '#c0651f'); await wait(950); void b },

    async lost({ i }) { put('fx-full', pic('fx_void')); go(q('.fx-full img'), [{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.5) rotate(9deg)' }], 2800, { easing: 'linear' }); const p = put('fx-fall', pawn(i)); go(p, [{ transform: 'translate(-50%,-90vh) rotate(-60deg) scale(1.5)' }, { transform: 'translate(-50%,-50%) rotate(160deg) scale(1)', offset: .45 }, { transform: 'translate(-20%,-70%) rotate(330deg) scale(.42)' }], 2600, { easing: 'ease-out' }); title('시간미아', `P${i + 1} · 다음 차례를 쉽니다`, '#5a3560'); await wait(2000) },
    async rest({ i }) { put('fx-full', pic('fx_void')); const p = put('fx-fall', pawn(i)); go(p, [{ transform: 'translate(-50%,-50%) rotate(0) scale(.8)' }, { transform: 'translate(-50%,-50%) rotate(360deg) scale(.7)' }], 5000, { easing: 'linear' }); title('시간미아', `P${i + 1} · 이번 차례를 쉽니다`, '#5a3560'); await wait(1500) },
    async return({ i, e }) { const f = put('fx-full', scene(E(e))); go(f, [{ clipPath: 'circle(0% at 50% 30%)' }, { clipPath: 'circle(120% at 50% 30%)' }], 460); await wait(240); const l = SC.enter(f, E(e), i); await wait(520); l.style.visibility = ''; go(l, [{ transform: 'translate(-50%,-110vh) rotate(-260deg)' }, { transform: 'translate(-50%,0)', offset: .7 }, { transform: 'translate(-50%,0) scale(1.14,.84)', offset: .8 }, { transform: 'translate(-50%,0)' }], 820, { easing: 'ease-in' }); await wait(590); shake(8, 220); title('귀환', `P${i + 1} · ${eraName(E(e))}`, '#d98b2b'); await wait(1100) },

    // 업적·미션
    async medal(who, big, small) {
      const m = put('fx-medal', pic('fx_medal')); stage.insertBefore(put('fx-rays', '', '--c:#c8923a'), m); go(m, [{ transform: 'translate(-50%,-130vh) rotate(-16deg)' }, { transform: 'translate(-50%,-50%) rotate(9deg)', offset: .45 }, { transform: 'translate(-50%,-50%) rotate(-6deg)', offset: .68 }, { transform: 'translate(-50%,-50%) rotate(3deg)', offset: .86 }, { transform: 'translate(-50%,-50%)' }], 1200, { easing: 'ease-in-out' }); go(q('.fx-rays'), [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(40deg)' }], 2800, { delay: 450 })
      await wait(560); shake(6, 200); spark(90, W / 2, H * .42, [...BRASS, ...who.map(i => COL[i])], { v: 700, up: 200, life: 2.6, g: 520 }); const w = put('fx-who', who.map(i => pawn(i)).join('')); go(w, [{ transform: 'translate(-50%,70vh)' }, { transform: 'translate(-50%,0)' }], 480); await wait(240); title(big, small, '#c0651f'); await wait(1900)
    },
    async feat({ i, n }) { await SC.medal([i], n === 1 ? '최초의 시간 개변' : '두 번째 시간 개변', `P${i + 1} · 업적 달성 +${n === 1 ? 5 : 3}점`) },
    async mission({ who, name, desc }) { await SC.medal(who, '공통 미션 달성 · ' + name, `${who.map(i => 'P' + (i + 1)).join(', ')} · ${desc}`) },
    async family({ who, list }) { await SC.medal([who], '계열 업적', `P${who + 1} · ${list.join(', ')} · +${list.length * 4}점`) },
    async goal({ i, name, desc, final }) {
      const e = put('fx-letter', `<div class="paper"><small>개인 미션 달성</small><strong>${name}</strong><span>${desc}</span><em>+8점</em></div>${pic('fx_letter')}<div class="wax">${pic('fx_wax')}</div>`)
      go(e, [{ transform: 'translate(-50%,-50%) translateY(80vh) rotate(-20deg)' }, { transform: 'translate(-50%,-50%) rotate(-3deg)' }], 560); if (final) { put('fx-side l small', pawn(i)); go(q('.fx-side'), [{ transform: 'translateX(-60vw)' }, { transform: 'none' }], 480) } await wait(760)
      const x = q('.wax'); go(x, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) scale(1.3)', offset: .5 }, { transform: 'translate(-50%,-50%) scale(.2) rotate(50deg)', opacity: 0 }], 420); await wait(230); shake(6, 180)
      const b = e.getBoundingClientRect(), p = burst(44, b.left + b.width / 2, b.top + b.height * .56, ['#d4472c', '#8f2f2a', '#f2a08a', '#f3cf7a'], { v: 460 }), c = burst(70, W / 2, H * .3, [...BRASS, COL[i], LITE[i]], { v: 620, up: 220, life: 2.6, g: 460 }); draw((t, dt) => { p(dt); if (t > .4) c(dt) })
      go(q('.paper'), [{ transform: 'translate(-50%,0) scale(.9)' }, { transform: 'translate(-50%,-92%) scale(1)' }], 700, { delay: 120 }); await wait(500); q('.paper').style.zIndex = 3; title('개인 미션 달성', final ? `P${i + 1} ${WHO[i]}` : '이 화면은 당신에게만 보입니다', COL[i]); await wait(2300)
    }
  }
  async function play(list, o = {}) {
    if (!list.length || speed === 0) return
    root = document.getElementById('fx'); root.hidden = false; root.innerHTML = '<div class="fx-stage"></div><canvas></canvas><div class="fx-bars"></div><button class="fx-skip" type="button">모두 건너뛰기</button><p class="fx-hint">화면을 누르면 다음 장면</p>'
    stage = root.firstChild; cv = q('canvas', root); g = cv.getContext('2d'); size(); addEventListener('resize', size)
    let all = false; const kill = () => { if (tok && !tok.dead) { tok.dead = true; tok.kill.splice(0).forEach(f => f()) } }
    root.onclick = e => { if (e.target.closest('.fx-skip')) all = true; kill() }
    const key = e => { if (e.key === 'Escape') { all = true; kill() } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); kill() } }; addEventListener('keydown', key)
    q('.fx-skip', root).focus({ preventScroll: true })
    go(root, [{ opacity: 0 }, { opacity: 1 }], 240)
    for (const ev of list) {
      if (all) break; tok = { dead: false, kill: [] }; root.dataset.scene = ev.t === 'destroy' ? 'collapse' : ev.t === 'exile' ? 'warp' : ev.t
      try { await SC[ev.t](ev) } catch (e) { if (e !== SKIP) console.error(e) }
      const t = tok; tok = { dead: false, kill: [] }; t.dead = true; still(); stage.getAnimations().forEach(a => a.cancel()); stage.innerHTML = ''; tok.dead = false
    }
    removeEventListener('keydown', key); removeEventListener('resize', size); root.onclick = null; root.hidden = true; root.innerHTML = ''
  }
  const need = new Set()
  const preload = l => l.forEach(n => { if (!need.has(n)) { need.add(n); img(n) } })
  return { play, preload, get speed() { return speed }, set speed(v) { speed = v } }
})()
