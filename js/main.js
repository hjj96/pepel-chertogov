'use strict';
/* Ввод, меню, сохранение и главный цикл. */
const $ = id => document.getElementById(id);
const now = () => G.t; /* буфер нажатий живёт в игровом времени и не зависит от частоты кадров */

/* ---------- ввод ---------- */
/* фокус на кнопке — только если браузер его разрешает; иначе он сам напишет в консоль об отказе */
const canFocus = () => navigator.userActivation ? navigator.userActivation.hasBeenActive : true;
const I = {
  down: {}, buf: {}, heldTime: {}, until: {}, kl: false, kr: false, stick: 0, gx: 0, pad: false, prev: {},
  axis() { return clamp((this.kr ? 1 : 0) - (this.kl ? 1 : 0) + this.stick + this.gx, -1, 1); },
  press(a) { if (!this.down[a]) { this.buf[a] = now(); this.heldTime[a] = 0; if (a === 'jump') this.jumpDir = this.axis(); } this.down[a] = true; this.until[a] = 0; if (a === 'block') this.t0 = now(); },
  /* щит держится не меньше 0.2 с, чтобы короткое касание тоже парировало */
  release(a) { if (a === 'block') this.t1 = now(); if (a === 'block' && now() - (this.t0 || 0) < .2) this.until.block = this.t0 + .2; else this.down[a] = false; },
  tick() { if (this.until.block && now() > this.until.block) { this.down.block = false; this.until.block = 0; } this.poll(); },
  // Пауза при попадании не съедает заранее нажатый следующий удар.
  // Исходное время нажатия нужно для проверки ритма серии.
  hold(dt) {
    for (const a of ['light', 'heavy', 'roll', 'jump', 'block']) {
      if (this.has(a)) this.heldTime[a] = Math.min(.13, (this.heldTime[a] || 0) + dt);
    }
  },
  has(a) { return now() - (this.buf[a] ?? -9) < .32 + (this.heldTime[a] || 0); }, take(a) { if (!this.has(a)) return false; this.buf[a] = -9; return true; },
  clear() { this.down = {}; this.buf = {}; this.heldTime = {}; this.until = {}; this.kl = this.kr = false; this.stick = 0; },
  poll() {
    let p = null; try { p = [...(navigator.getGamepads?.() || [])].find(q => q && q.connected); } catch (e) {} Hand.pad = p && this.pad ? p : null; if (!p) { this.gx = 0; return; }
    const b = i => !!p.buttons[i]?.pressed, x = p.axes[0] || 0; this.gx = b(14) ? -1 : b(15) ? 1 : Math.abs(x) > .24 ? x : 0;
    const m = { jump: b(10), light: b(5), heavy: b(7), roll: b(1), block: b(4) || b(6), heal: b(2), item: b(3), arm: b(12), next: b(13), use: b(0), bag: b(8), pause: b(9), drop: (p.axes[1] || 0) > .72 };
    for (const a in m) { if (m[a] && !this.prev[a]) { this.pad = true; AU.init(); if (G.mode !== 'play') menuKey(a, b); else if (a === 'pause') pauseGame(true); else if (a === 'bag') openBag(); else if (a === 'next') nextGood(); else this.press(a === 'use' && !G.prompt ? 'jump' : a); } if (!m[a] && this.prev[a]) { this.release(a); if (a === 'use') this.release('jump'); } }
    if (G.mode !== 'play') { const y = p.axes[1] || 0, d = b(12) || y < -.5 ? -1 : b(13) || y > .5 ? 1 : 0, q = d ? 0 : b(14) || x < -.5 ? -1 : b(15) || x > .5 ? 1 : 0; if (d && d !== this.pd || q && q !== this.pq) moveFocus(q, d); this.pd = d; this.pq = q; } this.prev = m;
  },
};
const KEYS = { KeyW: 'jump', ArrowUp: 'jump', KeyS: 'drop', ArrowDown: 'drop', KeyJ: 'light', KeyK: 'heavy', KeyL: 'block', Space: 'roll', KeyQ: 'heal', KeyR: 'item', KeyG: 'arm', KeyE: 'use', KeyF: 'use', KeyZ: 'light', KeyX: 'heavy', KeyC: 'block', ShiftLeft: 'roll', ShiftRight: 'roll' };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || (e.target?.tagName==='SELECT' && !['Escape','KeyM'].includes(e.code))) return; AU.init(); I.pad = false; if (V.touch) setTouch(false);
  if (e.code === 'KeyN' && !e.repeat) { toggleSound(); return; }
  if (e.code === 'KeyM') { e.preventDefault(); if (!e.repeat) { if(G.mode==='saga')sagaClose(); else if(['play','rest','pause'].includes(G.mode)&&!G.fall)openAtlas(); else if (G.mode === 'bag' && bagTab === 'map') closeBag(); else if (G.mode === 'bag') { snd('ui'); showTab('map'); } else { bagTab = 'map'; openBag(true); } } return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (G.mode === 'play') pauseGame(true); else if (G.mode === 'pause') pauseGame(false); else if (G.mode === 'bag') closeBag(); else if (G.mode === 'rest') leaveFire(); else if(G.mode==='saga') sagaClose(); return; }
  if (e.code === 'KeyI' || e.code === 'Tab' && G.mode === 'play') { e.preventDefault(); if (!e.repeat) G.mode === 'bag' ? closeBag() : openBag(); return; }
  if (G.mode !== 'play') { if (G.mode === 'bag' && (e.code === 'KeyQ' || e.code === 'KeyE')) { if (!e.repeat) turnTab(e.code === 'KeyQ' ? -1 : 1); } else if (/^Arrow/.test(e.code)) { e.preventDefault(); moveFocus(e.code === 'ArrowLeft' ? -1 : e.code === 'ArrowRight' ? 1 : 0, e.code === 'ArrowUp' ? -1 : e.code === 'ArrowDown' ? 1 : 0); } else if ((e.code === 'Enter' || e.code === 'Space') && !curUi()?.contains(document.activeElement)) { e.preventDefault(); curUi()?.querySelector('button.main:not([hidden])')?.click(); } return; }
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') I.kl = true; else if (e.code === 'KeyD' || e.code === 'ArrowRight') I.kr = true; else if (e.code === 'KeyT') { if (!e.repeat) nextGood(); } else if (KEYS[e.code]) { if (!e.repeat) I.press(KEYS[e.code]); } else if (!/Arrow/.test(e.code)) return;
  e.preventDefault();
});
addEventListener('keyup', e => { if (e.code === 'KeyA' || e.code === 'ArrowLeft') I.kl = false; else if (e.code === 'KeyD' || e.code === 'ArrowRight') I.kr = false; else if (KEYS[e.code]) I.release(KEYS[e.code]); });
const SHEETS = ['title', 'rest', 'pause', 'end', 'bag', 'saga'], curUi = () => SHEETS.map($).find(u => !u.hidden);
/* фокус идёт к ближайшей кнопке в сторону стрелки, с края перескакивает на другой конец */
function moveFocus(dx, dy) {
  const u = curUi(); if (!u) return; const b = [...u.querySelectorAll('button')].filter(q => !q.disabled && q.offsetParent), c = document.activeElement; if (!b.includes(c)) { b[0]?.focus(); return; }
  const mid = q => { const r = q.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(c); let best = null, bd = 1e9;
  for (const q of b) { const [a, e] = mid(q), on = (a - x) * dx + (e - y) * dy, off = Math.abs((a - x) * dy) + Math.abs((e - y) * dx); if (q !== c && on > 6 && on + off * 2.5 < bd) { bd = on + off * 2.5; best = q; } }
  if (!best && dy) best = dy > 0 ? b[0] : b[b.length - 1]; best?.focus();
}
/* другая вкладка сумки, и сразу на надетую вещь */
function turnTab(d) { const t = flipTab(d); if (canFocus()) $('pack-' + t).querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); }
function menuKey(a) { if(G.mode==='saga' && (a==='roll'||a==='pause'||a==='bag')) return sagaClose(); if (a === 'use') { const u = curUi(), el = document.activeElement; (u?.contains(el) ? el : u?.querySelector('button.main:not([hidden])'))?.click?.(); } if (G.mode === 'bag') { if (a === 'bag' || a === 'roll' || a === 'pause') closeBag(); else if (a === 'block' || a === 'light') turnTab(a === 'block' ? -1 : 1); } else if (a === 'bag') openBag(); else if ((a === 'pause' || a === 'roll') && G.mode === 'pause') pauseGame(false); else if (a === 'roll' && G.mode === 'rest') leaveFire(); }

