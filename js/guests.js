'use strict';
/* Соседи по усыпальнице. Не все мёртвые злые: двое двести лет доигрывают партию в тафл, на полке скучает говорящая голова,
   в гробу у озера просят не стучать. Ещё — кубок золотого короля и слеза каменной плакальщицы. */

/* говорит, но не ходит: свой небольшой холст, имя и слова над ним, как у людей */
class Talker {
  constructor(o) { Object.assign(this, { t: 0, talk: 0, cd: 0, g: 0, idx: 0, n: 0, face: 1, side: 1, up: 0, tall: 20, name: '', say: ['…'], mute: true, gone: false, y: 0 }, o); this.buf = new Buf(o.w, o.h); this.cv = document.createElement('canvas'); this.rx = this.ox = o.ax; this.ry = this.oy = o.ay; this.eyes = []; this.cut = 0; }
  tell(s, T = 5) { this.bark = s; this.talk = T; this.cd = 6; }
  seat() { }
  simCloth() { }
  draw() { const b = this.buf.clear(); this.art(b); b.outline(EDGE); b.canvas(this.cv); }
}
const speaks = n => n.talk > .3 && n.talk < 4.9 ? clamp(.42 + (Math.sin(G.t * 13.1) * .55 + Math.sin(G.t * 7.3) * .45) * .8, 0, 1) : 0;

