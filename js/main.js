// 화면 — 시간선, 육각타일 맵, 손패, 대응 창, 결산
const app = document.getElementById('app'), modal = document.getElementById('modal')
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)]
const btn = (s, f, c = '', o = '') => `<button type="button" class="${c}" onclick="${f}" ${o}>${s}</button>`
const ro = w => { const k = (w.charCodeAt(w.length - 1) - 44032) % 28; return w + (k > 0 && k !== 8 ? '으로' : '로') }
const setup = { count: 2, fx: 1 }
const ui = { p: null, done: null, view: 0, card: null, tile: null, ask: null, busy: false, msg: '' }
const page = (name, html) => { document.body.dataset.view = name; app.innerHTML = html; scrollTo(0, 0) }
const sleep = ms => new Promise(r => setTimeout(r, ms))

/* ───────── 제목 ───────── */
const pick1 = (key, label, list) => `<fieldset><legend>${label}</legend><div class="opts">${list.map(([v, t]) => `<label><input type="radio" name="${key}" value="${v}" ${setup[key] === v ? 'checked' : ''} onchange="setup.${key}=+this.value"><span>${t}</span></label>`).join('')}</div></fieldset>`
function home() {
  closeModal(); ui.done = null; ui.ask = null
  page('home', `<div class="keyart">${img('title')}</div><div class="intro"><p class="kicker">2150년, 역사를 두고 벌이는 전쟁</p><h1 aria-label="TIME PARADOX"><span>TIME</span><span class="cut" data-t="PARADOX">PARADOX</span></h1>
  <p class="lead">과거는 기록이 아니다. <br>아직 끝나지 않은 전쟁이다.</p>
  <form class="ticket" onsubmit="event.preventDefault();begin()">${pick1('count', '여행자', [2, 3, 4].map(n => [n, n + '인']))}${pick1('fx', '연출', [[1, '보통'], [1.8, '빠르게'], [0, '끄기']])}
  <p class="fine">8라운드 · 한 차례 3 AP · 한 기기를 돌려 가며 플레이</p><button class="go">시간선 열기</button></form><div class="btns">${btn('룰 요약', 'openRules()', 'plain')}${btn('이야기', 'openStory()', 'plain')}</div></div>`)
}
let gameNo = 0
async function begin() {
  FX.speed = setup.fx; const me = ++gameNo, live = f => (...a) => me === gameNo ? f(...a) : new Promise(() => { })
  Object.assign(ui, { p: null, done: null, card: null, tile: null, ask: null, msg: '' })
  FX.preload(['back', 'back_rev', 'fx_portal', 'fx_shield', 'fx_chain', 'fx_medal', 'fx_void', ...['lock', 'jail', 'ice', 'hour', 'coin', 'crown', 'ap', 'gift'].map(k => 'ic_' + k), ...TYPES.map((_, i) => 'reg' + i), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => `era${i}_0`), ...[0, 1, 2, 3].slice(0, setup.count).flatMap(i => ['pawn' + i, 'fx_flag' + i, `hand${i}b`, `hand${i}f`])])
  const s = await playGame({ act: live(uiAct), react: live(uiReact), choose: live(uiChoose), revise: live(uiRevise), discard: live(uiDiscard), turn: live(uiTurn), fx: live(uiFx) }, setup.count)
  await live(finish)(s)
}

