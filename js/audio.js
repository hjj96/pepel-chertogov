'use strict';
/* Звук целиком синтезируется: удары, рёв, огонь, ветер и две музыкальные темы. */
const AU = {
  ctx: null, on: true, mode: null, wind: null, k: 1, /* k — разброс высоты: один удар не похож на другой */
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      const c = this.ctx = new C(); c.resume().catch(() => {});
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(c.destination);
      this.master = c.createGain(); this.master.gain.value = this.on ? .9 : 0; this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.Q.value = .4; this.master.connect(this.lp); this.lp.connect(comp);
      this.sfx = c.createGain(); this.sfx.gain.value = .9; this.sfx.connect(this.master);
      this.mus = c.createGain(); this.mus.gain.value = .45; this.mus.connect(this.master);
      const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
      /* простое эхо пещеры */
      const dl = c.createDelay(1), fb = c.createGain(), lp = c.createBiquadFilter(), wet = c.createGain(); dl.delayTime.value = .27; fb.gain.value = .42; lp.type = 'lowpass'; lp.frequency.value = 1700; wet.gain.value = .5;
      this.echo = c.createGain(); this.echo.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(this.master);
      const ws = c.createBufferSource(); ws.buffer = n; ws.loop = true; const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 360; wf.Q.value = .7; const wg = c.createGain(); wg.gain.value = .05; const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .09; lg.gain.value = .028; lfo.connect(lg); lg.connect(wg.gain); lfo.start(); ws.connect(wf); wf.connect(wg); wg.connect(this.master); ws.start();
      /* порывы ветра и река под мостом: громкость ведёт игра */
      const loop = (type, f, q, rate) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = n; s.loop = true; s.playbackRate.value = rate; b.type = type; b.frequency.value = f; b.Q.value = q; v.gain.value = 0; s.connect(b); b.connect(v); let out = v; if (c.createStereoPanner) { out = c.createStereoPanner(); v.connect(out); } out.connect(this.master); s.start(); return { v: v.gain, pan: out.pan, f: b.frequency }; };
      this.amb = { gust: loop('bandpass', 520, .9, .83), river: loop('lowpass', 950, .3, .91), foam: loop('bandpass', 2600, .6, 1.13), rain: loop('highpass', 2300, .3, 1.07), roof: loop('lowpass', 620, .4, .77) };
      this.timer = setInterval(() => this.tick(), 70);
    } catch (e) { this.ctx = null; }
  },
  toggle() { this.on = !this.on; if (this.ctx) this.master.gain.setTargetAtTime(this.on ? .9 : 0, this.ctx.currentTime, .05); return this.on; },
  /* в меню музыка отходит на второй план */
  duck(v) { if (this.ctx) this.mus.gain.setTargetAtTime(v ? .14 : .45, this.ctx.currentTime, .12); },
  /* тишина вокруг звона: музыка проваливается и возвращается */
  hush(t) { if (!this.ctx) return; const g = this.mus.gain, n = this.ctx.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(Math.max(.0001, g.value), n); g.linearRampToValueAtTime(.05, n + .02); g.setValueAtTime(.05, n + t); g.linearRampToValueAtTime(.45, n + t + .5); },
  /* в ушах гудит: весь звук глохнет и постепенно проясняется */
  muffle(t) { if (!this.ctx) return; const f = this.lp.frequency, n = this.ctx.currentTime; f.cancelScheduledValues(n); f.setValueAtTime(420, n); f.setValueAtTime(420, n + t * .35); f.exponentialRampToValueAtTime(20000, n + t); },
  suspend(v) { if (this.ctx) (v ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); },
  out(o) { const c = this.ctx, g = c.createGain(); let t = g; if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(o.pan, -.8, .8); g.connect(p); t = p; } t.connect(o.bus || this.sfx); if (o.echo) { const e = c.createGain(); e.gain.value = o.echo; t.connect(e); e.connect(this.echo); } return g; },
  env(g, t, v, a, d) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); },
  n(o) { const c = this.ctx, t = (o.at || c.currentTime) + (o.dl || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = this.out(o); s.buffer = this.noise; s.loop = true; f.type = o.type || 'bandpass'; f.Q.value = o.q || .8; f.frequency.setValueAtTime(o.f * this.k, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2 * this.k, t + (o.ft || o.d)); this.env(g, t, o.v, o.a || .004, o.d); s.connect(f); f.connect(g); s.start(t, o.offset ?? Math.random()); s.stop(t + o.d + (o.a || 0) + .05); },
  o(o) { const c = this.ctx, t = (o.at || c.currentTime) + (o.dl || 0), s = c.createOscillator(), g = this.out(o); s.type = o.w || 'sine'; s.frequency.setValueAtTime(o.f * this.k, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2 * this.k, t + (o.ft || o.d)); if (o.det) s.detune.value = o.det; this.env(g, t, o.v, o.a || .003, o.d); let h = s; if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; s.connect(f); h = f; } if (o.trem) { const m = c.createGain(), l = c.createOscillator(), lg = c.createGain(); m.gain.value = .6; l.frequency.value = o.trem; lg.gain.value = .4; l.connect(lg); lg.connect(m.gain); l.start(t); l.stop(t + o.d + .1); h.connect(m); h = m; } h.connect(g); s.start(t); s.stop(t + o.d + (o.a || 0) + .05); },
  /* имя, громкость, панорама */
  play(name, v = 1, pan = 0) { if (!this.ctx || !this.on || v <= .02 || this.ctx.state !== 'running') return; this.k = 1 + (Math.random() * 2 - 1) * (VARY[name] || 0); try { SFX[name](v * (LOUD[name] || 1), pan, this); } catch (e) {} this.k = 1; },

  /* ---------- музыка ---------- */
  music(m) { if (this.mode === m) return; this.mode = m; this.step = 0; if (this.ctx) this.next = this.ctx.currentTime + .15; },
  tick() {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    if (this.amb) { const t = c.currentTime, w = this.water || 0, q = Math.max(0, this.gust || 0), a = this.amb; a.gust.v.setTargetAtTime(q * .085, t, .3); a.gust.f.setTargetAtTime(430 + q * 260, t, .4); a.river.v.setTargetAtTime(w * .1, t, .3); a.foam.v.setTargetAtTime(w * w * .035, t, .3); a.rain.v.setTargetAtTime((this.rain || 0) * .03, t, .5); a.roof.v.setTargetAtTime((this.rain || 0) * .06, t, .5); for (const k of ['river', 'foam']) if (a[k].pan) a[k].pan.setTargetAtTime(this.waterPan || 0, t, .3); }
    if (this.fire > 0 && Math.random() < .5) this.n({ f: 1500 + Math.random() * 3500, q: 3, d: .015 + Math.random() * .03, v: .1 * this.fire * Math.random(), pan: this.firePan });
    if (this.fire > 0 && Math.random() < .12) this.n({ type: 'lowpass', f: 300, d: .3, v: .06 * this.fire, a: .1 });
    if (!this.mode) return; if (!this.next || this.next < c.currentTime - 1) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .25) { const d = MUSIC[this.mode](this, this.next, this.step++); this.next += d; }
  },
};

/* Частота и спад толчка, частота атаки, затем собственный призвук оружия.
   o(Гц, мс, сила, задержка, конечная частота, время скольжения),
   n(от, до, мс, сила, задержка, добротность). Слышны и при смене цели. */
