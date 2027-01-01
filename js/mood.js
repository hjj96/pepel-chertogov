'use strict';
/* Глаза говорят. У всех в игре они одинаковые: светлый квадрат в тёмной глазнице. Меняется форма света, взгляд, веки и бровь — этого хватает, чтобы понять, что на душе.
   Маска 4×4 для ближнего к виску глаза, второй — зеркально: O свет, # темнота глазницы, L веко, l ресницы, d гаснущий свет, h жар, . как было.
   Строки идут снизу вверх от нижнего края глазницы: первая строка маски — бровь над глазницей */
const MOODS = {
  calm:  { l: ['....', '####', '#OO#', '#OO#'] },
  /* собран: щит поднят, враг рядом */
  keen:  { l: ['....', '####', 'OOO#', '####'], body: { ln: 1.4, hy: .6, hdx: .5, nod: 3 } },
  /* злость: брови сошлись */
  mad:   { body: { ln: 2, hy: 1, hdx: 1, hdy: .4, nod: 5 }, l: ['##..', '####', '#O##', '#OO#'], mouth: 'grit' },
  /* ярость: сила руны, заряженный удар */
  fury:  { body: { ln: 3, hy: 1.6, hdx: 1.4, hdy: .4, nod: 4 }, l: ['##..', '#h##', '#hh#', '#hhh'], mouth: 'grit', glow: 1 },
  /* удивился */
  wow:   { body: { ln: -2, hx: -.6, hdy: -1, hdx: -.4, nod: -5 }, l: ['####', '#OO#', '#OO#', '#OO#'], mouth: 'o' },
  /* испугался: глаза на пол-лица, зрачок мечется */
  fear:  { body: { ln: -3, hx: -2, hy: 1.6, hdx: -1.2, hdy: .8, nod: 2 }, l: ['####', 'OOOO', 'OP#O', 'OOOO'], mouth: 'o', shake: 1 },
  /* больно: зажмурился */
  pain:  { body: { ln: 4, hy: 1.4, hdx: .6, hdy: 1.4, nod: 14 }, l: ['....', '#O##', '##O#', '#O##'], mouth: 'grit' },
  /* грусть и жалость */
  sad:   { body: { ln: 1, hdy: 1, hdx: .4, nod: 10 }, l: ['..##', '####', '##O#', '#OO#'], mouth: 'frown' },
  /* выдохся: веки тяжёлые */
  tired: { body: { ln: 5, hy: 1.8, hdx: 1, hdy: 1.8, nod: 9 }, l: ['....', 'LLLL', '####', '#OO#'], mouth: 'pant' },
  /* радость */
  glad:  { body: { ln: -1, hdy: -.6, nod: -5 }, l: ['....', '#OO#', 'O##O', '####'], mouth: 'smile' },
  /* нашёл что-то ценное */
  star:  { body: { ln: 2, hdx: .8, nod: 6 }, l: ['.##.', '#OO#', 'OOOO', '#OO#'], mouth: 'smile', glint: 1 },
  /* не верит: одна бровь вверх */
  doubt: { body: { ln: -1, hdx: -.6, nod: -3 }, l: ['....', '####', 'OOO#', '####'], r: ['####', '#OO#', '#OO#', '####'] },
  /* Одна бровь взлетела выше другой, край рта дёрнулся. */
  scorn: { l: ['..##', '####', 'OOO#', '####'], r: ['##..', '#OO#', '#OO#', '####'], mouth: 'smirk' },
  /* Щурится поверх щита, стиснул зубы. */
  grim:  { l: ['#...', '##LL', '#OO#', '####'], mouth: 'grit' },
  /* Смотрит под ноги. Огонь ушёл под нижнее веко. */
  grief: { l: ['..##', '####', 'LL##', '#dO#'], mouth: 'frown' },
  /* подмигнул */
  wink:  { l: ['....', '....', 'llll', '....'], r: ['....', '####', '#OO#', '#OO#'], mouth: 'smile', skin: 'l' },
  /* оглушён */
  dizzy: { l: ['....', '#OO#', '#O##', '####'], r: ['....', '####', '##O#', '#OO#'], mouth: 'o' },
  /* закрыты: моргнул, спит, молчит */
  shut:  { l: ['....', '....', 'llll', '....'], skin: 'lr' },
  /* почти погас */
  dim:   { l: ['....', '####', '####', '#dd#'] },
};
/* у живых людей глазниц нет: белок лежит прямо на коже, а чувство рисует бровь */
const SOFTMOOD = {
  scorn: { l: ['....', '....', '.ll.', '.OO.'], r: ['.ll.', '.OO.', '.OO.', '....'] },
  grim: { l: ['....', '.l..', '..l.', '.OO.'] },
  grief: { l: ['....', '..l.', '.LL.', '.dO.'] },
  calm: { l: ['....', '....', '.OO.', '.OO.'] }, keen: { l: ['....', '....', '.ll.', '.OO.'] }, mad: { l: ['....', '.l..', '.Ol.', '.OO.'] }, fury: { l: ['....', '.l..', '.Ol.', '.OO.'] }, wow: { l: ['.ll.', '.OO.', '.OO.', '.OO.'] },
  fear: { l: ['..l.', '.OO.', '.lO.', '.OO.'] }, pain: { l: ['....', '.l..', '..l.', '.l..'] }, sad: { l: ['....', '..l.', '.lO.', '.OO.'] }, tired: { l: ['....', '....', '.LL.', '.OO.'] }, glad: { l: ['....', '....', '.OO.', '.ll.'] },
  star: { l: ['....', '.OO.', 'OOOO', '.OO.'] }, doubt: { l: ['....', '....', '.ll.', '.OO.'], r: ['.ll.', '....', '.OO.', '.OO.'] }, wink: { l: ['....', '....', '.ll.', '....'], r: ['....', '....', '.OO.', '.OO.'] }, dizzy: { l: ['....', '....', '.Ol.', '.lO.'] }, shut: { l: ['....', '....', '.ll.', '....'] }, dim: { l: ['....', '....', '.LL.', '.OO.'] },
};
/* рот у героя — тёмная черта 4 точки. Улыбка и оскал — в одну-две точки, больше не нужно */
const MOUTHS = { smirk: ['...k', 'kkk.'], grit: ['kwwk'], smile: ['k..k', '.kk.'], frown: ['.kk.', 'k..k'], o: ['.kk.', '.kk.'], pant: ['kkkk', '.rr.'] };
/* у кого ярость не рыжая */
const HOTEYE = { runeking: hex('#f2dcff'), rking: hex('#f2dcff'), mkHelm: hex('#e6c8ff'), mkBand: hex('#e6c8ff'), mkMaid: hex('#e6c8ff'), mkOld: hex('#e6c8ff'), mkHood: hex('#e6c8ff'), mkHus: hex('#e6c8ff'), ashen: hex('#ffe9a0') };
/* face — строка «настроение,взгляд вбок,взгляд вверх» */
function moodFace(b, name, mark, face, hot) {
  const [m, gx, gy] = face.split(','), M = MOODS[m] || MOODS.calm, F = faceOf(name), K = HEADPAL.k, own = LIDS[name], H0 = F.bare, X = +gx || 0, Y = +gy || 0, out = [], duo = F.eyes.length > 2 ? F.eyes.filter(e => e.w === 2 && e.h === 2) : F.eyes; if (!hot) hot = HOTEYE[name];
  F.eyes.forEach((e, n) => { const i = duo.indexOf(e); if (i < 0) { out.push(...mark(e.x, e.y)); return; } /* тлеющие трещины и руны — не глаза */
    const right = i % 2 === 1, soft = e.soft && !own, S = soft ? SOFTMOOD[m] || SOFTMOOD.calm : M, rows = right && S.r || S.l, flip = right && !S.r, skin = soft || M.skin && M.skin.includes(right ? 'r' : 'l'); if (e.m > 1) { out.push(...mark(e.x, e.y)); return; }
    const flesh = H0.get(e.x, e.y + 1) || H0.get(e.x - 3, e.y) || K, lid = own || [mix(flesh, K, .24), mix(flesh, K, .62)], put = (u, v, c) => { const [x, y] = mark(e.x + u, e.y + v); b.set(x, y, c); };
    /* глазница целиком: если глаз закрыт, на её месте кожа */
    for (const [u, v] of e.hole) put(u, v, skin ? F.bare.get(e.x + u, e.y + v) || lid[0] : K);
    let lit = false; for (let j = 0; j < 4; j++) for (let q = 0; q < 4; q++) { let c = rows[j][flip ? 3 - q : q]; if (c === '.') continue; let u = q - 2, v = j - 3; const light = c === 'O' || c === 'h' || c === 'd'; if (light && (X || Y) && (m === 'calm' || m === 'keen' || m === 'wow' || m === 'doubt')) { u = clamp(u + X, -2, 1); v = clamp(v + Y, -3, 0); } if (!light && c === '#' && (X || Y)) continue; lit = lit || light;
      put(u, v, c === 'O' ? e.c : c === 'h' ? hot || BLAZE[3] : c === 'd' ? mix(e.c, K, .62) : c === 'L' ? lid[0] : c === 'l' ? lid[1] : c === 'P' ? K : K); }
    if (soft) lit = true; else if ((X || Y) && !skin) { for (let j = 0; j < 4; j++) for (let q = 0; q < 4; q++) if (rows[j][flip ? 3 - q : q] === '#' && !(j === 0 && !Y)) { const [x, y] = mark(e.x + q - 2, e.y + j - 3); if (!LIT.has(b.get(x, y))) b.set(x, y, K); } }
    if (lit) out.push(...mark(e.x, e.y));
  });
  /* рот: ищем тёмную черту в три точки и длиннее — у черепов её нет, у них улыбка своя */
  const T = MOUTH[name], R = M.mouth && MOUTHS[M.mouth]; if (T && R && !T[3]) {
    const my = T[0], H = F.bare; let x0 = -1, n = 0; for (let x = T[1] - 1; x <= T[2] + 1; x++) if (H.get(x, my) === K) { if (x0 < 0) x0 = x; n++; } else if (x0 >= 0) break;
    if (n >= 3) { const dy = M.mouth === 'smile' || M.mouth === 'smirk' ? -1 : 0, set = (x, y, c) => { const [X, Y] = mark(x, y); b.set(X, Y, c); }; for (let q = 0; q < n; q++) set(x0 + q, my, H.get(x0 - 1, my)); R.forEach((r, j) => { for (let q = 0; q < 4; q++) { const c = r[q]; if (c !== '.') set(x0 + q + (n > 4 ? 1 : 0), my + j + dy, c === 'k' ? K : c === 'w' ? hex('#efe6d2') : hex('#a8433a')); } }); }
  }
  return out;
}