/* ───────── 화면 조각 ───────── */
const mdl = p => p.cont >= 7 ? 'bad' : p.cont >= 4 ? 'warn' : ''
const gauge = p => `<span class="gauge ${mdl(p)}" title="시간오염 ${p.cont}">${Array.from({ length: 12 }, (_, k) => `<i class="${k < p.cont ? 'on' : ''} z${k < 3 ? 0 : k < 6 ? 1 : 2}"></i>`).join('')}</span>`
const states = p => [[p.lost, '시간미아'], [p.veil, '보호막', 'good'], [p.now.lock || p.next.lock, '시간 봉쇄'], [p.now.jail || p.next.jail, '감옥'], [p.now.freeze || p.next.freeze, '토큰 동결'], [p.next.rob, 'AP −1']].filter(a => a[0]).map(a => `<em class="${a[2] || ''}">${a[1]}</em>`).join('')
const crew = () => `<ul class="crew">${(S.order.length ? S.order : S.ps.map(p => p.i)).map(i => { const p = S.ps[i]; return `<li data-p="${i}" class="${ui.p === p ? 'me' : ''}" style="--c:${COL[i]}"><button type="button" onclick="tapPlayer(${i})">${img('pawn' + i, 'face')}<span class="who">${tag(i)} ${WHO[i]}</span><span class="cnt">${img('ic_coin')}<b>${p.tok}</b>${img('ic_cards')}<b>${p.hand.length}</b>${img('ic_hex')}<b>${mine(i).length}</b>${img('ic_crown')}<b>${ruled(i).length}</b></span><span class="cont">${img('ic_sin')}<b>${p.cont}</b>${gauge(p)}</span><span class="st">${states(p)}</span></button></li>` }).join('')}</ul>`
const strip = () => `<div class="line" role="group" aria-label="시간선">${alive().map(e => { const own = S.ps.map(p => [p.i, e.regions.filter(r => r.owner === p.i).length]).filter(a => a[1]); return `<button type="button" class="tl ${e.open ? '' : 'hid'} ${ui.view === e.uid ? 'on' : ''}" data-u="${e.uid}" onclick="tapEra(${e.uid})" aria-label="${eraName(e)}${e.open ? '' : ' 미공개'}">${img(poster(e), 'art')}<span class="plate">${eraName(e)}</span>${e.ruler >= 0 ? img('fx_flag' + e.ruler, 'rul', `P${e.ruler + 1} 지배`) : ''}<span class="own">${own.map(([i, n]) => `<i style="--c:${COL[i]}">${n}</i>`).join('')}</span><span class="at">${S.ps.filter(p => !p.lost && p.era === e.uid).map(p => img('pawn' + p.i)).join('')}</span>${e.open ? '' : '<span class="closed">미공개</span>'}${e.prot ? img('fx_shield', 'prot', '보호됨') : ''}${e.stasis >= S.round ? '<span class="closed ice">정체</span>' : ''}<span class="note"></span></button>` }).join('')}</div>`
const topbar = () => `<header class="bar"><span class="logo">TIME PARADOX</span><span class="round"><b>${S.round}</b>/ 8 라운드</span><span class="lap">${S.over ? '종료' : (S.turn < S.n ? '첫' : '둘째') + ' 바퀴'}</span><button type="button" class="mission" onclick="showCard('${S.pub}')"><i>공통 +5</i><b>${card(S.pub).name}</b><em>${card(S.pub).text.replace('게임이 끝날 때 ', '')}</em></button><nav>${btn('기록', 'openLog()')}${btn('카드', 'openCards()')}${btn('룰', 'openRules()')}${btn('나가기', 'askHome()')}</nav></header>`
const ICON = [['move', '이동'], ['invest', '투자'], ['warp', '워프'], ['token', '토큰 +3'], ['draw', '카드 +2'], ['purify', '정화 −2']]
const why = (p, t) => p.ap < 1 ? '행동력이 없습니다' : { move: moveWhy(p), invest: investWhy(p), warp: whyNot(p, 'warp') && (warpWhy(p) || '갈 수 있는 공개 시대가 없습니다'), token: p.now.freeze ? '자원 동결로 토큰을 얻을 수 없습니다' : '', draw: '', purify: p.cont ? '' : '시간오염이 0입니다' }[t]
const fan = p => { const h = p.hand, n = h.length, m = (n - 1) / 2; return h.map((c, k) => `<div class="slot" style="--o:${m ? ((k - m) / m).toFixed(3) : 0};--n:${n};z-index:${k + 1}"><button type="button" class="card" data-i="${k}" data-c="${c}" onclick="tapCard(${k})">${img('c_' + c, '', card(c).name)}</button></div>`).join('') }

