'use strict';
/* Экран снаряжения: две вкладки, ряды ячеек и живой герой, на котором сразу видно каждую вещь. */

const $id = id => document.getElementById(id);
/* ряды вкладок: имя, что в ряду, есть ли вещь */
const PACKS = {
  arms: [['Оружие', () => QUIVER, k => BAG.arms.includes(k)], ['Обереги', () => Object.keys(CHARMS), k => BAG.charms.includes(k)], ['Припасы', () => Object.keys(GOODS), k => BAG.goods[k] > 0]],
  wear: Object.entries(WEARS).map(([s, n]) => [n, () => RACK[s].map(k => s + ':' + k), hasWear]),
  map: null,
};
Object.assign(HOWTO, {
  sword: 'С ним путь начался.', raven: 'Сундук слева от стоянки.', fang: 'Останется от последнего варга.', lynx: 'На уступе у заставы.', feather: 'Сундук на скале над стоянкой.', flint: 'За тонкой кладкой у моста.', shard: 'Сундук у колоннады.', needle: 'Ель-мать в Чёрном бору просит углей.', tusk: 'Носит Сэхримнир, вепрь Круга камней.',
  pot: 'Лежат в бочках, сундуках и у врагов.', oil: 'Лежит в ящиках, сундуках и у врагов.', cake: 'Пекут на стоянке, прячут на тракте.',
});
const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; };
const iconEl = id => { const a = icon(id), c = el('canvas'); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); return c; };
/* новое, но ещё не разглядели */
const fresh = new Set(), isWear = k => k.includes(':');
let bagFrom = 'play', bagWas = '', bagTab = 'arms';
const kit = () => BAG.arm + JSON.stringify(BAG.on);