const STEEL_TIMBRES = {
  __proto__: null,
  sword:    [103, 226, 3800, (o, n, q) => {
    n(4800, 1550, 145, .54, 7);
    if (!q.thrust) {
      n(1550, 5790, 345, .61, 26, 2.4, 36);
      o(2410, 264, .073, 53, 1620, 117);
    }
  }],
  spear:    [117, 192, 4460, (o, n) => { o(526, 93, .26, 10, 391); n(1900, 570, 84, .64, 32, 2.4); }],
  axe:      [ 73, 354, 2450, (o, n) => { n(1640, 560, 97, .87, 22); o(303, 149, .4, 17, 137, 34); }],
  brand:    [ 91, 254, 3300, (o, n) => { o(1368, 205, .1, 6); n(3600, 5400, 207, .31, 28); }, 'fire'],
  hatchet:  [124, 160, 3130, (o, n, q) => { o(q.linked ? 766 : 633, 89, .22, 7, 486); n(2940, 1210, 72, .68, 23); }],
  great:    [ 69, 377, 2940, (o, n) => { n(3800, 540, 254, .71, 8); o(833, 467, .105, 12); o(1367, 341, .067, 18); }],
  seax:     [146, 118, 5320, (o, n) => { n(5900, 2380, 66, .64, 4); n(1500, 960, 56, .47, 31, 2); }],
  heart:    [ 55, 457, 1490, (o, n) => { o(117, 396, .48, 47, 38, 56); n(1180, 390, 246, .71, 27); }],
  flail:    [ 78, 285, 2170, (o, n) => { for (const t of [16, 43, 62]) { o(1050 + 26 * t, 97, .124, t); n(3770, 2990, 39, .33, t); } }],
  maul:     [ 51, 498, 1750, (o, n) => { o(253, 215, .47, 9, 114, 39); o(574, 327, .118, 23); n(710, 235, 219, .95, 31); }],
  harpoon:  [ 93, 264, 3950, (o, n) => { o(919, 146, .165, 7, 830); n(910, 3370, 132, .69, 38, 1.4); }],
  hook:     [112, 213, 4310, (o, n) => { n(1440, 5160, 198, .63, 16, 2); o(1830, 161, .11, 34, 1380); }],
  glaive:   [ 86, 291, 3510, (o, n) => { n(3320, 760, 271, .54, 14); o(468, 127, .19, 32, 349); }],
  bow:      [134, 169, 3280, (o, n) => { o(559, 183, .175, 14, 346, 55); n(1410, 640, 74, .41, 12); }],
  surt:     [ 62, 417, 2630, (o, n) => { o(492, 393, .138, 11); n(470, 1640, 415, .86, 31, .75); }, 'fire'],
  bolt:     [101, 218, 4610, (o, n) => { n(5120, 1160, 62, .68, 12); o(2156, 117, .12, 21, 1078); }, 'storm'],
  anchor:   [ 45, 547, 1340, (o, n) => { o(324, 501, .18, 8); o(769, 249, .115, 64); n(1310, 440, 215, .89, 46); }, 'ice'],
  saw:      [ 98, 214, 2910, (o, n, q) => {
    const open = q.open ?? (typeof SAW !== 'undefined' && SAW.form);
    if (open) for (let i = 0; i < 5; i++) n(3680 - i * 385, 1290, 45, .68 - i * .06, 9 + i * 14, 1.6);
    else { n(2270, 870, 84, .74, 11); o(968, 101, .19, 25, 649); }
  }],
  dawn:     [ 96, 238, 4060, (o, n) => { o(1568, 397, .093, 11); o(2349, 357, .068, 33); n(1800, 4200, 159, .33, 17); }],
  winter:   [ 66, 369, 2580, (o, n) => { n(2360, 870, 109, .83, 16); o(888, 274, .114, 28); }, 'ice'],
  scythe:   [ 95, 237, 4330, (o, n) => { n(5360, 1060, 232, .57, 8); n(2110, 4850, 142, .36, 58, 2); }],
  spine:    [109, 207, 3580, (o, n) => { for (const t of [6, 19, 36, 57]) o(1440 - 15 * t, 58, .205, t, 390); n(3200, 930, 161, .51, 11); }],
  moon:     [104, 243, 4170, (o) => { o(1175, 490, .106, 22); o(1182, 455, .083, 22); }, 'ice'],
  sun:      [ 82, 298, 3620, (o, n) => { o(785, 382, .133, 16); n(1180, 3690, 237, .46, 37); }, 'fire'],
  roses:    [136, 151, 5060, (o, n) => { n(4160, 1790, 78, .58, 8); n(2470, 990, 86, .51, 27); }],
  bell:     [ 83, 274, 2090, (o) => { o(348, 844, .184, 11); o(713, 683, .124, 12); o(941, 493, .072, 12); }],
  fangs:    [151, 121, 5610, (o, n) => { n(5080, 1270, 52, .69, 4); o(2590, 67, .104, 15, 1960); }],
  ladle:    [161, 152, 2570, (o) => { o(815, 287, .214, 5, 771); o(1496, 332, .139, 5); o(2330, 200, .082, 6); }],
  staff:    [108, 230, 2680, (o) => { o(659, 267, .135, 9); o(988, 246, .1, 38); }],
  kingsword:[ 76, 329, 3090, (o, n) => { o(585, 475, .135, 12); o(1749, 352, .078, 33); n(3840, 1380, 196, .49, 16); }],
  firestaff:[ 74, 321, 2280, (o, n) => { n(550, 185, 265, .99, 18); o(195, 176, .34, 26, 54, 56); }, 'fire'],
  icestaff: [127, 188, 4810, (o, n) => { o(2297, 307, .09, 8); n(2720, 1200, 102, .49, 39); }, 'ice'],
  stormstaff:[91, 239, 5130, (o, n) => { o(184, 171, .26, 18, 53); n(4650, 731, 135, .63, 9); }, 'storm'],
  windstaff:[ 87, 266, 1870, (o, n) => { n(1410, 380, 362, .73, 16, .64); }, 'wind'],
  crossbow: [102, 210, 3890, (o, n) => { n(2130, 660, 63, .76, 11); o(766, 126, .177, 19, 542); }],
  bare:     [119, 204, 1240, (o, n) => { n(890, 330, 123, .79, 3); o(279, 93, .22, 9, 133); }],
};

/* Суммируем слои перед панорамой. Мягкое ограничение пиков действует
   только на удары и оставляет запас под замах, голоса и музыку. */