function render(deal) {
  if (!S || S.over) return
  const p = ui.p; if (!alive().some(e => e.uid === ui.view && e.open)) ui.view = p ? p.era : now22().uid
  const e = eraOf(ui.view)
  const old = $('.line')?.scrollLeft
  page('play', topbar() + strip() + `<div class="mid" style="--bg:url(../assets/${poster(e)}.webp)">${crew()}<div class="stage">${img(poster(e), 'sky')}<h2 class="era">${eraName(e)}<small>${eraYear(e) < 0 ? '기원전 ' + -eraYear(e) : '서기 ' + eraYear(e)}${e.ruler >= 0 ? ` · P${e.ruler + 1} 지배` : ''}</small></h2>${boardHTML(e, { me: p?.i })}</div><aside class="info" id="info"></aside></div>` +
    (p ? `<section class="dock" style="--c:${COL[p.i]}"><div class="acts">${ICON.map(([k, t]) => `<button type="button" data-a="${k}" onclick="tapAct('${k}')">${img('ic_' + k)}<span>${t}</span></button>`).join('')}</div><div class="hold">${img(`hand${p.i}b`, 'palm')}<div class="fan">${fan(p)}</div>${img(`hand${p.i}f`, 'thumb')}</div><div class="end"><span class="ap" aria-label="남은 행동력 ${p.ap}">${Array.from({ length: Math.max(3, p.ap) }, (_, k) => img('ic_ap', k < p.ap ? '' : 'off')).join('')}</span>${btn('차례 마치기', 'endTurn()', 'plain')}${btn('개인 미션', `showCard('${p.mission}')`, 'plain sm')}</div></section>` : '<section class="dock"></section>'))
  if (old) $('.line').scrollLeft = old
  if (p && deal) { $('.hold').animate([{ transform: 'translateY(110%) rotate(6deg)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.1)' }); $('.line .on')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }
  $('.stage').onclick = ev => { const t = ev.target.closest('.hx'); if (t) tapTile(t.dataset.k) }; const f = $('.fan')
  if (f) f.onpointermove = ev => { if (!ev.buttons || ui.ask) return; const c = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-i]'); if (c && +c.dataset.i !== ui.card) { ui.card = +c.dataset.i; ui.tile = null; mark() } }
  FX.preload([poster(e), ...(p ? p.hand.map(c => 'c_' + c) : [])]); mark()
}
// 선택 상태만 다시 칠한다
function mark() {
  const p = ui.p, a = ui.ask, st = a?.step
  document.body.classList.toggle('asking', !!st)
  $$('.hx').forEach(t => { const k = t.dataset.k, can = st && (st.k === 'region' || st.k === 'tile') && st.opts.includes(k); t.classList.toggle('can', !!can); t.classList.toggle('sel', !!(can ? a.val.includes(k) : !st && ui.tile === k)) })
  $$('.tl').forEach(t => { const u = +t.dataset.u, can = st && st.k === 'era' && st.opts.includes(u), far = st && ['region', 'tile'].includes(st.k) && st.opts.some(k => unK(k).e.uid === u); t.classList.toggle('can', !!(can || far && u !== ui.view)); t.classList.toggle('sel', !!(can && a.val.includes(u))); $('.note', t).textContent = can && st.note ? st.note(u) : '' })
  $$('.crew li').forEach(t => { const i = +t.dataset.p, can = st && st.k === 'player' && st.opts.includes(i); t.classList.toggle('can', !!can); t.classList.toggle('sel', !!(can && a.val.includes(i))) })
  if (p) {
    $$('.acts button').forEach(b => b.classList.toggle('off', !!why(p, b.dataset.a)))
    $$('.card').forEach(b => { b.classList.toggle('up', +b.dataset.i === ui.card); b.classList.toggle('dim', !!whyNot(p, b.dataset.c)) })
  }
  info()
}
const okBtn = (t, f, dis) => btn(t, f, 'go', dis ? 'disabled' : '')
function info() {
  const b = $('#info'); if (!b) return; const p = ui.p, a = ui.ask
  if (a) {
    const s = a.step, many = (s.max || 1) > 1
    if (s.k === 'num') { const v = a.val[0]; b.innerHTML = `<p class="ttl">${a.title || ''}</p><b>${s.msg}</b><div class="step">${btn('−', 'numBy(-1)', 'plain', v <= s.min ? 'disabled' : '')}<output>${v}</output>${btn('+', 'numBy(1)', 'plain', v >= s.max ? 'disabled' : '')}</div>${s.max > s.min ? `<input type="range" min="${s.min}" max="${s.max}" value="${v}" aria-label="${s.msg}" oninput="numTo(+this.value)">` : ''}<div class="btns">${a.cancel ? btn('취소', 'askCancel()', 'plain') : ''}${okBtn('확정', 'askOK()')}</div>` }
    else b.innerHTML = `<p class="ttl">${a.title || ''}</p><b>${s.msg}</b>${many ? `<p>${a.val.length} / ${s.max} 선택</p>` : a.val.length ? `<p>${label(s, a.val[0])}</p>` : ''}<div class="btns">${a.cancel ? btn('취소', 'askCancel()', 'plain') : ''}${okBtn('확정', 'askOK()', a.val.length < (s.min || 1))}</div>`
    return
  }
  if (!p) { b.innerHTML = ''; return }
  if (ui.card !== null && p.hand[ui.card]) { const c = p.hand[ui.card], d = card(c), w = whyNot(p, c); b.innerHTML = `<p class="ttl">${KIND[d.type]} · ${d.ap} AP · 오염 ${d.cont ? '+' + d.cont : 0}</p><b>${d.name}</b><p>${d.text}</p>${w ? `<p class="no">${w}</p>` : ''}<div class="btns">${w ? '' : okBtn(c === 'warp' ? '워프하기' : '사용하기', 'useCard()')}</div>`; return }
  if (ui.tile) {
    const { e, pos } = unK(ui.tile), r = e.regions[pos], on = e.uid === p.era && pos === p.pos, can = e.uid === p.era && walkList(p).includes(ui.tile) && !moveWhy(p) && p.ap > 0
    b.innerHTML = `<p class="ttl">${r ? CATS[cat(r.t)] + ' 지역 · ' + POS[pos] : '시대 중앙'}</p><b>${r ? TYPES[r.t] : eraName(e)}</b><p>${!r ? '투자할 수 없는 자리입니다.' : r.owner < 0 ? '중립 지역. 토큰 1개부터 점령할 수 있습니다.' : `${tag(r.owner)} 영향력 <b>${r.inf}</b>${r.owner !== p.i ? ` · 빼앗으려면 ${r.inf + 1}개 이상` : ''}`}</p>${r && r.block ? `<p class="no">P${r.block.by + 1}이 봉쇄 중</p>` : ''}<div class="btns">${can ? okBtn('여기로 이동 · 1 AP', `submit({t:'move',to:'${ui.tile}'})`) : ''}${on && r ? (investWhy(p) || p.ap < 1 ? `<p class="no">${investWhy(p) || '행동력이 없습니다'}</p>` : okBtn(r.owner === p.i ? '강화하기 · 1 AP' : '투자하기 · 1 AP', "tapAct('invest')")) : ''}</div>`; return
  }
  b.innerHTML = `<p class="ttl">${tag(p.i)} ${WHO[p.i]}의 차례</p><b>${ui.msg || (p.ap ? `행동력 ${p.ap} 남음` : '행동력을 다 썼습니다')}</b><p>${p.cont >= 7 ? '시간오염 7 이상: 워프와 영향력 행사 금지' : p.cont >= 4 ? '시간오염 4 이상: 워프 금지' : '행동, 카드, 타일을 눌러 보세요.'}</p>`
}
const label = (s, v) => s.k === 'era' ? eraName(eraOf(v)) + (s.note && s.note(v) ? ' · ' + s.note(v) : '') : s.k === 'player' ? `P${v + 1} ${WHO[v]}` : (() => { const { e, pos } = unK(v), r = e.regions[pos]; return `${eraName(e)} ${pos < 0 ? '중앙' : TYPES[r.t] + (r.owner >= 0 ? ` (P${r.owner + 1}, ${r.inf})` : '')}` })()

/* ───────── 고르기 ───────── */
function ask(step, o = {}) {
  if (step.k === 'cards') return pickCards(step, o)
  return new Promise(res => {
    ui.card = o.keep ? ui.card : null; ui.tile = null; ui.ask = { step, val: step.k === 'num' ? [Math.min(step.max, Math.max(step.min, step.def || step.min))] : step.opts.length === 1 && !(step.max > 1) ? [step.opts[0]] : [], title: o.title, cancel: o.cancel, res }
    if (step.k === 'region' || step.k === 'tile') { const u = unK(step.opts[0]).e.uid; if (u !== ui.view && !step.opts.some(k => unK(k).e.uid === ui.view)) { ui.view = u; render() } }
    if (step.k === 'era') $('.tl.can')?.scrollIntoView({ inline: 'center', block: 'nearest' }); mark()
  })
}
function toggle(v) { const a = ui.ask, m = a.step.max || 1; if (!a.step.opts.includes(v)) return; const k = a.val.indexOf(v); if (m > 1) { k >= 0 ? a.val.splice(k, 1) : a.val.length < m && a.val.push(v) } else { if (k >= 0) return askOK(); a.val = [v] } mark() }
function askOK() { const a = ui.ask; if (!a || a.val.length < (a.step.min && a.step.k !== 'num' ? a.step.min : 1)) return; ui.ask = null; a.res((a.step.max || 1) > 1 && a.step.k !== 'num' ? a.val : a.val[0]) }
function askCancel() { const a = ui.ask; if (!a?.cancel) return; ui.ask = null; a.res(null); mark() }
const numTo = v => { const s = ui.ask.step; ui.ask.val = [Math.min(s.max, Math.max(s.min, v))]; $('#info output').textContent = ui.ask.val[0]; const r = $('#info input'); if (r) r.value = ui.ask.val[0]; $$('#info .step button').forEach((b, k) => { b.disabled = k ? ui.ask.val[0] >= s.max : ui.ask.val[0] <= s.min }) }
const numBy = d => numTo(ui.ask.val[0] + d)
function pickCards(step, o = {}) {
  return new Promise(res => {
    const val = [], n = step.opts.length; openModal(`<h2>${step.msg}</h2>${o.sub ? `<p>${o.sub}</p>` : ''}<div class="deck ${n > 12 ? 'many' : ''}">${step.opts.map((c, k) => `<button type="button" data-k="${k}">${img('c_' + c, '', card(c).name)}</button>`).join('')}</div><p class="desc">카드를 누르면 설명이 나옵니다.</p><div class="btns">${okBtn('확정', '', true)}</div>`, 'wide', true)
    const go = $('.go', modal); $('.deck', modal).onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k, i = val.indexOf(k); if (i >= 0) val.splice(i, 1); else { if (val.length >= step.max) val.shift(); val.push(k) } $$('.deck button', modal).forEach(x => x.classList.toggle('sel', val.includes(+x.dataset.k))); const d = card(step.opts[k]); $('.desc', modal).innerHTML = `<b>${d.name}</b> ${d.text}`; go.disabled = val.length < step.min }
    go.onclick = () => { closeModal(); res(val.map(k => step.opts[k])) }
  })
}
// 누르기
function tapTile(k) { if (ui.ask) { if (['region', 'tile'].includes(ui.ask.step.k)) toggle(k); return } ui.card = null; ui.tile = ui.tile === k ? null : k; mark() }
function tapEra(u) { const e = eraOf(u); if (ui.ask?.step.k === 'era' && ui.ask.step.opts.includes(u)) return toggle(u); if (!e.open) { ui.msg = '아직 공개되지 않은 시대입니다'; return mark() } ui.view = u; ui.tile = null; render() }
function tapPlayer(i) { if (ui.ask) { if (ui.ask.step.k === 'player') toggle(i); return } const p = S.ps[i]; if (!p.lost) { ui.view = p.era; ui.tile = null; render() } }
function tapCard(k) { if (ui.ask) { if (!ui.ask.cancel) return; askCancel() } ui.tile = null; ui.card = ui.card === k ? null : k; mark() }
function submit(m) { if (!ui.done) return; const d = ui.done; ui.done = null; ui.card = ui.tile = null; ui.msg = ''; d(m) }
const endTurn = () => { if (ui.ask) { if (!ui.ask.cancel) return; askCancel() } if (ui.p?.ap > 0) openModal(`<h2>행동력이 ${ui.p.ap} 남았습니다</h2><p>차례를 마치면 남은 행동력은 사라집니다.</p><div class="btns">${btn('계속하기', 'closeModal()', 'plain')}${btn('차례 마치기', "closeModal();submit({t:'end'})", 'go')}</div>`, 'small'); else submit({ t: 'end' }) }
async function tapAct(t) {
  const p = ui.p; if (!ui.done) return; if (ui.ask) { if (!ui.ask.cancel) return; askCancel() }
  const w = why(p, t); ui.card = ui.tile = null; if (w) { ui.msg = w; return mark() } ui.msg = ''
  if (t === 'move') { ui.view = p.era; render(); const to = await ask({ k: 'tile', msg: '이동할 타일을 고르세요', opts: walkList(p) }, { cancel: true, title: '이동 · 1 AP' }); if (to) submit({ t, to }) }
  else if (t === 'invest') { ui.view = p.era; render(); const r = cur(p), m = seizeMin(p, r), n = await ask({ k: 'num', msg: `${TYPES[r.t]}에 넣을 토큰`, min: m, max: p.tok }, { cancel: true, title: r.owner === p.i ? `강화 · 지금 ${r.inf}` : r.owner < 0 ? '점령 · 중립' : `탈취 · P${r.owner + 1}의 ${r.inf}보다 많이` }); if (n) submit({ t, n }) }
  else if (t === 'warp') { const to = await ask(warpStep(p), { cancel: true, title: '타임워프 · 1 AP · 오염 +1' }); if (to) submit({ t, to }) }
  else submit({ t })
}
const warpStep = p => ({ k: 'era', msg: '워프할 시대를 고르세요', opts: warpList(p), note: u => { const e = eraOf(u), t = toll(p, e); return [t ? `토큰 ${t}` : '무료', dist(e, here(p)) > 1 ? '좌표 사용' : ''].filter(Boolean).join(' · ') } })
async function useCard() {
  const p = ui.p, c = p.hand[ui.card]; if (!ui.done || !c || whyNot(p, c)) return
  if (c === 'warp') return tapAct('warp')
  const a = [], d = card(c); for (const f of ACT[c].ask || []) { const s = f(p, a); if (s.k === 'era' && c === 'faulty') s.note = warpStep(p).note; const v = await ask(s, { cancel: true, keep: true, title: d.name }); if (v === null) return; a.push(v) }
  submit({ t: 'card', c, a })
}