/* ---------- партия в тафл ---------- */
const TAFLX = 1612, TAFLY = F3 + 18, TAFL = { s: 'think', t: 0, turn: 0, wait: 4, P: [], mv: null, help: 0, line: 0, talkT: 1, hits: 0, up: 0, gap: 0, seen: null, sc: [0, 0] };
const IVORYP = ramp('#8f8462 #d2c69c #f4ecc8'), SOOTP = ramp('#15110f #3a2c24 #6b4f3a'), KINGP = ramp('#6a4714 #c8973a #ffe08a');
for (const n of ['draugrOld', 'draugrRed']) { const s = headSprite(n), m = new Buf(s.w, s.h), M = MOUTH[n]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) m.d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; _heads[n + '<'] = m; MOUTH[n + '<'] = [M[0], s.w - 1 - M[2], s.w - 1 - M[1]]; }
LOOK.ottar = { ...LOOK.draugrOld, weapon: undefined, seed: 71 }; LOOK.olaf = { ...LOOK.draugrRed, weapon: undefined, seed: 72 };
{
  const S = o => pose({ ln: 9, hx: -4, hy: 3, hdx: 1.6, hdy: .4, nod: 9, ax: 9.4, ay: 9.6, ab: 4, bx: 11, by: 9, bb: 4, op1: .4, op2: .4, f1x: 3.6, f2x: 6.4, kn: 7, ...o });
  Object.assign(ANIM, {
    /* подпирает щёку, водит пальцем над доской */
    tThink: [K(0, S({ bx: 6.4, by: -3.2, bb: 7, op2: .1, ln: 13, nod: 14 })), K(1.7, S({ bx: 6.4, by: -3, bb: 7, op2: .1, ln: 14.4, nod: 17, ax: 12, ay: 5, op1: 1 })), K(2.5, S({ bx: 6.4, by: -3, bb: 7, op2: .1, ln: 15, nod: 16, ax: 14.4, ay: 4.4, op1: 1 })), K(3.3, S({ bx: 6.4, by: -3, bb: 7, op2: .1, ln: 14, nod: 15, ax: 12.6, ay: 6, op1: 1 })), K(4.4, S({ bx: 6.4, by: -3.2, bb: 7, op2: .1, ln: 13, nod: 12 })), K(5.4, S({ bx: 6.4, by: -3.2, bb: 7, op2: .1, ln: 13, nod: 14 }))],
    /* ждёт: барабанит по колену, вздыхает */
    tWait: [K(0, S({ ln: 4, nod: 3 })), K(1.2, S({ ln: 2.4, nod: -3, hy: 2.4 })), K(2.2, S({ ln: 5, nod: 8 })), K(3, S({ ln: 4.4, nod: 4, ay: 8.4 })), K(3.12, S({ ln: 4.4, nod: 5, ay: 10 })), K(3.3, S({ ln: 4.4, nod: 4, ay: 8.4 })), K(3.42, S({ ln: 4.4, nod: 5, ay: 10 })), K(3.6, S({ ln: 4.4, nod: 4, ay: 8.4 })), K(3.72, S({ ln: 4.4, nod: 5, ay: 10 })), K(5, S({ ln: 4, nod: 3 }))],
    /* взял фигуру, перенёс, поставил */
    tMove: [K(0, S({ ln: 12, nod: 12 })), K(.42, S({ ln: 17, nod: 16, hx: -3, ax: 14.6, ay: 1, op1: 1 })), K(.62, S({ ln: 20, nod: 20, hx: -2.4, ax: 14.8, ay: 5.6, op1: .9 })), K(.74, S({ ln: 20, nod: 20, hx: -2.4, ax: 14.8, ay: 5.8, op1: .1 })), K(1, S({ ln: 18, nod: 16, hx: -2.8, ax: 13.4, ay: 1.4, op1: .1 })), K(1.24, S({ ln: 20, nod: 20, hx: -2.4, ax: 12.2, ay: 6.2, op1: .1 }), stab), K(1.4, S({ ln: 19, nod: 18, hx: -2.6, ax: 12, ay: 5, op1: 1 })), K(1.9, S({ ln: 6, nod: 4 }))],
    tTalk: [K(0, S({ ln: 4, nod: 2, bx: 13, by: 3, op2: 1 })), K(.5, S({ ln: 2, nod: -4, bx: 14, by: -3, op2: 1 })), K(1, S({ ln: 6, nod: 8, bx: 14, by: 3, op2: 1 })), K(1.6, S({ ln: 4, nod: 0, bx: 12, by: 6, bb: 5, op2: .6 })), K(2.2, S({ ln: 4, nod: 2, bx: 13, by: 3, op2: 1 }))],
    tLaugh: [K(0, S({ ln: -3, nod: -14, jaw: 1, ax: 7, ay: 7, bx: 8, by: 6, bb: 5 })), K(.16, S({ ln: -5, nod: -20, jaw: .6, hy: 2, ax: 7, ay: 7.6, bx: 8, by: 6.6, bb: 5 })), K(.32, S({ ln: -3, nod: -14, jaw: 1, ax: 7, ay: 7, bx: 8, by: 6, bb: 5 }))],
    /* вскочил бы, да колени не те: доску снизу — и вверх */
    tFlip: [K(0, S({ ln: 6, nod: 10 })), K(.34, S({ ln: 21, nod: 24, ax: 12, ay: 9.6, bx: 13, by: 9, op1: 1, op2: 1 })), K(.5, S({ ln: 23, nod: 22, ax: 12, ay: 9.8, bx: 13, by: 9.4, op1: .2, op2: .2, jaw: .8 })), K(.62, S({ ln: -8, nod: -22, hy: .4, ax: 9, ay: -13, bx: 11, by: -12, op1: 1, op2: 1, jaw: 1 }), whip), K(1.2, S({ ln: -6, nod: -16, hy: 1, ax: 9, ay: -12, bx: 12, by: -11, op1: 1, op2: 1, jaw: 1 })), K(1.8, S({ ln: 6, nod: 16, ax: 9, ay: 9, bx: 10, by: 9 }))],
  });
}
/* доска: расставлена заново */
function setTafl() { const P0 = []; for (const [u, r] of [[0, 1], [1, 0], [1, 2], [5, 0], [5, 2], [6, 1], [3, 2], [2, 0]]) P0.push({ c: 1, u, r }); for (const [u, r] of [[2, 1], [4, 1], [3, 0], [4, 2]]) P0.push({ c: 0, u, r }); P0.push({ c: 2, u: 3, r: 1 }); TAFL.P = P0; TAFL.mv = null; TAFL.sc = [0, 0]; TAFL.up = 0; }
const cellAt = (u, r) => [TAFLX - 12 + u * 4 + (r - 1) * .8, -TAFLY - 1 + (r - 1) * 1.6];
/* ходит тот, чья очередь: берёт со своей стороны и ставит на пустую клетку */
function planMove(side) { const free = (u, r) => !TAFL.P.some(p => p.u === u && p.r === r), own = TAFL.P.filter(p => side ? p.c === 1 : p.c !== 1), near = own.filter(p => side ? p.u > 2 : p.u < 5), L = near.length ? near : own, p = L[Math.random() * L.length | 0], to = []; for (let u = 0; u < 7; u++) for (let r = 0; r < 3; r++) if (free(u, r) && (u === p.u || r === p.r) && Math.abs(u - p.u) < 4 && (side ? u > 1 : u < 6)) to.push([u, r]); return to.length ? { p, from: [p.u, p.r], to: to[Math.random() * to.length | 0], t: 0 } : null; }
class Taflman extends Folk {
  constructor(who, x, dir, name) { super({ who, x, name, side: dir, tall: 48, up: 0, mute: true, sits: true, say: ['…'], win: ['Тихо стало. Ходи.', 'Ярл уснул. Можно думать вслух.'] }); this.on = F3; this.dir = dir; this.face = dir; this.act = 'tWait'; this.at = rnd(3); this.gaze = 0; }
  seat(X, Y) { g.drawImage(stoolArt(this.dir), X(this.x - this.dir * 4) - 12, Y(this.y) - 13); }
  play(a) { if (this.act !== a) { this.act = a; this.at = 0; } }
  tell(s, T = 4.4) { this.bark = s; this.talk = T; this.cd = 9; for (const n of PAIR()) if (n && n !== this) n.talk = Math.min(n.talk, .25); }
  draw() {
    const T = G.ft, dt = clamp(T - (this.dT ?? T), 0, .05); this.dT = T; this.at += dt; this.face = this.dir; const loop = !['tMove', 'tFlip'].includes(this.act), p = sample(this.act, this.at, loop), t = this.t + this.x, b = Math.sin(t * 1.7), jaw = speaks(this); p.sy += b * .5; p.hdy += Math.sin(t * 1.7 - .5) * .25; p.lid = (t + this.x * .37) % 5.1 < .16 ? 0 : 1;
    /* к гостю поворачивает только голову */
    const d = P.x - this.x, want = Math.abs(d) < 70 && level(this.y, 40) && d * this.dir < -6 && this.talk > 0 ? 1 : 0; this.gaze += clamp(want - this.gaze, -dt * 5, dt * 5); if (this.gaze > .5) { p.look = -1; p.hdx = -p.hdx; p.nod = 2; } if (jaw) { p.jaw = jaw; p.nod += Math.sin(T * 5.1) * 2; } this.paint(p, 'folk' + this.act); this.eyes = [];
  }
}
let OTTAR = null, OLAF = null; const PAIR = () => [OTTAR, OLAF], stoolArt = d => made('stool' + d, () => { const b = new Buf(24, 14), r = HUE.carve, w = HUE.wood; if (d > 0) { /* обломок столпа */ b.rect(3, 2, 18, 11, (x, y) => r[clamp((x < 6 ? 2 : x > 17 ? 5 : 4) - (x % 5 === 3 ? 2 : 0), 0, 7)]); b.ellipse(12, 3, 9.5, 2.4, r[6]); b.ellipse(12, 3.4, 7, 1.5, r[4]); b.rect(3, 12, 18, 1, r[1]); } else { b.rect(3, 2, 18, 11, (x, y) => w[clamp(((x - 3) % 6 === 0 ? 1 : 4) - (y > 10 ? 1 : 0) + (vnoise(x / 3, y, 4) > .7 ? 1 : 0), 0, 7)]); b.rect(2, 1, 20, 2, w[6]); b.rect(2, 3, 20, 1, w[1]); for (const x of [5, 16]) b.rect(x, 1, 2, 12, HUE.iron[3]); } return b.outline(EDGE).canvas(); });
/* стол — барабан рухнувшего столпа; сверху расчерчены клетки */
const boardArt = () => made('tafl', () => { const b = new Buf(40, 10), w = HUE.wood; b.poly([5, 1, 35, 1, 38, 6, 2, 6], w[5]); for (let r = 0; r < 3; r++) for (let u = 0; u < 7; u++) if ((u + r) & 1) { const y = 2 + r * 1.4, k = 1 + r * .06, x = 20 + (u - 3.5) * 4 * k + (r - 1) * .8; b.rect(x, y, 4, 1.6, w[3]); } b.rect(2, 6, 36, 2, w[4]); b.rect(2, 6, 36, 1, w[7]); b.rect(2, 8, 36, 1, w[1]); for (const x of [4, 34]) b.rect(x, 6, 2, 2, HUE.gold[4]); return b.outline(EDGE).canvas(); });
function plinthArt(b, x, base) { const r = HUE.carve; b.rect(x - 13, base - 14, 26, 14, (px, y) => { const u = (px + .5 - x) / 13; return r[clamp((u < -.6 ? 2 : u > .5 ? 5 : 4) - ((px - x + 26) % 6 === 0 ? 2 : (px - x + 26) % 6 === 1 ? -1 : 0), 0, 7)]; }); b.rect(x - 16, base - 16, 32, 3, r[5]); b.rect(x - 16, base - 16, 32, 1, r[7]); b.rect(x - 16, base - 13, 32, 1, r[0]); b.rect(x - 15, base - 3, 30, 3, r[4]); b.rect(x - 15, base - 3, 30, 1, r[6]); b.rect(x - 15, base - 1, 30, 1, r[0]); }
{ const winch = PAINTROOM.winch; PAINTROOM.winch = (b, r) => { winch(b, r); const f = WORLD_UP - F3; soot(b, TAFLX - 40, TAFLX + 40, f - 18, f - 4, (x, y) => .3 - Math.abs(x - TAFLX) / 200); plinthArt(b, TAFLX, f - 1); candles(b, TAFLX - 47, f - 3, 4, 71); candles(b, TAFLX + 46, f - 3, 3, 72); }; }
/* одна фигура: воин ростом в три клетки, король — в пять и в золоте */
function pieceOn(x, y, c) { const r = c === 2 ? KINGP : c ? SOOTP : IVORYP, h = c === 2 ? 5 : 3; g.fillStyle = '#0c0a08'; g.fillRect(x - 1, y - h, 4, h + 1); g.fillStyle = css(r[1]); g.fillRect(x, y - h, 2, h); g.fillStyle = css(r[2]); g.fillRect(x + 1, y - h, 1, h - 1); g.fillStyle = css(r[0]); g.fillRect(x, y - 1, 2, 1); if (c === 2) { g.fillStyle = css(r[2]); g.fillRect(x - 1, y - h - 1, 1, 1); g.fillRect(x + 2, y - h - 1, 1, 1); } }
const CHAT = [[0, 'Ход твой.'], [1, 'Думаю.'], [0, 'Двести лет думаешь!'], [1, 'Сто девяносто. Не торопи.'], [0, 'Смотри, живой. Глядит на доску.'], [1, 'Пусть глядит. Только молча.'], [0, 'Может, он и подскажет.'], [1, 'Подсказывать нечестно!'], [0, 'Ты фигуру рукавом сдвинул.'], [1, 'Это сквозняк.'], [0, 'Под землёй?'], [1, 'Старый сквозняк. Тоже отсюда.'], [0, 'Проиграешь — отдашь костяного короля.'], [1, 'Не проиграю.'], [0, 'Ярл опять ворочается.'], [1, 'Пусть. Он в тафл не умеет.']];
const AFTER = [[1, 'Отыграюсь. Дай время.'], [0, 'У тебя его полно.'], [1, 'Ход твой.'], [0, 'Думаю.'], [1, 'Вот теперь и ты думай!'], [0, 'Живой, не подсказывай. Я сам.']];
function throwBoard() {
  for (const p of TAFL.P) { const [x, y] = cellAt(p.u, p.r), c = p.c === 2 ? KINGP : p.c ? SOOTP : IVORYP; for (let i = 0; i < 3; i++) part(x + rnd(-1, 1), y - i, rnd(-120, 120), rnd(-330, -150), rnd(1.4, 2.6), css(c[1 + (i & 1)]), { g: 620, s: 2 }); } TAFL.P = []; TAFL.up = 1; snd('timber', TAFLX); snd('tapWood', TAFLX, 1.4); snd('bones', TAFLX, .9); shake(2.4); const b = new Buf(40, 10); { const c = boardArt(), q = c.getContext('2d').getImageData(0, 0, 40, 10).data; for (let i = 0; i < 400; i++) if (q[i * 4 + 3] > 200) b.d[i] = rgb(q[i * 4], q[i * 4 + 1], q[i * 4 + 2]); } shatter(b, 20, 5, TAFLX, -TAFLY, 'wood', 5, 0, 1.6);
}
/* герой показывает пальцем — фигура идёт */
function hintMove() {
  const q = TAFL, side = q.turn, who = PAIR(), me = who[side], foe = who[1 - side], d = side ? 1 : -1; if (q.s !== 'think') return; if (Math.abs(P.x - TAFLX - d * 47) > 3) { strollTo(TAFLX + d * 47, () => { pSet('move'); hintMove(); }); return; }
  P.face = -d; pSet('cast'); q.s = 'hint'; q.t = 0; const mv = planMove(side); q.mv = mv; if (mv) mv.hint = true; q.help++; const n = q.help; later(.42, () => snd('tapWood', TAFLX, 1.2)); later(.8, () => { if (P.state === 'cast') pSet('move'); });
  if (n === 1) { later(.9, () => me.tell('Хм. А ведь и верно.')); later(3, () => foe.tell('Это нечестно!')); } else if (n === 2) { later(.9, () => me.tell('Живые нынче смышлёные.')); later(3, () => foe.tell('Ещё раз подскажешь — обижусь.')); }
  else { later(.8, () => { snd('win', undefined, .6); me.tell('Король ушёл! Моя взяла!'); me.play('tLaugh'); }); later(1.9, () => { q.s = 'flip'; q.t = 0; foe.tell('Двести лет… Двести лет!'); foe.play('tFlip'); }); later(2.5, throwBoard); later(4.6, () => { me.tell('Держи, живой. Это с него причиталось.'); G.taken.tafl = 1; giftDrop('kg1'); giftDrop('kg2'); saveGame(); }); later(9.4, () => { if (q.s !== 'flip') return; q.s = 'set'; q.t = 0; q.line = 0; foe.tell('Расставляй.'); me.play('tWait'); foe.play('tWait'); }); }
}
function taflPrompt() { const q = TAFL; if (!OTTAR || OTTAR.gone || q.s !== 'think' || q.help >= 3 || G.taken.tafl || !standsAt(TAFLX, F3, 46, 8)) return null; return { s: 'Подсказать ход', x: TAFLX, up: 40, run: hintMove }; }
function updTafl(dt) {
  const q = TAFL; if (!OTTAR || OTTAR.gone) return; if (Math.abs(P.x - TAFLX) > 420 || !level(-F3, 200)) return; q.t += dt; const [a, b] = PAIR(), me = PAIR()[q.turn], foe = PAIR()[1 - q.turn], near = Math.abs(P.x - TAFLX) < 130 && level(-F3, 60);
  if (q.mv) { const m = q.mv; m.t += dt; const T0 = m.hint ? .42 : .74, T1 = m.hint ? .72 : 1.24; if (m.t > T0 && !m.on) m.on = true; if (m.t > T1) { m.p.u = m.to[0]; m.p.r = m.to[1]; q.mv = null; snd('tapWood', TAFLX, .8); } }
  if (q.s === 'think') { me.play('tThink'); foe.play(foe.talk > 0 ? 'tTalk' : 'tWait'); if (q.t > q.wait) { q.s = 'move'; q.t = 0; q.mv = planMove(q.turn); me.play('tMove'); snd('creak', me.x, .2); } }
  else if (q.s === 'move') { if (q.t > 1.9) { q.turn = 1 - q.turn; q.s = 'think'; q.t = 0; q.wait = rnd(5, 9); } }
  else if (q.s === 'hint') { me.play('tTalk'); foe.play('tWait'); if (q.help < 3 && q.t > 5.4) { q.turn = 1 - q.turn; q.s = 'think'; q.t = 0; q.wait = rnd(5, 8); } }
  else if (q.s === 'set') { if (q.t > 2.2 && !q.P.length) { setTafl(); snd('bones', TAFLX, .4); snd('tapWood', TAFLX); } if (q.t > 3) { q.s = 'think'; q.t = 0; q.wait = 7; } }
  /* беседа идёт, пока есть кому слушать */
  if (near && ['think', 'move'].includes(q.s) && G.mode === 'play' && P.state !== 'die') { q.talkT -= dt; if (q.talkT <= 0) { const L = G.taken.tafl ? AFTER : CHAT, [i, s] = L[q.line % L.length], n = PAIR()[i]; q.line++; n.tell(s, 4.2); q.talkT = q.line % 4 === 0 ? 8.5 : 3.6; } }
}
function drawTafl(X, Y, w) {
  if (!OTTAR || !onScreen(X(TAFLX), w) || !level(-F3, 260)) return; if (TAFL.up || !TAFL.P.length && TAFL.s !== 'set') return; g.drawImage(boardArt(), X(TAFLX) - 20, Y(-TAFLY) - 4); const L = TAFL.P.slice().sort((a, b) => a.r - b.r), m = TAFL.mv;
  for (const p of L) { let [x, y] = cellAt(p.u, p.r); if (m && m.p === p && m.on) { const T0 = m.hint ? .42 : .74, T1 = m.hint ? .72 : 1.24, u = smooth((m.t - T0) / (T1 - T0)), [x1, y1] = cellAt(...m.to); x = lerp(x, x1, u); y = lerp(y, y1, u) - Math.sin(u * Math.PI) * (m.hint ? 2 : 6); } pieceOn(X(x), Y(y) + 1, p.c); }
}
/* партию испортили: оба встают и идут объяснять */
function taflAnger(dir) {
  const q = TAFL; if (q.gap > 0 || !OTTAR || OTTAR.gone) return 0; q.gap = .3; q.hits++; snd('bone', TAFLX); shake(1.2); if (q.hits === 1) { OTTAR.tell('Эй! Руки!'); later(1.4, () => { if (OLAF && !OLAF.gone) OLAF.tell('Ещё раз — и встану.'); }); if (q.P.length) { for (const p of q.P) if (Math.random() < .3) p.r = clamp(p.r + (Math.random() < .5 ? 1 : -1), 0, 2); snd('tapWood', TAFLX, 1.3); } return 1; }
  if (q.P.length) throwBoard(); q.P = []; q.s = 'gone'; G.taken.taflmad = 1; for (const n of PAIR()) { n.gone = true; const f = new Draugr(n.x, { look: n === OTTAR ? 'draugrOld' : 'draugrRed', on: F3, hpMax: 74 }); f.face = Math.sign(P.x - n.x) || n.dir; f.title = n.name; f.aware = true; f.cool = .5; f.set('alert'); G.foes.push(f); f.words = n === OTTAR ? 'Партию испортил!' : 'Двести лет!'; FX.text(n.x, -F3 - 66 - (n === OTTAR ? 0 : 12), f.words, C.ember[3]); } snd('growl', TAFLX, 1.2); if (!G.taken.kg1) giftDrop('kg1'); if (!G.taken.kg2) giftDrop('kg2'); saveGame(); return 1;
}

