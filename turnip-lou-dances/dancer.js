// Turnip Lou: a 32x32 dancer. Every frame is rasterised straight onto a 32x32
// grid of palette indexes from a small posed skeleton. No scaling, no smoothing.
(function (root) {
  const W = 32, FPS = 25, BEAT = 12, BEATS = 4, FLOOR = 28;
  const PAL = [
    null,      // 0 empty
    '#2b1433', // 1 outline
    '#fff3dc', // 2 turnip cream
    '#e3bfc0', // 3 cream shade
    '#c4337a', // 4 turnip crown
    '#ec6fa6', // 5 crown light / cheeks
    '#4faf43', // 6 leaf
    '#2c7a3f', // 7 leaf dark
    '#a5e35c', // 8 leaf light
    '#f4b32f', // 9 dungarees
    '#c67a1b', // 10 dungarees shade
    '#fffdf4', // 11 shirt
    '#2b8f9e', // 12 shirt stripe
    '#d9382f', // 13 clog
    '#ff8469', // 14 clog light
    '#8ad6e6', // 15 sky
    '#a6e3ec', // 16 pane light
    '#6fc1d6', // 17 glazing bar
    '#7b4a78', // 18 floor a
    '#94608c', // 19 floor b
    '#b981a6', // 20 floor lit
    '#5d3460', // 21 floor shadow
    '#3f8fe0', // 22 water
    '#fff07a', // 23 sparkle
  ];
  const { sin, cos, PI, abs, round, floor, min, max, hypot, atan2, sqrt, acos } = Math;
  const TAU = PI * 2;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
  const ss = (t, a, b) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p); };
  const mix = (a, b, p) => a + (b - a) * p;
  // swings between -1 and 1 every beat, with a hold on each side
  const flip = t => clamp(1.9 * cos(PI * t), -1, 1);

  const REST = {
    x: 0, c: 1, hop: 0, sway: 0, lean: 0, tilt: 0, hx: 0, hy: 0, turn: 0,
    lx: -5, ly: 4, rx: 5, ry: 4, ld: 1, rd: 1, lb: 1, rb: 1,
    flx: -3, fly: 0, frx: 3, fry: 0, mouth: 0, shut: 0, wink: 0, claw: 0,
  };

  const MOVES = [
    ['Potting-shed bounce', t => {
      const s = sin(PI * t), b = .5 + .5 * cos(TAU * t);
      return { c: .5 + 1.7 * b, sway: 1.6 * s, lean: -1 * s, tilt: .16 * s, hy: .5 * b,
        lx: -5.2 + s, ly: 1.4 + 3.2 * s, rx: 5.2 + s, ry: 1.4 - 3.2 * s,
        flx: -3.2, fly: 1.7 * max(0, s) ** 2, frx: 3.2, fry: 1.7 * max(0, -s) ** 2 };
    }],
    ['Crank the well', t => {
      const a = TAU * t;
      return { c: 1.4 + 1.1 * sin(a), sway: -1.2 + .5 * cos(a), lean: 1.2 + 1 * cos(a), x: -1.5,
        turn: .55, tilt: .1 * cos(a), hy: .5 * sin(a),
        lx: -3.6, ly: 5, lb: 1, rx: 6.2 + 3 * cos(a), ry: .4 + 4 * sin(a), rb: 1,
        flx: -4, frx: 4, fry: .9 * max(0, -sin(a)), mouth: 1 };
    }],
    ['Peg the washing', t => {
      const s = flip(t), dip = 1 - s * s, up = 1 - dip;
      const pin = up * .8 * sin(TAU * 2 * t);
      return { x: 2.2 * s, c: .2 + 3 * dip, sway: s, lean: 1.4 * s, tilt: .2 * s, hy: dip, turn: .5 * s,
        lx: mix(-6 - 0 * s, s < 0 ? -7 : -6, up), ly: mix(4, s < 0 ? -7 + pin : 5, up),
        rx: mix(6, s > 0 ? 7 : 6, up), ry: mix(4, s > 0 ? -7 + pin : 5, up),
        flx: -3.5 + s, fly: 1.8 * max(0, s) * up, frx: 3.5 + s, fry: 1.8 * max(0, -s) * up,
        mouth: up > .8 ? 1 : 0 };
    }],
    ['Leaf whip', t => {
      const a = PI * t;
      return { c: 2.6 + .5 * cos(TAU * t), hx: 2.5 * sin(a), hy: 1.4 - 1.2 * cos(a) , tilt: .75 * sin(a),
        lean: .8 * sin(a), sway: -.8 * sin(a), lx: -5, ly: 5.6, rx: 5, ry: 5.6,
        flx: -4.6, frx: 4.6, shut: 1, mouth: 1 };
    }],
    ['Greenhouse crab', t => {
      const x = -5 * sin(TAU * t / 4), k = TAU * t, o = .5 + .5 * cos(k * 2), dir = -cos(TAU * t / 4);
      return { x, c: 2.4 + .6 * cos(k * 2), tilt: .12 * dir, lean: .8 * dir, turn: .45 * dir,
        lx: -6.4, ly: -3.6 + .8 * sin(k * 2), rx: 6.4, ry: -3.6 - .8 * sin(k * 2), claw: sin(k * 2) > 0 ? 1 : 0,
        flx: x - 2.4 - 2.6 * o, fly: 1.6 * max(0, sin(k * 2)), frx: x + 2.4 + 2.6 * o, fry: 1.6 * max(0, -sin(k * 2)),
        mouth: 2 };
    }],
    ['Watering can', t => {
      const s = t < 2 ? 1 : -1, u = t % 2, p = ss(u, .25, .8) * (1 - ss(u, 1.55, 2)), w = .5 * sin(TAU * 2 * u) * p;
      const o = { x: -1.5 * s * p, c: mix(1.6, .4, p), lean: 3 * s * p, sway: -1.5 * s * p, tilt: s * (.5 * p) + .08 * w,
        hx: .8 * s * p, turn: .4 * s, mouth: p > .5 ? 2 : 0 };
      const hip = [3.4, 4.8], sp = [mix(5.5, 7.4, p), mix(-1.5, 1.6, p) + w], kick = 3.6 * p;
      if (s > 0) return { ...o, lx: -hip[0], ly: hip[1], rx: sp[0], ry: sp[1], rb: 1, flx: -3 - 3.6 * p, fly: kick, frx: 1.6 };
      return { ...o, rx: hip[0], ry: hip[1], lx: -sp[0], ly: sp[1], lb: 1, frx: 3 + 3.6 * p, fry: kick, flx: -1.6 };
    }],
    ['Spin and sow', t => {
      const q = ss(t, .5, 3.3), wind = ss(t, 0, .45) * (1 - ss(t, .45, .8));
      const a = q >= 1 ? 0 : q * TAU * 2 - .7 * wind, out = ss(t, .5, .9) * (1 - ss(t, 3, 3.6)), r = mix(5.4, 10.4, out);
      return { turn: a, c: mix(1.2 + 1.8 * wind, .1, out) + 1.5 * ss(t, 3.1, 3.4) * (1 - ss(t, 3.4, 3.9)),
        lx: -r * cos(a), ld: -sin(a), rx: r * cos(a), rd: sin(a) || 1, ly: mix(3, -1.5 + sin(a), out), ry: mix(3, -1.5 - sin(a), out),
        flx: -2.6 * cos(a) - .4, frx: 2.6 * cos(a) + .4, fly: out * max(0, sin(a)) * 1.2, fry: out * max(0, -sin(a)) * 1.2,
        tilt: .12 * sin(a) * out, mouth: out > .5 ? 1 : 0 };
    }],
    ['Full bloom', t => {
      const tuck = ss(t, 0, .7) * (1 - ss(t, .95, 1.15)), j = clamp((t - 1.05) / .95), air = 4 * j * (1 - j);
      const land = ss(t, 1.95, 2.1) * (1 - ss(t, 2.1, 2.6)), pose = ss(t, 2.3, 2.7), b = sin(TAU * t) * pose;
      const st = clamp(air * 1.6);
      return { c: 1 + 3 * tuck - 1 * st + 2.4 * land + .5 * b * pose, hop: 4 * air, hy: 1.4 * tuck + 1.2 * land,
        lx: mix(mix(-5, -2.4, tuck), mix(-9.6, -3.4, pose), max(st, pose)), ly: mix(mix(3.5, 3, tuck), mix(-4.6, 4.8, pose), max(st, pose)),
        rx: mix(mix(5, 2.4, tuck), mix(9.6, 6.6, pose), max(st, pose)), ry: mix(mix(3.5, 3, tuck), mix(-4.6, -6.4 + .7 * b, pose), max(st, pose)),
        flx: -3.2 - 2.8 * st, fly: 1.6 * st, frx: 3.2 + 2.8 * st, fry: 1.6 * st + 0 * pose,
        sway: -1.6 * pose, lean: 1 * pose, tilt: .2 * pose + .05 * b, shut: tuck > .5 ? 1 : 0, wink: pose > .8 ? 1 : 0,
        mouth: st > .4 || pose > .5 ? 1 : 0 };
    }],
  ];

  const N = MOVES.length * BEATS * BEAT;
  const DISCRETE = { mouth: 1, shut: 1, wink: 1, claw: 1 };

  function poseAt(f) {
    const beat = ((f % N) + N) % N / BEAT, k = floor(beat / BEATS), t = beat - k * BEATS;
    const now = { ...REST, ...MOVES[k][1](t) };
    // carry the previous move over the bar line so nothing pops
    const p = ss(t, 0, .55);
    if (p < 1) {
      const was = { ...REST, ...MOVES[(k + MOVES.length - 1) % MOVES.length][1](BEATS - .001) };
      for (const n in now) now[n] = DISCRETE[n] ? (p < .5 ? was[n] : now[n]) : mix(was[n], now[n], p);
    }
    now.k = k; now.t = t;
    return now;
  }

  // joint positions for a pose
  function rig(p) {
    const px = 16 + p.x + p.sway, py = FLOOR - 7 + p.c - p.hop;
    const cx = 16 + p.x + p.lean, cy = py - 5 + p.c * .12;
    const hx = cx + p.hx + p.tilt * 2.5, hy = cy - 4.6 + p.hy;
    return { px, py, cx, cy, hx, hy, top: [hx + sin(p.tilt) * 4.2, hy - cos(p.tilt) * 4.2] };
  }

  // three leaves on springs: they lag, overshoot and settle behind the head
  const FAN = [-.62, .62, 0], LEN = [5.2, 5.2, 6];
  function leaves() {
    const st = FAN.map(() => ({ a: 0, v: 0, s: 1, sv: 0 })), out = [];
    let pr = rig(poseAt(-2)).top, pv = [0, 0];
    for (let f = -N; f < N; f++) {
      const p = poseAt(f), top = rig(p).top;
      const v = [top[0] - pr[0], top[1] - pr[1]], spin = sin(p.turn) * .25;
      const acc = [v[0] - pv[0], v[1] - pv[1]];
      const row = st.map((s, i) => {
        const rest = p.tilt * .8 + FAN[i] * (1 + .25 * abs(sin(p.turn))) + spin;
        s.v += (rest - s.a) * .15 - v[0] * .085 - acc[0] * .05 + (i === 2 ? 0 : FAN[i]) * v[1] * .13;
        s.v *= .8; s.a = clamp(s.a + s.v, -2.1, 2.1);
        s.sv += (1 - s.s) * .2 + v[1] * .05; s.sv *= .74; s.s = clamp(s.s + s.sv, .6, 1.2);
        return { a: s.a, bend: clamp(-s.v * 2.4, -.8, .8), s: s.s };
      });
      if (f >= 0) out.push(row);
      pr = top; pv = v;
    }
    return out;
  }

  function ik(ax, ay, bx, by, l, bend) {
    let dx = bx - ax, dy = by - ay, d = hypot(dx, dy) || .01;
    const m = l * 2 - .05;
    if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; d = m; }
    const h = sqrt(max(0, l * l - d * d / 4));
    return [(ax + bx) / 2 - dy / d * h * bend * (d ? 1 : 0), (ay + by) / 2 + dx / d * h * bend, bx, by];
  }

  function drawFrame(f, leaf, bg) {
    f = ((f % N) + N) % N;
    const g = new Uint8Array(W * W), back = new Uint8Array(W * W), fx = new Uint8Array(W * W);
    const p = poseAt(f), r = rig(p), lv = leaf[f], beat = f / BEAT, sn = sin(p.turn), cs = cos(p.turn), front = cs > -.15;
    const set = (a, x, y, c) => { x = round(x); y = round(y); if (x >= 0 && y >= 0 && x < W && y < W) a[y * W + x] = c; };
    const get = (x, y) => x >= 0 && y >= 0 && x < W && y < W ? g[y * W + x] : 0;

    // limb: a list of [x, y, size, colour] stamps; edge draws a dark seam where it crosses the body
    const stamp = (cells, seam) => {
      const m = new Map();
      for (const [x, y, w, c] of cells) {
        const x0 = round(x - (w - 1) / 2), y0 = round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) m.set((y0 + j) * 64 + x0 + i + 640, c);
      }
      const at = k => [((k - 640) % 64 + 64) % 64, floor((k - 640) / 64)];
      if (seam) for (const k of m.keys()) for (const d of [-1, 1, -64, 64]) if (!m.has(k + d)) {
        const [x, y] = at(k + d); if (x < W && get(x, y)) set(g, x, y, 1);
      }
      for (const [k, c] of m) { const [x, y] = at(k); if (x < W) set(g, x, y, c); }
    };
    const seg = (ax, ay, bx, by, w, col) => {
      const n = max(1, Math.ceil(hypot(bx - ax, by - ay) * 1.5)), o = [];
      for (let i = 0; i <= n; i++) o.push([mix(ax, bx, i / n), mix(ay, by, i / n), w, typeof col === 'function' ? col(i / n) : col]);
      return o;
    };

    const arm = (side, seam) => {
      const L = side < 0, sx = r.cx + side * 3.1 * cs, sy = r.cy + .6;
      const to = [r.cx + (L ? p.lx : p.rx), r.cy + (L ? p.ly : p.ry)], out = side * (cs < 0 ? -1 : 1);
      // of the two elbow solutions keep the one that hangs outward and down, clear of the face
      const [A, B] = [1, -1].map(b => ik(sx, sy, to[0], to[1], 4.1, b)), score = e => e[0] * out + e[1] * .7;
      const [ex, ey, hx, hy] = score(A) > score(B) ? A : B;
      const c = [...seg(sx, sy, ex, ey, 2, 12), ...seg(ex, ey, hx, hy, 2, t => t > .62 ? 23 : t > .4 ? 11 : 12)];
      stamp(c, seam);
      const a = atan2(hy - ey, hx - ex);
      if (p.claw) { set(g, hx + cos(a - .8) * 2, hy + sin(a - .8) * 2, 23); set(g, hx + cos(a + .8) * 2, hy + sin(a + .8) * 2, 23); }
      return [hx, hy];
    };

    const drawLeaf = i => {
      const l = lv[i], n = 12, len = LEN[i] * l.s;
      let x = r.top[0], y = r.top[1] + .6;
      for (let s = 0; s <= n; s++) {
        const u = s / n, a = l.a + l.bend * u * 1.3, w = u > .3 && u < .9 ? 2 : 1;
        x += sin(a) * len / n; y -= cos(a) * len / n;
        const c = i === 2 ? (u > .62 ? 8 : 6) : u > .75 ? 6 : 7;
        set(g, x, y, c);
        if (w === 2) set(g, x + (abs(cos(a)) > .6 ? (i === 0 ? -1 : 1) : 0), y + (abs(cos(a)) > .6 ? 0 : 1), i === 2 ? 7 : 6);
      }
    };

    // back layer
    const Lback = p.ld < -.25 || !front && p.ld <= 0, Rback = p.rd < -.25;
    if (Lback) arm(-1); if (Rback) arm(1);

    // legs, far one first
    const leg = side => {
      const L = side < 0, hx = r.px + side * 1.5 * (abs(cs) * .6 + .4) * (cs < 0 ? -1 : 1), hy = r.py;
      const fx0 = 16 + (L ? p.flx : p.frx), fy0 = FLOOR - (L ? p.fly : p.fry) - p.hop;
      const toe = abs(sn) > .4 ? Math.sign(sn) : side * (cs < 0 ? -1 : 1);
      const [kx, ky, ax, ay] = ik(hx, hy, fx0, fy0 - .6, 3.9, L ? 1 : -1);
      stamp([...seg(hx, hy, kx, ky, 2, 9), ...seg(kx, ky, ax, ay, 2, t => t > .3 ? 10 : 9)]);
      const X = round(ax - .5), Y = round(ay);
      set(g, X, Y, 13); set(g, X + 1, Y, 13); set(g, X, Y + 1, 13); set(g, X + 1, Y + 1, 13);
      set(g, toe > 0 ? X + 2 : X - 1, Y + 1, 14);
    };
    if (sn >= 0) { leg(-1); leg(1); } else { leg(1); leg(-1); }

    // torso: shirt above, dungarees below
    const y0 = round(r.cy), y1 = round(r.py + .5), hw = 2.9 + .5 * abs(cs) - .5;
    for (let y = y0; y <= y1; y++) {
      const u = (y - y0) / max(1, y1 - y0), mx = mix(r.cx, r.px, u), a = round(mx - hw), b = round(mx + hw);
      for (let x = a; x <= b; x++) {
        const d = x - mx - sn * 1.6;
        let c = (y - y0) % 2 ? 12 : 11;
        const bib = front && abs(d) < 1.9 * abs(cs) + .6;
        if (u > .55 || y >= y1 - 1 || (bib && y > y0 + 1)) c = x >= b - (sn < 0 ? 0 : 1) + 1 || x === b ? 10 : 9;
        else if (abs(abs(d) - 1.6) < .5) c = 9;
        set(g, x, y, c);
      }
      if (front && y === y0 + 3 && y < y1) set(g, mx + sn * 1.6, y, 10);
    }

    // outer leaves sit behind the head
    drawLeaf(0); drawLeaf(1);

    // head
    const sq = clamp((p.c - 1.5) * .12, -.15, .3), RX = 5.1 + sq, RY = 4.5 - sq, ct = cos(p.tilt), si = sin(p.tilt);
    const hc = [round(r.hx * 2) / 2, round(r.hy * 2) / 2], head = new Set();
    for (let y = floor(hc[1] - 6); y <= hc[1] + 6; y++) for (let x = floor(hc[0] - 6); x <= hc[0] + 6; x++) {
      const dx = x - hc[0], dy = y - hc[1], u = dx * ct + dy * si, v = -dx * si + dy * ct;
      const e = (u / RX) ** 2 + (v / RY) ** 2;
      if (e > 1) continue;
      let c = 2;
      if (v < -1.6 + .5 * sin(u * 1.7 + sn * 4)) c = u < -.8 && u > -3.4 && v < -2 && v > -3.6 ? 5 : 4;
      else if (e > .62 && u > .5 && v > -.5 || v > RY - 1.2) c = 3;
      head.add(y * W + x);
      set(g, x, y, c);
    }
    // seam under the chin so the head reads apart from the shirt
    for (const k of head) { const x = k % W, y = floor(k / W); if (!head.has(k + W) && get(x, y + 1) && y + 1 < W) set(g, x, y + 1, 1); }
    const face = (u, v, c) => set(g, hc[0] + u * ct - v * si, hc[1] + u * si + v * ct, c);
    if (front) {
      const s = sn * 2.6, sp = 2 * max(.45, cs), blink = p.shut || f % 77 < 4;
      for (const e of [-1, 1]) {
        const u = s + e * sp;
        if (abs(u) > 4.4) continue;
        if (blink || (p.wink && e < 0)) { face(u, .8, 1); face(u + e * .9, .8, 1); }
        else { face(u, 0, 1); face(u, 1, 1); }
        if (abs(u + e * 1.5) < 4.4) face(u + e * 1.5, 2, 5);
      }
      if (p.mouth === 1) { face(s - .5, 2, 1); face(s + .5, 2, 1); face(s - .1, 3, 13); }
      else if (p.mouth === 2) { face(s, 2.4, 1); }
      else { face(s - .6, 2.2, 1); face(s + .5, 2.2, 1); }
    }
    drawLeaf(2);

    // near arms over the body
    let hL, hR;
    if (!Lback) hL = arm(-1, true); if (!Rback) hR = arm(1, true);

    // outline
    const ol = new Uint8Array(W * W);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++)
      if (!get(x, y) && (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1))) ol[y * W + x] = 1;

    // effects
    const k = p.k, t = p.t;
    if (k === 5) {
      const s = t < 2 ? 1 : -1, u = t % 2, h = s > 0 ? hR : hL;
      if (h) for (let i = 0; i < 7; i++) {
        const age = (u * 2.2 + i / 7) % 1, born = u - age / 2.2;
        if (born < .6 || born > 1.6) continue;
        set(fx, h[0] + s * (1.6 + age * (2 + i % 3)), h[1] + 1 + age * age * (FLOOR - h[1]), i % 3 ? 22 : 16);
      }
    }
    if (k === 6 && t > .7 && t < 3.6) for (let i = 0; i < 14; i++) {
      const born = .7 + i * .16, age = (t - born) / .75; if (age < 0 || age > 1) continue;
      const a = i * 2.4;
      set(fx, 16 + cos(a) * (6 + 9 * age), 15 - 5 * age + 17 * age * age + sin(a) * 1.5, i % 2 ? 23 : 10);
    }
    if (k === 7) {
      if (t > 1.95 && t < 2.6) { const a = (t - 1.95) / .65; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) if (a < 1 - i * .15) set(fx, 16 + s * (5 + i + 6 * a), 29 - i * a * 1.6, 20); }
      if (t > 1.3) for (let i = 0; i < 8; i++) {
        const tw = (t * 1.5 + i * .37) % 1.2, x = [3, 28, 6, 25, 2, 29, 9, 23][i], y = [6, 5, 14, 13, 20, 19, 3, 2][i];
        if (tw < .7) { set(fx, x, y, 23); if (tw > .2 && tw < .5) for (const [i2, j2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(fx, x + i2, y + j2, 11); }
      }
    }

    // backdrop: greenhouse glass and a floor that lights on the beat
    if (bg) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      let c;
      if (y < 25) {
        c = 15;
        if ((x + y) % 11 < 2 && y < 23) c = 16;
        if (x % 10 === 5 || y === 12) c = 17;
        if (y === 24) c = 17;
      } else {
        const row = y < 27 ? 0 : y < 29 ? 1 : 2, w = [4.6, 5.4, 6.4][row], q = floor((x - 16) / w + 100);
        c = (q + row) % 2 ? 18 : 19;
        if ((q * 3 + row * 5 + floor(beat) * 2) % 7 === 0 && beat % 1 < .6) c = 20;
        const sw = 7 - p.hop * .7;
        if (((x - 15.5 - p.x) / sw) ** 2 + ((y - 29.6) / 1.5) ** 2 < 1) c = 21;
      }
      back[y * W + x] = c;
    }
    for (let i = 0; i < W * W; i++) back[i] = g[i] || ol[i] || fx[i] || back[i];
    return back;
  }

  const api = { W, FPS, BEAT, BEATS, N, PAL, names: MOVES.map(m => m[0]), leaves, drawFrame,
    render(bg = true) { const l = leaves(); return Array.from({ length: N }, (_, f) => drawFrame(f, l, bg)); } };
  if (typeof module !== 'undefined') module.exports = api; else root.Dancer = api;
})(typeof self !== 'undefined' ? self : this);
