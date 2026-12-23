// Juno Flares: draws real motion-capture joints as a dancer on a 32x32 grid.
(function (root) {
  const W = 32, FPS = 30, FLOOR = 28.4, SCALE = 17.6;
  const PAL = [null,
    '#2a1235', // 1 outline
    '#a75c38', // 2 skin
    '#7c3e2c', // 3 skin far
    '#cf8355', // 4 skin light / hands
    '#6b2f86', // 5 hair
    '#9a51b4', // 6 hair light
    '#7df0c0', // 7 headband
    '#ff5a4d', // 8 top
    '#c93350', // 9 top shade
    '#159a9c', // 10 flares near
    '#0c6a7c', // 11 flares far
    '#4fd0c4', // 12 flares light
    '#ffffff', // 13 shoe
    '#cdbfe0', // 14 shoe far
    '#ffcf56', // 15 wall
    '#ffbd45', // 16 wall ray
    '#e58a3c', // 17 skirting
    '#b5533c', // 18 floor a
    '#c9654a', // 19 floor b
    '#8c3a38', // 20 floor shadow
    '#e8845c', // 21 floor lit
  ];
  const { round, floor, max, min, hypot, abs, ceil } = Math;
  const mix = (a, b, t) => a + (b - a) * t;
  const I = { hip: 0, lh: 1, lk: 2, la: 3, lt: 4, rh: 5, rk: 6, ra: 7, rt: 8, chest: 9, neck: 10, head: 11, ls: 12, le: 13, lw: 14, rs: 15, re: 16, rw: 17, hd: 18, cd: 19 };

  // Joints in pixel space. gain exaggerates the swing of hips, chest and head about the slow average,
  // because a sway of half a pixel would otherwise vanish.
  function prepare(M, gain = 1.4) {
    const N = M.n, K = M.joints.length, fr = [];
    const at = (f, j, a) => M.data[((f % N + N) % N * K + j) * 3 + a] / 1000;
    const avg = (f, j, a) => { let s = 0; for (let i = -14; i <= 14; i++) s += at(f + i, j, a); return s / 29; };
    const keep = { hx: null, hy: null, cx: null, cy: null };
    // hysteresis: a block only moves once the joint is clearly past the pixel edge, so held poses don't shimmer
    const snap = (k, v) => { if (keep[k] === null || abs(v - keep[k]) > .62) keep[k] = round(v); return keep[k]; };
    const hem = [0, 1].map(() => ({ x: 0, v: 0, s: 0 })), puff = { x: 0, y: 0, vx: 0, vy: 0 };
    let last = null;
    for (let f = -60; f < N; f++) {
      const p = []; for (let j = 0; j < 18; j++) p.push([at(f, j, 0), at(f, j, 1), at(f, j, 2)]);
      const push = (j, k) => { const d = (p[j][0] - avg(f, j, 0)) * (gain - 1) * k; return d; };
      const dh = push(0, 1), dc = push(10, 1);
      for (const j of [0, 1, 5]) p[j][0] += dh;
      for (const j of [2, 6]) p[j][0] += dh * .55;
      p[9][0] += (dh + dc) / 2;
      for (const j of [10, 11, 12, 15]) p[j][0] += dc;
      for (const j of [13, 14, 16, 17]) p[j][0] += dc + (p[j][0] - at(f, 10, 0)) * (gain - 1) * .18;
      for (const [s, e, w, d] of [[12, 13, 14, 1], [15, 16, 17, -1]]) {
        // broaden the shoulders and lengthen the reach a little, keeping every captured angle
        const ex = [0, 1, 2].map(a => (p[e][a] - p[s][a]) * 1.12), wx = [0, 1, 2].map(a => (p[w][a] - p[e][a]) * 1.2);
        p[s][0] += (p[s][0] - p[10][0]) * .3;
        for (let a = 0; a < 3; a++) { p[e][a] = p[s][a] + ex[a]; p[w][a] = p[e][a] + wx[a]; }
      }
      for (const j of [1, 5]) p[j][0] += (p[j][0] - p[0][0]) * .35;
      const q = p.map(([x, y, z]) => [16 + x * SCALE, FLOOR - y * SCALE, z]);
      const hd = [at(f, 18, 0), at(f, 18, 1), at(f, 18, 2)];
      const headX = q[10][0] * .45 + q[11][0] * .55 + hd[0] * .5, headY = q[10][1] - 4.1;
      const o = { q, hd, cd: [at(f, 19, 0), 0, at(f, 19, 2)] };
      if (last) {
        [3, 7].forEach((j, i) => { const h = hem[i], v = q[j][0] - last.q[j][0]; h.v += -h.x * .22 - v * .5; h.v *= .7; h.x = max(-1.6, min(1.6, h.x + h.v)); });
        const vx = headX - last.headX, vy = headY - last.headY;
        puff.vx += -puff.x * .25 - vx * .45; puff.vx *= .72; puff.x = max(-1.3, min(1.3, puff.x + puff.vx));
        puff.vy += -puff.y * .25 - vy * .45; puff.vy *= .72; puff.y = max(-1.3, min(1.3, puff.y + puff.vy));
      }
      Object.assign(o, { headX, headY, hx: snap('hx', headX), hy: snap('hy', headY), hem: hem.map(h => h.x), puff: [puff.x, puff.y] });
      last = o; if (f >= 0) fr.push(o);
    }
    return fr;
  }

  function draw(S, f, bg = true) {
    const o = S[f], { q } = o, g = new Uint8Array(W * W), out = new Uint8Array(W * W);
    const get = (x, y) => x >= 0 && y >= 0 && x < W && y < W ? g[y * W + x] : 0;
    const set = (x, y, c) => { x = round(x); y = round(y); if (x >= 0 && y >= 0 && x < W && y < W) g[y * W + x] = c; };

    // a part is a set of pixels; seam cuts a dark edge where it passes in front of something else
    const lay = (cells, seam) => {
      const m = new Map();
      for (const [x, y, w, c, h = w] of cells) {
        const x0 = round(x - (w - 1) / 2), y0 = round(y - (h - 1) / 2);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m.set((x0 + i) + ',' + (y0 + j), [x0 + i, y0 + j, c]);
      }
      if (seam) for (const [x, y] of m.values()) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
        if (!m.has((x + i) + ',' + (y + j)) && get(x + i, y + j)) set(x + i, y + j, 1);
      for (const [x, y, c] of m.values()) set(x, y, c);
    };
    const line = (a, b, w, c) => {
      const n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) * 1.6)), r = [];
      for (let i = 0; i <= n; i++) { const t = i / n, v = typeof w === 'function' ? w(t) : w; r.push([mix(a[0], b[0], t), mix(a[1], b[1], t), v, typeof c === 'function' ? c(t) : c, 2]); }
      return r;
    };

    const parts = [];
    // legs: straight thigh, flare opening below the knee, hem trailing the ankle
    [[1, 2, 3, 4, 0], [5, 6, 7, 8, 1]].forEach(([h, k, a, t, i]) => {
      const mid = [mix(q[0][0], q[h][0], 1.15), q[h][1] - .3], z = (q[k][2] + q[a][2]) / 2 - q[0][2];
      const other = i ? (q[2][2] + q[3][2]) / 2 - q[0][2] : (q[6][2] + q[7][2]) / 2 - q[0][2], far = z < other;
      const c = far ? 11 : 10, foot = [q[a][0], min(q[a][1], FLOOR - .9)], hem = [foot[0] + o.hem[i], foot[1] - .6];
      const dx = q[t][0] - q[a][0], toe = abs(dx) > .7 ? Math.sign(dx) : 0;
      parts.push({ z: z * .5 - .02, draw() {
        lay([[foot[0], foot[1] + 1.2, 2, far ? 14 : 13, 1], [foot[0] + toe * 1.2, foot[1] + 1.2, 2, far ? 14 : 13, 1]], false);
        lay([...line(mid, q[k], t => t < .35 ? 3 : 2, c), ...line(q[k], hem, t => t > .55 ? 3 : 2, c)], true);
        if (!far) for (let s = 0; s <= 6; s++) { const u = s / 6; set(mix(q[k][0], hem[0], u), mix(q[k][1], hem[1], u), 12); }
      } });
    });

    // torso: crop top, bare waist, high waistband
    parts.push({ z: 0, draw() {
      const n = q[10], h = q[0], cells = [], sw = max(2, min(3.4, abs(q[12][0] - q[15][0]) / 2 + .7)), hw = max(1.7, min(2.6, abs(q[1][0] - q[5][0]) / 2 + .9));
      const y0 = round(n[1] + .4), y1 = round(h[1] + .8), m = new Map();
      for (let y = y0; y <= y1; y++) {
        const u = (y - y0) / max(1, y1 - y0), cx = u < .5 ? mix(n[0], q[9][0], u * 2) : mix(q[9][0], h[0], u * 2 - 1);
        const w = u < .5 ? mix(sw, 1.9, u * 2) : mix(1.9, hw, u * 2 - 1);
        for (let x = round(cx - w); x <= round(cx + w); x++) cells.push([x, y, 1, u < .5 ? (x >= round(cx + w) ? 14 : 13) : u < .66 ? 7 : 10]);
      }
      lay(cells, true);
    } });

    // arms: upper arm, forearm, a lighter 2x2 hand so the gesture reads
    [[12, 13, 14], [15, 16, 17]].forEach(([s, e, w]) => {
      const z = (q[e][2] + q[w][2] * 2) / 3 - q[10][2] * .8 - q[0][2] * .2, far = z < -.04, c = far ? 9 : 8;
      parts.push({ z: far ? z : z + .06, draw() {
        const S = [q[s][0], q[s][1] + .4];
        lay([...line(S, q[e], 2, c), ...line(q[e], q[w], 2, c), [q[w][0], q[w][1], 2, 4]], true);
      } });
    });

    // head: hair puff on a spring, face turned by the captured head direction
    const inFront = [];
    parts.push({ z: .03, draw() {
      const { hx, hy, hd } = o, px = hx + o.puff[0] - hd[0] * .7, py = hy - 1.1 + o.puff[1], cells = [];
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
        const X = hx + x, Y = hy + y, e = ((X - px) / 3.9) ** 2 + ((Y - py) / 3.3) ** 2;
        if (e <= 1) cells.push([X, Y, 1, (X - px) + (Y - py) * 1.2 < -2.3 && e < .85 ? 6 : 5]);
      }
      lay(cells, true);
      if (hd[2] > -.1) {
        const s = max(-1.6, min(1.6, hd[0] * 2)), c0 = round(hx + s * .5);
        for (let y = 0; y <= 3; y++) for (let x = -2; x <= 2; x++) { if (y === 3 && abs(x) === 2) continue; set(c0 + x, hy + y, y === 3 || x === 2 ? 2 : 4); }
        for (let x = -3; x <= 3; x++) set(c0 + x, hy - 1, 7);
        const e = round(hx + s), blink = f % 83 < 4;
        for (const d of [-1, 1]) if (abs(e + d - c0) <= 2) { set(e + d, hy + 1, 1); if (blink) set(e + d, hy + 1, 2); }
        set(e, hy + 3, 13);
      } else for (let x = -3; x <= 3; x++) set(hx + x, hy, 7);
      for (let x = -1; x <= 1; x++) if (get(hx + x, hy + 4)) set(hx + x, hy + 4, x === 0 ? 3 : 1);
    } });

    parts.sort((a, b) => a.z - b.z).forEach(p => p.draw());

    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (g[i]) { out[i] = g[i]; continue; }
      if (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1)) { out[i] = 1; continue; }
      if (!bg) continue;
      if (y < 25) {
        const a = Math.atan2(y - 25, x - 15.5);
        out[i] = y === 24 ? 17 : floor(a / (Math.PI / 9) + 40) % 2 ? 15 : 16;
      } else {
        const r = y < 27 ? 0 : y < 29 ? 1 : 2, w = [4.6, 5.6, 6.8][r], k = floor((x - 16) / w + 100);
        out[i] = (k + r) % 2 ? 18 : 19;
        const cx = (q[3][0] + q[7][0]) / 2, sp = abs(q[3][0] - q[7][0]) / 2 + 3.5;
        if (((x - cx) / sp) ** 2 + ((y - 30) / 1.5) ** 2 < 1) out[i] = 20;
      }
    }
    return out;
  }
  const api = { W, FPS, PAL, prepare, draw };
  if (typeof module !== 'undefined') module.exports = api; else root.Juno = api;
})(typeof self !== 'undefined' ? self : this);