function steelMixer(c) {
  if (AU.steel?.ctx !== c) {
    const bus = c.createWaveShaper();
    bus.curve = Float32Array.from({ length: 1025 }, (_, i) => .87 * Math.tanh((i - 512) / 435));
    bus.oversample = '2x';
    bus.connect(AU.sfx);
    AU.steel = { ctx: c, bus, recent: [], seed: 89173 };
  }
  return AU.steel;
}
function steelSound(q = {}) {
  const c = AU.ctx;
  if (!AU.on || !c || c.state !== 'running') return;
  const placed = Number.isFinite(q.x);
  const volume = clamp(q.volume ?? 1, 0, 1.2) * (placed ? volOf(q.x) : 1);
  if (!(volume > .02)) return;
  const at = c.currentTime, material = q.material || 'flesh';
  const mix = steelMixer(c), hits = mix.recent;
  while (hits.length && at - hits[0].at >= .055) hits.shift();
  if (hits.length >= 3 || hits.some(h => h.material === material && at - h.at < .026)) return;
  const crowd = hits.length > 0;
  const gain = [1, .53, .34][hits.length] * (q.own ? .49 : 1);
  hits.push({ at, material });

  /* Шум и небольшой разброс высоты не сдвигают случайные числа боя. */
  const rand = () => (mix.seed = (Math.imul(mix.seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const force = clamp(Number.isFinite(q.force) ? q.force : 1, .4, 3);
  const pitch = .954 + rand() * .092 + (q.linked ? .05 : 0) - (q.heavy ? .045 : 0) - (q.charge || 0) * .056;
  const knife = q.id === 'seax' || q.id === 'fangs' || q.id === 'roses';
  const pace = (q.linked || crowd ? .7 : 1) * (knife ? .67 : 1);
  const stretch = (.86 + force * .14) * pace * (q.heavy ? 1.11 : 1);
  const pan = placed ? panOf(q.x) : 0;
  const bus = AU.out({ pan, bus: mix.bus });
  bus.gain.value = volume * gain * (.75 + .25 * Math.sqrt(force)) * (pan && c.createStereoPanner ? 1 : Math.SQRT1_2);
  const o = (f, d, v, dl = 0, end = f, glide = d, w = 'sine') => AU.o({
    bus, at, w, f: f * pitch, f2: end * pitch, ft: glide * .001, v, dl: dl * pace * .001, a: .0018, d: d * stretch * .001
  });
  const n = (f, end, d, v, dl = 0, res = 1.1, attack = .8) => AU.n({
    bus, at, f: f * pitch, f2: end * pitch, ft: d * .00027, q: res, v: v * 1.35, dl: dl * pace * .001,
    a: attack * .001, d: d * stretch * .001, offset: rand()
  });
  const [base, decay, edge, voice, element] = STEEL_TIMBRES[q.id] || STEEL_TIMBRES.sword;
  const jab = q.thrust || q.shot, blunt = q.blunt || q.id === 'bare';
  const low = base / (.88 + .12 * force);
  const mass = clamp((120 - base) / 68, 0, 1);
  /* Сначала короткий щелчок, затем масса. Второй, более высокий резонанс
     остаётся слышен и на малом динамике. Укол быстрее гаснет. */
  n(edge, edge * .58, jab ? 44 : 68, blunt ? .68 : .86);
  o(low * 2.1, decay * (jab ? .8 : 1), .82, 2, low, 32);
  o(320 + base, 101, .34, 3, 137 + base, 22, 'triangle');
  if (q.heavy || q.kill) o(136, 358, .47, 21, 47, 43);

  if (mass > .6 && !crowd) {
    /* У массивной головки второй толчок приходит уже после щелчка. */
    o(226 - 66 * mass, 493, .53 * mass, 67, 87 - 34 * mass, 57, 'triangle');
    n(1270, 289, 417, .83 * mass, 52, .61, 21);
  }
  if (material === 'armor') {
    /* Прогиб пластины, негармоничные моды стали и осевшие кольца. */
    const ring = knife ? 1.37 : 1.12 - .51 * mass;
    n(5620 * ring, 2830 * ring, 82, .91);
    o(783 * ring, knife ? 98 : 302, .14 + mass * .17, 3, 761 * ring);
    o(1387 * ring, knife ? 185 : 537, .16, 5);
    o(2241 * ring, knife ? 139 : 394, .136 - .062 * mass, 4);
    if (crowd) return;
    if (mass > .6) {
      /* Над гулом головки коротко отзывается сама сталь. */
      o(1531, 352, .144 * mass, 21);
      o(2467, 243, .107 * mass, 22);
    }
    o(3549 * ring, 186, .097, 3);
    n(2740 * ring, 5660 * ring, 187, .42, 11, 1.6, 12);
    for (const t of knife ? [28] : [28, 53, 76, 115]) {
      const dt = t + rand() * 16;
      n((4100 + rand() * 1680) * ring, 2100 * ring, 72, .57 - .0025 * t, dt);
      o((1820 + rand() * 1720) * ring, 125, .126 - .00055 * t, dt);
    }
  } else if (material === 'shield') {
    /* Доски и более поздний отскок обода. */
    n(1430, 619, 136, 1.08, 3, .7);
    o(316, 219, .38, 4, 301);
    o(558, 105, .25, 4, 523);
    if (crowd) return;
    n(1430, 580, 213, .69, 19, .67, 13);
    n(2070, 910, 84, .88, 42);
    o(953, 142, .16, 43, 911);
    if (!knife) {
      n(1890, 680, 93, .69, 76 + rand() * 12);
      o(266, 156, .16, 84, 208);
    }
  } else if (material === 'bone') {
    o(589, 115, .29, 3, 426);
    for (const t of crowd ? [5] : [5, 23, 49]) {
      n(2370 + rand() * 1250, 900, 54, .82, t, 1.4);
      o(710 + rand() * 370, 69, .23, t, 495);
    }
  } else if (material === 'stone') {
    n(4100, 1470, 167, .98, 1, .72);
    o(466, 107, .27, 8, 297);
    for (const t of crowd ? [25] : [25, 55, 96]) n(910 + rand() * 1870, 745, 63, .67, t + rand() * 11);
  } else {
    /* Мягкая преграда. У лезвия слышно направление среза, у острия —
       короткий вход и второй приглушённый хлопок. */
    n(1420, 284, 167, 1.07, 2, .62);
    if (crowd) return;
    if (!blunt) {
      const up = !jab && q.cut < 0;
      n(up ? 1860 : 3770, up ? 4090 : 930, jab ? 57 : 137, .61, 8);
      n(1180, 478, 183, .8, jab ? 38 : 25, 1.3, 12);
      for (const t of knife ? [31, 56] : [36, 61, 93, 123]) {
        const f = 1140 + rand() * 1730;
        n(f, f * .37, 57, .81 - .003 * t, t + rand() * 12, 1.65);
      }
    }
    if (q.kill || force > 1.65) for (const t of [16, 43, 62]) n(1860 + rand() * 930, 641, 45, .72, t);
  }
  if (crowd) return;
  voice(o, n, q);
  if (q.own) return;
  switch (q.element || element) {
    case 'fire': n(2590, 5180, 365, .4, 17, .79); n(5150, 2400, 32, .39, 78); break;
    case 'ice': o(2812, 349, .087, 19); o(3967, 248, .068, 46); n(4780, 2160, 56, .42, 63); break;
    case 'storm': for (const t of [9, 39, 56]) n(5490, 952, 39, .79, t, .68); break;
    case 'wind': n(762, 3150, 504, .63, 24, 1.5); break;
  }
}

const M = n => 440 * Math.pow(2, (n - 69) / 12);
const SFX = {
  swing: (v, p, a) => a.n({ f: 700, f2: 2600, d: .13, a: .03, v: .22 * v, pan: p, q: 1.2 }),
  swing2: (v, p, a) => { a.n({ f: 260, f2: 1300, d: .24, a: .05, v: .34 * v, pan: p, q: 1 }); a.o({ f: 90, f2: 60, d: .2, v: .12 * v, pan: p }); },
  hit: (v, p, a) => { a.n({ type: 'lowpass', f: 2600, f2: 240, d: .13, v: .5 * v, pan: p }); a.o({ w: 'triangle', f: 215, f2: 88, d: .14, v: .55 * v, pan: p }); a.n({ f: 3600, d: .04, v: .2 * v, pan: p, q: 2 }); a.n({ f: 900, f2: 460, d: .08, v: .16 * v, dl: .035, pan: p, q: 2.6 }); },
  hitBig: (v, p, a) => { a.n({ type: 'lowpass', f: 3400, f2: 120, d: .3, v: .55 * v, pan: p, echo: .3 }); a.o({ f: 134, f2: 34, d: .4, v: .8 * v, pan: p }); a.o({ w: 'triangle', f: 262, f2: 124, d: .17, v: .5 * v, pan: p }); a.n({ f: 2600, d: .07, v: .3 * v, pan: p, q: 1.6 }); a.n({ f: 860, f2: 380, d: .14, v: .2 * v, dl: .05, pan: p, q: 2.4 }); },
  /* вес слышен: сильный удар ниже и длиннее, по кольчуге звенит, добивание хрустит */
  hitHard: (v, p, a) => { a.n({ type: 'lowpass', f: 3000, f2: 160, d: .2, v: .55 * v, pan: p }); a.o({ w: 'triangle', f: 150, f2: 40, d: .22, v: .62 * v, pan: p }); a.n({ f: 2300, d: .06, v: .26 * v, pan: p, q: 1.6 }); a.n({ type: 'highpass', f: 4200, d: .05, v: .12 * v, pan: p }); },
  hitMail: (v, p, a) => { a.n({ type: 'lowpass', f: 2200, f2: 260, d: .12, v: .4 * v, pan: p }); a.o({ w: 'triangle', f: 175, f2: 60, d: .13, v: .42 * v, pan: p }); for (const f of [1240, 1890, 2710]) a.o({ w: 'triangle', f, f2: f * .97, d: .11, v: .07 * v, pan: p }); a.n({ f: 4600, d: .05, v: .2 * v, pan: p, q: 2 }); },
  crunch: (v, p, a) => { a.o({ f: 110, f2: 38, d: .26, v: .5 * v, pan: p }); for (let i = 0; i < 4; i++) a.n({ f: 900 + Math.random() * 1600, d: .025, v: .4 * v, dl: i * .022 + Math.random() * .012, pan: p, q: 1.6 }); },
  rally: (v, p, a) => { a.o({ f: M(69), f2: M(71), d: .16, v: .1 * v, echo: .3 }); a.o({ f: M(76), d: .22, v: .08 * v, dl: .05, echo: .4 }); },
  chest: (v, p, a) => { a.o({ w: 'sawtooth', f: 118, f2: 205, d: .42, a: .08, v: .16 * v, lp: 820, trem: 21, pan: p }); a.n({ f: 700, f2: 1300, d: .36, a: .1, v: .1 * v, pan: p, q: 3 }); a.n({ type: 'lowpass', f: 700, d: .1, v: .4 * v, dl: .4, pan: p }); a.o({ f: 120, f2: 62, d: .14, v: .4 * v, dl: .4, pan: p }); },
  got: (v, p, a) => [62, 66, 69, 74, 78].forEach((m, i) => { a.o({ w: 'triangle', f: M(m), d: 1, v: .1 * v, dl: i * .075, echo: .6 }); a.o({ f: M(m + 12), d: .5, v: .03 * v, dl: i * .075, echo: .5 }); }),
  pick: (v, p, a) => [74, 81].forEach((m, i) => a.o({ w: 'triangle', f: M(m), d: .3, v: .1 * v, dl: i * .07, echo: .4 })),
  boom: (v, p, a) => { a.o({ f: 96, f2: 27, d: .6, v: .9 * v, pan: p }); a.n({ type: 'lowpass', f: 2800, f2: 90, d: .7, v: .8 * v, pan: p, echo: .4 }); a.n({ f: 1500, d: .1, v: .5 * v, pan: p }); for (let i = 0; i < 6; i++) a.n({ f: 1800 + Math.random() * 2600, d: .02, v: .2 * v, dl: .12 + Math.random() * .5, pan: p, q: 3 }); },
  flame: (v, p, a) => { a.n({ f: 380, f2: 1700, d: .5, a: .1, v: .5 * v, pan: p, q: .7 }); a.n({ type: 'lowpass', f: 260, d: .5, a: .06, v: .4 * v, pan: p }); },
  coat: (v, p, a) => a.n({ f: 900, f2: 2400, d: .32, a: .08, v: .24 * v, q: 2.4 }),
  eat: (v, p, a) => { for (let i = 0; i < 3; i++) a.n({ f: 1100 + i * 180, d: .05, v: .3 * v, dl: i * .11, q: 1.2 }); },
  swap: (v, p, a) => { a.n({ f: 2300, f2: 4400, d: .13, a: .02, v: .24 * v, q: 2 }); a.o({ w: 'triangle', f: 1960, f2: 2080, d: .22, v: .05 * v, dl: .05 }); },
  chomp: (v, p, a) => { a.o({ w: 'square', f: 170, f2: 64, d: .08, v: .4 * v, pan: p, lp: 1100 }); a.n({ type: 'lowpass', f: 1900, d: .06, v: .5 * v, pan: p }); a.o({ w: 'triangle', f: 460, f2: 210, d: .06, v: .22 * v, pan: p }); },
  stone: (v, p, a) => { a.n({ type: 'highpass', f: 1800, d: .07, v: .28 * v, pan: p }); a.o({ w: 'square', f: 330, f2: 140, d: .07, v: .12 * v, pan: p, lp: 1200 }); a.o({ f: 120, f2: 60, d: .12, v: .3 * v, pan: p }); },
  hurt: (v, p, a) => { a.n({ type: 'lowpass', f: 1500, f2: 150, d: .2, v: .55 * v }); a.o({ w: 'sawtooth', f: 178, f2: 92, d: .22, v: .2 * v, lp: 760 }); a.o({ w: 'triangle', f: 232, f2: 108, d: .15, v: .42 * v }); a.o({ f: 104, f2: 40, d: .26, v: .6 * v }); },
  block: (v, p, a) => { for (const f of [430, 1130, 1720]) a.o({ w: 'triangle', f, f2: f * .96, d: .16, v: .13 * v, pan: p }); a.n({ f: 1700, d: .07, v: .35 * v, pan: p }); a.o({ f: 120, f2: 60, d: .1, v: .4 * v, pan: p }); },
  /* отбито: щелчок стали, низкий удар, который слышно и на телефоне, и долгий звон */
  parry: (v, p, a) => {
    a.n({ type: 'highpass', f: 2600, d: .05, v: .5 * v, pan: p }); a.n({ f: 1900, d: .09, v: .4 * v, pan: p, q: 1.4 });
    a.o({ w: 'triangle', f: 250, f2: 118, d: .34, v: .62 * v }); a.o({ f: 128, f2: 46, d: .5, v: .6 * v });
    for (const [f, q, d] of [[838, .2, 1.5], [1254, .17, 1.35], [2093, .11, 1.1], [2811, .07, .9], [4190, .045, .6]]) for (const u of [-1, 1]) a.o({ f: f * (1 + u * .0016), f2: f * .997, d, v: q * .6 * v, pan: p, echo: .55 });
  },
  /* клинок пошёл навстречу: свист и тонкая нота стали */
  wardB: (v, p, a) => { a.n({ f: 900, f2: 3400, d: .085, a: .012, v: .26 * v, pan: p, q: 1.3 }); a.o({ w: 'triangle', f: 1480, f2: 1760, d: .08, v: .035 * v, pan: p }); },
  /* мой клинок отбили: звон холодный и ниже, рука гудит */
  foil: (v, p, a) => { a.n({ type: 'highpass', f: 2800, d: .045, v: .45 * v, pan: p }); a.n({ f: 2300, d: .08, v: .36 * v, pan: p, q: 1.5 }); a.o({ w: 'triangle', f: 208, f2: 92, d: .24, v: .55 * v }); for (const [f, q, d] of [[622, .19, .9], [1109, .16, .85], [1661, .11, .7], [2637, .06, .5]]) for (const u of [-1, 1]) a.o({ f: f * (1 + u * .0024), f2: f * .982, d, v: q * .6 * v, pan: p, echo: .45 }); },
  /* сшиблись разом: два удара в одну точку, скрежет, без долгого звона */
  clash: (v, p, a) => { a.n({ type: 'highpass', f: 2200, d: .05, v: .5 * v, pan: p }); a.n({ f: 1500, d: .09, v: .45 * v, pan: p, q: 1.2 }); a.n({ f: 3100, f2: 4600, d: .22, a: .02, v: .12 * v, dl: .04, pan: p, q: 3 }); a.o({ w: 'triangle', f: 190, f2: 84, d: .18, v: .6 * v }); for (const [f, q, d] of [[720, .2, .5], [1180, .16, .45], [1905, .1, .4], [2960, .06, .3]]) a.o({ f, f2: f * .97, d, v: q * .8 * v, pan: p, echo: .35 }); },
  /* щит идёт навстречу: короткий толчок воздуха и ремень */
  ward: (v, p, a) => { a.n({ f: 420, f2: 1250, d: .09, a: .015, v: .3 * v, pan: p, q: 1.1 }); a.o({ w: 'triangle', f: 150, f2: 96, d: .07, v: .3 * v, pan: p }); },
  /* тяжёлое в щит: доска, железо, земля */
  blockBig: (v, p, a) => { const bus = steelMixer(a.ctx).bus; a.o({ f: 138, f2: 44, d: .3, v: .8 * v, bus, pan: p }); a.o({ w: 'triangle', f: 236, f2: 110, d: .16, v: .5 * v, bus, pan: p }); a.n({ type: 'lowpass', f: 2400, f2: 300, d: .16, v: .55 * v, bus, pan: p }); for (const f of [380, 905, 1490]) a.o({ w: 'triangle', f, f2: f * .95, d: .3, v: .12 * v, bus, pan: p, echo: .3 }); },
  thrust: (v, p, a) => { a.n({ f: 1300, f2: 4200, d: .09, a: .02, v: .26 * v, pan: p, q: 1.8 }); a.n({ f: 500, f2: 900, d: .1, a: .02, v: .12 * v, pan: p, q: 1 }); },
  /* укол: короткий вход и мокрый след */
  stab: (v, p, a) => { a.n({ f: 3100, f2: 1200, d: .05, v: .36 * v, pan: p, q: 1.4 }); a.n({ type: 'lowpass', f: 1300, f2: 200, d: .17, v: .5 * v, pan: p, dl: .012 }); a.o({ w: 'triangle', f: 205, f2: 72, d: .13, v: .5 * v, pan: p }); a.n({ f: 780, f2: 340, d: .11, v: .22 * v, dl: .06, pan: p, q: 2.6 }); },
  kick: (v, p, a) => { a.o({ f: 160, f2: 48, d: .2, v: .8 * v, pan: p }); a.o({ w: 'triangle', f: 270, f2: 120, d: .08, v: .4 * v, pan: p }); a.n({ type: 'lowpass', f: 900, f2: 180, d: .12, v: .5 * v, pan: p }); },
  /* тело о землю: удар, второй тише, железо звякнуло */
  fall: (v, p, a) => { for (const [t, k] of [[0, 1], [.13, .4]]) { a.o({ f: 118, f2: 42, d: .2, v: .7 * k * v, dl: t, pan: p }); a.o({ w: 'triangle', f: 196, f2: 104, d: .07, v: .3 * k * v, dl: t, pan: p }); a.n({ type: 'lowpass', f: 760, f2: 160, d: .15, v: .5 * k * v, dl: t, pan: p }); } for (const [f, t] of [[1510, .05], [2140, .16]]) a.o({ w: 'triangle', f, f2: f * .97, d: .09, v: .05 * v, dl: t, pan: p }); },
  /* сердце: два глухих толчка */
  heart: (v, p, a) => { for (const [t, k] of [[0, 1], [.17, .66]]) { a.o({ f: 92, f2: 50, d: .13, a: .008, v: .7 * k * v, dl: t }); a.o({ w: 'triangle', f: 164, f2: 96, d: .06, a: .006, v: .22 * k * v, dl: t, lp: 420 }); } },
  /* кости: россыпь сухих щелчков */
  bones: (v, p, a) => { for (let i = 0; i < 9; i++) { const f = 700 + Math.random() * 1500, t = i * .035 + Math.random() * .05; a.n({ f, d: .025, v: .42 * v * (1 - i * .07), dl: t, pan: p, q: 5 }); a.o({ w: 'triangle', f: f * .5, f2: f * .38, d: .03, v: .13 * v, dl: t, pan: p }); } a.o({ f: 120, f2: 50, d: .2, v: .5 * v, pan: p }); },
  bone: (v, p, a) => { const f = 900 + Math.random() * 900; a.n({ f, d: .025, v: .34 * v, pan: p, q: 5 }); a.o({ w: 'triangle', f: f * .5, f2: f * .36, d: .03, v: .12 * v, pan: p }); },
  roarS: (v, p, a) => { for (const [f, d] of [[132, 0], [139, 8], [198, -6]]) a.o({ w: 'sawtooth', f, f2: f * .62, det: d, d: .95, a: .07, v: .3 * v, lp: 900, trem: 23, pan: p, echo: .4 }); a.n({ f: 700, f2: 360, d: .9, a: .08, v: .34 * v, pan: p, q: 1.2, echo: .3 }); },
  glint: (v, p, a) => { a.o({ f: 2350, d: .16, v: .06 * v, pan: p }); a.o({ f: 3520, d: .12, v: .035 * v, pan: p }); },
  glintCold: (v, p, a) => { a.o({ f: 2960, f2: 2640, d: .26, v: .055 * v, pan: p }); a.o({ f: 4435, f2: 3951, d: .2, v: .03 * v, dl: .03, pan: p }); },
  glintRed: (v, p, a) => { a.o({ w: 'triangle', f: 620, f2: 590, d: .28, v: .11 * v, pan: p }); a.o({ w: 'triangle', f: 657, f2: 620, d: .28, v: .1 * v, pan: p }); },
  roll: (v, p, a) => { a.n({ type: 'lowpass', f: 900, f2: 260, d: .22, a: .03, v: .3 * v }); a.n({ type: 'lowpass', f: 420, d: .08, v: .3 * v, dl: .22 }); },
  /* толчок с места: выдох, ремни; приземление: подошвы и железо; ветки; ворон; камень в воду */
  jump: (v, p, a) => { a.n({ type: 'lowpass', f: 520, f2: 1500, d: .13, a: .02, v: .3 * v }); a.n({ f: 1500, f2: 900, d: .1, a: .03, v: .1 * v, q: 1.6 }); a.o({ w: 'triangle', f: 128, f2: 176, d: .09, v: .2 * v }); },
  land: (v, p, a) => { a.o({ f: 126, f2: 48, d: .15, v: .6 * v }); a.o({ w: 'triangle', f: 210, f2: 118, d: .06, v: .3 * v }); a.n({ type: 'lowpass', f: 820, f2: 200, d: .11, v: .42 * v }); a.o({ w: 'triangle', f: 1720, f2: 1660, d: .07, v: .03 * v, dl: .02 }); },
  rustle: (v, p, a) => { a.n({ f: 2600, f2: 3900, d: .1, a: .02, v: .2 * v, pan: p, q: .9 }); a.n({ f: 1700, f2: 2500, d: .12, a: .03, v: .13 * v, pan: p, dl: .04, q: 1.2 }); },
  caw: (v, p, a) => { for (const t of [0, .27]) { a.o({ w: 'sawtooth', f: 610, f2: 470, d: .19, a: .02, v: .2 * v, dl: t, lp: 1700, trem: 38, pan: p, echo: .3 }); a.n({ f: 1350, f2: 1000, d: .17, a: .02, v: .14 * v, dl: t, pan: p, q: 3 }); } },
  splash: (v, p, a) => { a.n({ type: 'lowpass', f: 1900, f2: 300, d: .5, a: .02, v: .5 * v, pan: p, echo: .4 }); a.n({ f: 2600, f2: 1200, d: .7, a: .06, v: .16 * v, pan: p, dl: .06 }); a.o({ f: 150, f2: 60, d: .2, v: .4 * v, pan: p }); },
  step: (v, p, a) => a.n({ type: 'lowpass', f: 330 + Math.random() * 260, d: .05, v: .12 * v, pan: p }),
  stepStone: (v, p, a) => { a.n({ f: 900 + Math.random() * 500, d: .03, v: .1 * v, pan: p }); a.n({ type: 'lowpass', f: 300, d: .05, v: .1 * v, pan: p }); },
  drink: (v, p, a) => { for (let i = 0; i < 3; i++) a.o({ f: 210 + i * 26, f2: 390 + i * 30, d: .08, v: .2 * v, dl: .22 + i * .17, lp: 900, w: 'triangle' }); },
  heal: (v, p, a) => [62, 69, 74, 78].forEach((m, i) => a.o({ f: M(m), d: .7, v: .09 * v, dl: i * .06, a: .03, echo: .5 })),
  ember: (v, p, a) => { const f = M([74, 77, 79, 81, 84][Math.random() * 5 | 0]); a.o({ f, d: .22, v: .05 * v, echo: .5 }); a.o({ f: f * 2, d: .1, v: .02 * v }); },
  fire: (v, p, a) => { a.n({ type: 'lowpass', f: 200, f2: 2400, d: .9, a: .25, v: .5 * v, echo: .3 }); [50, 57, 62, 65, 69].forEach((m, i) => a.o({ w: 'triangle', f: M(m), d: 2.6, a: .3, v: .09 * v, dl: i * .05, echo: .6 })); },
  level: (v, p, a) => { [57, 62, 69, 74].forEach((m, i) => a.o({ w: 'triangle', f: M(m), d: .9, v: .1 * v, dl: i * .07, echo: .6 })); a.o({ f: 80, f2: 40, d: .5, v: .4 * v }); },
  dead: (v, p, a) => { for (const [f, q] of [[55, .5], [82, .22], [110.5, .2], [164, .1], [233, .06]]) a.o({ f, f2: f * .985, d: 3.6, a: .02, v: q * v, echo: .5 }); a.n({ type: 'lowpass', f: 700, f2: 60, d: 1.6, v: .3 * v }); },
  win: (v, p, a) => { [50, 57, 62, 66, 69, 74].forEach((m, i) => { a.o({ w: 'triangle', f: M(m), d: 4, a: .15, v: .12 * v, dl: i * .11, echo: .7 }); a.o({ w: 'sawtooth', f: M(m), d: 3, a: .6, v: .035 * v, dl: i * .11, lp: 900 }); }); a.o({ f: 70, f2: 36, d: 1.4, v: .6 * v }); },
  slam: (v, p, a) => { a.o({ f: 105, f2: 26, d: .7, v: 1 * v, pan: p }); a.n({ type: 'lowpass', f: 2200, f2: 70, d: .6, v: .8 * v, pan: p, echo: .4 }); a.n({ f: 900, d: .12, v: .4 * v, pan: p }); },
  rumble: (v, p, a) => a.n({ type: 'lowpass', f: 130, f2: 70, d: 1.7, a: .4, v: 1.1 * v, q: 2 }),
  stompB: (v, p, a, bus) => { a.o({ f: 70, f2: 32, d: .22, v: .5 * v, pan: p, bus }); a.n({ type: 'lowpass', f: 420, d: .12, v: .3 * v, pan: p, bus }); },
  maulGround: (v, p, a) => SFX.stompB(v * LOUD.stompB, p, a, steelMixer(a.ctx).bus),
  roar: (v, p, a) => { for (const [f, d] of [[74, 0], [77, 9], [111, -7]]) a.o({ w: 'sawtooth', f, f2: f * .55, det: d, d: 1.7, a: .18, v: .34 * v, lp: 620, trem: 19, echo: .5 }); a.n({ f: 420, f2: 190, d: 1.6, a: .2, v: .6 * v, q: 1.4, echo: .5 }); },
  bow: (v, p, a) => { a.o({ w: 'triangle', f: 320, f2: 130, d: .1, v: .24 * v, pan: p }); a.n({ f: 2200, f2: 900, d: .16, v: .2 * v, pan: p }); },
  draw: (v, p, a) => a.n({ f: 600, f2: 1100, d: .45, a: .2, v: .05 * v, pan: p, q: 6 }),
  thunk: (v, p, a) => { a.n({ type: 'lowpass', f: 1400, d: .05, v: .3 * v, pan: p }); a.o({ f: 210, f2: 120, d: .08, v: .3 * v, pan: p }); },
  howl: (v, p, a) => { a.o({ w: 'triangle', f: 262, f2: 508, d: .5, a: .16, v: .3 * v, pan: p, echo: .5 }); a.o({ w: 'triangle', f: 508, f2: 470, d: .62, a: .12, v: .34 * v, dl: .36, pan: p, echo: .6 }); a.o({ w: 'triangle', f: 476, f2: 300, d: .6, a: .08, v: .24 * v, dl: .86, pan: p, echo: .6 }); a.o({ w: 'sawtooth', f: 131, f2: 236, d: .9, a: .24, v: .07 * v, lp: 900, dl: .1, pan: p }); },
  growl: (v, p, a) => a.o({ w: 'sawtooth', f: 92, f2: 74, d: .55, a: .08, v: .3 * v, lp: 520, trem: 27, pan: p }),
  bark: (v, p, a) => { a.o({ w: 'sawtooth', f: 320, f2: 120, d: .16, v: .3 * v, lp: 1300, pan: p }); a.n({ f: 900, d: .12, v: .25 * v, pan: p }); },
  yelp: (v, p, a) => a.o({ w: 'triangle', f: 980, f2: 420, d: .2, v: .22 * v, pan: p }),
  groan: (v, p, a) => { a.o({ w: 'sawtooth', f: 105 + Math.random() * 25, f2: 72, d: .6, a: .1, v: .22 * v, lp: 480, trem: 11, pan: p }); a.n({ f: 500, d: .5, a: .1, v: .07 * v, pan: p }); },
  crumble: (v, p, a) => { a.n({ type: 'lowpass', f: 1000, f2: 200, d: .7, v: .3 * v, pan: p }); for (let i = 0; i < 5; i++) a.n({ f: 500 + Math.random() * 900, d: .04, v: .2 * v, dl: .05 + Math.random() * .4, pan: p }); },
  /* Старый тракт: бульканье болотника, плач и крик, рык тролля, хрюк и визг вепря, крылья, огонёк, одышка */
  gurgle: (v, p, a) => { a.o({ w: 'sawtooth', f: 84, f2: 52, d: .72, a: .08, v: .22 * v, lp: 420, trem: 16, pan: p }); for (let i = 0; i < 6; i++) { const f = 170 + Math.random() * 190; a.o({ f, f2: f * 1.9, d: .07, a: .01, v: .16 * v, dl: i * .085 + Math.random() * .05, pan: p }); } a.n({ type: 'lowpass', f: 700, f2: 260, d: .5, a: .1, v: .12 * v, pan: p }); },
  sob: (v, p, a) => { a.o({ w: 'triangle', f: 560, f2: 415, d: .8, a: .14, v: .13 * v, trem: 6.2, pan: p, echo: .6 }); a.o({ f: 838, f2: 622, d: .7, a: .16, v: .06 * v, dl: .06, trem: 5.4, pan: p, echo: .6 }); a.n({ f: 1500, f2: 900, d: .6, a: .2, v: .05 * v, pan: p, q: 3, echo: .4 }); },
  shriek: (v, p, a) => { for (const [f, d] of [[760, 0], [772, 12], [1138, -9]]) a.o({ w: 'sawtooth', f, f2: f * 1.36, ft: .28, det: d, d: .95, a: .05, v: .15 * v, lp: 3200, trem: 27, pan: p, echo: .5 }); a.n({ f: 2300, f2: 3100, d: .9, a: .06, v: .24 * v, pan: p, q: 2.2, echo: .4 }); },
  growlB: (v, p, a) => { for (const [f, d] of [[64, 0], [67, 7], [97, -5]]) a.o({ w: 'sawtooth', f, f2: f * .7, det: d, d: 1, a: .1, v: .26 * v, lp: 460, trem: 17, pan: p }); a.n({ type: 'lowpass', f: 420, f2: 180, d: .8, a: .1, v: .3 * v, pan: p }); },
  /* мёртвый ярл: голос гудит в железной личине, под конец звенит шлем */
  jarl: (v, p, a) => { for (const [f, d] of [[92, 0], [94, 8], [138, -6], [46, 0]]) a.o({ w: 'sawtooth', f: f * .82, f2: f, ft: .22, det: d, d: 1.35, a: .12, v: .24 * v, lp: 540, trem: 13, pan: p, echo: .6 }); a.n({ f: 520, f2: 300, d: 1.2, a: .14, v: .4 * v, q: 2.4, pan: p, echo: .5 }); for (const f of [612, 917]) a.o({ w: 'triangle', f, f2: f * .985, d: .9, a: .02, v: .03 * v, dl: .5, pan: p, echo: .4 }); },
  /* огромный вепрь: фырканье, из него — низкий рёв с визгом поверх */
  boar: (v, p, a) => { a.n({ f: 520, f2: 260, d: .22, a: .02, v: .5 * v, q: 1.4, pan: p }); for (const [f, d] of [[88, 0], [91, 9], [133, -8]]) a.o({ w: 'sawtooth', f, f2: f * 1.5, ft: .34, det: d, d: 1.15, a: .1, v: .28 * v, lp: 760, trem: 31, dl: .1, pan: p, echo: .4 }); a.o({ w: 'sawtooth', f: 330, f2: 560, ft: .3, d: .8, a: .1, v: .09 * v, lp: 2100, trem: 37, dl: .22, pan: p, echo: .3 }); a.n({ f: 900, f2: 420, d: .9, a: .12, v: .3 * v, q: 1.1, dl: .12, pan: p }); },
  grunt: (v, p, a) => { for (const [dl, k] of [[0, 1], [.17, .8]]) { a.o({ w: 'sawtooth', f: 128 * k, f2: 78, d: .12, a: .015, v: .32 * v * k, lp: 760, trem: 41, dl, pan: p }); a.n({ f: 620, f2: 380, d: .1, a: .01, v: .22 * v * k, dl, pan: p, q: 1.8 }); } },
  squeal: (v, p, a) => { a.o({ w: 'sawtooth', f: 520, f2: 1080, ft: .14, d: .5, a: .03, v: .2 * v, lp: 2600, trem: 33, pan: p }); a.o({ w: 'sawtooth', f: 780, f2: 640, d: .4, a: .1, v: .1 * v, dl: .1, lp: 2400, trem: 29, pan: p }); a.n({ f: 1700, f2: 1100, d: .4, a: .04, v: .14 * v, pan: p, q: 2 }); },
  flap: (v, p, a) => { for (const dl of [0, .12, .23]) a.n({ type: 'lowpass', f: 820, f2: 260, d: .08, a: .02, v: .5 * v * (1 - dl), dl, pan: p }); },
  wisp: (v, p, a) => { for (const [f, dl] of [[1180, 0], [1570, .07], [1980, .15]]) a.o({ f, f2: f * 1.12, d: .5, a: .02, v: .07 * v, dl, pan: p, echo: .6 }); a.n({ f: 3400, f2: 5200, d: .3, a: .05, v: .05 * v, pan: p, q: 3 }); },
  pant: (v, p, a) => { a.n({ f: 780, f2: 1250, d: .16, a: .07, v: .2 * v, pan: p, q: 1.3 }); a.n({ f: 1100, f2: 520, d: .2, a: .05, v: .26 * v, dl: .2, pan: p, q: 1.2 }); a.o({ w: 'sawtooth', f: 122, f2: 90, d: .18, a: .05, v: .08 * v, lp: 520, dl: .2, pan: p }); },
  /* утварь: стук по доске, треск, черепки, железо, ткань, солома; тихие стуки обломков */
  thunder: (v, p, a) => { a.n({ type: 'lowpass', f: 260, f2: 60, d: 3.4, a: .12, v: .5 * v, pan: p * .4, echo: .3 }); for (let i = 0; i < 5; i++) a.n({ type: 'lowpass', f: 150 + Math.random() * 130, f2: 50, d: .7 + Math.random() * .8, a: .06, v: .42 * v * (1 - i * .15), dl: i * .34 + Math.random() * .2, pan: p * .4 }); a.o({ f: 52, f2: 30, d: 2.2, a: .1, v: .3 * v }); },
  plash: (v, p, a) => { a.n({ f: 1300, f2: 620, d: .11, a: .008, v: .2 * v, pan: p, q: 1.2 }); a.o({ f: 420 + Math.random() * 200, f2: 760, d: .06, v: .06 * v, dl: .02, pan: p }); },
  woof: (v, p, a) => { for (const [dl, k] of [[0, 1], [.2, .8]]) { a.o({ w: 'sawtooth', f: 300 * k, f2: 128, d: .11, a: .012, v: .3 * v * k, lp: 1100, dl, pan: p }); a.n({ f: 900, f2: 420, d: .09, a: .01, v: .3 * v * k, dl, pan: p, q: 1.4 }); } },
  squeak: (v, p, a) => { for (let i = 0; i < 3; i++) a.o({ f: 2100 + Math.random() * 700, f2: 2900, d: .05, a: .008, v: .06 * v, dl: i * .07, pan: p }); },
  page: (v, p, a) => { a.o({ f: M(57), f2: M(57), d: .9, a: .06, v: .1 * v, pan: p, echo: .5 }); a.o({ f: M(64), d: .8, a: .12, v: .07 * v, dl: .08, pan: p, echo: .5 }); a.n({ type: 'lowpass', f: 600, f2: 240, d: .3, a: .04, v: .14 * v, pan: p }); },
  knock: (v, p, a) => { a.o({ w: 'triangle', f: 260, f2: 128, d: .09, v: .5 * v, pan: p }); a.o({ f: 128, f2: 70, d: .1, v: .4 * v, pan: p }); a.n({ type: 'lowpass', f: 1700, d: .04, v: .35 * v, pan: p }); },
  crack: (v, p, a) => { a.o({ f: 124, f2: 46, d: .2, v: .55 * v, pan: p }); a.n({ type: 'lowpass', f: 2400, f2: 260, d: .16, v: .5 * v, pan: p }); for (let i = 0; i < 6; i++) { const t = i * .024 + Math.random() * .03; a.n({ f: 900 + Math.random() * 1900, d: .03, v: .42 * v * (1 - i * .1), dl: t, pan: p, q: 2.4 }); a.o({ w: 'triangle', f: 340 + Math.random() * 260, f2: 170, d: .05, v: .16 * v, dl: t, pan: p }); } },
  clay: (v, p, a) => { a.n({ type: 'highpass', f: 1500, d: .09, v: .34 * v, pan: p }); a.n({ f: 900, f2: 500, d: .1, v: .4 * v, pan: p, q: 1.4 }); for (let i = 0; i < 7; i++) { const f = 1200 + Math.random() * 2200; a.o({ w: 'triangle', f, f2: f * .93, d: .06 + Math.random() * .06, v: .1 * v, dl: i * .02 + Math.random() * .06, pan: p }); } },
  rubble: (v, p, a) => { a.o({ f: 98, f2: 38, d: .34, v: .8 * v, pan: p }); a.n({ type: 'lowpass', f: 1500, f2: 160, d: .5, v: .5 * v, pan: p }); for (let i = 0; i < 9; i++) a.n({ f: 380 + Math.random() * 900, d: .045, v: .34 * v, dl: .03 + Math.random() * .4, pan: p, q: 1.8 }); },
  clang: (v, p, a) => { for (const [f, k] of [[620, .2], [987, .15], [1530, .12], [2410, .07]]) a.o({ w: 'triangle', f, f2: f * .985, d: .5, v: k * v, pan: p, echo: .3 }); a.n({ f: 3200, d: .05, v: .3 * v, pan: p, q: 1.2 }); a.o({ f: 150, f2: 80, d: .1, v: .3 * v, pan: p }); },
  rip: (v, p, a) => { a.n({ f: 1200, f2: 3600, d: .16, a: .02, v: .34 * v, pan: p, q: 1.4 }); for (let i = 0; i < 5; i++) a.n({ f: 2600 + i * 300, d: .015, v: .24 * v, dl: .03 + i * .024, pan: p, q: 3 }); },
  straw: (v, p, a) => { a.n({ type: 'lowpass', f: 900, f2: 300, d: .12, v: .5 * v, pan: p }); a.n({ f: 3200, d: .09, v: .2 * v, pan: p, q: .8, dl: .01 }); a.o({ w: 'triangle', f: 170, f2: 90, d: .1, v: .4 * v, pan: p }); },
  puff: (v, p, a) => { a.n({ type: 'lowpass', f: 900, f2: 200, d: .28, a: .02, v: .4 * v, pan: p }); a.o({ f: 190, f2: 90, d: .1, v: .3 * v, pan: p }); },
  creak: (v, p, a) => { a.o({ w: 'sawtooth', f: 150, f2: 92, d: .5, a: .06, v: .14 * v, lp: 900, trem: 34, pan: p }); a.n({ f: 760, f2: 420, d: .42, a: .05, v: .1 * v, pan: p, q: 4 }); },
  grind: (v, p, a) => { a.n({ type: 'lowpass', f: 420, f2: 180, d: .6, a: .06, v: .6 * v, pan: p }); a.n({ f: 1100, f2: 500, d: .4, a: .05, v: .14 * v, pan: p, q: 2 }); },
  timber: (v, p, a) => { a.o({ w: 'sawtooth', f: 190, f2: 70, d: .9, a: .1, v: .16 * v, lp: 820, trem: 29, pan: p }); for (let i = 0; i < 5; i++) a.n({ f: 900 + Math.random() * 900, d: .03, v: .34 * v, dl: i * .09 + Math.random() * .05, pan: p, q: 2.2 }); a.n({ f: 2400, f2: 3600, d: .8, a: .3, v: .14 * v, pan: p, q: .8, dl: .2 }); },
  fuse: (v, p, a) => { a.n({ type: 'highpass', f: 3400, f2: 6200, d: .95, a: .05, v: .22 * v, pan: p }); a.n({ f: 1500, f2: 2600, d: .9, a: .2, v: .12 * v, pan: p, q: 2 }); },
  chain: (v, p, a) => { for (let i = 0; i < 12; i++) { const t = i * .03 * (1 - i * .02); a.o({ w: 'triangle', f: 1300 + Math.random() * 700, f2: 1000, d: .05, v: .12 * v, dl: t, pan: p }); a.n({ f: 3000, d: .02, v: .16 * v, dl: t, pan: p, q: 2 }); } },
  chainTick: (v, p, a) => { a.o({ w: 'triangle', f: 1200 + Math.random() * 300, f2: 940, d: .05, v: .16 * v, pan: p }); a.o({ w: 'triangle', f: 230, f2: 150, d: .05, v: .3 * v, pan: p }); },
  tapWood: (v, p, a) => { const f = 260 + Math.random() * 220; a.o({ w: 'triangle', f, f2: f * .6, d: .05, v: .3 * v, pan: p }); a.n({ f: 1200, d: .02, v: .16 * v, pan: p, q: 2 }); },
  tapClay: (v, p, a) => { const f = 1300 + Math.random() * 1500; a.o({ w: 'triangle', f, f2: f * .94, d: .06, v: .12 * v, pan: p }); a.n({ f: 2400, d: .02, v: .12 * v, pan: p, q: 2 }); },
  tapStone: (v, p, a) => { a.n({ f: 500 + Math.random() * 500, d: .04, v: .4 * v, pan: p, q: 1.6 }); a.o({ f: 130, f2: 70, d: .06, v: .3 * v, pan: p }); },
  tapIron: (v, p, a) => { const f = 1400 + Math.random() * 900; a.o({ w: 'triangle', f, f2: f * .98, d: .18, v: .12 * v, pan: p }); },
  ui: (v, p, a) => { a.o({ w: 'triangle', f: 520, f2: 470, d: .06, v: .13 * v }); },
  no: (v, p, a) => a.o({ w: 'triangle', f: 190, f2: 150, d: .14, v: .2 * v }),
  /* озёрный змей: протяжный зов под водой, втянул воздух, урчит как жёрнов */
  ormcall: (v, p, a) => { for (const [f, f2, d, dl, k] of [[52, 88, 1.7, 0, .5], [104, 171, 1.6, .05, .26], [176, 118, 1.9, .5, .2], [262, 196, 1.5, .8, .08]]) a.o({ w: 'triangle', f, f2, d, a: .3, v: k * v, dl, pan: p, lp: 900, echo: .7 }); a.n({ type: 'lowpass', f: 240, f2: 520, d: 1.9, a: .5, v: .5 * v, pan: p, echo: .5 }); },
  sniff: (v, p, a) => { for (const [dl, k] of [[0, .8], [.66, 1]]) { a.n({ f: 520, f2: 1500, d: .36, a: .16, v: .5 * v * k, dl, pan: p, q: .9 }); a.n({ type: 'lowpass', f: 300, f2: 620, d: .32, a: .14, v: .3 * v * k, dl, pan: p }); } },
  purr: (v, p, a) => { a.o({ w: 'sawtooth', f: 41, f2: 46, d: 2.1, a: .4, v: .4 * v, lp: 340, trem: 21, pan: p }); a.o({ w: 'triangle', f: 82, f2: 92, d: 2, a: .4, v: .3 * v, trem: 21, pan: p }); },
  hall: (v, p, a) => { a.o({ f: 60, f2: 36, d: 2, a: .1, v: .5 * v, echo: .5 }); a.n({ f: 260, f2: 600, d: 1.3, a: .5, v: .2 * v }); },
};
const VARY = { wardB: .1, foil: .05, clash: .08, howl: .08, jarl: .05, boar: .07, gurgle: .12, sob: .08, shriek: .06, growlB: .08, grunt: .14, squeal: .1, flap: .12, wisp: .08, pant: .1, plash: .16, thunder: .1, knock: .12, crack: .1, clay: .14, rubble: .1, clang: .1, rip: .14, straw: .12, puff: .1, creak: .12, tapWood: .2, tapClay: .2, tapStone: .2, tapIron: .12, jump: .08, land: .08, rustle: .16, caw: .1, splash: .06, ward: .06, thrust: .12, stab: .1, kick: .06, fall: .08, bone: .2, bones: .06, blockBig: .06, heart: 0, swing: .14, swing2: .12, hit: .13, hitHard: .1, hitMail: .1, hitBig: .07, crunch: .1, stone: .12, block: .08, hurt: .08, roll: .08, thunk: .1, chomp: .1, yelp: .12, bark: .1, growl: .1, bow: .06, stompB: .08, slam: .05, boom: .06 };
/* громкость звуков выровнена по замерам пиков */
const LOUD = { wardB: 6.5, foil: 2.2, clash: 2.4, glintCold: 12, ormcall: 1.4, sniff: 2, purr: 1.6, howl: 1.5, jarl: 1.6, boar: 1.5, gurgle: 1.8, sob: 1.8, shriek: 2.4, growlB: 1.9, grunt: 2.3, squeal: 4.6, flap: 1.6, wisp: 1.4, pant: 1.1, swing: 5.8, swing2: 6.2, hit: 2.9, hitBig: 2.3, stone: 3.7, hurt: 2.5, block: 3.9, parry: 2, ward: 4.6, blockBig: 2.5, thrust: 7.7, stab: 4.7, kick: 3.7, fall: 1.7, bones: 2.7, bone: 5.3, roarS: 1.6, jump: 4.9, land: 2.7, rustle: 2.3, caw: 1.2, splash: 2.3, glint: 12, glintRed: 9.6, roll: 1.9, step: 14, stepStone: 6.9, drink: 1.2, heal: 2.3, ember: 6.5, fire: 1.2, level: 2.4, win: 1.3, slam: 2.3, rumble: 2.3, stompB: 3.7, roar: 1.3, bow: 4.9, draw: 14, thunk: 3.3, growl: 1.5, bark: 5.4, yelp: 5.1, groan: 1.7, crumble: 4.8, ui: 5.2, no: 4.2, hall: 1.1, rally: 2.9, hitHard: 3.2, hitMail: 4.2, crunch: 3.9, got: 1.9, pick: 2.5, boom: 2.6, flame: 2.2, coat: 2.9, eat: 1.2, swap: 5.8, chomp: 3.2 };
const MUSIC = {
  /* дорога: редкие щипки лиры над гулом */
  calm(a, t, i) {
    const S = [50, 53, 55, 57, 60, 62, 65, 67, 69], b = a.mus;
    if (i % 8 === 0) { const r = [38, 38, 34, 36][(i / 8 | 0) % 4]; for (const [m, v] of [[r, .16], [r + 7, .07], [r + 12, .05]]) for (const d of [-5, 6]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: 6.4, a: 2.2, v, lp: 260, bus: b }); }
    if (Math.random() < .62) { const m = S[clamp(Math.sin(i * 1.7) * 3 + 3.5 + Math.random() * 2 | 0, 0, S.length - 1)]; a.o({ at: t, w: 'triangle', f: M(m), d: 1.7, v: .13, bus: b, echo: .5 }); a.o({ at: t, w: 'sawtooth', f: M(m), d: .3, v: .035, lp: 1500, bus: b }); if (Math.random() < .25) a.o({ at: t + .42, w: 'triangle', f: M(m + (m % 2 ? 2 : 3)), d: 1.4, v: .08, bus: b, echo: .5 }); }
    return .86;
  },
  /* бой: барабаны, остинато, хор; вторая фаза плотнее */
  boss(a, t, i) { return bossTheme(a, t, i, false); },
  boss2(a, t, i) { return bossTheme(a, t, i, true); },
  /* под холмом: погребальный барабан, луры и медленный хор; когда меч загорается — та же песня, но вдвое быстрее */
  jarl(a, t, i) { return dirge(a, t, i, false); },
  jarl2(a, t, i) { return dirge(a, t, i, true); },
  /* охота: бег на шесть восьмых, рога перекликаются */
  boar(a, t, i) { return chase6(a, t, i, false); },
  boar2(a, t, i) { return chase6(a, t, i, true); },
};
function dirge(a, t, i, hot) {
  const b = a.mus, s = i % 16, bar = i / 16 | 0, dt = hot ? .124 : .2, R = [33, 33, 29, 32, 33, 36, 31, 28][bar & 7], drum = (v, f) => { a.o({ at: t, f, f2: 36, d: .42, v, bus: b, echo: .25 }); a.n({ at: t, type: 'lowpass', f: 420, d: .1, v: v * .4, bus: b }); };
  if (s === 0) drum(.9, 104); if (s === (hot ? 6 : 10)) drum(.6, 92); if (s === 12) drum(hot ? .6 : .34, 92); if (hot && (s === 3 || s === 14)) drum(.36, 130);
  if (s === 8 && !hot || hot && s === 4) for (const f of [1180, 1790, 2540]) a.o({ at: t, w: 'triangle', f, f2: f * .99, d: .7, v: .022, bus: b, echo: .5 }); /* цепь о железо */
  if (s === 0) for (const [m, v] of [[R, .15], [R + 7, .08], [R + 12, .06]]) for (const d of [-6, 5]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 15, a: .3, v, lp: hot ? 520 : 340, bus: b });
  if (hot && s % 2 === 0) a.o({ at: t, w: 'sawtooth', f: M(R + 12 + [0, 7, 12, 7, 0, 7, 13, 7][s / 2]), d: .16, v: .09, lp: 950, bus: b });
  if (s === 0 && bar % 2 === 1) for (const m of [R + 24, R + 27, R + 31]) for (const d of [-9, 8]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 28, a: dt * 6, v: .03, lp: 900, bus: b, echo: .35 });
  if (bar >= 2 || hot) { const L = [[0, 57], [10, 60], [14, 59], [16, 57], [28, 53], [32, 56], [42, 57], [46, 60], [48, 64], [56, 62], [60, 59]], n = L.find(q => q[0] === i % 64); if (n) for (const d of [-5, 6]) a.o({ at: t, w: 'sawtooth', f: M(n[1] - 12 + (hot ? 12 : 0)), det: d, d: dt * 9, a: .12, v: .075, lp: hot ? 1250 : 760, bus: b, echo: .4 }); }
  return dt;
}
function chase6(a, t, i, hot) {
  const b = a.mus, s = i % 12, bar = i / 12 | 0, dt = hot ? .1 : .114, R = [40, 40, 43, 38, 40, 40, 45, 35][bar & 7], drum = (v, f) => { a.o({ at: t, f, f2: 44, d: .2, v, bus: b }); a.n({ at: t, type: 'lowpass', f: 900, d: .05, v: v * .4, bus: b }); };
  if (s === 0 || s === 6) drum(.8, 122); if (s === 4 || s === 10) drum(.38, 160); if (hot && (s === 2 || s === 8 || s === 11)) drum(.3, 190); if (s % 3 === 0) a.n({ at: t, type: 'highpass', f: 4800, d: .03, v: .045, bus: b });
  { const m = R + [0, 7, 12, 0, 7, 10, 0, 7, 12, 14, 12, 7][s]; for (const d of [-6, 6]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: .12, v: .085, lp: hot ? 1050 : 700, bus: b }); }
  if (s === 0) for (const d of [-7, 7]) a.o({ at: t, w: 'sawtooth', f: M(R - 12), det: d, d: dt * 11, a: .04, v: .13, lp: 300, bus: b });
  if (bar % 4 === 2 && [0, 3, 4, 6].includes(s) || bar % 4 === 3 && [0, 6].includes(s)) { const m = (bar % 4 === 2 ? { 0: 64, 3: 64, 4: 67, 6: 71 } : { 0: 69, 6: 64 })[s]; for (const d of [-5, 5]) a.o({ at: t, w: 'sawtooth', f: M(m - (hot ? 0 : 12)), det: d, d: dt * (s === 6 || bar % 4 === 3 ? 6 : 2.4), a: .03, v: .08, lp: 1400, bus: b, echo: .4 }); } /* рога */
  if (hot && s === 0 && bar % 2 === 0) for (const m of [R + 24, R + 27, R + 31]) a.o({ at: t, w: 'sawtooth', f: M(m), d: dt * 22, a: .4, v: .034, lp: 1100, bus: b, echo: .25 });
  return dt;
}
function bossTheme(a, t, i, hot) {
  const b = a.mus, s = i % 16, bar = (i / 16 | 0), ch = [[38, 41, 45], [34, 38, 41], [36, 40, 43], [33, 37, 40]][bar >> 1 & 3], dt = hot ? .107 : .118;
  const drum = (v, f = 118) => { a.o({ at: t, f, f2: 40, d: .26, v, bus: b }); a.n({ at: t, type: 'lowpass', f: 700, d: .07, v: v * .35, bus: b }); };
  if ([0, 3, 6, 10, 12].includes(s)) drum(s === 0 ? .85 : .55); if (hot && [8, 14, 15].includes(s)) drum(.42, 150);
  if (s % 4 === 2) a.n({ at: t, type: 'highpass', f: 5200, d: .035, v: .05, bus: b }); if (hot && s % 8 === 4) { a.n({ at: t, f: 1500, d: .14, v: .22, bus: b, q: .6 }); }
  if (s % 2 === 0) { const m = ch[0] + [0, 0, 12, 0, 7, 0, 3, hot ? 13 : 5][s / 2]; for (const d of [-7, 7]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: .17, v: .13, lp: hot ? 900 : 620, bus: b }); }
  if (s === 0 && bar % 2 === 0) for (const m of ch) for (const d of [-9, 8]) a.o({ at: t, w: 'sawtooth', f: M(m + 24), det: d, d: dt * 30, a: .5, v: .035, lp: 1050, bus: b, echo: .2 });
  if (bar >= 4 || hot) { const L = [[0, 62], [6, 65], [12, 64], [16, 62], [22, 57], [28, 60], [32, 61], [38, 64], [44, 69], [48, 67], [54, 65], [60, 64]], k = i % 64, n = L.find(q => q[0] === k); if (n) for (const d of [-6, 6]) a.o({ at: t, w: 'sawtooth', f: M(n[1] - (hot ? 0 : 12)), det: d, d: dt * 6, a: .06, v: .07, lp: 1300, bus: b, echo: .35 }); }
  return dt;
}