/* ───────── 엔진이 물어볼 때 ───────── */
function uiAct(p) { ui.p = p; render(); return new Promise(r => { ui.done = r }) }
const cover = (p, small, html) => `<div class="veil" style="--c:${COL[p.i]}">${img('pawn' + p.i, 'hero')}<div class="note"><p>${small}</p><h2>P${p.i + 1} ${WHO[p.i]}</h2>${html}</div></div>`
const waitBtn = (name, html) => new Promise(r => { page(name, html); $('.go').onclick = r })
async function uiTurn(p) {
  ui.p = null
  await waitBtn('veil', cover(p, `${S.round} / 8 라운드 · ${S.turn < S.n ? '첫' : '둘째'} 바퀴`, `<p>기기를 넘겨주세요. <br>다른 사람은 화면에서 눈을 떼세요.</p><button type="button" class="go">내 차례 시작</button>`))
  ui.p = p; ui.view = p.era; ui.card = ui.tile = null; ui.msg = ''; render(true)
}
async function uiChoose(p, step) { if (ui.p !== p) { ui.p = null; render() } return ask(step, { title: `${tag(p.i)}의 선택` }) }
async function uiDiscard(p, n) { return pickCards({ k: 'cards', msg: `손패는 8장까지입니다. 버릴 카드 ${n}장을 고르세요`, opts: p.hand, min: n, max: n }) }
function uiRevise(p, two, ok, e) {
  return new Promise(res => {
    let v = ok[0] && !ok[1] ? 0 : ok[1] && !ok[0] ? 1 : -1; openModal(`<h2>미래 개변</h2><p>${tag(p.i)} ${WHO[p.i]}, ${eraName(e)}의 첫 지배자가 되었습니다. 카드 한 장을 고르면 미래가 바뀝니다.</p><div class="two">${two.map((c, k) => `<button type="button" data-k="${k}" ${ok[k] ? '' : 'disabled'} class="${v === k ? 'sel' : ''}">${img('c_' + c)}<span>${card(c).text}</span>${ok[k] ? '' : '<em>지금은 대상이 없습니다</em>'}</button>`).join('')}</div><div class="btns">${okBtn('이 미래로 바꾸기', '', v < 0)}</div>`, 'wide', true)
    const go = $('.go', modal); $('.two', modal).onclick = x => { const b = x.target.closest('button'); if (!b || b.disabled) return; v = +b.dataset.k; $$('.two button', modal).forEach(q => q.classList.toggle('sel', q === b)); go.disabled = false }; go.onclick = () => { closeModal(); res(v) }
  })
}
// 즉시 방어. 방어 카드가 없어도 똑같이 물어 손패가 드러나지 않는다
async function uiReact(v, i, list) {
  const by = `P${i.by + 1}`, where = k => { const { e, pos } = unK(k); return `${eraName(e)} ${TYPES[e.regions[pos].t]}` }
  const what = i.t === 'seize' ? `${tag(i.by)}${i.by % 2 ? '가' : '이'} ${tag(v.i)}의 <b>${where(i.k)}</b>을(를) 노립니다.<br>영향력 ${i.amount} 대 ${i.inf}` : i.t === 'vanish' ? `<b>${eraName(eraOf(i.e))}</b> 시대가 사라집니다. ${tag(v.i)}의 말이 그곳에 있습니다.` : `${tag(i.by)}${i.by % 2 ? '가' : '이'} <b>${card(i.card).name}</b> 카드로 ${tag(v.i)}${v.i % 2 ? '를' : '을'} 공격합니다.${i.hits.filter(h => h.r).length ? '<br>대상: ' + [...new Set(i.hits.filter(h => h.r).map(h => where(h.r)))].join(', ') : ''}`
  const me = ui.p, c = i.card, open = await new Promise(r => { openModal(`<div class="gate">${c ? img('c_' + c) : img('pawn' + i.by)}<div><h2>P${v.i + 1}, 대응하시겠습니까?</h2><p>${what}</p><div class="btns">${btn('대응하지 않음', '', 'plain')}${btn(`P${v.i + 1}만 손패 보기`, '', 'go')}</div></div></div>`, 'react', true); $('.plain', modal).onclick = () => r(false); $('.go', modal).onclick = () => r(true) })
  if (!open) { closeModal(); return null }
  const a = await new Promise(r => {
    let s = null, n = 1; openModal(`<h2>${tag(v.i)} 즉시 방어</h2><p>${what}</p>${list.length ? `<div class="deck">${list.map(x => `<button type="button" data-c="${x}">${img('c_' + x, '', card(x).name)}</button>`).join('')}</div>` : '<p class="none">지금 쓸 수 있는 방어 카드가 없습니다.</p>'}<p class="desc"></p><div class="btns">${btn('쓰지 않기', '', 'plain')}${list.length ? okBtn('이 카드로 방어', '', true) : ''}</div>`, 'wide', true)
    $('.plain', modal).onclick = () => r(null); const g = $('.go', modal); if (g) g.onclick = () => r({ c: s, n })
    if (list.length) $('.deck', modal).onclick = e => { const b = e.target.closest('button'); if (!b) return; s = b.dataset.c; $$('.deck button', modal).forEach(q => q.classList.toggle('sel', q === b)); g.disabled = false; const d = card(s), t = $('.desc', modal); t.innerHTML = `<b>${d.name}</b> ${d.text} (오염 ${d.cont ? '+' + d.cont : 0})`; if (s === 'reinforce') { n = i.max; t.innerHTML += `<span class="step">투자할 토큰 <input type="range" min="1" max="${i.max}" value="${n}" aria-label="투자할 토큰"><output>${n}</output></span>`; $('input', t).oninput = q => { n = +q.target.value; $('output', t).textContent = n } } }
  })
  await new Promise(r => { openModal(`<div class="gate">${img('pawn' + (me || S.ps[i.by]).i)}<div><h2>P${(me || S.ps[i.by]).i + 1}에게 기기를 돌려주세요</h2><p>대응을 마쳤습니다.</p><div class="btns">${btn('계속', '', 'go')}</div></div></div>`, 'react', true); $('.go', modal).onclick = r })
  closeModal(); return a
}

