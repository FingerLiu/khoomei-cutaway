/* ===== acoustic core: 1-D tube vocal tract, frequency domain ===== */
const C = 35000, RHO = 0.00114, N = 88, DX = 0.2, LEN = N * DX;
const bump = (x, c, w, h = 0) => { const d = Math.max(0, Math.abs(x - c) - h); return Math.exp(-((d / w) * (d / w))); };

function areaFn(p) {
  const a = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const x = (i + 0.5) * DX;
    let A = p.base * (1 + p.phar * bump(x, 4.2, 2.2)) * (1 + p.cav * bump(x, p.cavPos, p.cavW));
    let g = bump(x, p.cpPos, 1.3); A = A * (1 - g) + p.cpA * g;            // tongue root / uvula aperture
    const t = 1 / (1 + Math.exp(-(x - p.coPos) / 0.25)); A = A * (1 - t) + p.frontA * t; // front cavity
    g = bump(x, p.coPos, x < p.coPos ? 0.7 : 0.4, 0.3); A = A * (1 - g) + p.coA * g;   // tongue tip aperture; the blade rises gradually behind the tip
    if (x < 2.0) A = Math.min(A, p.epi);                                    // epilarynx tube
    a[i] = Math.max(0.02, A);
  }
  for (let i = N - 4; i < N; i++) a[i] = p.lip;
  return a;
}

const cmul = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
const cdiv = (x, y) => { const d = y[0] * y[0] + y[1] * y[1]; return [(x[0] * y[0] + x[1] * y[1]) / d, (x[1] * y[0] - x[0] * y[1]) / d]; };
const csqrt = z => { const m = Math.hypot(z[0], z[1]); return [Math.sqrt((m + z[0]) / 2), (z[1] < 0 ? -1 : 1) * Math.sqrt((m - z[0]) / 2)]; };
const WALL_A = 130 * Math.PI, WALL_B = (30 * Math.PI) ** 2, WALL_W0 = (406 * Math.PI) ** 2, VISC = 4;

/* Volume-velocity transfer lips/glottis at frequency f. Losses after Sondhi & Schroeter (1987),
   scaled with perimeter/area so narrow sections are lossier. wantP: also return |pressure| along the tract. */
function tract(a, f, wantP) {
  const w = 2 * Math.PI * f;
  const AL = a[N - 1], ka = w / C * Math.sqrt(AL / Math.PI);
  let P = [RHO * C / AL * (ka * ka / 2), RHO * C / AL * (8 * ka / (3 * Math.PI))], U = [1, 0];
  const Pp = wantP ? new Float64Array(N + 1) : null; if (Pp) Pp[N] = Math.hypot(P[0], P[1]);
  const al0 = csqrt([0, w * VISC]);
  const wl0 = cdiv([0, w * WALL_W0], [WALL_B - w * w, WALL_A * w]);
  for (let i = N - 1; i >= 0; i--) {
    const A = a[i], s = Math.min(14, Math.max(0.7, 1 / Math.sqrt(A / Math.PI)));
    const al = [al0[0] * s, al0[1] * s], den = [wl0[0] * s + al[0], wl0[1] * s + al[1] + w];
    const gam = csqrt(cdiv([al[0], al[1] + w], den)), sig = cmul(gam, den);
    const sr = sig[0] * DX / C, si = sig[1] * DX / C;
    const ch = [Math.cosh(sr) * Math.cos(si), Math.sinh(sr) * Math.sin(si)];
    const sh = [Math.sinh(sr) * Math.cos(si), Math.cosh(sr) * Math.sin(si)];
    const Z = RHO * C / A, B = cmul(gam, sh), Cc = cdiv(sh, gam);
    const p1 = cmul(ch, P), p2 = cmul(B, U), u1 = cmul(Cc, P), u2 = cmul(ch, U);
    P = [p1[0] + Z * p2[0], p1[1] + Z * p2[1]]; U = [u1[0] / Z + u2[0], u1[1] / Z + u2[1]];
    if (Pp) Pp[i] = Math.hypot(P[0], P[1]);
  }
  const um = Math.hypot(U[0], U[1]);
  return { mag: 1 / um, P: Pp };
}
const dB = x => 20 * Math.log10(Math.max(x, 1e-9));

/* ===== voice source: glottal flow over one base period ===== */
const SRC = {
  modal:    { per: 1, oq: 0.62, sk: 0.66, ab: 0.25, amp: [1] },
  pressed:  { per: 1, oq: 0.33, sk: 0.80, ab: 1.0,  amp: [1] },
  kargyraa: { per: 2, oq: 0.42, sk: 0.78, ab: 0.9,  amp: [1, 0.42] }
};
function pulse(t, oq, sk, ab) {       // t in [0,1): one vocal-fold cycle, returns flow 0..1; ab = abruptness of closure
  const tp = oq * sk;
  if (t < tp) return 0.5 * (1 - Math.cos(Math.PI * t / tp));
  if (t < oq) { const u = (t - tp) / (oq - tp); return ab * Math.cos(Math.PI / 2 * u) + (1 - ab) * 0.5 * (1 + Math.cos(Math.PI * u)); }
  return 0;
}
function flowAt(mode, tau) {          // tau in vocal-fold cycles
  const s = SRC[mode], c = Math.floor(tau) % s.per, t = tau - Math.floor(tau);
  return s.amp[c] * pulse(t, s.oq, s.sk, s.ab);
}
function sourceSpectrum(mode, K) {    // harmonic amplitudes of d(flow)/dt for partials 1..K of the base period
  const s = SRC[mode], M = 1024, out = new Float64Array(K + 1);
  const w = new Float64Array(M); for (let m = 0; m < M; m++) w[m] = flowAt(mode, m / M * s.per);
  for (let k = 1; k <= K; k++) {
    let re = 0, im = 0; const q = 2 * Math.PI * k / M;
    for (let m = 0; m < M; m++) { re += w[m] * Math.cos(q * m); im -= w[m] * Math.sin(q * m); }
    out[k] = Math.hypot(re, im) * 2 / M * k;
  }
  return out;
}

/* ===== focus tuner: co-adjust lips and tongue-root aperture for one target harmonic ===== */
function focusScore(p, ft, f0) {
  const a = areaFn(p), g = dB(tract(a, ft).mag);
  const n1 = Math.max(dB(tract(a, ft - f0).mag), dB(tract(a, ft + f0).mag));
  const n2 = Math.max(dB(tract(a, ft - 2 * f0).mag), dB(tract(a, ft + 2 * f0).mag));
  return (g - n1) + 0.5 * (g - n2) + 0.3 * g;
}
const LIP_R = [0.12, 3.4], CP_R = [0.18, 8];
function refine(p, ft, f0, lip, cpA, step, rounds) {
  let best = { lip, cpA, s: focusScore({ ...p, lip, cpA }, ft, f0) };
  for (let r = 0; r < rounds; r++) {
    const b0 = best;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      if (!i && !j) continue;
      const l = Math.min(LIP_R[1], Math.max(LIP_R[0], b0.lip * Math.exp(i * step)));
      const c = Math.min(CP_R[1], Math.max(CP_R[0], b0.cpA * Math.exp(j * step)));
      const s = focusScore({ ...p, lip: l, cpA: c }, ft, f0);
      if (s > best.s) best = { lip: l, cpA: c, s };
    }
    step /= 2.2;
  }
  return best;
}
