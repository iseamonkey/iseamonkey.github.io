// Palmer: the user's hand creature as a 32x32 dancer. 25 fps, 125 bpm, pose to pose.
(function (root) {
  const W = 32, FPS = 25, BEAT = 12, BEATS = 36, N = BEAT * BEATS, FLOOR = 29;
  const PAL = [null, '#26222e', // 1 outline
    '#f6f1ea', '#d5cbc8', '#a3969d', '#776b78', // 2-5 skin light, mid, shade, deep
    '#cf9a45', '#ea8a78', '#c8473d', // 6 knuckle ochre, 7 sore pink, 8 rim red
    '#ffffff', '#f47a2e', '#fbe9c6', '#7a2430', '#ffe98a', // 9 eye, 10 iris, 11 nail, 12 mouth, 13 spark
    '#8dbfca', '#73a5b2', '#5f8f9d', '#47707f',   // 14-17 blue paper: glow, base, floor, shadow
    '#ff9f86', '#f27a66', '#d95f55', '#a8413f',   // 18-21 coral
    '#ffd877', '#f5bd45', '#dd9c2c', '#a86f1c',   // 22-25 mustard
    '#b59cf0', '#9378dc', '#785ec2', '#543f94'];  // 26-29 violet
  const { sin, cos, PI, abs, round, floor, min, max, hypot, sqrt, ceil, exp } = Math, TAU = PI * 2;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, p) => a + (b - a) * p;
  const rnd = i => { const v = sin(i * 127.1 + 3.7) * 43758.5453; return v - floor(v); };

  // fingers run pinky, ring, middle, index. a = lean, k = curl
  const F = (a, k = [0, 0, 0, 0]) => ({ a0: a[0], a1: a[1], a2: a[2], a3: a[3], k0: k[0], k1: k[1], k2: k[2], k3: k[3] });
  const FAN = F([-.62, -.3, -.06, .16]), FIST = F([-.1, -.03, .03, .1], [1, 1, 1, 1]), WIDE = F([-.95, -.38, .1, .55]);
  const REST = { x: 0, c: 0, hop: 0, rot: 0, sq: 0, z: 1, py: 0, bend: 0, fb: -.35, ...FAN, tx: 5, ty: -5.5, flx: -3, fly: 0, frx: 3, fry: 0, air: 0,
    gx: 0, gy: 0, dx: 0, el: 1, er: 1, mouth: 0 };
  const K = [], key = (t, d, p, hit = 0) => K.push({ t, d, hit, pose: { ...REST, ...p } });

  // 1. Fist, then he wakes up a piece at a time
  const ASLEEP = { ...FIST, c: 3, sq: .22, el: 0, er: 0, tx: 1, ty: -6, flx: -3.4, frx: 3.4 };
  key(0, 1, ASLEEP);
  key(1, 3, { ...ASLEEP, er: 1.25, gx: -1 }, 1); key(1.5, 2, { ...ASLEEP, er: 1.1, el: 1.2, gx: 1 }, 1);
  [[0, 1, 1, 1], [0, 0, 1, 1], [0, 0, 0, 1], [0, 0, 0, 0]].forEach((k, i) => key(2 + i / 4, 2, { ...F([-.7, -.32, 0, .3], k), c: 2.4 - i * .7, sq: .12 - i * .05, gx: -1 + i * .6, gy: 1, tx: 1.5, ty: -6, mouth: 2 }));
  key(3.4, 4, { ...FIST, c: 3.4, sq: .24, er: 0, el: 0, tx: 2, ty: -6 });
  key(4, 3, { ...WIDE, c: -.6, sq: -.14, tx: 8, ty: 3, flx: -4.6, frx: 4.6, er: 1.3, el: 1.3, mouth: 3 }, 3);
  // 2. Finger roll: each finger strikes in turn while the hips answer
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? 1 : -1, t = 5 + i * .75;
    for (let j = 0; j < 2; j++) { const on = s < 0 ? [j === 0, j === 0, j === 1, j === 1] : [j === 1, j === 1, j === 0, j === 0];
      key(t + j * .375, 3, { ...F([-.62, -.3, 0, .3].map((a, q) => a + (on[q] ? .1 * s : 0)), on.map(o => o ? 0 : .62)), c: 1 + j * .7, sq: .06 * j, x: 1.6 * s, bend: -2.2 * s, tx: s > 0 ? 7 : 4, ty: s > 0 ? 3.5 : -5.5, gx: s, mouth: 1, flx: -3.4, frx: 3.4, fly: s > 0 && !j ? 1.4 : 0, fry: s < 0 && !j ? 1.4 : 0 }, j ? 0 : 1); }
  }
  // 3. Count himself in, index first
  key(8, 3, { ...FIST, c: 2.6, sq: .18, el: .5, er: .5, tx: 1, ty: -5 });
  [[1, 1, 1, 0], [1, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0]].forEach((k, i) => {
    const s = i % 2 ? 1 : -1, big = i === 3;
    key(9 + i * .75, 3, { ...F([-.8, -.36, -.12, .3], k), c: big ? -.4 : .4, sq: -.08, bend: 1.8 * s, x: -1.2 * s, rot: .1 * s, tx: big ? 8 : 5.4, ty: big ? 3 : -4.6, gx: .3, gy: 1, mouth: big ? 3 : 1, er: big ? 1.3 : 1.05, flx: -3.6, frx: 3.6 }, big ? 3 : 2);
    if (i < 3) key(9.4 + i * .75, 2, { ...F([-.6, -.3, -.1, .2], k.map((v, q) => v ? 1 : .35)), c: 1.8, sq: .12, bend: .4 * s, gx: .3, gy: 1, mouth: 1 });
  });
  // 4. Strut across, dead serious
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, x = [-2.5, -4, -2, .5, 2, 2.6][i], up = i % 2;
    key(12.5 + i * .5, 4, { ...F([-.62 - .16 * s, -.3 - .16 * s, -.06 - .16 * s, .2 - .16 * s]), x, c: .3, bend: 1.5 * s, rot: .13 * s, tx: up ? 6.5 : 2.6, ty: up ? -4.6 : -6.2, flx: x - (up ? 2.2 : 4.6), frx: x + (up ? 5.2 : 1.8), fly: up ? 0 : 1.8, fry: up ? 2.2 : 0, gx: i < 2 ? -1 : 1, dx: 0 }, 1); }
  // 5. Flip over and dance on his fingers
  key(16, 3, { x: 1.4, c: 3.2, sq: .22, ...F([-.8, -.5, -.3, -.1], [.3, .3, .3, .3]), tx: 5, ty: -6, flx: -1.8, frx: 4.4, gx: -1, mouth: 0 });
  const FLIP = { rot: -PI, air: 1, c: -4, fb: 0, ...F([-.42, -.14, .14, .42]), tx: 6, ty: 5, flx: -1, frx: 1, mouth: 2, er: 1.25, el: 1.2 };
  key(17, 9, FLIP, 3);
  for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1;
    key(17.75 + i * .4, 3, { ...FLIP, x: -.9 * s, c: -3.4, rot: -PI + .14 * s, flx: -1 + 2.4 * s, frx: 1 + 2.4 * s, ...F([-.42, -.14, .14, .42], s > 0 ? [.42, 0, .42, 0] : [0, .42, 0, .42]), mouth: 3, gx: s, er: 1.1, el: 1.1 }, 1); }
  key(20.3, 8, { rot: -TAU, c: 2.8, sq: .2, ...F([-1, -.6, -.2, .3], [.2, .2, .2, .2]), tx: 6.5, ty: 1, flx: -4.4, frx: 4.4, gy: -1, mouth: 4 }, 2);
  // 6. Snaps: thumb meets finger, then pop
  for (let i = 0; i < 3; i++) { const s = i % 2 ? 1 : -1;
    key(21.25 + i, 4, { ...F([-.6, -.3, .2, .42], [0, 0, .45, .6]), c: 1.4, bend: -1 * s, tx: 1.8, ty: 6.6, gx: 1, gy: 1, x: -.8 * s });
    key(21.75 + i, 2, { ...F([-.75, -.4, -.2, .5], [0, 0, .9, 0]), c: .2, bend: 1.8 * s, tx: 7.6, ty: 1.5, x: 1.2 * s, gx: -s, mouth: i === 2 ? 3 : 1, er: 1.15, flx: -3.4, frx: 3.4, rot: .1 * s }, 2); }
  // 7. High five the glass
  key(25, 5, { ...FIST, c: 3.8, sq: .28, bend: -1, el: .6, er: .6, tx: 2, ty: -6, gy: 1 });
  key(26, 5, { z: 1.62, py: -1.6, c: 0, air: 1, sq: .06, ...F([-.62, -.22, .12, .46]), fb: 0, tx: 7, ty: 4, flx: -1, frx: 1, er: 1.12, el: 1.12, mouth: 2 }, 3);
  key(27, 6, { z: 1.62, py: 1.2, c: 0, air: 1, sq: .1, ...F([-.62, -.22, .12, .46]), fb: 0, tx: 7, ty: 4.6, flx: -1, frx: 1, gx: -1, mouth: 4 });
  key(28, 9, { z: 1.62, py: 4.4, c: 0, air: 1, sq: .13, ...F([-.62, -.22, .12, .46]), fb: 0, tx: 7, ty: 5.4, flx: -1, frx: 1, gx: 1, mouth: 4 });
  key(29, 5, { c: 3.4, sq: .24, ...F([-1, -.5, .1, .6], [.2, .2, .2, .2]), tx: 6.6, ty: 2, flx: -4.6, frx: 4.6, el: 0, er: 0 }, 2);
  // 8. Big finish, then back to a fist
  const END = { ...F([-.95, -.5, -.2, .1]), x: .4, c: .2, bend: -2.2, rot: .16, sq: -.05, tx: 3.4, ty: -4.2, flx: -4, frx: 4.6, gx: -1, er: 1.3, el: 1.1, mouth: 3 };
  key(30, 3, END, 3); key(31.5, 2, { ...END, er: 0, el: 1.1 }, 1); key(32, 2, END); // the slow half of a wink
  key(33.2, 5, { ...F([-1.2, -.8, -.5, -.3], [.3, .3, .3, .3]), c: 1.8, sq: .1, er: .5, el: .4, tx: 4, ty: -6.5, mouth: 2 });
  key(34.4, 6, ASLEEP);

  const DISC = { mouth: 1 }, FLAT = { rot: 1, flx: 1, fly: 1, frx: 1, fry: 1, x: 1, air: 1, py: 1, k0: 1, k1: 1, k2: 1, k3: 1 };
  const LAG = { a3: .4, a2: .8, a1: 1.2, a0: 1.6, tx: .8, ty: .8, gx: -1.5, gy: -1.5 }; // eyes lead, fingers trail
  function raw(f) {
    f = ((f % N) + N) % N; const o = {};
    for (const n in REST) {
      const g = f - (LAG[n] || 0); let i = 0; while (i + 1 < K.length && g > K[i + 1].t * BEAT - K[i + 1].d) i++;
      const k = K[i], b = k.pose[n]; if (i === 0) { o[n] = b; continue; }
      let a = K[i - 1].pose[n]; if (n === 'rot' && a < -6) a += TAU;
      const af = g - k.t * BEAT, u = clamp((af + k.d) / k.d), e = u * u * (3 - 2 * u);
      if (DISC[n]) o[n] = u > .5 ? b : a;
      else if (FLAT[n]) o[n] = mix(a, b, e);
      else { const v = n === 'z' ? .1 : .2; o[n] = af < 0 ? mix(a, b, e * (1 + v)) : b + (b - a) * v * exp(-af / 1.9) * cos(af * 1.15); }
    }
    const nx = K.findIndex(k => { const s = k.t * BEAT - k.d; return s > f && s - f <= 2; });
    if (nx > 0) for (const n of ['c', 'sq', 'bend', 'tx', 'ty', 'a0', 'a1', 'a2', 'a3']) o[n] -= (K[nx].pose[n] - K[nx - 1].pose[n]) * .12;
    const mv = K.findIndex(k => f > k.t * BEAT - k.d && f < k.t * BEAT);
    if (mv > 0) { const k = K[mv], q = K[mv - 1], u = (f - k.t * BEAT + k.d) / k.d;
      if (!k.pose.air && !q.pose.air) for (const [x, y] of [['flx', 'fly'], ['frx', 'fry']]) { const d = abs(k.pose[x] - q.pose[x]); if (d > .6) o[y] += sin(PI * u) * min(1.8, d * .5); }
      if (k.t === 17 || k.t === 20.3) o.hop = 3.4 * sin(PI * u); if (k.t === 29) o.hop = 2 * sin(PI * u); }
    const b = f / BEAT; o.b = b;
    if (b > 4 && b < 33 && !o.air) o.c += .6 * exp(-(b % 1) * 5);
    return o;
  }
  function poseAt(f) { // whole hand drags its fingers behind it
    const p = raw(f), q = raw(f - 1); if (f < 1) return p;
    const v = clamp((p.x - q.x) + (p.bend - q.bend) * .6, -4, 4) * .09; for (const n of ['a0', 'a1', 'a2', 'a3']) p[n] -= v; return p;
  }

  const HH = 5.5, BASE = [-4.5, -1.5, 1.5, 4.5], LEN = [6.6, 8.4, 9, 8.2];
  function rig(p) {
    const cy = FLOOR - 10.4 + p.c - p.hop + p.sq * HH + p.py, cx = 15.7 + p.x, wS = 1 + p.sq * .7, hS = 1 - p.sq, cr = cos(p.rot), sr = sin(p.rot);
    const at = (u, v) => { const X = (u + p.bend * ((v + HH) / 11) ** 2) * wS * p.z, Y = -v * hS * p.z; return [cx + X * cr - Y * sr, cy + X * sr + Y * cr]; };
    return { cx, cy, wS, hS, cr, sr, at };
  }
  function ik(a, b, l, out) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || .01; const m = l * 2 - .05;
    if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; d = m; dx = b[0] - a[0]; dy = b[1] - a[1]; }
    const h = sqrt(max(0, l * l - d * d / 4)), M = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = s => [M[0] - dy / d * h * s, M[1] + dx / d * h * s], A = e(1), B = e(-1), sc = q => q[0] * out[0] + q[1] * out[1];
    return [sc(A) > sc(B) ? A : B, b];
  }
  function limbs(p) {
    const r = rig(p), { at, cr, sr } = r, z = p.z, dir = (x, y) => [x * cr + y * sr, x * sr - y * cr]; // local x right, y up
    const fingers = BASE.map((u, i) => { const pts = [at(u, HH - .9)], L = LEN[i] * (1 - .74 * p['k' + i]) * z; let a = p['a' + i], [x, y] = pts[0];
      for (let s = 0; s < 6; s++) { const d = dir(sin(a), cos(a)); x += d[0] * L / 6; y += d[1] * L / 6; pts.push([x, y]); a += p.fb * (1 - p['k' + i]) / 5; } return pts; });
    const sh = at(4.6, .2), td = dir(p.tx * z, p.ty * z), od = dir(1, p.ty > 0 ? -.7 : .5), th = ik(sh, [sh[0] + td[0], sh[1] + td[1]], 4.1 * z, od);
    const legs = [[-1, p.flx, p.fly], [1, p.frx, p.fry]].map(([s, fx, fy]) => { const h = at(s * 3, -HH + 1.2), g = [15.7 + fx, FLOOR - .8 - fy - p.hop], l = at(s * 3 + fx * .9, -HH - 4.2), t = [mix(g[0], l[0], p.air), mix(g[1], l[1], p.air)], q = ik(h, t, 3.1 * z, dir(s, 0)); return [h, q[0], q[1], s]; });
    return { r, fingers, thumb: [sh, th[0], th[1]], legs, dir };
  }
  const HITS = K.filter(k => k.hit), hitAt = f => { let h = null; for (const k of HITS) { const a = f - round(k.t * BEAT); if (a >= 0 && a < 12) h = { a, n: k.hit, t: k.t }; } return h; };
  const PAPER = [[0, 14], [8, 18], [12, 22], [16, 26], [20.5, 14], [24.4, 18], [28.6, 22], [34, 14]]; // when each backdrop rolls down

  function drawFrame(f, bg = true) {
    f = ((f % N) + N) % N;
    const g = new Uint8Array(W * W), fx = new Uint8Array(W * W), top = new Uint8Array(W * W), out = new Uint8Array(W * W);
    const p = poseAt(f), L = limbs(p), { r } = L, b = p.b, z = p.z, hit = hitAt(f);
    const get = (x, y) => x >= 0 && y >= 0 && x < W && y < W ? g[y * W + x] : 0;
    const set = (a, x, y, c) => { x = round(x); y = round(y); if (x >= 0 && y >= 0 && x < W && y < W) a[y * W + x] = c; };
    const lay = (m, seam) => { if (seam) for (const [x, y] of m.values()) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!m.has((x + i) + ',' + (y + j)) && get(x + i, y + j)) set(g, x + i, y + j, 1); for (const [x, y, c] of m.values()) set(g, x, y, c); };
    // a fleshy tube: lit from the left, shaded right, with knuckle and nail marks
    const tube = (pts, w, marks = {}) => { const m = new Map(), n = pts.length - 1, W2 = max(1, round(w * z)); let tot = 0; const seg = pts.slice(1).map((q, i) => { const d = hypot(q[0] - pts[i][0], q[1] - pts[i][1]); tot += d; return d; }); let run = 0;
      for (let s = 0; s < n; s++) { const k = max(1, ceil(seg[s] * 1.7)); for (let i = 0; i <= k; i++) { const u = i / k, t = (run + seg[s] * u) / (tot || 1), x0 = round(mix(pts[s][0], pts[s + 1][0], u) - (W2 - 1) / 2), y0 = round(mix(pts[s][1], pts[s + 1][1], u) - (W2 - 1) / 2);
        for (let j = 0; j < W2; j++) for (let q = 0; q < W2; q++) { if (W2 > 2 && (t > .97 || t < .03) && (q === 0 || q === W2 - 1) && (j === 0 || j === W2 - 1)) continue;
          const e = W2 === 1 ? 0 : q / (W2 - 1); let c = e < .4 ? 2 : e < .8 ? 3 : 4; if (W2 === 2) c = q ? 3 : 2;
          if (marks.k && abs(t - marks.k) < .075) c = 6; if (marks.nail && t > marks.nail && (marks.side ? q >= W2 - 2 : q < W2 - 1 || W2 < 3) && j < W2 - 1) c = 11; m.set((x0 + q) + ',' + (y0 + j), [x0 + q, y0 + j, c]); } } run += seg[s]; }
      return m; };

    for (const l of L.legs) lay(tube(l.slice(0, 3), 3, l[3] < 0 ? { k: .62 } : { k: .78 }), true);
    const crossing = p.tx < 3.2 && p.ty > 0; if (!crossing) lay(tube(L.thumb, 2.6, { nail: .86, side: 1 }), true);
    [0, 3, 1, 2].forEach(i => lay(tube(L.fingers[i], 2, { k: p['k' + i] < .5 ? .46 : 0, nail: p['k' + i] < .5 ? .93 : 0 }), true));

    // palm
    const palm = new Map(), R = ceil(9 * z);
    for (let y = floor(r.cy - R); y <= r.cy + R; y++) for (let x = floor(r.cx - R); x <= r.cx + R; x++) {
      const dx = x - r.cx, dy = y - r.cy, X = dx * r.cr + dy * r.sr, Y = -dx * r.sr + dy * r.cr, v = -Y / (r.hS * z), u = X / (r.wS * z) - p.bend * (clamp((v + HH) / 11, 0, 1.1)) ** 2;
      const hw = mix(4.7, 5.9, clamp((v + HH) / 11)); if (abs(v) > HH || abs(u) > hw || abs(v) > HH - .9 && abs(u) > hw - 1.1) continue;
      const lit = (dx / z + dy / z * .25) / 6, h = rnd(floor(u + 40) * 13 + floor(v + 40) * 7);
      let c = lit > .62 ? 4 : lit > .22 ? 3 : lit > .02 && (x + y) % 2 ? 3 : 2; if (h > .93 && lit > -.5) c = min(5, c + 1); if (u > 1.5 && u < 3.4 && v < -1.2 && v > -4) c = 4; if (h < .035 && v < -.5) c = 6;
      palm.set(x + ',' + y, [x, y, c]);
    }
    lay(palm, false);
    // a crease where each finger meets the palm
    for (const i of [0, 1, 2]) { const q = r.at((BASE[i] + BASE[i + 1]) / 2, HH - .5); set(g, q[0], q[1], 1); }

    // mismatched eyes in sore sockets
    const eye = (u, v, rad, open, gz) => {
      const [ex, ey] = r.at(u, v), X = round(ex * 2) / 2, Y = round(ey * 2) / 2, s = rad * z * (open > 1 ? open : 1), rim = s + .95;
      for (let y = floor(Y - rim); y <= Y + rim; y++) for (let x = floor(X - rim); x <= X + rim; x++) { const d = hypot(x - X, y - Y); if (d <= s) { const shut = open < .95 && y < Y + s - 2 * s * open; set(g, x, y, shut ? (open < .2 && abs(y - Y) < .6 ? 1 : 7) : 9); } else if (d <= rim) set(g, x, y, y > Y + s * .4 ? 8 : 7); }
      if (open < .2) return; const ir = s * .5, ix = X + clamp(gz, -1.2, 1.2) * s * .42, iy = Y - p.gy * s * .4 + (open < .95 ? s * .3 : 0);
      for (let y = floor(iy - ir - 1); y <= iy + ir + 1; y++) for (let x = floor(ix - ir - 1); x <= ix + ir + 1; x++) if (hypot(x - ix, y - iy) <= max(.75, ir)) set(g, x, y, 10);
      set(g, ix, iy, 1); if (z > 1.3 || rad > 2) { set(g, ix + .5, iy, 1); } if (z > 1.3) set(g, ix, iy + 1, 1);
    };
    const mth = (list) => list.forEach(([u, v, c]) => { const q = r.at(-.6, -1.1), s = z > 1.3 ? 2 : 1, X = round(q[0]) + round(u * r.cr + v * r.sr) * s, Y = round(q[1]) + round(u * r.sr - v * r.cr) * s; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(g, X + i, Y + j, c); });
    mth({ 0: [[-2, -1, 1], [-1, 0, 1], [0, 0, 1], [1, 0, 1], [2, 1, 1]], 1: [[-2, 1, 1], [-1, 0, 1], [0, 0, 1], [1, 0, 1], [2, 1, 1]],
      2: [[0, 1, 1], [-1, 0, 1], [0, 0, 12], [1, 0, 1], [0, -1, 1]], 3: [[-2, 1, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [2, 1, 1], [-2, 0, 1], [-1, 0, 9], [0, 0, 9], [1, 0, 9], [2, 0, 1], [-1, -1, 1], [0, -1, 12], [1, -1, 1]],
      4: [[-2, 0, 1], [-1, 1, 1], [0, 0, 1], [1, 1, 1], [2, 0, 1]] }[p.mouth]);
    const blink = f % 89 < 3 && b > 4 ? 0 : 1; eye(-4.1, 2.5, 1.55, p.el * blink, p.gx + .1); eye(3.1, 2.9, 2.35, p.er * blink, p.gx - .1);
    if (crossing) lay(tube(L.thumb, 2.6, { nail: .86, side: 1 }), true);

    const ol = new Uint8Array(W * W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (!get(x, y) && (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1))) ol[y * W + x] = 1;

    // smears off fast fingertips, thumb and feet
    if (f > 0) { const Q = limbs(poseAt(f - 1)), tip = l => [...l.fingers.map(q => q[6]), l.thumb[2], l.legs[0][2], l.legs[1][2]], A = tip(Q), B = tip(L);
      A.forEach((a, i) => { const e = B[i], d = hypot(e[0] - a[0], e[1] - a[1]); if (d < 2.6 || d > 16) return; for (let s = 0; s <= 16; s++) { const u = s / 16; set(fx, mix(a[0], e[0], u), mix(a[1], e[1], u), u > .5 ? 2 : 3); if (u > .45) set(fx, mix(a[0], e[0], u) + .8, mix(a[1], e[1], u) + .5, 2); } }); }
    // hits
    if (hit && hit.n >= 2 && hit.a < 5) for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .15, r0 = (hit.t === 26 ? 13 : 11.5) + hit.a * 1.7; for (let s = 0; s < (hit.n === 3 ? 4 : 2) - hit.a * .6; s++) set(hit.t === 26 ? top : fx, 15.5 + cos(a) * (r0 + s), 15 + sin(a) * (r0 + s), i % 2 ? 9 : 13); }
    if (hit && (hit.t % 1 === .75) && hit.t > 21 && hit.t < 24 && hit.a < 7) { const X = 25.5, Y = 7, q = hit.a; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let s = max(1, q - 2); s <= min(3, q + 1); s++) set(top, X + i * s, Y + j * s, 13); if (q < 3) set(top, X, Y, 9); }
    for (const [t, w] of [[4, 5], [20.3, 6], [29, 6]]) if (b >= t && b < t + .65) { const u = (b - t) / .65; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) if (u < 1 - i * .17) set(fx, 15.5 + p.x + s * (w + i + 5 * u), 30 - i * u * 2.2, 2); }
    if (b > 26.4 && b < 28.6) for (const [x, y0] of [[6, 6], [25, 9], [12, 3]]) { const n = clamp((b - 26.4) * 4, 0, 6); for (let s = 0; s < n; s++) if (s % 2 === 0) set(fx, x, y0 - 4 + s, 9); } // squeak marks on the glass
    if (b < 1 || b > 34.6) { const q = b < 1 ? b + 1.4 : b - 34.6; for (let i = 0; i < 2; i++) { const u = (q * .7 + i * .5) % 1, X = 23 + 4 * u, Y = 15 - 9 * u; if (u > .1 && u < .85) for (const [x, y] of [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]]) if (u > .4 || y !== 1) set(top, X + x, Y + (u > .4 ? y : y / 2), 9); } } // snoring

    if (bg) {
      let i = 0; while (i + 1 < PAPER.length && b >= PAPER[i + 1][0]) i++;
      const now = PAPER[i][1], was = PAPER[(i + PAPER.length - 1) % PAPER.length][1], u = i ? clamp((b - PAPER[i][0]) / .55) : 1, line = u * u * 36, flash = hit && hit.n === 3 && hit.a < 2;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
        const s = y <= line ? now : was, d = hypot((x - 15.5) * .9, y - 12); let c = s + (y > 26 ? 2 : y > 25 && x % 2 ? 2 : d < 9.5 || d < 11.5 && (x + y) % 2 ? 0 : 1);
        if (flash && y < 27) c = d < 13 ? 13 : s; if (u < 1 && abs(y - line) < 1.2) c = y > line ? 5 : 2;
        const w = (p.z > 1.2 ? 0 : 7 - p.hop * .7); if (w && ((x - 15.5 - p.x) / w) ** 2 + ((y - 30) / 1.4) ** 2 < 1) c = s + 3; out[y * W + x] = c;
      }
    }
    for (let i = 0; i < W * W; i++) out[i] = top[i] || g[i] || ol[i] || fx[i] || out[i];
    if (bg && hit && hit.n === 3 && hit.a < 4) { const dy = [1, -1, 1, 0][hit.a], o = new Uint8Array(W * W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) o[y * W + x] = out[clamp(y - dy, 0, 31) * W + x]; return o; }
    return out;
  }
  const SCENES = [['Wake up', 0], ['Finger roll', 4.7], ['Count it in', 7.7], ['Strut', 12], ['Finger walk', 15.6], ['Snaps', 20.6], ['High five', 24.5], ['Big finish', 28.6]];
  const api = { W, FPS, BEAT, BEATS, N, PAL, SCENES, drawFrame, leaves: () => null, hits: HITS.map(k => [round(k.t * BEAT), k.hit]), render: (bg = true) => Array.from({ length: N }, (_, f) => drawFrame(f, bg)) };
  if (typeof module !== 'undefined') module.exports = api; else root.Palmer = api;
})(typeof self !== 'undefined' ? self : this);