/* мышь: левая — удар, правая — щит */
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; AU.init(); if (G.mode !== 'play') return; I.press(e.button === 2 ? 'block' : e.button === 1 ? 'heavy' : 'light'); });
addEventListener('pointerup', e => { if (e.pointerType !== 'touch') { I.release('light'); I.release('heavy'); if (e.button === 2) I.release('block'); } });
addEventListener('contextmenu', e => e.preventDefault());

/* касания */
function setTouch(v) { if (V.touch === v) return; V.touch = v; syncUi(); resize(); }
addEventListener('touchstart', e => { AU.init(); setTouch(true); if (!e.target.closest('.ui, #b-pause, #b-gear, #steel-yard')) e.preventDefault(); }, { passive: false });
addEventListener('touchend', () => AU.init()); /* iOS разрешает звук только на отпускание пальца */
addEventListener('touchmove', e => { if (!e.target.closest('.panel')) e.preventDefault(); }, { passive: false });
addEventListener('gesturestart', e => e.preventDefault());
{
  const pad = $('pad'), ring = $('ring'), knob = $('knob'); let id = null, ox = 0, trail = [], armUp = true, armDn = true, peak = 0, low = 0;
  /* Короткому движению даём 150 мс, длинному взмаху — 210 мс.
     Медленный снос вверх на бегу прыжком не считается. Чтобы прыгнуть снова, палец должен вернуться */
  // Сопоставляем время самих касаний, даже если браузер доставил
  // несколько движений за один кадр или задержал отрисовку.
  const flick = ({clientX:x,clientY:y,timeStamp:t}) => {
    trail.push([t, x, y]); while (trail.length > 1 && t - trail[0][0] > 210) trail.shift();
    let up = 0, dn = 0, sx = 0, sd = 0; for (const q of trail) {
      const rise = q[2] - y, short = t - q[0] <= 150;
      if (rise > up && (short || rise >= 25)) { up = rise; sx = Math.abs(x - q[1]); }
      if (short && -rise > dn) { dn = -rise; sd = Math.abs(x - q[1]); }
    }
    if (!armUp && y - peak > 9) { armUp = true; trail = [[t, x, y]]; up = 0; } if (!armDn && low - y > 9) { armDn = true; trail = [[t, x, y]]; dn = 0; } if (!armUp) peak = Math.min(peak, y); if (!armDn) low = Math.max(low, y);
    // Короткий взмах большим пальцем на бегу обычно идёт по диагонали.
    // Место касания у верхнего края площадки само по себе не прыжок.
    if (armUp && (up >= 13 && up > sx * .92 || up >= 18 && up > sx * .58 && y < pad.y0 - 12)) { armUp = false; peak = y; if (G.mode === 'play') { I.press('jump'); I.release('jump'); nudge('u'); } }
    else if (armDn && dn > 17 && dn > sd * 1.3 && y > pad.y0 + 14) { armDn = false; low = y; if (G.mode === 'play') { I.press('drop'); I.release('drop'); nudge('d'); } }
  };
  const put = (x, y, dx = 0, dy = 0) => { const r = pad.getBoundingClientRect(); for (const [el, s, k, q] of [[ring, 42 * V.k, 0, 0], [knob, 21 * V.k, dx, dy]]) { el.style.left = x - r.left - s + k + 'px'; el.style.bottom = r.bottom - y - s - q + 'px'; } };
  const home = () => { for (const el of [ring, knob]) { el.style.left = ''; el.style.bottom = ''; } };
  pad.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; try { pad.setPointerCapture(id); } catch (_) {} const r = pad.getBoundingClientRect(); ox = clamp(e.clientX, r.left + 60, r.right - 50); pad.y0 = clamp(e.clientY, r.top + 40, r.bottom - 60); const d = clamp(e.clientX - ox, -34, 34); I.stick = Math.abs(d) > 9 ? d / 34 : 0; put(ox, pad.y0, d); trail = [[e.timeStamp, e.clientX, e.clientY]]; armUp = armDn = true; });
  pad.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let d = e.clientX - ox; if (d > 42) { ox += d - 42; d = 42; } if (d < -42) { ox += d + 42; d = -42; } I.stick = Math.abs(d) < 8 ? 0 : clamp(d / 32, -1, 1); put(ox, pad.y0, clamp(d, -34, 34), clamp(e.clientY - pad.y0, -26, 20)); const points = e.getCoalescedEvents?.();
    if (points?.length) for (const q of points) flick(q);
    else flick(e);
  });
  const releaseStick = () => { id = null; I.stick = 0; trail = []; home(); };
  const up = e => {
    if (e.pointerId !== id) return;
    if (e.type === 'pointerup' && trail.length) {
      // На быстром свайпе последний отсчёт иногда приходит только с отпусканием.
      I.stick = Math.abs(e.clientX - ox) < 8 ? 0 : clamp((e.clientX - ox) / 32, -1, 1);
      flick(e);
    }
    releaseStick();
  };
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(name, up);
  addEventListener('blur', releaseStick);
  { const b = $('t-item'); let held = 0; const stop = () => { clearTimeout(held); held = 0; b.classList.remove('on'); };
    b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); buzz('tap'); held = setTimeout(() => { stop(); if (G.mode === 'play') nextGood(); }, 340); });
    b.addEventListener('pointerup', () => { if (held && G.mode === 'play') { I.press('item'); I.release('item'); } stop(); }); b.addEventListener('pointercancel', stop); }
  /* большой палец съезжает со «Щита» на «Сильный», не отрываясь: щит ещё держится, удар уже нажат */
  { const from = document.querySelector('#btns [data-a=block]'), to = document.querySelector('#btns [data-a=heavy]'); let over = false, box = null; const off = () => { if (!over) return; over = false; to.classList.remove('on'); I.release('heavy'); };
    from.addEventListener('pointerdown', () => { box = to.getBoundingClientRect(); }); from.addEventListener('pointermove', e => { if (!box || !from.classList.contains('on')) return; const r = box.width / 2, inside = Math.hypot(e.clientX - box.left - r, e.clientY - box.top - r) < r * (over ? 1.25 : 1.02); if (inside === over) return; if (!inside) return off(); over = true; to.classList.add('on'); buzz('tap'); if (G.mode === 'play') I.press('heavy'); });
    for (const n of ['pointerup', 'pointercancel']) from.addEventListener(n, () => { off(); box = null; }); }
  for (const b of document.querySelectorAll('#btns [data-a]')) { const a = b.dataset.a; b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); if (G.mode === 'play') { I.press(a); keyKnown(a); } buzz('tap'); }); const u = () => { b.classList.remove('on'); I.release(a); }; b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u); }
  $('t-use').addEventListener('pointerdown', () => { if (G.mode === 'play') I.press('use'); }); $('t-use').addEventListener('pointerup', () => I.release('use')); $('t-alt').addEventListener('pointerdown', () => { if (G.mode === 'play') I.press('jump'); }); $('t-alt').addEventListener('pointerup', () => I.release('jump'));
}

