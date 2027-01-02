'use strict';
/* Песня Сурта: Моцарт, Реквием, «Dies irae» (KV 626), такт в такт по партитуре: хор на четыре голоса, скрипки, басы, литавры с трубами.
   Хор поёт слогами: каждый аккорд идёт сквозь окошки своей гласной — «и», «е», «а», «о», «у». Там, где хор молчит, бьёт молот по наковальне.
   Первая половина боя — до сорокового такта. Вторая начинается с тяжёлой трели басов «Quantus tremor est futurus» и идёт до последнего аккорда.
   Чем меньше у него жизни, тем скорее идёт месса */
{
  /* Знак — шестнадцатая доля, шестнадцать знаков — такт. Буква — высота: 0 — ми большой октавы, дальше по полутонам (0–9, A–Z, a–z). Точка — нота тянется, минус — тишина */
  const SCORE = {
    /* скрипки */
    V: `
      kfffffffkfffffff m.f...f...f...f. kfffffffkfffffff n.f...f...f.k.k. j...kfknr.r...r. ....nknrw.w...w. ..ppnnwwmmvvwwnn n..mm.r.f.f...f. ..ffgghhiijjkkmm niiiiiiiniiiiiii
      nnnnbbbbffffiiii liiiiiiikiiiiiii pkkkkkkkpkkkkkkk hhhhddddhhhhkkkk nkkkkkkkmkkkkkkk rmmmmmmmqmmmmmmm rmmmmmmmnkkkkkkk kkhhiirrhhrrhhqq ffuurrppnnmmlloo mmkkttrrqqnnmmkk
      iirrnnkkiirrhhqq riiiiiiiriiiiiii t.h...h...h...h. thhhhhhhthhhhhhh u.i...i...f.f.f. n...mfimr.m...m. ....rmruy.y...y. wwkkiiuussggffrr r..qq.m...a...m. nnqqnnkkhhddbbYY
      idddddddiddddddd liiiiiiidiiiiiii i.i.j.j...j...j. jdddddddjddddddd mjjjjjjjfjjjjjjj j.j.k.k...k...k. lgggggggoiiiiiii pkkkkkkkniiiiiii lgggggggkhhhhhhh kfffjfffT.....T.
      SSTTSSTTSSTTSSTT U...T...aaffjjmm nneeffmmaaffjjmm nneeffmmT.....T. SSTTSSTTSSTTSSTT U...T...ffjjmmrr qqhhffrrffjjmmrr qqhhffrrT.....T. SSTTSSTTSSTTSSTT U.ddggkkp.p...p.
      ooppooppooppoopp pmpmjfjmr.r...r. ..r...r...r...r. ....jfjmr.r...r. ..r...r...r...r. ..r...rrnnkknnrr wwrrnnkkwwrrnnkk wwrrnnkkwwrrnnkk wwssnnkkwwssppmm vvppnnwwmmwwmmvv
      wwrrnnkkwwrrnnkk wwssnnkkwwssnnkk xxssppllssppllkk jjppnnwwmmwwffvv w.nnkkiiggffeehh ffppmmkkjjssrrpp nnwwssppnnwwmmvv w...Y...--------`,
    /* сопрано */
    S: `
      k.......f....... m...f...-------- m.......f....... n...k...----k.k. j...k...----k.k. m...n...k.....k. p...n...m...k... k...j...-------- ---------------- n...........i...
      f...b...f...i... l.......k....... p...........k... h...d...h...k... n.......m....... m.......m....... m.......k....... k...i...h....... f...------------ ----------------
      ---------------- m.......m....... m...h...-------- m.......m....... m...i...----f.f. n...m...----f.f. k...i...m.....m. k...i...g...f... f...e...-------- ----------------
      i...........p... l...i...d...i... i...j...j....... j...........p... m...j...f...j... j...k...k....... l.......o....... p.......n....... l.......k....... k...j...--------
      ---------------- --------f.....f. e...f...f.....f. e...f...-------- ---------------- --------m.....m. n...m...m.....m. n...m...-------- ---------------- --------p.....p.
      o.p.o.p.o.p.o.p. p...j...----j.j. k...j...k...j... k...j...----k.k. p...n...p...n... p...n...-------- ----k.......k... n...k...-------- --------p.....p. p...n...m.......
      k...k.......k... n...k...-------- --------p.....p. p...n...m....... k...------------ ---------------- ---------------- ----------------`,
    /* альты */
    A: `
      f.......f....... f...f...-------- f.......f....... f...f...----f.f. d...f...----f.f. f...f...----f.f. d...f...g...f... f...f...-------- ---------------- f...........f...
      b...W...b...f... i.......f....... Y...........d... Y...Y...d...h... k.......h....... f.......e....... f...i.......h.f. e...f...f...e... f...------------ ----------------
      ---------------- i.......i....... h...h...-------- h.......h....... f...f...----f.f. f...f...----f.f. e...f...----a.a. f...d...b...a... a...a...-------- ----------------
      d...........d... d...d...d...d... d.......d....... d...........a... d...d...a...f... f.......f....... g.......i.....f. d.......f....... g.......h....... f...f...--------
      ---------------- --------a.....a. b...a...a.....a. b...a...-------- ---------------- --------f.....f. e...f...f.....f. e...f...-------- ---------------- --------d.....d.
      f.g.f.g.f.g.f.g. a...f...----f.f. f...f...f...f... f...f...----f.f. f...f...f...f... f...f...-------- ----b.......b... f...b...-------- --------g.....g. f...f...f.......
      f...b.......b... k...g...-------- --------g.....g. f...f...f....... f...------------ ---------------- ---------------- ----------------`,
    /* тенора */
    T: `
      b.......b....... d...d...-------- d.......d....... b...b...----b.b. a...Y...----T.T. a...Y...----b.b. Y...Y...X...b... b...a...-------- ---------------- W...........P...
      b...........W... T...Q...T...W... W.......V....... d...........Y... V...S...V...Y... W.....T.Y.....V. a...T...----b.b. a...a...a....... a...------------ ----------------
      ---------------- a.......a....... Y...Y...-------- Y.......Y....... W...W...----W.W. Y...a...----a.a. a...a...----W.V. T...W...Y...W... W...V...-------- ----------------
      Z...........Z... Z...Z...Z...Z... Z...a...a....... a...........X... X...a...X...a... a...b...b....... Z.......Z....... Y.......W....... U.......b....... b...a...--------
      ---------------- --------X.....X. Y...X...X.....X. Y...X...-------- ---------------- --------X.....X. Y...X...X.....X. Y...X...-------- ---------------- --------Y.....Y.
      Z.Y.Z.Y.Z.Y.Z.Y. X...a...----a.a. b...a...b...a... b...a...----b.b. a...Y...a...Y... a...Y...-------- ---------------- ----Y.......Y... b...Y...Y.....Y. X...Y...Y...X...
      Y...------------ ----Y.......Y... d...Z...Z.....Y. X...Y...Y...X... Y...------------ ---------------- ---------------- ----------------`,
    /* басы */
    B: `
      Y.......Y....... Y...Y...-------- X.......X....... Y...Y...----M.M. O...P...----P.P. L...M...----Y.W. U...T...R...M... T...T...-------- ---------------- P...........P...
      P...P...P...P... Q.......Q....... R...........R... R...R...R...R... S.......S....... T.......V....... W.......Y....... a...T...O....... T...------------ ----------------
      ---------------- T.......T....... T...T...-------- S.......S....... T...T...----T.T. Y...W...----W.W. V...T...----T.R. P...O...M...T... O...O...-------- ----------------
      W...........W... W...W...W...W... W...U...U....... U...........U... U...T...T...R... R...P...P....... R.......T....... U.......T....... R.......S....... T...T...T.....T.
      S.T.S.T.S.T.S.T. U...T...-------- ---------------- --------T.....T. S.T.S.T.S.T.S.T. U...T...-------- ---------------- --------T.....T. S.T.S.T.S.T.S.T. U...I...U.....U.
      W.U.W.U.W.U.W.U. T...T...----T.T. Y...T...Y...T... Y...T...----Y.Y. X...Y...X...Y... X...Y...-------- ---------------- ----P.......P... Y...U...R...O... T...M...T.......
      M...------------ ----U.......U... U...R...R...R... T...Y...T....... M...------------ ---------------- ---------------- ----------------`,
    /* виолончели и орган */
    O: `
      M.P.T.Y.M.P.T.Y. M.Y...Y...Y...Y. L.O.T.X.L.O.T.X. M.Y...Y...Y...M. O...P...----P... L...M...--M.Y.W. U.I.H.T.R.F.M.Y. T.H.T.T.T.T.T.T. T.T.U.V.W.T.U.R. P.P.P.P.P.P.P.P.
      P.P.P.P.P.P.P.P. Q.E.H.K.Q.W.T.Q. R.R.R.R.R.R.R.R. R.R.R.R.R.R.R.R. S.G.J.M.S.Y.V.R. H.K.O.T.J.M.S.V. K.O.T.W.M.P.V.Y. a.O.T.W.a.a.O.O. T...------W.V.T. S.b.Y.W.V.T.S.V.
      T.K.M.P.O.M.O.C. H.K.O.T.H.K.O.T. H.T...T...T...T. G.J.O.S.G.J.O.S. H.T...T...T...T. Y...W...----W... V...T...--H.T.R. P.b.a.O.M.Y.T.H. O.a.O.O.O.O.O.O. M.M.M.M.R.R.R.R.
      K.N.R.W.K.N.R.W. K.W.W.W.W.W.W.W. W.W.U.U.U.U.R.O. I.O.R.U.I.O.R.U. U.U.T.T.T.T.R.R. R.R.P.P.P.M.H.D. F.I.N.R.H.K.Q.T. I.M.R.U.H.K.P.T. F.I.N.R.G.J.M.S. T...H...T.....T.
      S.T.S.T.S.T.S.T. U...T...X.....X. Y...X...X.....X. Y...X...T.....T. S.T.S.T.S.T.S.T. U...T...X.....X. Y...X...X.....X. Y...X...T.....T. S.T.S.T.S.T.S.T. U.I.U.U.U.U.U.U.
      W.U.W.U.W.U.W.U. T...H...----T.T. Y.M.H.T.Y.M.H.T. Y.M.T...----Y.M. L.X.Y.M.L.X.Y.M. L.X.Y.T.P.M.P.T. M.P.T.Y.M.P.T.Y. D.H.M.P.D.H.M.P. I.M.P.U.C.F.I.O. H.T.M.P.T.R.T.H.
      M.P.T.Y.M.P.T.Y. I.M.P.U.I.M.P.U. F.I.N.R.F.I.N.R. H.T.M.P.T.R.T.H. M...--T.Y.b.a.Y. X.U.R.P.O.M.L.O. M.P.R.U.T.R.T.H. M...------------`,
    /* литавры и трубы */
    K: `
      M...----M...---- ----M.M.M.M.M.M. H...----H...---- ----M.M.M.M.M.M. ----M.M.M...---- ----M.M.M...---- M.M.M.M.H...M... H.HHH.H.H.H.H.H. H...------------ ----------------
      ---------------- --------M.M.M.M. M...------------ ---------------- ---------------- H...----M...---- H...----M...---- ---------------- H...------------ ----------------
      ---------------- H...----H...---- H.HHH.H.H.H.H.H. H...------------ H.HHH.H.H.H.H.H. M...H.H.H...---- ----H.H.H...---- ---------------- ---------------- ----------------
      ---------------- ---------------- ---------------- ---------------- ---------------- ---------------- ---------------- ---------------- ---------------- H.HHH.H.H...----
      ---------------- ---------------- ---------------- --------H...---- ---------------- ---------------- ---------------- --------H...---- ---------------- --------M.MMM.M.
      ---------------- H.HHH.H.H.H.H.H. M...H...M...H... M...H.H.H...M... H...M...H...M... H...M...-------- M...------------ M...------------ M...------------ H...M.M.H...H.H.
      M...------------ M...------------ ---------------- H...M.M.H...H.H. M...------------ ---------------- M...----H...H.H. M...------------`,
    /* слоги: заглавная — с согласной в начале */
    W: `
      i.......e....... i...e........... i.......e....... i...a.......O.e. E...u.......i.a. i...a...E.....E. a...i...U...I... i...a........... ................ A...........U...
      E...o...e...u... U.......u....... A...........o... u...e...e...e... U.......u....... U.......A....... I.......E....... i...U...U....... u............... ................
      ................ i.......e....... i...e........... i.......e....... i...a.......O.e. E...u.......i.a. i...a...E.....E. a...i...U...I... i...a........... ................
      A...........U... E...o...e...u... U.......u....... A...........o... u...e...e...e... U.......u....... U.......A....... I.......E....... i.......U....... U...u...A.....U.
      E...o...e...u... U...u...i.....e. i...e...i.....e. i...a...A.....U. E...o...e...u... U...u...i.....e. i...e...i.....e. i...a...A.....U. E...o...e...u... U...u...A.....o.
      u...e...e...e... U...u.......U.A. I...E...i...U... U...u.......U.A. I...E...i...U... U...u........... ....U.......A... I...E.......A... ........I.....E. i...U...U.......
      u...U.......A... I...E.......A... ........I.....E. i...U...U....... u............... ................ ................ ................`
  };
  const AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', P = {}; for (const k in SCORE) P[k] = SCORE[k].replace(/\s+/g, '');
  const BARS = P.V.length / 16, HALF = 39 * 16 + 8, at = (k, i) => { const c = P[k][i]; return c === '.' || c === '-' ? 0 : 28 + AB.indexOf(c); }, long = (k, i) => { let n = 1; while (P[k][i + n] === '.') n++; return n; };
  /* гласная: [частота, добротность, сила] трёх окошек и доля «груди» */
  const VOW = { i: [[310, 4, 1], [2150, 8, .5], [2950, 8, .3], .5], e: [[480, 4, 1], [1800, 8, .55], [2650, 8, .28], .45], a: [[740, 4, 1], [1180, 6, .8], [2700, 8, .24], .4], o: [[470, 4, 1], [860, 6, .7], [2600, 8, .12], .55], u: [[340, 4, 1], [720, 6, .45], [2500, 8, .07], .75] };
  /* аккорд хора: по две чуть расстроенные пилы на голос, общая дрожь, вдох и выдох */
  function sing(a, t, d, notes, vow, v, o = {}) {
    const c = a.ctx, [f1, f2, f3, low] = VOW[vow], out = a.out({ bus: a.mus, echo: o.echo ?? .3 }), sum = c.createGain(), lfo = c.createOscillator(), dep = c.createGain(), end = t + d + .16, k = v / Math.sqrt(notes.length);
    sum.gain.value = 1; lfo.frequency.value = 5.1 + Math.random() * .7; dep.gain.value = o.shake ?? 9; lfo.connect(dep); lfo.start(t); lfo.stop(end);
    for (const [f, q, s] of [f1, f2, f3]) { const b = c.createBiquadFilter(), w = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; w.gain.value = s; sum.connect(b); b.connect(w); w.connect(out); }
    { const b = c.createBiquadFilter(), w = c.createGain(); b.type = 'lowpass'; b.frequency.value = 760; w.gain.value = low * .5; sum.connect(b); b.connect(w); w.connect(out); }
    for (const n of notes) for (const e of [-8, 7]) { const s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.value = M(n); s.detune.value = e + Math.random() * 4 - 2; dep.connect(s.detune); s.connect(sum); s.start(t); s.stop(end); }
    const g = out.gain, up = o.up ?? .028; g.setValueAtTime(.0001, t); g.linearRampToValueAtTime(k, t + up); g.linearRampToValueAtTime(k * (o.hold ?? .7), t + Math.max(up + .02, Math.min(.2, d * .6))); g.setValueAtTime(k * (o.hold ?? .7), t + Math.max(up + .03, d - .03)); g.linearRampToValueAtTime(.0001, t + d + .12);
  }
  const anvil = (a, t, v) => { for (const [f, d, s] of [[880, .42, 1], [2121, .3, .6], [3573, .16, .34]]) a.o({ at: t, w: f < 900 ? 'triangle' : 'sine', f, d, a: .001, v: v * s, bus: a.mus, echo: .34 }); a.n({ at: t, type: 'bandpass', f: 5200, q: .9, d: .03, v: v * .9, bus: a.mus }); };
  let tune = null;
  MUSIC.requiem = (a, t, i) => {
    const b = a.mus, f = G.foes.find(q => q.saga === 'surt'), low = f ? clamp(1 - f.hp / f.hpMax, 0, 1) : 0, second = !!(f && f.phase >= 2);
    if (!i || !tune) tune = { n: 0, dt: .106, second: false, vow: 'u' }; const q = tune; if (second && !q.second) { q.second = true; q.n = HALF; }
    q.dt += (lerp(.108, .089, low) - q.dt) * .04; const n = q.n, k = n % 16, bar = n / 16 | 0, dt = q.dt, grow = .84 + .34 * low; q.n = q.second ? (n + 1) % (BARS * 16) : (n + 1) % (40 * 16);
    /* хор */
    const w = P.W[n], hard = w >= 'A' && w <= 'Z'; if (w !== '.') q.vow = w.toLowerCase(); const by = new Map(); for (const p of 'SATB') { const y = at(p, n); if (y) { const l = long(p, n); by.has(l) ? by.get(l).push(y) : by.set(l, [y]); } }
    for (const [l, notes] of by) sing(a, t, dt * l * (l > 2 ? .9 : .8), notes, q.vow, .115 * grow * (k % 8 ? .9 : 1)); if (hard && by.size) a.n({ at: t, type: 'bandpass', f: 5600, q: 1.1, d: .06, a: .008, v: .045 * grow, bus: b, echo: .2 });
    /* скрипки */
    const y = at('V', n); if (y) { const l = long('V', n), same = n && at('V', n - 1) === y, acc = !same && (k % 4 === 0 || l > 1), d = l > 1 ? dt * l * .9 : dt * (acc ? 1.5 : 1.15), v = (acc ? .112 : same ? .054 : .08) * grow;
      a.o({ at: t, w: 'triangle', f: M(y), d, a: .002, v, bus: b, echo: acc ? .12 : 0 }); a.o({ at: t, w: 'sawtooth', f: M(y), det: k & 1 ? 5 : -5, d: d * .8, a: .003, v: v * .4, lp: 1500 + 1500 * low + (acc ? 600 : 0), bus: b }); }
    /* виолончели и орган */
    const z = at('O', n); if (z) { const l = long('O', n), acc = k % 8 === 0 ? 1.25 : k % 4 === 0 ? 1.05 : .85; a.o({ at: t, w: 'triangle', f: M(z), d: dt * l * 1.1, a: .004, v: .118 * acc * grow, bus: b }); a.o({ at: t, w: 'sawtooth', f: M(z), d: dt * l, a: .005, v: .045 * acc * grow, lp: 620 + 520 * low, bus: b }); if (k % 8 === 0) a.o({ at: t, f: M(z - 12), d: dt * 6, a: .01, v: .1 * grow, bus: b }); }
    /* литавры, с ними трубы */
    const h = at('K', n); if (h) { const s = k % 4 === 0 ? 1 : .62; a.o({ at: t, f: M(h) * 1.06, f2: M(h) * .97, ft: .05, d: .34, a: .002, v: .16 * s * grow, bus: b }); a.o({ at: t, f: M(h - 12) * 1.3, f2: M(h - 12), ft: .06, d: .3, a: .002, v: .17 * s * grow, bus: b }); a.n({ at: t, type: 'lowpass', f: 420, d: .05, v: .1 * s * grow, bus: b }); for (const e of [12, 24]) a.o({ at: t, w: 'sawtooth', f: M(h + e), d: dt * 1.7, a: .006, v: .026 * s * grow, lp: 1700, bus: b, echo: .16 }); }
    /* молот: в каждую паузу хора; под трель басов — только на сильную долю */
    if (k % 4 === 0 && P.S[n] === '-') { const alone = P.B[n] === '-' && P.T[n] === '-', bare = !/[^.-]/.test(P.S.slice(bar * 16, bar * 16 + 16) + P.B.slice(bar * 16, bar * 16 + 16)); if (k % 8 === 0 || alone && !bare) anvil(a, t, (k % 8 ? .06 : alone ? .085 : .07) * grow); }
    return dt;
  };
  /* последний аккорд: он на колене, хор выдыхает */
  globalThis.requiemAmen = () => { if (!AU.ctx || !AU.on || AU.ctx.state !== 'running') return; const t = AU.ctx.currentTime + .05; sing(AU, t, 3, [38, 45, 50, 57, 62, 65], 'a', .15, { up: .2, hold: .5, echo: .5, shake: 7 }); AU.o({ at: t, f: M(26), d: 3, a: .1, v: .2, bus: AU.mus }); };
}