/* ---------- голова на полке ---------- */
const SKULLX = 1664, SKULLH = F2 + 59, SK = ramp('#3d3626 #6f654c #a59a77 #cfc59c #efe8c6');
class Shelfhead extends Talker {
  constructor() { super({ x: SKULLX, on: SKULLH, w: 34, h: 34, ax: 17, ay: 28, name: 'Голова', tall: 20 }); this.hop = 0; this.lk = 1; this.foot = -F2; }
  art(b) {
    const T = G.t, d = P.x - this.x, j = speaks(this) * 2.6 + (this.laugh > 0 ? Math.abs(Math.sin(T * 17)) * 3 : 0), h = this.hop > 0 ? Math.abs(Math.sin(this.hop * 9)) * 3 * Math.min(1, this.hop * 2) : 0; if (Math.abs(d) > 5) this.lk = Math.sign(d); const f = this.lk, X = 17, Y = 28 - Math.round(h), R = SK, p = (x, y, w2, q, c) => b.rect(f > 0 ? X + x : X - x - w2, Y + y, w2, q, c);
    /* череп в три четверти: тот же, что у мёртвых воинов, только без воина */
    b.ellipse(X - f * .8, Y - 9.4 - j * .5, 6.6, 6.2, R[2]); b.ellipse(X + f * .6, Y - 10.6 - j * .5, 5.4, 4.4, R[3]); b.ellipse(X + f * 1.6, Y - 12.4 - j * .5, 3, 2, R[4]); const y0 = Math.round(-j * .5); p(-1, -7 + y0, 7, 4, R[3]); p(3, -8 + y0, 3, 3, R[3]); p(-6, -8 + y0, 2, 3, R[1]);
    p(-2, -10 + y0, 4, 4, INK); p(3, -10 + y0, 3, 4, INK); p(2, -6 + y0, 1, 2, INK); const blink = T % 5.3 < .14; if (!blink) { const c = hex('#7fe0f4'); p(-1, -9 + y0, 2, 2, c); p(4, -9 + y0, 2, 2, c); } p(-1, -3 + y0, 6, 1, R[4]); for (let i = 0; i < 3; i++) p(i * 2, -3 + y0, 1, 1, R[1]);
    /* челюсть сама по себе */
    p(-2, -2 + Math.round(j * .5), 7, 2, R[2]); p(-1, -2 + Math.round(j * .5), 6, 1, R[4]); for (let i = 0; i < 3; i++) p(i * 2, -2 + Math.round(j * .5), 1, 1, R[1]); p(-3, -3, 1, 2, R[1]); if (j > 1) p(-1, -2 + y0, 6, Math.max(1, Math.round(j) - 1), hex('#0b0908')); b.path([X - f * 3, Y - 15 + y0, X - f * 1, Y - 12 + y0, X - f * 2, Y - 10 + y0], R[1]);
  }
  draw() { super.draw(); addLight(this.x, -this.on - 9, 30, '#7fe0f4', .6, .3); }
}
let SKULL = null;
const skullLines = () => {
  const n = litAll(), L = [], q = SKULL; if (G.bossDead) return ['Тишина-то какая. Скучно будет. Заходи.', 'Теперь я тут старший. По званию. И по росту.', 'Торгрим спит. А я всё думаю: кто полку протрёт?'];
  L.push('Живой? Здесь? Вот это новость.'); L.push(n === 0 ? 'Порог внизу закрыт. Ярл ждёт три огня: у спящих, у золота, у плакальщиц.' : n < 3 ? `Огней горит ${n}. Тепло стало. Или кажется.` : 'Все три горят! Внизу открыто. Передай ему, что я молчал.'); if (!G.taken.ship) L.push('Дальше ладья на цепях. Цепи старые. Я бы не прыгал. Впрочем, я бы и не смог.'); else L.push('Это ладья так грохнула? Я чуть с полки не упал.');
  L.push(G.taken.tafl ? 'Доску-то перевернули! Я отсюда слышал. Давно так не радовался.' : 'Этажом ниже двое в тафл играют. Двести лет. Я всё слышу. Всё!'); if (G.deaths > 2) L.push('По глазам вижу: снова умирал. У меня глаз нет, а вижу.'); L.push('Торгрим гостей не любит. И меня. Голова, говорит, много болтает.'); L.push('Тело моё где-то ходит. Увидишь — передай, что я обиделся.'); L.push('Послушай, раз ты с руками… Макушка чешется. Двести лет.'); return L;
};
function skullPrompt() {
  const q = SKULL; if (!q || Math.abs(P.x - q.x) > 20 || !level(-F2, 14) || q.talk > 3.4) return null; const L = skullLines(), itch = !G.taken.itch && q.n >= L.length && !G.bossDead; if (itch) return { s: 'Почесать макушку', x: q.x, run: () => { P.face = Math.sign(q.x - P.x) || P.face; pSet('cast'); P.inv = 2; for (let i = 0; i < 7; i++) later(.3 + i * .12, () => { snd('tapStone', q.x, .5); part(q.x + rnd(-4, 4), -q.on - 16, rnd(-16, 16), rnd(-30, -8), .6, pick(C.dust), { g: 160, floor: false }); }); later(.5, () => { q.tell('О-о-о. Левее. Ещё левее!', 3); q.hop = 1.4; }); later(1.5, () => { if (P.state === 'cast') pSet('move'); }); later(3.2, () => { G.taken.itch = 1; q.tell('Вот спасибо! Под полкой мелочь лежит. Мне карманов не положено.', 6); spill(q.x, -F2 - 30, 90); snd('chainTick', q.x); saveGame(); }); } };
  return { s: q.n ? 'Послушать' : 'Заговорить', x: q.x, run: () => { P.face = Math.sign(q.x - P.x) || P.face; const s = L[q.n % L.length]; q.n++; q.tell(s, 5.4); q.hop = .5; snd('bone', q.x, .5); } };
}