function buildUiArt() { buildSlabs(); buildKeys(); for (const a in MEDALS) keyKnown(a, 0); }

/* ---------- сохранение ---------- */
const KEY = chertogSlot('chertog-save-1');
const snap = () => ({ v: 1, roam:!!G.roam, embers: G.embers + G.orbs.reduce((a, o) => a + o.n, 0), lv: G.lv, fires: G.fires, lastFire: G.lastFire, stain: G.stain, won: G.won, known: G.known, deaths: G.deaths, mercy: G.mercy | 0, time: Math.round(G.time), broke: G.broke | 0, ended: G.ended, bag: BAG, taken: G.taken, horn: G.horn, sips: FLASKS, walk: G.walk });
function saveGame() { if (G.fall || G.practice) return; /* ночь падения — воспоминание: в запись не попадает */ try { localStorage.setItem(G.roam?ROAM_KEY:KEY, JSON.stringify(snap())); } catch (e) {} }
function readSave(hot,key=KEY) { let d = hot && hot.v ? hot : null; if (!d) try { d = JSON.parse(localStorage.getItem(key)); } catch (e) {} return d && d.v === 1 && d.lv ? d : null; }
/* карта могла измениться: угли из старой записи не висят в воздухе и не лежат над провалом */
const footing = s => s && s.land !== LAND.id ? s : s ? { ...s, x: brink(s.x, 14), h: LEDGES0.some(l => s.x > l.x0 && s.x < l.x1 && Math.abs(l.h - (s.h || 0)) < 8) ? s.h : 0 } : null;
function apply(d) { Object.assign(G, { roam:!!d?.roam, embers: d?.embers | 0, lv: Object.assign({ hp: 0, st: 0, str: 0 }, d?.lv), fires: FIRES.map((f, i) => i ? !!d?.fires?.[i] : true), lastFire: FIRES[d?.lastFire] ? d.lastFire : 0, stain: d?.stain ? footing({ land: 'road', ...d.stain }) : null, won: { road: !!d?.bossDead, ...d?.won }, known: { road: !!d?.met, ...d?.known }, deaths: d?.deaths || 0, mercy: d?.mercy | 0, time: d?.time || 0, broke: d?.broke | 0, ended: !!d?.ended, taken: { ...d?.taken }, horn: clamp((d?.horn | 0) + (d && !d.sips ? 1 : 0), 0, HORN_LIMIT - FLASKS) /* прежде начинали с четырёх глотков: у старой записи не убудет */, cards: [], walk: d ? walkOf(d) : {} }); if(G.taken.bossRunes)G.taken.sealLevels??=G.taken.bossRunes; loadBag(d?.bag); G.shown = G.embers; G.gateOpen = G.won.road ? 1 : 0; G.heart = null; G.seen = {}; }