/* поза тела подпевает глазам: прибавка к любой позе, приходит и уходит плавно */
function moodBody(o, p, m, dt, K = 1) {
  const B = (MOODS[m] || MOODS.calm).body || {}, L = o.feel || (o.feel = {}), k = 1 - Math.exp(-9 * dt); for (const n of ['ln', 'hx', 'hy', 'hdx', 'hdy', 'nod']) { const to = (B[n] || 0) * (n === 'nod' || n[1] === 'd' ? .3 + .7 * K : K); L[n] = (L[n] || 0) + (to - (L[n] || 0)) * k; p[n] = (p[n] || 0) + L[n]; } return p;
}
/* герой: P.mood — настроение из сцены, P.gaze — куда смотрит; без сцены то же самое подсказывают чувства (feel.js): P.felt, P.look, а P.feltK — насколько им подпевает тело. Перемена всегда идёт через миг закрытых глаз, как у людей */
function heroMood(p) {
  const dt = clamp(G.ft - (P.moodT ?? G.ft), 0, .05); P.moodT = G.ft; const K = P.mood ? 1 : P.feltK ?? 1, want = P.mood || P.felt || 'calm'; if (want !== (P.moodNow || 'calm')) { if (P.moodWas !== want) { P.moodWas = want; P.lidT = G.ft; } if (G.ft - P.lidT > .05) P.moodNow = want; } const now = P.moodNow || 'calm', M = MOODS[now] || MOODS.calm;
  const u = G.ft - (P.lidT ?? -9), shut = u >= 0 && u < .09 || !['pain', 'glad', 'fear', 'wow', 'dizzy', 'star'].includes(now) && (G.ft + .7) % 3.7 < .1; let [x, y] = (P.mood ? P.gaze : P.look) || [0, 0]; if (M.shake && !G.calm) x = Math.sin(G.ft * 31) > 0 ? 1 : 0;
  if (P.mood || now !== 'calm' || x || y || u < .09) p.face = shut ? 'shut' : now + (x || y ? ',' + x + ',' + y : ''); moodBody(P, p, now, dt, K); if (now === 'tired' || now === 'fear') { const b = Math.sin(G.ft * (now === 'fear' ? 38 : 7.4)) * K; if (now === 'tired') { p.ln += b * .8; p.sy = (p.sy || 0) + b * .8; p.hdy += b * .5; } else p.hx += b * .18; }
}