/* ---------- гроб, в котором занято ---------- */
const COFX = 176, COFW = ramp('#17110c #2b2017 #453425 #644d36 #86694a #a88961 #c9ad82');
class Coffin extends Talker {
  constructor() { super({ x: COFX, on: F4, w: 76, h: 74, ax: 38, ay: 68, name: '', tall: 58 }); this.k = 0; this.to = 0; this.sh = 0; this.hand = 0; this.cold = 0; this.hits = 0; this.mad = 0; }
  art(b) {
    const r = COFW, m = HUE.iron, X = 38 + (this.sh > 0 ? Math.round(Math.sin(G.t * 70) * Math.min(1.4, this.sh * 5)) : 0), Y = 68, k = this.k, H = 54, half = v => v < .2 ? lerp(8, 13, v / .2) : lerp(13, 9, (v - .2) / .8), box = (dx, grow, fn) => { for (let j = 0; j < H; j++) { const v = 1 - (j + .5) / H, w = half(v) + grow; for (let x = Math.round(X + dx - w); x < X + dx + w; x++) b.set(x, Y - 1 - j, fn((x + .5 - X - dx) / w, v, x, j)); } };
    /* ящик: стенка, тьма внутри, в тьме — глаза */
    box(3, 1.5, (u, v, x, j) => r[u > .8 ? 1 : 2]); box(0, 1, (u, v, x, j) => Math.abs(u) > .86 || v < .04 || j < 2 ? r[u > .8 ? 4 : 3] : hex('#080a0c')); if (k > .1) { const e = G.t % 4.7 < .14 ? 0 : 1, c = hex('#7fe0f4'); if (e) { b.rect(X - 4, Y - 42, 2, 2, c); b.rect(X + 1, Y - 42, 2, 2, c); } }
    if (this.hand > 0) { const h = smooth(this.hand / .3) * smooth(this.hand / .2), x = X + 6 + h * 9, y = Y - 24; b.capsule(X, y - 2, 2, x, y, 1.6, hex('#8b8060')); b.rect(x, y - 2, 4, 4, hex('#cfc59c')); b.rect(x + 3, y - 3, 2, 1, hex('#cfc59c')); b.rect(x + 3, y - 1, 3, 1, hex('#cfc59c')); b.rect(x + 3, y + 1, 2, 1, hex('#cfc59c')); }
    /* крышка: отходит на петлях слева, поэтому сужается к ним */
    { const c = Math.cos(k * 1.25), s = Math.sin(k * 1.25), lx = X - 14; for (let j = 0; j < H; j++) { const v = 1 - (j + .5) / H, w = half(v) + .6, a = lx + (14 - w), z = a + w * 2 * c; for (let x = Math.round(a); x < z; x++) { const u = (x + .5 - a) / (z - a), g0 = Math.floor(u * 4), f = u * 4 - g0; let q = 4 + (hash2(g0, 3, 9) > .5 ? 1 : 0) - (f < .14 ? 3 : 0) - (vnoise(u * 9, j / 9, 5) > .72 ? 1 : 0) + (u > .93 ? 1 : 0); if (j < 2) q = 2; if (j > H - 3) q = 6; b.set(x, Y - 1 - j + Math.round(u * s * 3), r[clamp(q - (k > .1 ? 1 : 0), 0, 6)]); } const e = Math.round(z); if (k > .04) for (let i = 0; i < 2; i++) b.set(e + i, Y - 1 - j + Math.round(s * 3), r[6 - i * 2]); }
      for (const j of [12, 38]) { const w = half(1 - j / H) + .6, a = lx + 14 - w, z = a + w * 2 * c; for (let x = Math.round(a); x < z; x++) { const u = (x - a) / (z - a), y = Y - 1 - j + Math.round(u * s * 3); b.set(x, y - 1, m[5]); b.set(x, y, m[3]); b.set(x, y + 1, m[1]); if (Math.round(u * 20) % 6 === 2) b.set(x, y, m[0]); } }
      /* на крышке нацарапано: занято */
      if (c > .5) { const x = lx + 14 * c; b.path([x - 4 * c, Y - 32, x + 4 * c, Y - 26], r[1]); b.path([x + 4 * c, Y - 32, x - 4 * c, Y - 26], r[1]); b.path([x - 4 * c, Y - 31, x + 4 * c, Y - 25], r[6]); } }
  }
  seat(X, Y) { g.globalAlpha = .34; g.fillStyle = '#04070a'; g.fillRect(X(this.x) - 17, Y(this.y) - 2, 38, 3); g.globalAlpha = 1; }
}
let COFFIN = null; const KNOCKS = ['Занято.', 'Я сплю.', 'Второй гроб слева свободен. Был.', 'Ну что тебе?!'];
function coffinPrompt() {
  const q = COFFIN; if (!q || q.gone || q.mad || q.busy || !standsAt(COFX, F4, 26, 8)) return null; return { s: 'Постучать', x: COFX, up: 44, run: () => strollTo(COFX + 21, () => {
    P.face = -1; pSet('cast'); q.busy = true; for (const t of [.26, .44, .62]) later(t, () => { snd('knock', COFX, 1.1); q.sh = .06; }); later(.8, () => { if (P.state === 'cast') pSet('move'); });
    const n = q.n++; if (n >= 4 || G.taken.coffin) { later(1.6, () => { snd('thunk', COFX, .7); q.sh = .2; q.name = 'Кто-то'; q.tell(['Спокойной ночи.', 'Хр-р-р…', 'Нет дома.', 'Закрыто до весны.'][n % 4], 4); q.busy = false; }); return; }
    later(1.5, () => { for (let i = 0; i <= n; i++) later(i * .16, () => { snd('thunk', COFX, .8); q.sh = .12; }); later(.3 + n * .16, () => { q.name = 'Кто-то'; q.tell(KNOCKS[n], 4); if (n < 3) q.busy = false; }); });
    if (n === 3) { later(2.3, () => { q.to = .42; snd('creak', COFX, 1.1); FX.dust(COFX, 7, 12, 30, -F4); }); later(3.4, () => { q.hand = .8; snd('swing', COFX, .6); giftDrop('kg3'); }); later(4.2, () => { q.tell('Держи и ступай. И дверь за мной прикрой.', 5); }); later(6.4, () => { q.to = 0; }); later(6.9, () => { snd('slam', COFX, .6); q.sh = .2; FX.dust(COFX, 8, 14, 30, -F4); G.taken.coffin = 1; q.busy = false; saveGame(); }); }
  }) };
}
function coffinAnger() { const q = COFFIN; if (!q || q.gone || q.mad || q.gap > 0) return 0; q.gap = .3; q.hits++; q.sh = .22; snd('hitHard', COFX, .7); snd('tapWood', COFX, 1.3); FX.dust(COFX, 4, 12, 30, -F4); q.name = 'Кто-то'; if (q.hits < 3) { q.tell(q.hits === 1 ? 'Эй! Тут люди спят!' : 'Я ведь сейчас выйду.', 3.6); return 1; }
  /* вышел */
  q.mad = 1; q.to = 1; q.tell('НУ ВСЁ.', 2); snd('growlB', COFX, 1.2); later(.55, () => { q.gone = true; G.taken.coffin = 2; const b = new Buf(76, 74); b.d.set(q.buf.d); shatter(b, 38, 68, COFX, -F4, 'wood', 14, Math.sign(P.x - COFX) || 1, 2.2, { grain: 'v' }); snd('crack', COFX, 1.2); snd('timber', COFX); shake(5); kick(0, 4); freeze(.05); FX.dust(COFX, 18, 22, 90, -F4); const f = new Berserk(COFX, { on: F4, hpMax: 150, souls: 160 }); f.title = 'Разбуженный'; f.face = Math.sign(P.x - COFX) || 1; f.aware = true; f.cool = .3; f.set('alert'); G.foes.push(f); if (!G.taken.kg3) giftDrop('kg3'); saveGame(); }); return 1; }