/* ---------- ход игры ---------- */
let saved = null;
function syncUi() {
  const m = G.mode; $('b-world').hidden=!!G.fall||!!G.practice; for (const id of SHEETS) $(id).hidden = m !== id;
  document.body.classList.toggle('in-cell', m !== 'title' && disarmed());
  $('touch').hidden = !(V.touch && m === 'play'); $('b-pause').hidden = $('b-gear').hidden = m !== 'play'; $('title').querySelector('.keys').hidden = V.touch;
  $('b-continue').hidden = $('b-night').hidden = !saved; document.body.classList.toggle('night', !!G.fall && m !== 'title'); $('b-start').textContent = saved ? 'Начать заново' : 'Начать путь'; $('b-start').className = saved ? '' : 'main'; $('b-reset').hidden=G.roam||!!G.practice; $('b-menu').hidden=!!G.fall;
  if(G.practice){
    $('b-gear').hidden=true;
    G.practice.box.hidden=m!=='play';
    G.practice.box.classList.toggle('touch',V.touch);
  }
}
function setMode(m) { G.mode = m; I.clear(); syncUi(); AU.duck(m === 'pause' || m === 'rest' || m === 'bag' || m === 'saga' || m === 'end'); if (!V.touch && canFocus()) curUi()?.querySelector('button.main:not([hidden])')?.focus({ preventScroll: true }); }
/* у обоих очагов место справа от огня: слева у одного сидит Орм, у другого обрыв */
const SEAT = 25;
function atFire(i) { clearEl(P); courtRestock(); P.x = FIRES[i].x + SEAT; P.y = FIRES[i].h ? -FIRES[i].h : ground(P.x); P.face = -1; P.hp = P.chip = maxHp(); P.st = maxSt(); P.flasks = flaskMax(); P.spared = false; P.vx = 0; P.rally = 0; P.inv = .5; P.flash = 0; P.air = false; P.spiked = null; P.brink = 0; P.vy = P.lag = 0; P.skip = null; P.safe = P.x; P.drag = 0; P.jk = 0; if (P.cape) P.cape.on = P.plume.on = false; G.cam.x = camAt(P.x); G.cam.h = P.camH = DEEP ? -P.y : heightAt(P.x); G.redness = 0; }
const timers = [], later = (t, fn) => timers.push({ t, fn });
function trans(fn, col, t = .4) { G.trans = { t: 0, fn, dur: t }; G.fadeCol = col; }
/* путь начинается у того очага, где герой сидел последним, — может быть, в другой земле */
function begin(d) { P.nine = 0; P.rope = null; timers.length = 0; apply(d); const to = FIRES[G.lastFire].land; if (LAND.id !== to) return enterLand(to, true).then(() => { G.rests++; awake(d); }); spawnFoes(); awake(d); } /* другая запись — другой мир: в прежних землях всё заново */
function awake(d) { atFire(G.lastFire); pSet('wake'); if (G.taken.inCell && LAND.id==='prison') northCell(); G.parts = []; G.orbs = []; G.waves = []; G.bits = []; G.spots = []; G.lesson = G.tip = null; G.lessons = G.tips = 0; setMode('play'); AU.music(LAND.music); G.hint = d ? 4 : 14; G.banner = { s: FIRES[G.lastFire].banner || LAND.title, c: 'area', t: 0, dur: 3 }; for (const n of NPCS) { n.talk = 0; n.idx = -1; n.cd = 0; if (!G.bossDead) n.anim = ''; } }
function toTitle() { saved = readSave(); G.trans = null; G.fade = 0; G.banner = null; apply(saved); spawnFoes(); atFire(0); pSet('rest'); P.t = 9; setMode('title'); AU.music('calm'); }
function useFire(i) {
  const f = FIRES[i]; P.face = Math.sign(f.x - P.x) || P.face; P.inv = 4;
  if (!G.fires[i]) { pSet('cast'); later(.75, () => { G.fires[i] = true; G.lastFire = i; G.mercy = 0; snd('fire'); FX.embers(f.x, yOf(f) - 14, 46, 110); shake(2); G.banner = { s: 'ОЧАГ РАЗОЖЖЁН', short: ['ОЧАГ', 'РАЗОЖЖЁН'], c: 'fire', t: 0, dur: 3 }; saveGame(); later(1, () => { if (P.state === 'cast') pSet('move'); }); }); return; }
  G.lastFire = i; strollTo(f.x + SEAT, () => { P.face = -1; P.inv = 4; pSet('rest'); snd('fire', undefined, .5); later(.75, () => trans(() => { spawnFoes(); P.hp = P.chip = maxHp(); P.st = maxSt(); P.flasks = flaskMax(); P.spared = false; courtRestock(); saveGame(); openRest(); })); });
}
function openRest() { $('rest-name').textContent = FIRES[G.lastFire].name; drawStats(); openAltar(); drawWays(); setMode('rest'); }
/* зажжённые очаги: к любому можно вернуться. Пока их мало — простой список, потом сперва земля, под ней её очаги */
function drawWays() {
  const box = $('ways');
  const active = FIRES.map((f,i)=>[f,i]).filter(([f,i])=>G.fires[i] && i!==G.lastFire);
  $('rest').classList.add('wide');
  box.hidden=false; box.replaceChildren(sagaNode('', 'Пути у огня'));
  box.append(sagaBtn('Карта мира',()=>openAtlas(),'',G.fires.filter(Boolean).length+' / '+FIRES.length+' очагов'));
  const close=active.filter(([f])=>f.land===LAND.id || f.land==='refuge');
  for(const [f,i] of (active.length<=4?active:close).slice(0,4))
    box.append(sagaBtn(f.name,()=>{snd('fire');warp(i);},'',LANDS[f.land].name));
}
const STATS = [['hp', 'Жизнь', () => maxHp(), () => maxHp() + 16, 'здоровье'], ['st', 'Стойкость', () => maxSt(), () => maxSt() + 10, 'выносливость'], ['str', 'Сила', () => courtStrike(), () => courtStrike(BAG.arm,northForge(),true), 'урон удара']];
function leaveFire() { snd('ui'); setMode('play'); pSet('wake'); risen3(); }
function pauseGame(v) { if (v && G.mode !== 'play') return; snd('ui'); if (v) {
    const ranged=arm().ranged,shot='выстрел вперёд. По врагу без стойки бьёт сильнее';
    const heavy=ranged&&arm().school?'сильное заклинание. Держи до замыкания кольца и отпусти':ranged?'удерживай для сильного заклинания':'держи, чтобы зарядить';
    const h = V.touch ? [gunOn() ? ['Выстрел', 'болт в миг чужого замаха собьёт врага: подойди и добей'] : ['Щит', 'нажми в миг удара — отобьёшь клинком и раскроешь врага'], ['Синий блик', 'он ждёт удара. Бей сильно, обойди или пережди'], ['Красный блик', 'такое не отбить, спасёт кувырок'], ['Удар', ranged?shot:'на бегу — выпад, по раскрытому врагу — добивание'], ['Сильный', heavy], [(gunOn() ? 'Выстрел' : 'Щит') + ' и «Сильный»', 'приём оружия, когда горит его знак'], ['Кувырок', 'не отпускай — бег. В последний миг — замедлит время'], ['Джойстик ↑', ranged?'прыжок. В воздухе можно стрелять':'прыжок. В прыжке «Сильный» — удар вниз'], ['Джойстик ↓', 'спрыгнуть с уступа'], ['Припас', 'держи, чтобы сменить']] : I.pad ? [['LB', gunOn() ? 'выстрел: болт в миг замаха сбивает врага' : 'щит; нажми в миг удара — отбить клинком'], ['Синий блик', 'он ждёт удара: бей сильно или обойди'], ['Красный блик', 'такое не отбить: кувырок'], ['RB', ranged?shot:'на бегу — выпад, по раскрытому врагу — добивание'], ['RT', ranged?heavy:'тяжёлый, держи для заряда'], ['LB и RT', 'приём оружия, когда горит его знак'], ['B', 'кувырок, держи — бег'], ['X / Y', 'рог / припас'], ['↑ / ↓', 'сменить оружие / припас'], ['VIEW', 'снаряжение'], ['A', 'действие, прыжок'], ['L3', 'прыжок рядом с предметом'], ['Стик ↓', 'спрыгнуть с уступа']] : [['A D', 'шаг'], ['W', ranged?'прыжок. В воздухе можно стрелять':'прыжок. В прыжке K — удар вниз'], ['S', 'спрыгнуть с уступа'], ['L / ПКМ', gunOn() ? 'выстрел: болт в миг замаха сбивает врага' : 'щит; нажми в миг удара — отбить клинком'], ['Синий блик', 'он ждёт удара: бей сильно или обойди'], ['Красный блик', 'такое не отбить: кувырок'], ['J / ЛКМ', ranged?shot:'на бегу — выпад, по раскрытому врагу — добивание'], ['K', ranged?heavy:'тяжёлый, держи для заряда'], ['L и K', 'приём оружия, когда горит его знак'], ['Пробел', 'кувырок, держи — бег'], ['Q', 'рог'], ['R / T', 'припас / сменить'], ['G', 'сменить оружие'], ['I / M', 'снаряжение / карта'], ['E', 'действие'], ['N', 'звук']];
    if(!ranged)h.push(['Серия','жми удар в миг попадания, чтобы вернуть силы и сбить стойку']);
    if (matchMedia('(max-height:460px)').matches) h.push(['Поблажка', 'если гибнешь раз за разом, раны станут легче']); const dl = $('help'); dl.replaceChildren(); for (const [a, b] of h) { const r = document.createElement('div'), t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; r.append(t, ' ', d); dl.append(r); } runeLore(); resetArmed(false); showBuzz(); showEase(); } setMode(v ? 'pause' : 'play'); }