/* ───────── 연출 연결 ───────── */
const QUIET = ['step', 'grow', 'take', 'draw', 'seize', 'repel', 'shove']
function float(t, txt, c) { if (!t) return; const f = document.createElement('b'); f.className = 'float'; f.textContent = txt; f.style.setProperty('--c', c); t.append(f); f.animate([{ transform: 'translate(-50%,0) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-60%) scale(1.25)', opacity: 1, offset: .3 }, { transform: 'translate(-50%,-150%)', opacity: 0 }], { duration: 1000 / (FX.speed || 1), fill: 'forwards' }).onfinish = () => f.remove() }
const tileEl = k => $(`.stage [data-k="${k}"]`)
async function quiet(ev) {
  const f = FX.speed || 1, ks = ev.ks || [ev.k || ev.to], u = ks[0] && unK(ks[0]).e.uid, seen = ev.t === 'step' || ev.t === 'shove'
  let from = null; if (seen) { if (ui.view !== u) { ui.view = u } const old = $(`.stage .hp[src*="pawn${ev.i}."]`); from = old?.getBoundingClientRect() } else if (u) ui.view = u
  render(); if (!FX.speed) return
  if (seen) { const n = $(`.stage .hp[src*="pawn${ev.i}."]`); if (n && from) { const t = n.getBoundingClientRect(), x = from.left - t.left, y = from.top - t.top; n.style.transition = 'none'; await n.animate(ev.leap ? [{ transform: `translate(calc(-50% + ${x}px),${y}px)` }, { transform: `translate(calc(-50% + ${x}px),${y - 90}px) scale(.2) rotate(180deg)`, offset: .45 }, { transform: 'translate(-50%,-90px) scale(.2)', offset: .55 }, { transform: 'translate(-50%,0)' }] : [{ transform: `translate(calc(-50% + ${x}px),${y}px)` }, { transform: `translate(calc(-50% + ${x / 2}px),${y / 2 - 34}px) rotate(${ev.t === 'shove' ? 40 : 6}deg)` }, { transform: 'translate(-50%,0)' }], { duration: (ev.leap ? 620 : 380) / f, easing: 'ease-in-out' }).finished } return }
  if (ev.t === 'draw') { float($(`.crew [data-p="${ev.i}"]`), `카드 +${ev.n}`, COL[ev.i]); await sleep(260 / f); return }
  for (const k of ks) { const t = tileEl(k); if (!t) continue
    if (ev.t === 'take' || ev.t === 'grow') { float(t, '+' + ev.n, COL[ev.i]); t.animate([{ transform: 'none' }, { transform: 'translateY(6%)', offset: .4 }, { transform: 'none' }], { duration: 340 / f }); $('.own', t)?.animate([{ transform: 'translateY(-260%)' }, { transform: 'none' }], { duration: ev.t === 'take' ? 380 / f : 1, easing: 'cubic-bezier(.6,0,1,1)' }) }
    if (ev.t === 'seize' || ev.t === 'repel') { float(t, ev.t === 'seize' ? '탈취!' : '방어!', COL[ev.t === 'seize' ? ev.i : ev.v]); $('.stage').animate(Array.from({ length: 8 }, (_, i) => ({ transform: i === 7 ? 'none' : `translate(${(i % 2 ? 1 : -1) * (8 - i)}px,${(i % 3 - 1) * 5}px)` })), { duration: 380 / f }); $('.own', t)?.animate([{ transform: 'rotate(80deg) translateY(60%)' }, { transform: 'none' }], { duration: 460 / f, easing: 'cubic-bezier(.3,1.5,.5,1)' }) }
  } await sleep(520 / f)
}
async function uiFx(ev) {
  if (QUIET.includes(ev.t) || ((ev.t === 'gain' || ev.t === 'pure') && ev.small)) { if (ev.small) { render(); float($(`.crew [data-p="${ev.i}"]`), ev.t === 'gain' ? `토큰 +${ev.n}` : '오염 −2', ev.t === 'gain' ? '#c0651f' : '#2f9a6a'); if (FX.speed) await sleep(300 / FX.speed); return } return quiet(ev) }
  if (ev.t === 'round') { ui.p = null; if (ev.e) ui.view = ev.e; if (S.round > 1 || ev.e) render(); }
  await FX.play([ev]); if (['warp', 'return', 'rule', 'exile'].includes(ev.t)) ui.view = ev.to || ev.e; if (ev.t !== 'round') render()
}