/* map — открыть сразу на карте; иначе на том, что лежит под ногами */
function openBag(map) {
  if(G.practice)return;
  if (G.taken.inCell && LAND.id==='prison') { snd('no');return; }
  if (G.fall) return;
  if (!['play', 'pause', 'rest'].includes(G.mode) || G.trans || P.state === 'die') return; snd('ui'); bagFrom = G.mode; bagWas = kit(); const o = map === true ? null : G.offer; if (o) bagTab = isWear(o.id) ? 'wear' : 'arms';
  fillBag(); DOLL.t = 9; setMode('bag'); showTab(bagTab, o && !inUse(o.id) ? o.id : ''); if (!V.touch && canFocus()) $id('pack-' + bagTab).querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
}
function closeBag() { snd('ui'); setMode(bagFrom); if (bagFrom === 'play' && kit() !== bagWas && P.state === 'move') { P.nextArm = BAG.arm; P.nextWear = null; pSet('swap'); } }
function showTab(t, what) {
  bagTab = t; $id('bag').classList.toggle('map', t === 'map'); document.querySelector('#bag .show').hidden = t === 'map'; for (const k in PACKS) { $id('pack-' + k).hidden = k !== t; const b = $id('tab-' + k); b.setAttribute('aria-selected', k === t); b.tabIndex = k === t ? 0 : -1; }
  markBag(); if (t === 'map') showChart(); else about(what || (t === 'arms' ? BAG.arm : 'head:' + BAG.on.head));
}
/* соседняя вкладка: d — в какую сторону; по кругу */
function flipTab(d = 1) { const k = Object.keys(PACKS), t = k[(k.indexOf(bagTab) + d + k.length) % k.length]; snd('ui'); showTab(t); return t; }
function fillBag() {
  for (const t of ['arms', 'wear']) $id('pack-' + t).replaceChildren(...PACKS[t].flatMap(([name, list, has]) => {
    const h = el('h3', '', name), row = el('div', 'slots'); if (name === 'Обереги') h.append(el('small', 'worn')); row.setAttribute('role', 'group'); row.setAttribute('aria-label', name);
    row.append(...list().map(k => {
      const b = el('button', 'slot'); b.dataset.id = k; if (has(k)) { b.append(iconEl(k)); if (GOODS[k]) b.append(el('i', '', BAG.goods[k])); } else { b.classList.add('empty'); b.textContent = '?'; } b.setAttribute('aria-label', thing(k).name + (has(k) ? '' : ', ещё не найдено'));
      b.onclick = () => has(k) ? choose(k) : about(k); b.onfocus = () => about(k); b.onpointerenter = e => { if (e.pointerType === 'mouse') about(k); }; return b;
    })); return [h, row];
  })); markBag();
}
const inUse = k => isWear(k) ? wears(k) : k === BAG.arm || BAG.worn.includes(k) || k === BAG.quick;
function markBag() {
  for (const b of document.querySelectorAll('#bag .slot')) { const k = b.dataset.id; b.setAttribute('aria-pressed', !b.classList.contains('empty') && inUse(k)); b.classList.toggle('new', fresh.has(k)); }
  document.querySelector('#bag .worn').textContent = `${BAG.worn.length} из ${WORN}`; for (const t of ['arms', 'wear']) $id('tab-' + t).classList.toggle('new', t !== bagTab && [...fresh].some(k => isWear(k) === (t === 'wear')));
  const m = $id('sum'); if (bagTab === 'wear') { m.classList.remove('art'); m.parentElement.classList.remove('arms'); m.replaceChildren(...[`Защита ${MOD.def}`, `Вес ${MOD.wt}`, `Кувырок ${heft()}`].map(s => el('span', '', s))); } else if (!m.classList.contains('art')) m.replaceChildren();
}
function choose(k) {
  if (isWear(k)) { if (!wears(k)) { putOn(k); snd('swap'); } }
  else if (ARMS[k]) { if (k !== BAG.arm) { wield(k); snd('swap'); } }
  else if (CHARMS[k]) { const i = BAG.worn.indexOf(k); if (i >= 0) BAG.worn.splice(i, 1); else { if (BAG.worn.length >= WORN) BAG.worn.shift(); BAG.worn.push(k); } refit(); snd(i >= 0 ? 'ui' : 'pick'); }
  else if (k !== BAG.quick) { BAG.quick = k; snd('pick'); }
  about(k, true); markBag(); saveGame();
}
const owned = k => isWear(k) ? hasWear(k) : ARMS[k] ? BAG.arms.includes(k) : CHARMS[k] ? BAG.charms.includes(k) : BAG.goods[k] > 0;
/* «защита 3, вес 1» и разница с тем, что надето */
function figures(k) {
  const it = wearOf(k), now = wearOf(k.split(':')[0] + ':' + BAG.on[k.split(':')[0]]), p = el('p', 'nums');
  for (const [n, f, up] of [['Защита', 'def', 1], ['Вес', 'wt', -1]]) { if (f === 'def' && k.startsWith('shield')) continue; const v = it[f] || 0, d = v - (now[f] || 0), s = el('span', '', n + ' '); s.append(el('b', '', v)); if (d) s.append(' ', el('i', d * up > 0 ? 'up' : 'dn', (d > 0 ? '+' : '−') + Math.abs(d))); p.append(s); } return p;
}
function about(k, used) {
  const it = thing(k), have = owned(k), on = have && inUse(k), box = $id('about'), s = el('p', 'state' + (on ? ' on' : '')); if (fresh.delete(k)) markBag(); dollShow(k, have, used);
  s.textContent = !have ? 'Ещё не найдено' : ARMS[k] ? on ? 'В руке' : 'Нажми, чтобы взять в руку' : isWear(k) ? on ? 'Надето' : 'Нажми, чтобы надеть' : CHARMS[k] ? on ? 'Надет. Нажми, чтобы снять' : 'Нажми, чтобы надеть' : on ? 'Под рукой' : 'Нажми, чтобы держать под рукой';
  const title=have&&ARMS[k]?northPretty(k):it.name;
  if(have&&k.startsWith('cape:')&&courtThread())s.textContent+=' · '+courtThread().name;
  if(have&&ARMS[k]&&northMaster(k))s.textContent+=' · Приём отточен';
  if(GOODS[k]&&courtReserve(k))s.textContent+=' · Запас у огня '+courtReserve(k);
  box.replaceChildren(el('h3', '', title), el('p', '', have ? it.what : HOWTO[k] || 'Где-то ждёт.'));
  if (have && it.pips) { const dl = el('dl'); ['Урон', it.ranged?'Полёт':'Длина', 'Скорость'].forEach((n, i) => { const d = el('dd'); d.setAttribute('aria-label', `${it.pips[i]} из 5`); for (let q = 0; q < 5; q++) d.append(el('i', q < it.pips[i] ? 'on' : '')); dl.append(el('dt', '', n), d); }); box.append(dl); }
  if (bagTab !== 'wear') { const R = have && ARTS[k], m = $id('sum'); m.classList.toggle('art', !!R); m.parentElement.classList.toggle('arms', !!R); m.replaceChildren(...(R ? [artSign(k).canvas(), el('span')] : [])); if (R) { m.firstChild.setAttribute('aria-hidden', 'true'); m.lastChild.append(el('b', '', `Приём «${R.name}». `), el('span', 'say', R.what)); } }
  if (have && isWear(k)) box.append(figures(k)); box.append(s); /* выбранное всегда на виду, даже если рядов много */ [...document.querySelectorAll('#bag .slots [data-id]')].find(e => e.dataset.id === k)?.scrollIntoView({ block: 'nearest' });
}
/* ---------- живой герой в сумке ---------- */
/* act: idle — стоит, swing — показывает удары, run — бежит, guard — закрылся, back — повернулся спиной */
const DOLL = { A: null, act: 'idle', t: 9, clock: 40, arm: 'sword', back: null, at: 0 };
function dollShow(k, have, used) {
  const D = DOLL, A = D.A || (D.A = Object.assign(new Actor(0, 'hero', 190, 160, 80, 130), { floor: () => 0, x: 0, y: 0, state: 'x' })), [s] = k.split(':'), on = { ...BAG.on }; let id = BAG.arm; if (have && isWear(k)) on[s] = k.split(':')[1]; if (have && ARMS[k]) id = k;
  if (s === 'shield' && (ARMS[id].off || ARMS[id].sling || ARMS[id].back)) id = 'sword'; const was = D.act; D.arm = id; A.L = dressed({ ...on, arm: id }); courtHem(A.L); if (ARMS[id].off) A.L.shield = null;
  const act = !have ? 'idle' : ARMS[k] ? 'swing' : s === 'feet' ? 'run' : s === 'cape' ? 'back' : s === 'shield' ? 'guard' : 'idle'; if (act !== was || used || act === 'swing') { D.act = act; D.t = act === 'swing' && !used ? -.25 : 0; }
}
function dollPose(D, dt) {
  const W = ARMS[D.arm], H = W.hold, A = D.A, mv = W.mv, idle = () => { const p = H ? pose(H.idle) : { ...P_EASE }; p.sy = Math.sin(D.clock * 2.3) * .5 + .3; return p; }; let p = idle(), key = 'idle', age = 0, act = D.act; A.vx = 0;
  if (act === 'swing' && D.t > 0 && !G.calm) {
    const list = W.showMoves || ['atk1', 'atk2', 'atk3']; let q = D.t, n = 0; while (n < 2 && q > mv[list[n]].chain + .07) q -= mv[list[n++]].chain + .07; const a = mv[list[n]], r = a.rate || 1, len = (a.spin ? VORTEX[spinOf(a)].end : animLen(a.anim || list[n])) / r;
    if (q < len) { p = a.spin ? vortexOf(spinOf(a), q * r) : sample(a.anim || list[n], q * r); key = list[n]; age = q; const m = a.smear, m2 = a.smear2; if (m && q > m.t0 && q < m.t1) p.smear = { floor: A.oy + 1, life: .1, c: a.tint || W.look }; if (m2 && q > m2.t0 && q < m2.t1) p.smear2 = { floor: A.oy + 1, life: .1, c: W.off }; }
  } else if (act === 'run' && !G.calm && D.t < 2.6) { A.vx = 112; A.x += 112 * dt; A.ph += 112 * dt * TAU / cycOf(112); p = pose({ ln: 5, hdx: .6, ax: -.5, ay: 9.5, ab: 5, wa: -158, bx: 8, by: 9.5, sf: .55 }); if (H) Object.assign(p, H.run); gait(p, A.ph, 112, 1, H ? { sa: 1.6, sb: 3, wa: 2 } : { sa: 4, sb: 5, wa: 5 }); key = 'run'; }
  else if (act === 'guard') { p = Object.assign({}, P_BLOCK, H && H.block); p.sy = Math.sin(D.clock * 2.3) * .4; key = 'guard'; if (A.L.shield?.gun) xbDoll(p, Math.max(0, D.t), G.calm); }
  else if (act === 'back') { p = pose({ bare: true, noShield: true, rear: true, ax: -8, ay: 11, ab: -3, bx: 8, by: 11, bb: 3, f1x: -4, f2x: 5, sy: Math.sin(D.clock * 2.3) * .5 + .3 }); key = 'back'; }
  if ((W.sling || W.back) && !p.bare) p.slung = true; if (W.pull) W.pull(p, 'move', 0); if (W.preview) W.preview(p, key, age); if (W.off && p.oa === undefined) p.oa = p.wa + 14; return [p, key];
}
/* тихий зал: тёплый свет за спиной и камень под ногами */
function dollRoom(w, h, x, y) {
  const b = new Buf(w, h), s = PAL.stone; b.rect(0, 0, w, h, hex('#14150f')); for (const [r, c] of [[1, '#191a13'], [.78, '#1f1e16'], [.56, '#272319'], [.34, '#30291c']]) b.ellipse(x, y - 24, 44 * r, 40 * r, hex(c));
  b.rect(0, y - 1, w, h, s[2]); b.rect(0, y - 1, w, 1, s[4]); b.rect(0, y + 4, w, h, s[1]); b.rect(0, y + 4, w, 1, hex('#14150f')); for (let i = -1; i * 17 < w; i++) { b.rect(i * 17 + 9, y, 1, 4, s[1]); b.rect(i * 17 + 10, y - 1, 5, 1, s[5]); b.rect(i * 17 + 1, y + 5, 1, 9, hex('#14150f')); } return b.canvas();
}
function drawDoll(dt) {
  const D = DOLL, A = D.A, c = $id('doll'); if (!A || !c.clientWidth) return; const d = window.devicePixelRatio || 1, W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d), big = !!(ARMS[D.arm].back || ARMS[D.arm].sling || ARMS[D.arm].preview);
  // Посох занимает весь рост рыцаря над рукой, а на выпуске
  // его навершие проходит далеко за плечо. Масштаб одинаков для всех поз.
  const rod=ARMS[D.arm].ranged;
  const z = rod ? Math.min(3*d,W/98,H/82) : Math.max(1, c.clientHeight > 200 ? Math.round(3 * d) : big ? Math.floor((c.clientHeight > 170 ? 2 : c.clientHeight > 138 ? 1.9 : 1.5) * d) : Math.round((c.clientHeight > 138 ? 2.5 : 2) * d)), /* длинному оружию на телефоне нужен простор */ w = Math.ceil(W / z), h = Math.ceil(H / z), y = h - 8;
  if (c.width !== W || c.height !== H || D.z !== z || !D.back) { c.width = W; c.height = H; D.z = z; D.back = dollRoom(w + 34, h, 17 + w * .47, y); } dt = Math.min(dt, .05); D.t += dt; D.clock += dt; const t = G.t, f = G.ft; G.t = G.ft = D.clock; let p, key;
  try { [p, key] = dollPose(D, dt); A.simCloth(dt); A.paint(p, key); } finally { G.t = t; G.ft = f; }
  /* взгляд держит в кадре и героя, и конец оружия, пол едет вместе с ним */
  let eye = 0; if (rod && !p.bare) {
    // Плавно ведём взгляд за камнем, не давая ему выйти из кадра.
    const tip=A.tip ? A.wx(A.tip[0])-A.x : 0;
    eye=clamp((tip-17)/2,0,w*.47-23);
    D.at=clamp(D.at,0,w*.47-23);
  } else if (key.startsWith('atk')) { const b = p.hx || 0, q = A.tip ? A.wx(A.tip[0]) - A.x : b, m = (Math.min(b - 13, q - 3) + Math.max(b + 13, q + 3)) / 2; eye = clamp(m, b + 15 - w * .53, b - 15 + w * .47); } D.at += (eye - D.at) * (1 - Math.exp(-dt * 15)); const x = rod&&!p.bare ? clamp(w*.47-D.at,23,w-Math.max(13,(A.tip?A.wx(A.tip[0])-A.x:0)+8)) : w * .47 - D.at, r0 = ((D.at % 17) + 17) % 17;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(D.back, 17, 0, w, y - 1, 0, 0, w * z, (y - 1) * z); q.drawImage(D.back, rn(r0 * z) / z, y - 1, w, h - y + 1, 0, (y - 1) * z, w * z, (h - y + 1) * z); const put = (s, sx, sy, r, n) => { if (n > 0) q.drawImage(s, 0, r, s.width, n, Math.round(sx * z), Math.round((sy + r) * z), s.width * z, n * z); };
  const n = A.cut ? A.oy + A.cut : A.cv.height; if (A.cut) { const r = A.lowY + A.cut - 1; put(A.lowCv, x - A.ox, y - A.lowY, r, A.lowCv.height - r); } put(A.cv, x - A.rx, y - A.ry, 0, n);
}