function showBuzz() { $('b-buzz').hidden = !(V.touch || I.pad); $('b-buzz').textContent = Hand.on ? 'Вибрация: включена' : 'Вибрация: выключена'; }
function toggleBuzz() { Hand.on = !Hand.on; showBuzz(); buzz('hard'); try { localStorage.setItem('chertog-buzz', Hand.on ? '1' : '0'); } catch (e) {} }
function toggleSound() { AU.init(); const on = AU.toggle(); $('b-sound').textContent = on ? 'Звук: включён' : 'Звук: выключен'; try { localStorage.setItem('chertog-sound', on ? '1' : '0'); } catch (e) {} }
let armed = false; function resetArmed(v) { armed = v; $('b-reset').textContent = v ? 'Точно? Угли пропадут' : 'Начать путь заново'; }
function newGame() { try { localStorage.removeItem(KEY); } catch (e) {} saved = null; begin(null); saveGame(); }


$('b-start').onclick = () => { AU.init(); snd('fire'); trans(() => nightStart('new')); }; $('b-night').onclick = () => { AU.init(); snd('fire'); trans(() => nightStart('title')); }; $('b-skip').onclick = () => { snd('ui'); setMode('play'); nightEnd(true); };
$('b-continue').onclick = () => { AU.init(); snd('fire'); const d = saved; trans(() => begin(d)); };
$('b-world').onclick = () => openAtlas();
$('b-leave').onclick = leaveFire; $('b-resume').onclick = () => pauseGame(false); $('b-pause').onclick = () => { AU.init(); pauseGame(true); }; $('b-sound').onclick = toggleSound; $('b-buzz').onclick = toggleBuzz; $('b-ease').onclick = () => setEase(!EASE.on);
$('b-gear').onclick = () => { AU.init(); openBag(); }; $('b-bag').onclick = closeBag; for (const t in PACKS) $('tab-' + t).onclick = () => { if (t !== bagTab) { snd('ui'); showTab(t); } }; wireChart(); for (const b of document.querySelectorAll('.open-bag')) b.onclick = openBag;
$('b-reset').onclick = () => { if (!armed) resetArmed(true); else { resetArmed(false); setMode('play'); trans(() => nightStart('new')); } };