/* ───────── 결산 ───────── */
async function finish(s) {
  const ok = S.ps.filter(p => GOAL[S.pub](p)), list = []
  for (const o of [...s].reverse()) { const p = S.ps[o.i], f = family(p.i).map((n, c) => n >= 3 ? CATS[c] : '').filter(Boolean); if (f.length) list.push({ t: 'family', who: p.i, list: f }); if (o.mine) list.push({ t: 'goal', i: p.i, name: card(p.mission).name, desc: card(p.mission).text.replace('게임이 끝날 때 ', '').replace(/이하면 8점을 얻는다\.$/, '이하').replace(/하면 8점을 얻는다\.$/, ''), final: true }) }
  if (ok.length) list.unshift({ t: 'mission', who: ok.map(p => p.i), name: card(S.pub).name, desc: '+5점' })
  page('wait', ''); await FX.play(list)
  const w = winners(s), lo = s[s.length - 1].sum, top = s[0].sum
  page('final', `<div class="podium"><h2>${w.map(o => `P${o.i + 1} ${WHO[o.i]}`).join(' · ')} 승리</h2><div class="stands">${s.map(o => `<figure class="${w.includes(o) ? 'win' : ''}" style="--h:${(o.sum - lo) / Math.max(1, top - lo)};--c:${COL[o.i]}">${w.includes(o) ? img('fx_medal', 'medal') : ''}${img('pawn' + o.i)}<figcaption>${o.sum}점</figcaption></figure>`).join('')}</div></div>
  <section class="sheet"><div class="scroll"><table><thead><tr><th></th>${['지역', '지배', '개인', '공통', '계열', '개변', '최다', '합계'].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${s.map(o => `<tr><th>${tag(o.i)}</th>${[o.regs, o.eras, o.mine, o.pub, o.fam, o.rev, o.most].map(x => `<td>${x}</td>`).join('')}<td><b>${o.sum}</b></td></tr><tr class="why"><td colspan="9">${card(S.ps[o.i].mission).name} · ${o.mine ? '달성' : '미달성'}</td></tr>`).join('')}</tbody></table></div><div class="btns">${btn('전체 기록', 'openLog()', 'plain')}${btn('새 게임', 'home()', 'go')}</div></section>`)
}