/* ---------- подарки ---------- */
/* лежат, пока не возьмут, даже если герой ушёл и вернулся */
const GIFTS = { kg1: { x: TAFLX - 34, h: F3, loot: 'konung', when: () => G.taken.tafl || G.taken.taflmad }, kg2: { x: TAFLX + 40, h: F3, loot: 'oil', n: 2, when: () => G.taken.tafl || G.taken.taflmad }, kg3: { x: COFX + 34, h: F4, loot: 'cake', n: 3, when: () => G.taken.coffin } };
const giftDrop = id => { const q = GIFTS[id]; if (G.taken[id] || G.loot.some(l => l.id === id)) return; G.loot.push({ id, x: q.x, h: q.h, loot: q.loot, n: q.n || 1, t: 0 }); snd('chainTick', q.x, .8); FX.ring(q.x, -q.h - 8, 16, '#ffe7a8', .4); };
for (const id of [...Object.keys(GIFTS), 'kg4']) LOOTIDS.push(id);

/* ---------- кубок золотого короля ---------- */
const CUPX = 400, CUPH = F2 + 54, cupArt = () => made('cup', () => { const b = new Buf(15, 17), m = ramp('#2c3640 #5c6b78 #94a6b4 #cbd9e2 #ffffff'); b.poly([2, 2, 13, 2, 11, 9, 4, 9], (x, y) => m[x < 5 ? 1 : x > 10 ? 3 : 2]); b.rect(2, 1, 11, 2, m[3]); b.rect(3, 1, 9, 1, m[4]); b.rect(4, 2, 7, 1, hex('#3a0f12')); b.rect(6, 9, 3, 4, m[2]); b.rect(5, 10, 5, 1, m[4]); b.rect(4, 13, 7, 2, m[2]); b.rect(4, 13, 7, 1, m[4]); b.rect(6, 5, 3, 3, hex('#b3262b')); b.rect(7, 5, 1, 1, hex('#ff8a7a')); return b.outline(EDGE).canvas(); });
const CUP = { t: 0, on: 0, eye: 0 };
function cupPrompt() { if (G.taken.cup || CUP.on || !standsAt(CUPX, F2, 22, 8)) return null; return { s: 'Взять кубок', x: CUPX, up: 34, run: () => { P.face = Math.sign(CUPX - P.x) || P.face; CUP.on = 1; CUP.t = 0; pSet('cast'); P.inv = 1.4; later(.5, () => { G.taken.cup = 1; snd('got'); spill(CUPX, -CUPH, 400); lamp(CUPX, -CUPH, 90, '#ffd36a', .5); saveGame(); }); later(1, () => { if (P.state === 'cast') pSet('move'); snd('rumble', CUPX, 1.2); snd('groan', CUPX); shake(2.6); G.banner = { s: 'ПОЛОЖЕНО МЁРТВЫМ', short: ['ПОЛОЖЕНО', 'МЁРТВЫМ'], c: 'dead', t: 0, dur: 2.2 }; });
  G.foes.filter(f => f.hid && !f.dead).sort((a, b) => Math.abs(b.x - P.x) - Math.abs(a.x - P.x)).forEach((f, i) => later(1.3 + i * .75, () => f.rise())); } }; }