function prompts() {
  G.prompt = null; if (G.practice || P.state !== 'move') return;
  FIRES.forEach((f, i) => { if (f.land === LAND.id && Math.abs(P.x - f.x) < 27 && level(yOf(f))) G.prompt = { s: G.fires[i] ? 'Отдохнуть' : 'Разжечь очаг', x: f.x, run: () => useFire(i) }; });
  if (!G.bossDead && !G.inBoss && P.x > FOGX - 64 && !LAND.barred?.()) G.prompt = { s: 'Войти в туман', x: FOGX - 30, run: () => { P.face = 1; pSet('enter'); P.inv = 3; snd('hall'); AU.music(null); } };
  if (LAND.id === 'road' && G.bossDead && G.gateOpen >= 1 && Math.abs(P.x - GATE.x) < 30) G.prompt = { s: northLock('throne')?'Осмотреть печати':'Войти в Чертог', x: GATE.x, run: () => northLock('throne')?openAtlas('throne'):northEntry('throne') };
  if (!G.prompt && !G.inBoss) { const e = exitAt(); if (e) G.prompt = { s: typeof e.s === 'function' ? e.s() : e.s, x: e.x, run: () => e.north && e.when && !e.when() ? openAtlas(e.to) : takeExit(e) }; }
  if (!G.prompt && LAND.id === 'road' && Math.abs(P.x - 1998) < 22 && level(ground(1998)) && (CRADLE.s === 'up' || CRADLE.s === 'down')) G.prompt = { s: CRADLE.s === 'up' ? 'Отпустить люльку' : 'Поднять люльку', x: 1998, run: () => { P.face = 1; pSet('cast'); later(.45, () => { CRADLE.s === 'up' ? dropCradle() : CRADLE.s === 'down' && raiseCradle(); }); later(.9, () => { if (P.state === 'cast') pSet('move'); }); } };
  if (!G.prompt) G.prompt = LAND.prompt?.() || (!LAND.north && refugePrompt()) || lootPrompt() || lifePrompt() || LADDERS.length && ladderPrompt() || null;
}
/* подсказка про прыжок: у первых валунов, когда рядом тихо */
function updTip(dt) {
  if (G.tip) { G.tip.t += dt; if (G.tip.t > (G.tip.dur || 7) || P.state === 'die') G.tip = null; return; }
  if (G.taken.jump || G.lesson || G.tips > 1 || P.state !== 'move' || G.foes.some(f => f.aware && !f.dead && Math.abs(f.x - P.x) < 200)) return;
  if (LAND.tip(P.x) || PITS.some(p => P.x > p.x0 - 70 && P.x <= p.x0)) { G.tips = (G.tips | 0) + 1; G.tip = { t: 0 }; }
}
/* мало здоровья: сердце стучит, края экрана темнеют в такт */
function pulse(real) {
  const low = G.mode === 'play' && P.state !== 'die' ? clamp((.3 - P.hp / maxHp()) / .3, 0, 1) : 0; G.beat = Math.max(0, (G.beat || 0) - real * 1.5); if (!low) { G.beatT = .3; return; }
  G.beatT = (G.beatT ?? 0) - real; if (G.beatT <= 0) { G.beatT = lerp(1.05, .66, low); G.beat = (G.calm ? .4 : .55) + low * .4; snd('heart', undefined, .5 + low * .5); buzz('heart'); }
}
function step(dt) {
  const real = 1 / 60; G.t += real; I.tick();
  if (G.trans) { const q = G.trans; if (q.wait) { G.fade = 1; return; } q.t += real; if (!q.done) { G.fade = q.t / q.dur; if (q.t >= q.dur) { q.done = true; q.t = 0; const r = q.fn(); if (r && r.then) { q.wait = true; r.catch(e => console.error(e)).then(() => { q.wait = false; }); return; } } } else { G.fade = 1 - q.t / .5; if (q.t > .5) { G.trans = null; G.fade = 0; G.fadeCol = null; } } }
  if (G.trans?.fromMap && !G.trans.done) return;
  G.shake *= .87; G.kx *= .8; G.ky *= .78; G.redness = Math.max(0, (G.redness || 0) - real * 1.6); stepFires(real);
  const held = G.stop > 0; P.flash = Math.max(0, P.flash - real); for (const f of G.foes) f.flash = Math.max(0, f.flash - real);
  for (const l of G.lamps) l.t += real; G.lamps = G.lamps.filter(l => l.t < l.d); for (const c of G.bursts) c.n += held ? .35 : 1; G.bursts = G.bursts.filter(c => c.n < (c.max || 9));
  for (const r of G.rings) r.t += held ? real * .4 : real; G.rings = G.rings.filter(r => r.t < r.d); stepSigns(held ? real * .4 : real); for (const c of G.cuts) c.t += held ? real * .4 : real; G.cuts = G.cuts.filter(c => c.t < .17); G.glare = Math.max(0, (G.glare || 0) - real * 3);
  stepShower(held ? real * .4 : G.slow > 0 ? real * .7 : real); if (held) { I.hold(real); G.stop -= real; if (G.stop < 1e-6) G.stop = 0; return; } G.jit = null; stepLull(real); G.zoom *= .86; if (G.slow > 0) { G.slow -= real; dt *= .3; } if (G.mode === 'play') dt *= lessonPace(real); G.ft += dt; pulse(real);
  for (const q of timers.slice()) { q.t -= dt; if (q.t <= 0) { timers.splice(timers.indexOf(q), 1); q.fn(); } }
  if (G.mode === 'play') {
    G.time += dt; updPlayer(dt); scrape(dt); const df = dt * lullNow(); /* враги и всё, что они пустили */ for (const f of G.foes) if (!DEEP || awakeNear(f)) f.update(df * elPace(f)); stepEl(dt); stepStance(df); stepWits(df); spread(df);
    G.foes = G.foes.filter(f => !f.gone);
    if(G.practice)steelDrill(dt);
    updTip(dt); updNature(dt); updAir(dt); updLife(dt); updUnder(dt); updShots(df); updFire(df); updWilds(df); updChamps(df); stepFx(dt); stepGhosts(real); updLuck(dt); updHoard(dt); updTame(dt); updProps(dt); updBits(dt); updLoot(dt); prompts(); if (V.touch) { syncKeys(); const q = G.prompt; for (const [id, s] of [['t-use', q && q.s], ['t-alt', q && q.alt]]) { const b = $(id); b.hidden = !s; if (s && b.textContent !== s) b.textContent = s; } }
    if (G.stain && G.stain.land === LAND.id && P.state !== 'die' && Math.abs(P.x - G.stain.x) < 15 && level(yOf(G.stain), 30)) { spill(G.stain.x, yOf(G.stain), G.stain.n); G.stain = null; snd('heal'); G.banner = { s: 'УГЛИ ВОЗВРАЩЕНЫ', short: ['УГЛИ', 'ВОЗВРАЩЕНЫ'], c: 'fire', t: 0, dur: 2.4 }; saveGame(); }
    if (P.state === 'die') { G.deadT += dt; if (G.deadT > 2.9 && !G.trans) trans(() => { payDead(); const to = FIRES[G.lastFire].land, back = () => { atFire(G.lastFire); pSet('wake'); later(1.1, easeWord); G.parts = []; G.bits = []; G.spots = []; AU.music(LAND.music); }; if (LAND.id !== to) return enterLand(to, true).then(back); spawnFoes(); back(); }, null, .6); }
    if (G.heart && G.heart.t < 2.4) { const o = G.heart.t; G.heart.t += dt; if (o < 2.4 && G.heart.t >= 2.4) { G.heart.t = 2.4; shake(6); snd('win'); snd('rumble'); FX.embers(GATE.x, -48 - GATE.h, 60, 120); G.inBoss = false; G.banner = { s: 'ХРУНГНИР ПОВЕРЖЕН', short: ['ХРУНГНИР', 'ПОВЕРЖЕН'], c: 'win', t: 0, dur: 5 }; saveGame(); later(4.5, () => { if (!G.inBoss) AU.music('calm'); }); } }
    if (LAND.id === 'road' && G.bossDead && G.gateOpen < 1 && !(G.heart && G.heart.t < 2.4) && !G.foes.some(f => f.boss)) { G.gateOpen = Math.min(1, G.gateOpen + dt * .3); if (Math.random() < .3) FX.dust(GATE.x + rnd(-60, 60), 1); }
    for (const m of LAND.marks) if ((m.back ? P.x < m.x : P.x > m.x) && !G.seen[m.k]) { G.seen[m.k] = 1; if (!(m.but && G.fires[m.but]) && !(LAND.north && northR()?.battle?.active)) G.banner = { s: m.s, short: m.short, c: 'area', t: 0, dur: 2.6 }; }
    if (DEEP) updRooms(dt); else walked(); LAND.upd?.(dt); refugeChime(); if (DAWNS.length && LAND.id !== 'fall') stepDawns(dt); stepFeel(dt);
  }
  if (G.mode === 'rest') stepFeel(dt); updParts(dt); updNpc(dt); P.simCloth(dt); for (const n of NPCS) n.simCloth(dt); for (const f of G.foes) if (f.simCloth && Math.abs(f.x - G.cam.x) < 400) f.simCloth(dt);
  AU.fire = 0; FIRES.forEach((f, i) => { if (G.fires[i] && f.land === LAND.id) { const v = clamp(1 - Math.abs(P.x - f.x) / 190, 0, 1) * (f.h ? clamp(1.4 - Math.abs(P.y + f.h) / 110, 0, 1) : 1); if (v > AU.fire) { AU.fire = v; AU.firePan = panOf(f.x); } } }); if (LAND.blaze) for (const [x, r] of LAND.blaze) { const v = clamp(1 - Math.abs(P.x - x) / r, 0, 1); if (v > AU.fire) { AU.fire = v; AU.firePan = panOf(x); } } if (G.mode === 'pause' || G.mode === 'bag') AU.fire = 0;
  { const wt = LAND.water || [AWAY, AWAY], mid = (wt[0] + wt[1]) / 2, d = Math.max(0, Math.abs(P.x - mid) - (wt[1] - wt[0]) / 2), quiet = G.mode === 'pause' || G.mode === 'bag' ? .25 : 1; AU.water = quiet * Math.pow(clamp(1 - d / 320, 0, 1), 2); AU.waterPan = clamp((mid - P.x) / 420, -.7, .7); AU.rain = quiet * air.rain; AU.gust = quiet * (wind(P.x, G.t) - .05) * LAND.hush(P.x); }
  /* камера */
  let tx = P.x + P.face * V.w * .1; const b = G.inBoss && (G.foes.find(f => f.boss && !f.dead) || G.foes.find(f => f.boss && f.camTo));
  if (G.mode === 'title') tx = Math.max(V.w / 2, 206) + Math.sin(G.t * .12) * 14 + 14; else if (G.heart && G.gateOpen < .9) { const m = V.w / 2 - 18; tx = clamp(GATE.x, P.x - m, P.x + m); } /* сердце летит к вратам — смотрим на них */ else if (b) { tx = P.x * .6 + b.x * .4; tx = clamp(tx, P.x - V.w / 2 + 48, P.x + V.w / 2 - 48); if (b.state === 'wake') { tx = lerp(P.x, b.x, .45); if (!b.rematch) tx = clamp(tx, b.x - V.w / 2 + 42, b.x + V.w / 2 - 42); } /* на узком экране тоже видно, как он встаёт */ if (b.camTo) tx = b.camTo; } else { const f = G.foes.find(q => q.aware && !q.dead && Math.abs(q.x - P.x) < 150 && (!DEEP || Math.abs(q.y - P.y) < 90)); if (f) tx = lerp(tx, (P.x * 1.4 + f.x * .6) / 2, .6); if (LAND.eyeX) tx = LAND.eyeX(tx); }
  const lo = b ? Math.min(ARENA.x0 - 34 + V.w / 2, LEVEL_W - V.w / 2) : V.w / 2; tx = clamp(tx, lo, LEVEL_W - V.w / 2); const k = 1 - Math.exp(-(b ? 3.6 : 4.4) * real); G.cam.x += (tx - G.cam.x) * k; G.cam.x = clamp(G.cam.x, V.w / 2, LEVEL_W - V.w / 2); if (DEEP) deepCam(real); else { /* по высоте камера идёт за землёй и поднимается, только когда герой забрался высоко */ const gh = LAND.cameraFloor?.() ?? heightAt(P.x), alt = P.state === 'lost' ? 0 : -P.y - gh, rise = Math.max(0, alt - V.gy * .4), low = V.land ? 20 * smooth((P.x - BRIDGE.x0 + 70) / 90) * smooth((BRIDGE.x1 + 70 - P.x) / 90) + (P.state === 'lost' ? 34 : 0) : 0; const cottage = LAND.id === 'bog' ? smooth((240 - Math.abs(P.x-HUTX))/150) * (P.y < -34 ? 1 : .6) * Math.max(0,218 - V.gy) : 0;
    G.cam.h += (gh + Math.max(cottage, rise, LAND.focusHeight?.()||0, LAND.north ? Math.max(lintelRise(), roofRise()) : 0) - low - (LAND.id === 'forest' && P.state === 'ride' ? P.lag * .75 : 0) - G.cam.h) * (1 - Math.exp(-(rise ? 7 : 5) * real)); }
}
/* Ровный ход. Телефон сообщает время кадра с точностью до миллисекунды, и счёт «по часам» даёт то 0, то 2 шага за кадр:
   всё движется рывками. Поэтому игра узнаёт настоящий период экрана и идёт с ним в ногу. Мера времени здесь — один шаг, 1/60 с. */
