// 그림 조각과 육각타일 맵 — 가운데 시대 타일, 위부터 시계 방향으로 지역 6개 (룰북 39쪽 조립도)
const COL = ['#1f958b', '#e8932a', '#7b57ab', '#d2475a'], LITE = ['#7fd3bd', '#ffd27a', '#c8a8ea', '#ff9f98']
const img = (n, cls = '', alt = '', st = '') => `<img src="assets/${n}.webp" class="${cls}" alt="${alt}" ${st ? `style="${st}"` : ''} draggable="false">`
const tag = i => `<b class="tag" style="--c:${COL[i]}">P${i + 1}</b>`
const poster = e => `era${e.pair}_${e.face}`, center = e => `mid${e.pair}_${e.face}`
const XY = { c: [138, 96], 0: [138, 0], 1: [276, 48], 2: [276, 144], 3: [138, 192], 4: [0, 144], 5: [0, 48] }, BW = 476, BH = 446
const SPOT = { 1: [[50, 29]], 2: [[33, 29], [67, 29]], 3: [[24, 31], [50, 25], [76, 31]], 4: [[25, 33], [42, 27], [59, 27], [76, 33]] }
function boardHTML(e, o = {}) {
  const cell = pos => {
    const [x, y] = XY[pos < 0 ? 'c' : pos], r = pos < 0 ? null : e.regions[pos], k = K(e, pos), who = o.bare ? [] : S.ps.filter(p => !p.lost && p.era === e.uid && p.pos === pos)
    const marks = !r ? (isNow(e) && S.gift ? `<i class="gift">${img('ic_gift')}</i>` : '') : (r.owner >= 0 ? `<b class="inf" style="--c:${COL[r.owner]}">${r.inf}</b>${img('fx_flag' + r.owner, 'own')}` : '') + [[r.wall >= 0, '방벽'], [r.fort, '요새'], [r.keep, '보존'], [r.block, '봉쇄']].filter(a => a[0]).map(a => `<em class="${a[1] === '봉쇄' ? 'bad' : ''}">${a[1]}</em>`).join('')
    const label = r ? `${CATS[cat(r.t)]} ${TYPES[r.t]}, ${r.owner < 0 ? '중립' : `P${r.owner + 1} 영향력 ${r.inf}`}` : eraName(e) + ' 중앙'
    return `<button type="button" class="hx${r ? '' : ' core'}${pos === 1 || pos === 2 ? ' rs' : ''}${who.length > 2 ? ' crowd' : ''}" data-k="${k}" aria-label="${label}" style="left:${x / BW * 100}%;top:${y / BH * 100}%;z-index:${y / 48 + 1};--o:${pos + 1}">${img(r ? 'reg' + r.t : center(e), 'tile')}<span class="mk">${marks}</span>${who.map((p, j) => img('pawn' + p.i, 'hp' + (p.i === o.me ? ' me' : ''), 'P' + (p.i + 1), `left:${SPOT[who.length][j][0]}%;bottom:${SPOT[who.length][j][1]}%;z-index:${50 - SPOT[who.length][j][1]}`)).join('')}</button>`
  }
  return `<div class="board ${o.cls || ''} ${e.stasis >= S.round ? 'stasis' : ''}" style="aspect-ratio:${BW}/${BH}">${[-1, 0, 1, 2, 3, 4, 5].map(cell).join('')}${e.regions.map((r, k) => `<span class="nm" style="left:${(XY[k][0] + [172, 142, 100, 100, 100, 58][k]) / BW * 100}%;top:${(XY[k][1] + [122, 204, 219, 219, 219, 204][k]) / BH * 100}%">${TYPES[r.t]}</span>`).join('')}</div>`
}