/* ---------- слеза плакальщицы ---------- */
const TEARX = 169, TEAR = { t: -1 };
function tearPrompt() { if (G.taken.kg4 || TEAR.t >= 0 || !standsAt(TEARX, F3, 20, 8)) return null; return { s: 'Подставить ладони', x: TEARX, up: 40, run: () => { P.face = Math.sign(TEARX - P.x) || P.face; TEAR.t = 0; TEAR.x = P.x + P.face * 11; pSet('cast'); P.inv = 3; snd('sob', TEARX, .4); later(2.1, () => { G.taken.kg4 = 1; FX.ring(TEAR.x, P.y - 22, 34, '#bfeefa', .6); lamp(TEAR.x, P.y - 22, 110, '#8fe0f2', .9); for (let i = 0; i < 22; i++) part(TEAR.x + rnd(-6, 6), P.y - 22, rnd(-26, 26), rnd(-70, -10), rnd(.6, 1.4), pick(FROSTY), { g: -6, drag: 1.4, glow: true, floor: false }); snd('glint'); gain('tear'); }); later(2.6, () => { if (P.state === 'cast') pSet('move'); TEAR.t = -1; }); } }; }

/* ---------- всё вместе ---------- */
FERRY = new Ferryman(); OTTAR = new Taflman('ottar', TAFLX - 27, 1, 'Оттар'); OLAF = new Taflman('olaf', TAFLX + 27, -1, 'Олаф'); SKULL = new Shelfhead(); COFFIN = new Coffin();
const tombFolk = () => [FERRY, OTTAR, OLAF, SKULL, COFFIN];
function resetGuests() {
  const q = TAFL; Object.assign(q, { s: 'think', t: 0, turn: 0, wait: 5, help: 0, line: 0, talkT: .8, hits: 0, gap: 0 }); if (OTTAR) { OTTAR.gone = OLAF.gone = !!G.taken.taflmad; for (const n of PAIR()) { n.talk = 0; n.play('tWait'); } } if (G.taken.taflmad) { q.P = []; q.s = 'gone'; } else setTafl(); if (COFFIN) { Object.assign(COFFIN, { k: 0, to: 0, sh: 0, hits: 0, mad: 0, busy: false, gap: 0, talk: 0, gone: G.taken.coffin === 2 }); } if (SKULL) SKULL.talk = 0; CUP.on = G.taken.cup ? 1 : 0; CUP.eye = 0; TEAR.t = -1;
  for (const id in GIFTS) if (GIFTS[id].when() && !G.taken[id]) G.loot.push({ id, x: GIFTS[id].x, h: GIFTS[id].h, loot: GIFTS[id].loot, n: GIFTS[id].n || 1, t: 9 });
}
function updGuests(dt) {
  updTafl(dt); TAFL.gap -= dt; if (SKULL) { SKULL.hop = Math.max(0, SKULL.hop - dt); if (Math.abs(P.x - SKULLX) < 60 && level(-F2, 20) && !SKULL.n && SKULL.talk <= 0 && SKULL.cd <= 0 && G.mode === 'play') { SKULL.tell(G.bossDead ? 'А-а, это ты.' : 'Эй! Сюда. Выше. Нет, ещё выше.', 4.6); SKULL.cd = 14; } }
  const q = COFFIN; if (q && !q.gone) { q.gap = (q.gap || 0) - dt; q.sh = Math.max(0, q.sh - dt); q.hand = Math.max(0, q.hand - dt); q.k += clamp(q.to - q.k, -dt * 3, dt * 1.6); }
  if (CUP.on) { CUP.t += dt; const f = G.foes.some(f => f instanceof Buried && !f.dead); CUP.eye += clamp((f && CUP.t > .9 && G.taken.cup ? 1 : 0) - CUP.eye, -dt * .7, dt * 2); }
  if (TEAR.t >= 0) TEAR.t += dt;
}
function smiteGuests(x0, x1, y1, w = 1, o = {}, y0 = y1 - 40) {
  if (o.foe || o.soft || G.mode !== 'play') return 0; let n = 0; if (x1 > TAFLX - 30 && x0 < TAFLX + 30 && y1 > -F3 - 34 && y0 < -F3 && TAFL.s !== 'gone' && TAFL.s !== 'flip') n += taflAnger(); if (COFFIN && x1 > COFX - 13 && x0 < COFX + 13 && y1 > -F4 - 50 && y0 < -F4) n += coffinAnger(); return n;
}
const guestPrompt = () => G.mode !== 'play' ? null : taflPrompt() || skullPrompt() || coffinPrompt() || cupPrompt() || tearPrompt();
function drawGuests(X, Y, w, dt, SX, SY) {
  drawTafl(X, Y, w); const cx = X(CUPX), cy = Y(-CUPH); if (onScreen(cx, w) && level(-F2, 260)) { if (!G.taken.cup) { g.drawImage(cupArt(), cx - 7, cy - 9); addLight(CUPX, -CUPH, 34, '#ffd36a', .5 + .14 * Math.sin(G.t * 2.4), .22); const s = (G.t * .5) % 1; if (s < .2) { const r = Math.round(4 * Math.sin(s / .2 * Math.PI)); g.fillStyle = '#fffbe0'; g.fillRect(cx + 3 - r, cy - 7, r * 2 + 1, 1); g.fillRect(cx + 3, cy - 7 - r, 1, r * 2 + 1); } } if (CUP.eye > .02) { g.globalAlpha = CUP.eye; g.fillStyle = '#ff3a22'; for (const [ex, ey, s] of KINGEYES) { const x = X(CUPX + ex), y = Y(-F2 - ey); g.fillStyle = '#ff3a22'; g.fillRect(x, y, s, s); g.fillStyle = '#ffc09a'; g.fillRect(x + 1, y + 1, s - 2, s - 2); addLight(CUPX + ex + s / 2, -F2 - ey + s / 2, 40, '#ff4a2a', CUP.eye * .9, .34); } g.globalAlpha = 1; } }
  /* капля срывается с каменных пальцев */
  if (TEAR.t >= 0 && TEAR.t < 2.2) { const u = TEAR.t, t0 = TEARS.find(q => Math.abs(q[0] - TEARX) < 26) || [TEARX, -F3 - 58], x = lerp(t0[0], TEAR.x, smooth((u - .9) / .9)), h = -t0[1], y = u < .9 ? -h + u * 2 : lerp(-h + 2, P.y - 23, Math.pow(clamp((u - .9) / 1, 0, 1), 1.6)), r = u < .9 ? 1 + u : 2; g.fillStyle = '#2f9cc8'; g.fillRect(SX(x) - 1, SY(y) - 1, 3, Math.ceil(r) + 2); g.fillStyle = '#c4f4fa'; g.fillRect(SX(x), SY(y), 1, Math.ceil(r)); addLight(x, y, 30, CHILLF, .8, .4); }
}
let KINGEYES = [];