const pace = { last: 0, acc: 0, per: 1, log: [] };
function beats(ts) {
  const raw = (ts - pace.last) * .06; pace.last = ts; if (!(raw > 0)) return 0; if (raw > 15) { pace.acc = 0; return 1; }
  const a = pace.log; a.push(raw); if (a.length > 40) a.shift();
  if (a.length > 3) {
    const mid = [...a].sort((p, q) => p - q)[a.length >> 1], near = a.filter(v => Math.abs(v - mid) < mid * .3), per = near.reduce((s, v) => s + v, 0) / near.length;
    pace.per = [3, 2, 1, 1 / 2, 1 / 3, 1 / 4].find(n => Math.abs(per / n - 1) < .04) || per;
  }
  const r = raw / pace.per, k = Math.round(r); pace.acc += k && Math.abs(r - k) < .35 ? k * pace.per : raw;
  const n = Math.min(5, Math.floor(pace.acc + .001)); pace.acc = n === 5 ? 0 : pace.acc - n; return n;
}
function loop(ts) {
  requestAnimationFrame(loop); const raw = (ts - pace.last) * .06, n = beats(ts); if (document.hidden) return; if (G.travel) { drawTravel(Math.min(.1, raw / 60)); return; } govern(raw);
  if (G.mode === 'end'||G.mode==='saga'&&SAGA_SHEET.kind==='north-vow')taleFrame(clamp(raw/60,0,.1));
  if (G.mode === 'pause' || G.mode === 'bag' || G.mode === 'saga'||G.mode==='end') { I.tick(); if(G.mode==='saga' && SAGA_SHEET.kind==='atlas-world')atlasFrame(raw/60); if (!G.pauseDrawn) { drawFrame(0); G.pauseDrawn = true; } if (G.mode === 'bag') { if (bagTab === 'map') drawChart(raw / 60); else drawDoll(raw / 60); } return; } G.pauseDrawn = false;
  for (let i = 0; i < n && !G.travel; i++) step(1 / 60); if (n && !G.travel) drawFrame(n / 60); if (n && G.mode === 'rest') stirAltar(n / 60);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.mode === 'play' && P.state !== 'die') pauseGame(true); if (G.mode !== 'load') saveIfPlaying(); AU.suspend(true); } else AU.suspend(false); });