/* ───────── 창 ───────── */
let backTo = null, locked = false
function openModal(html, cls = '', lock) { backTo = backTo || document.activeElement; locked = !!lock; modal.innerHTML = `<div class="page ${cls}" role="dialog" aria-modal="true">${html}</div>`; modal.hidden = false; $('button:not(:disabled)', modal)?.focus({ preventScroll: true }) }
function closeModal() { modal.hidden = true; modal.innerHTML = ''; locked = false; if (backTo?.isConnected) backTo.focus({ preventScroll: true }); backTo = null }
modal.onclick = e => { if (e.target === modal && !locked) closeModal() }
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!modal.hidden) { if (!locked) closeModal() } else if (ui.ask?.cancel) askCancel() })
const xBtn = btn('닫기', 'closeModal()', 'plain close')
const rich = l => l.replace(/\{(\d)\}/g, (_, i) => tag(+i)).replace(/\[([^\]]+)\]/g, '<b>$1</b>')
const openLog = () => !locked && openModal(xBtn + '<h2>기록</h2><div class="log">' + S.log.map(o => `<h3>${o.r}라운드</h3>${o.l.map(rich).join('<br>')}`).join('') + '</div>')
const showCard = c => { if (locked) return; const d = card(c), p = ui.p, ok = p && GOAL[c] && GOAL[c](p); openModal(xBtn + `<div class="gate">${img('c_' + c)}<div><h2>${d.name}</h2><p>${d.text}</p>${p && GOAL[c] ? `<p class="${ok ? 'yes' : 'no'}">${ok ? '지금 조건을 채우고 있습니다' : '아직 조건을 채우지 못했습니다'}</p>` : ''}</div></div>`, 'react') }
const openCards = () => { if (locked) return; const g = [['방해', 'jam'], ['특수', 'spec'], ['즉시 방어', 'inst'], ['사전 방어', 'set'], ['워프', 'warp', 'coord'], ['미래 개변', 'rev'], ['개인 미션', 'mine'], ['공통 미션', 'pub']]; openModal(xBtn + '<h2>카드 목록</h2>' + g.map(([n, ...t]) => `<h3>${n}</h3><div class="book">${ofType(...t).map(c => `<figure>${img('c_' + c).replace('<img', '<img loading="lazy"')}<figcaption>${card(c).text}</figcaption></figure>`).join('')}</div>`).join(''), 'wide') }
const askHome = () => !locked && openModal(`<h2>진행 중인 판을 끝낼까요?</h2><p>지금까지의 기록은 사라집니다.</p><div class="btns">${btn('계속하기', 'closeModal()', 'plain')}${btn('끝내기', 'gameNo++;home()', 'go')}</div>`, 'small')
const openStory = () => openModal(xBtn + `<h2>서기 2150년</h2><p>인류는 시간여행에 성공했다. 우리는 과거를 관찰하고, 잊혀진 역사를 기록하며, 인류가 저질렀던 실수를 이해하고자 했다. 적어도 처음에는 그랬다.</p><p>누군가는 전쟁을 막기 위해 과거로 향했다. 누군가는 사랑하는 사람을 되찾기 위해 역사를 바꾸었다. 누군가는 멸망한 제국을 되살렸고, 누군가는 존재하지 않았던 문명을 창조했다. 그리고 누군가는 모든 시대를 지배하고자 했다.</p><p>수많은 개입이 반복되면서 역사는 뒤틀리기 시작했다. 존재했던 시대가 사라지고, 존재하지 않았던 문명이 탄생했다. 그러나 그 누구도 시간여행을 멈추지 않았다. 자신이 원하는 미래를 만들기 위해서는, 다른 누군가가 원하는 미래를 지워야 했으니까.</p><p>이제 당신에게도 시간을 넘어설 권한이 주어졌다. 역사를 지킬 것인가, 아니면 새로운 역사를 써 내려갈 것인가.</p>`)
const openRules = () => !locked && openModal(xBtn + `<h2>룰 요약</h2><p>룰북 v3.5.1을 따릅니다.</p>
<h3>목표</h3><p>과거의 지역에 영향력을 투자해 역사를 통제하고, 8라운드 뒤 가장 높은 점수를 얻으세요.</p>
<h3>맵</h3><p>한 시대는 가운데 시대 타일 하나와 둘레의 지역 타일 6개로 이루어집니다. 변을 맞댄 타일끼리 한 칸씩 이동합니다. 중앙에는 투자할 수 없습니다. 라운드가 시작될 때마다 시대 하나가 새로 공개됩니다.</p>
<h3>차례</h3><p>한 차례에 3 AP를 쓰고, 한 라운드에 두 번 차례가 옵니다. 1 AP로 이동, 투자·강화, 워프, 토큰 3개, 카드 2장, 오염 2 정화 중 하나를 합니다. 카드는 적힌 AP를 냅니다.</p>
<h3>점령</h3><p>중립 지역은 토큰 1개부터, 상대 지역은 기존 영향력보다 많은 토큰을 한 번에 넣어야 빼앗습니다. 여섯 지역 중 세 곳을 가지면 그 시대를 지배하고 시간오염이 3 오릅니다.</p>
<h3>시간오염</h3><p>4 이상이면 워프 금지, 7 이상이면 영향력 행사도 금지입니다.</p>
<h3>워프</h3><p>타임워프 한 장으로 인접한 공개 시대에, 자유 좌표를 함께 내면 어느 공개 시대로든 갑니다. 과거로는 한 칸마다 토큰 1개를 냅니다.</p>
<h3>미래 개변</h3><p>22세기를 뺀 시대를 처음 지배하면 개변 카드 두 장 중 한 장을 골라 그보다 나중 시대를 바꿉니다. 사라진 시대에 있던 말은 시간미아가 되어 다음 차례를 쉽니다.</p>
<h3>점수</h3><p>지역 1점, 지배 시대 5점, 개인 미션 8점, 공통 미션 5점, 같은 계열 세 종류 4점, 최초 개변 5점, 두 번째 개변 3점, 지역 최다 3점, 같은 색 최다 3점.</p>`)

home()
