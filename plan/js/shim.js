'use strict';
/* На странице нет ни кабана, ни озёрного змея, а их краски и поворот тела нужны змею бури. */
const SJ = {}; SJ.g = vmat(ramp('#21140a #472c11 #78511f #a87c33 #d1aa52 #f1d68c #fff5c8')); 
function wyLevel(W, k) {
  const P = W.P, n = P.length, t = new Float32Array(n), q = new Float32Array(n); for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 3)], b = P[Math.min(n - 1, i + 3)], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; t[i] = (a[0] - b[0]) / l; }
  for (let i = 0; i < n; i++) { let s = 0, m = 0; for (let j = -5; j < 6; j++) if (t[i + j] !== undefined) { s += t[i + j]; m++; } q[i] = -Math.PI * smooth(clamp(-s / m * 1.2 - .06, 0, 1)); }
  return u => { const s = clamp(u * k, 0, W.len - .01), S = W.S; let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = lo + hi >> 1; if (S[m] <= s) lo = m; else hi = m; } return lerp(q[lo], q[hi], (s - S[lo]) / (S[hi] - S[lo] || 1)); };
}
const BLAZE = ramp('#6e160a #c23a10 #f5821f #ffc24a #fff1b8');