addEventListener('blur', () => { I.clear(); if (G.mode === 'play' && P.state !== 'die' && !V.touch) pauseGame(true); });
function saveIfPlaying() { if (['play', 'pause', 'rest', 'bag', 'saga'].includes(G.mode)) saveGame(); }

async function start(hot) {
  try { setEase(localStorage.getItem('chertog-ease') === '1', true); Hand.on = localStorage.getItem('chertog-buzz') !== '0'; if (localStorage.getItem('chertog-sound') === '0') { AU.on = false; $('b-sound').textContent = 'Звук: выключен'; } } catch (e) {}
  G.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; V.touch = matchMedia('(pointer: coarse)').matches;
  buildUiArt(); W = await buildWorld(async p => { $('loadbar').style.width = p * 100 + '%'; await new Promise(r => setTimeout(r, 0)); }); buildBossParts(); buildChests(); buildSprites(); buildNature(); buildProps(); buildAir(); buildLife(); buildPassage();
  resize(); new ResizeObserver(() => { resize(); G.pauseDrawn = false; }).observe($('stage')); $('load').remove(); if (hot && hot.v) try { localStorage.setItem(hot.roam ? ROAM_KEY : KEY, JSON.stringify(hot)); } catch (e) {}
  toTitle(); requestAnimationFrame(loop);
  const args=new URLSearchParams(location.search);
  if(args.has('practice'))steelYard(args.get('practice'),args.get('target'));
  else if(args.get('free'))roamStart(args.get('free'),args.get('fire'),args.get('staff'));
}
{ const hot = self.claude?.hot; hot?.snapshot?.(() => G.mode === 'title' || G.mode === 'load' || G.practice ? (saved || {}) : snap()); if (hot?.ready) hot.ready(d => start(d || {})); else start(hot?.data ?? {}); }
