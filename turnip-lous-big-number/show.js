// Turnip Lou's big number. 32x32, 25 fps, 125 bpm. Pose to pose: every key lands ON its beat.
(function (root) {
  const W = 32, FPS = 25, BEAT = 12, BEATS = 36, N = BEAT * BEATS, FLOOR = 28;
  const PAL = [null, '#2b1433', '#fff3dc', '#e3bfc0', '#c4337a', '#ec6fa6', '#4faf43', '#2c7a3f', '#a5e35c', '#f4b32f', '#c67a1b', '#fffdf4', '#2b8f9e', '#d9382f', '#ff8469',
    '#3a2a78', '#8ad6e6', // 15 back wall, 16 lens glint
    '#8d84e8', '#ff9d8a', '#7fdcc4', '#ffd873', // 17-20 spotlight gels: violet, coral, mint, gold
    '#d2ccff', '#ffd6c9', '#c9f7ea', '#fff07a', // 21-24 bright gels; 23 doubles as Lou's glove slot (remapped below)
    '#b3203f', '#7d1433', '#e0455a', '#ffc94d', // 25 curtain, 26 fold, 27 highlight, 28 gold trim
    '#5a3a8c', '#48307a', '#1f1547', // 29 floor, 30 floor dark, 31 unlit
    '#ff5fa2', '#4fd0ff'];               // 32, 33 confetti
  // glove colour must stay index 23 in the shared body code
  PAL[23] = '#fff07a'; PAL[24] = '#fff6c4'; PAL.push('#c9f7ea'); // 34 bright mint
  const GEL = [17, 18, 19, 20], BRIGHT = [21, 22, 34, 24];
  const { sin, cos, PI, abs, round, floor, min, max, hypot, atan2, sqrt } = Math, TAU = PI * 2;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, p) => a + (b - a) * p;
  const ss = (t, a, b) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p); };
  const REST = { x: 0, c: 1, hop: 0, sway: 0, lean: 0, tilt: 0, hx: 0, hy: 0, turn: 0, lx: -5, ly: 4, rx: 5, ry: 4, ld: 1, rd: 1,
    flx: -3, fly: 0, frx: 3, fry: 0, mouth: 0, shut: 0, wink: 0, claw: 0, shades: 0 };
  const flipPose = p => { // mirror left and right
    const o = { ...p }, m = { lx: 'rx', rx: 'lx', flx: 'frx', frx: 'flx' }, w = { ly: 'ry', ry: 'ly', fly: 'fry', fry: 'fly' };
    const q = { ...REST, ...p };
    for (const k in m) o[k] = -q[m[k]]; for (const k in w) o[k] = q[w[k]];
    for (const k of ['x', 'sway', 'lean', 'tilt', 'hx', 'turn']) o[k] = -q[k];
    return o;
  };

  // [beat it lands on, frames of travel, pose, accent 0-3]
  const K = [];
  const key = (t, d, pose, hit = 0) => K.push({ t, d, hit, pose: { ...REST, ...pose } });
  const BACK = { turn: PI, sway: 1.8, lean: -.8, tilt: -.12, lx: 3.6, ly: 4.8, rx: -3.6, ry: 4.8, flx: 3.4, frx: -3 };
  // 1. The reveal
  key(0, 1, BACK);
  key(2, 4, { ...BACK, sway: -2, lean: 1, tilt: .16, rx: -8.4, ry: -6 }, 2);
  key(3, 3, { ...BACK, sway: 2, lean: -1, tilt: -.16, rx: -11, ry: -.5 }, 1);
  key(4, 6, { c: 2, lx: -11, ly: -2.4, rx: 11, ry: -2.4, flx: -4.8, frx: 4.8, mouth: 1 }, 3);
  // 2. Hip hits
  const HIP = { sway: 2.6, lean: -1.6, tilt: -.24, c: 1.2, lx: -4, ly: 4.8, rx: 11, ry: 1.8, flx: -3.4, frx: 3.6, fly: 0, hx: -.4 };
  key(5, 4, HIP, 1); key(6, 4, flipPose(HIP), 1);
  key(6.5, 3, { ...HIP, ry: -4.4, rx: 9.6 }, 1); key(7, 3, { ...flipPose(HIP), ly: -4.4, lx: -9.6 }, 1);
  key(7.5, 3, { c: 3.4, lx: -2.4, ly: 2, rx: 2.4, ry: 2, hy: 1, shut: 1 });
  key(8, 3, { c: .2, lx: -9, ly: -5.4, rx: 9, ry: -5.4, flx: -4, frx: 4, mouth: 1 }, 2);
  // 3. Twist it down, twist it up
  for (let i = 0; i < 7; i++) {
    const s = i % 2 ? 1 : -1, dn = [1.2, 2.2, 3.2, 3.9, 3.2, 2.2, 1.2][i];
    key(8.5 + i / 2, 4, { c: dn, sway: 1.9 * s, lean: -1.3 * s, turn: -.55 * s, tilt: .14 * s, lx: -6.4 - 3.4 * s, ly: 1.4 + 1.4 * s, rx: 6.4 - 3.4 * s, ry: 1.4 - 1.4 * s,
      flx: -3.4 + s * .8, frx: 3.4 + s * .8, mouth: i > 2 && i < 5 ? 2 : 0 });
  }
  // 4. Full stop, then brush the dirt off
  key(12, 3, { c: .3, lx: -4.4, ly: 5.4, rx: 4.4, ry: 5.4, flx: -2, frx: 2 }, 1);
  const BRUSH = { c: .8, turn: -.4, tilt: -.2, sway: .8, lx: -4, ly: 4.8, rx: -3.4, ry: .2, flx: -2.6, frx: 2.8 };
  key(13, 4, BRUSH); key(13.5, 2, { ...BRUSH, turn: .1, tilt: -.05, rx: 11, ry: -2.6 }, 1);
  key(14, 4, flipPose(BRUSH)); key(14.5, 2, { ...flipPose(BRUSH), turn: -.1, tilt: .05, lx: -11, ly: -2.6 }, 1);
  key(15, 3, { c: .4, lx: -2.6, ly: 1.2, rx: 2.6, ry: 1.2, tilt: .22, hx: .6, wink: 1, sway: -1.2, flx: -2.6, frx: 3 }, 1);
  // 5. Slides and the spin
  const SLIDE = { x: -6, c: 2.4, lean: 2.6, sway: -.6, tilt: .3, turn: -.5, lx: -4, ly: 4.6, rx: 10.4, ry: -3.4, flx: -9.4, frx: -1, mouth: 1 };
  key(16.4, 9, SLIDE, 1); key(17.8, 11, flipPose(SLIDE), 1);
  key(18.8, 6, { c: 3, turn: -.9, lean: -1, lx: 1, ly: 1.4, rx: 7, ry: .5, flx: -2, frx: 2.4 });
  key(20, 13, { turn: TAU * 2, c: -.2, lx: -10, ly: -4.4, rx: 10, ry: -4.4, flx: -1.6, frx: 1.6, mouth: 1 }, 2);
  // 6. The splits
  key(21, 3, { c: 5.4, lx: -11, ly: -1.6, rx: 11, ry: -1.6, flx: -8.4, frx: 8.4, mouth: 2 }, 3);
  key(22, 4, { c: 5.4, lx: -3.6, ly: 3.6, rx: 7.6, ry: -6.4, tilt: .24, lean: 1, flx: -8.4, frx: 8.4, mouth: 1 }, 1);
  key(23, 7, { c: 0, lx: -3.4, ly: 5.6, rx: 3.4, ry: 5.6, flx: -1.8, frx: 1.8, hy: -.4 }, 1);
  // 7. Kicks and shimmy
  const KICK = { c: .4, lean: -2.6, sway: -.8, tilt: -.26, lx: -10, ly: -4.2, rx: 4.6, ry: 3.6, flx: -1.8, frx: 7.6, fry: 6, mouth: 1 };
  const DIP = { c: 2.8, lx: -3, ly: 1.6, rx: 3, ry: 1.6, flx: -2.6, frx: 2.6 };
  key(24, 3, KICK, 2); key(24.5, 3, DIP); key(25, 3, flipPose(KICK), 2); key(25.5, 3, DIP);
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; key(26 + i / 3, 3, { c: 1.4 + i * .45, turn: .6 * s, lean: 1.2 * s, sway: -.8 * s, tilt: -.12 * s, lx: -6.4, ly: 2.4 + 1.6 * s, rx: 6.4, ry: 2.4 - 1.6 * s, flx: -4, frx: 4, mouth: i > 2 ? 1 : 0 }); }
  // 8. The leap, the shades, the pose
  key(28.4, 5, { c: 4.8, lx: -6, ly: 5, rx: 6, ry: 5, hy: 1.6, flx: -3, frx: 3, shut: 1 });
  key(28.9, 4, { c: 0, lx: -10, ly: -4.6, rx: 10, ry: -4.6, flx: -6.4, fly: 1.4, frx: 6.4, fry: 1.4, mouth: 1 }, 1);
  key(30, 3, { c: 4, lx: -6.6, ly: 3.4, rx: 6.6, ry: 3.4, flx: -4.6, frx: 4.6, hy: 1.2, shut: 1 }, 3);
  key(30.75, 4, { c: 1.2, lx: -4, ly: 4.8, rx: 3.6, ry: -3.4, tilt: -.1, shut: 1, flx: -3, frx: 3 });
  const STAR = { c: 1.2, sway: -2.4, lean: 1.4, tilt: .24, lx: -4, ly: 4.8, rx: 8, ry: -6.2, flx: -3.6, frx: 4, mouth: 1, shades: 1 };
  key(31.5, 3, STAR, 3);
  // 9. The bow
  key(33.2, 6, { c: 2, hy: 4, hx: .6, lean: .8, tilt: .3, rx: -1.5, ry: 3.4, lx: -8, ly: 1, flx: -2.6, frx: 2, shades: 1 });
  key(34.2, 5, { ...STAR, shades: 1, rx: 10, ry: -4 }, 1);
  key(35.6, 4, BACK);

  const DISC = { mouth: 1, shut: 1, wink: 1, claw: 1, shades: 1 }, FEET = { flx: 1, fly: 1, frx: 1, fry: 1, x: 1 };
  const LAG = { tilt: 1, hx: 1, hy: 1, lx: .7, ly: .7, rx: .7, ry: .7 }; // hips lead, hands and head follow
  function poseAt(f) {
    f = ((f % N) + N) % N;
    const out = {}, val = (n, g) => {
      let i = 0; while (i + 1 < K.length && g > K[i + 1].t * BEAT - K[i + 1].d) i++;
      const k = K[i], a = K[(i + K.length - 1) % K.length].pose[n], b = k.pose[n];
      const from = n === 'turn' ? Math.atan2(sin(a), cos(a)) : a, land = k.t * BEAT, u = clamp((g - land + k.d) / k.d), after = g - land;
      if (i === 0) return DISC[n] ? b : b;
      if (DISC[n]) return u > .5 ? b : a;
      const e = u * u * (3 - 2 * u);
      if (FEET[n] || n === 'turn') return mix(from, b, n === 'turn' ? u : e);
      const over = .17; // punch past the pose, then settle back into the hold
      let v = after < 0 ? mix(from, b, e * (1 + over)) : b + (b - from) * over * Math.exp(-after / 1.9) * cos(after * 1.15);
      return v;
    };
    for (const n in REST) out[n] = val(n, f - (LAG[n] || 0));
    // wind-up: just before a move leaves, lean the opposite way for two frames
    const nx = K.findIndex(k => k.t * BEAT - k.d > f && k.t * BEAT - k.d - f <= 2);
    if (nx > 0) for (const n of ['lx', 'ly', 'rx', 'ry', 'sway', 'lean', 'tilt', 'c']) out[n] -= (K[nx].pose[n] - K[nx - 1].pose[n]) * .1;
    // steps lift off the floor
    const mv = K.findIndex(k => f > k.t * BEAT - k.d && f < k.t * BEAT);
    if (mv > 0 && K[mv].d < 9) for (const [x, y] of [['flx', 'fly'], ['frx', 'fry']]) { const d = abs(K[mv].pose[x] - K[mv - 1].pose[x]); if (d > .5 && K[mv].pose.c < 5) out[y] += sin(PI * (f - K[mv].t * BEAT + K[mv].d) / K[mv].d) * min(1.8, d * .6); }
    const b = f / BEAT, j = clamp((b - 28.6) / 1.35);
    out.hop = b > 28.6 && b < 29.95 ? 4 * (1 - (2 * j - 1) ** 4) : 0; // hang time
    if (b > 1 && b < 34 && out.hop === 0 && out.c < 5) out.c += .7 * Math.exp(-(b % 1) * 5); // body lands into every beat
    out.b = b; return out;
  }

  // joint positions for a pose
  function rig(p) {
    const px = 16 + p.x + p.sway, py = FLOOR - 7 + p.c - p.hop;
    const cx = 16 + p.x + p.lean, cy = py - 5 + p.c * .12;
    const hx = cx + p.hx + p.tilt * 2.5, hy = cy - 4.6 + p.hy;
    return { px, py, cx, cy, hx, hy, top: [hx + sin(p.tilt) * 4.2, hy - cos(p.tilt) * 4.2] };
  }


  const FAN = [-.62, .62, 0], LEN = [5, 5, 5.8];
  function leaves() {
    const st = FAN.map(() => ({ a: 0, v: 0, s: 1, sv: 0 })), out = [];
    let pr = rig(poseAt(-2)).top, pv = [0, 0];
    for (let f = -40; f < N; f++) {
      const p = poseAt(f), top = rig(p).top, v = [top[0] - pr[0], top[1] - pr[1]], acc = [v[0] - pv[0], v[1] - pv[1]];
      const row = st.map((s, i) => { // stiff springs: one whip, then still
        const rest = p.tilt * .9 + FAN[i];
        s.v += (rest - s.a) * .34 - v[0] * .1 - acc[0] * .05 + (i === 2 ? 0 : FAN[i]) * v[1] * .16; s.v *= .62; s.a = clamp(s.a + s.v, -2, 2);
        s.sv += (1 - s.s) * .34 + v[1] * .06; s.sv *= .62; s.s = clamp(s.s + s.sv, .6, 1.25);
        return { a: s.a, bend: clamp(-s.v * 2, -.8, .8), s: s.s };
      });
      if (f >= 0) out.push(row); pr = top; pv = v;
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


  const tips = p => { // where hands and feet are, for smears
    const r = rig(p), cs = cos(p.turn), o = [];
    for (const [s, x, y] of [[-1, p.lx, p.ly], [1, p.rx, p.ry]]) { const e = ik(r.cx + s * 3.1 * cs, r.cy + .6, r.cx + x, r.cy + y, 4.1, 1); o.push([e[2], e[3]]); }
    o.push([16 + p.flx, FLOOR - p.fly - p.hop], [16 + p.frx, FLOOR - p.fry - p.hop]); return o;
  };
  const HITS = K.filter(k => k.hit);
  const hitAt = f => { let h = null; for (const k of HITS) { const a = f - round(k.t * BEAT); if (a >= 0 && a < 14) h = { a, n: k.hit, t: k.t }; } return h; };
  const rnd = i => { const v = sin(i * 127.1 + 3.7) * 43758.5453; return v - floor(v); };

  function drawFrame(f, leaf, bg = true) {
    f = ((f % N) + N) % N;
    const g = new Uint8Array(W * W), back = new Uint8Array(W * W), fx = new Uint8Array(W * W), top = new Uint8Array(W * W);
    const p = poseAt(f), r = rig(p), lv = leaf[f], b = p.b, sn = sin(p.turn), cs = cos(p.turn), front = cs > -.15, hit = hitAt(f);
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
      const s = sn * 2.6, sp = 2 * max(.45, cs), blink = !p.shades && (p.shut || f % 77 < 3);
      for (const e of [-1, 1]) {
        const u = s + e * sp;
        if (abs(u) > 4.4) continue;
        if (blink || (p.wink && e < 0 && !p.shades)) { face(u, .8, 1); face(u + e * .9, .8, 1); }
        else if (!p.shades) { face(u, 0, 1); face(u, 1, 1); }
        if (abs(u + e * 1.5) < 4.4) face(u + e * 1.5, 2, 5);
      }
      if (p.shades) { for (let u = -4; u <= 4; u++) if (abs(u + s * .6) < 4.4) face(u, 0, 1); for (const e of [-1, 1]) for (const d of [0, 1]) face(s + e * (sp - .5 + d), 1, 1); face(s + sp + .5, 0, 11); }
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


    const dark = b < 2 || b > 35.3, half = b >= 2 && b < 4;

    // smears: a hand or foot that jumps far leaves a solid streak for one frame
    if (f > 0) { const A = tips(poseAt(f - 1)), B = tips(p);
      A.forEach((a, i) => { const e = B[i], d = hypot(e[0] - a[0], e[1] - a[1]); if (d < 2.4) return;
        for (let s = 0; s <= 14; s++) { const u = s / 14, x = mix(a[0], e[0], u), y = mix(a[1], e[1], u); set(fx, x, y, i < 2 ? 23 : 14); if (u > .4) { set(fx, x + .8, y + .6, i < 2 ? 11 : 14); } } }); }
    if (b > 19 && b < 20) for (let i = 0; i < 4; i++) { const y = 13 + i * 4, w = 6 + (i + f) % 3, o = (f * 3 + i * 5) % 6; for (let x = 0; x < 4; x++) { set(fx, 16 - w - x + o % 3, y, 11); set(fx, 16 + w + x - o % 3, y + 1, 11); } }

    // impact: burst lines and floor dust
    if (hit && hit.n >= 2 && hit.a < 5) for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .2, r0 = 12 + hit.a * 1.6; for (let s = 0; s < (hit.n === 3 ? 4 : 2) - hit.a * .5; s++) set(fx, 16 + cos(a) * (r0 + s), 15 + sin(a) * (r0 + s) * .9, i % 2 ? 11 : 24); }
    if ([21, 30].some(t => b >= t && b < t + .7)) { const u = (b % 1) / .7, w = b < 22 ? 9 : 6; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) if (u < 1 - i * .16) set(fx, 16 + s * (w + i + 5 * u), 29 - i * u * 2.4, 21); }
    if (b >= 13.5 && b < 13.95 || b >= 14.5 && b < 14.95) { const s = b < 14 ? -1 : 1, u = (b % .5) / .45; for (let i = 0; i < 4; i++) set(fx, 16 + s * (6 + (3 + i) * u), 14 - i * u * 1.8 + 5 * u * u, 11); }
    if (b > 15 && b < 15.8 || b > 31.7 && b < 32.3) { const X = b < 16 ? 25 : 21, Y = b < 16 ? 8 : 9, big = (b * 6 % 2) < 1; set(top, X, Y, 11); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (big) set(top, X + i, Y + j, 24); }
    if (b > 31.5 && b < 35.4) for (let i = 0; i < 34; i++) { // confetti cannon, then drift
      const a = (b - 31.5 - rnd(i) * .25) * .48; if (a < 0) continue; const s = i % 2 ? 1 : -1, x = 16 + s * 15 - s * (24 * rnd(i + 50)) * (1 - Math.exp(-a * 6)), y = 28 - (30 * (.5 + .5 * rnd(i + 9))) * (1 - Math.exp(-a * 7)) + 15 * a * a + 6 * a;
      if (y < 29) set(i % 3 ? fx : top, x + sin(b * 7 + i) * .8, y, [32, 33, 24, 8, 14][i % 5]); }

    // stage
    if (bg) {
      const sec = b < 4 ? 0 : b < 8 ? floor(b) % 4 : b < 12 ? 1 : b < 16 ? 0 : b < 20 ? 2 : b < 24 ? 3 : b < 28 ? floor(b * 1) % 4 : b < 30 ? 0 : 3;
      const lit = dark ? 0 : hit && hit.n >= 2 && hit.a < 3 ? 2 : 1, cx = 16 + p.x * .9, flash = hit && hit.n === 3 && hit.a < 2;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
        const w = 4 + y * .42, inCone = abs(x - .5 - mix(16, cx, y / 25) + .5) < w; let c;
        if (y < 25) c = lit && (inCone || flash) ? (lit === 2 ? BRIGHT : GEL)[sec] : 15;
        else {
          const pool = ((x - cx + .5) / 12) ** 2 + ((y - 28) / 3.2) ** 2 < 1;
          c = lit && pool ? BRIGHT[sec] : (x + (y > 27 ? 2 : 0)) % 6 < 1 ? 30 : 29; if (dark && c !== 31) c = 30;
          const sw = (p.c > 5 ? 9 : 6) - p.hop * .6; if (!dark && ((x - 15.5 - p.x) / sw) ** 2 + ((y - 29.4) / 1.3) ** 2 < 1) c = GEL[sec];
        }
        if (y === 31) c = x % 4 === 1 ? ((floor(x / 4) + floor(b * 2)) % 2 || dark ? 28 : 11) : 1; // footlights
        back[y * W + x] = c;
      }
    }
    // curtain: wings stay in view, the rest sweeps open and shut with a heavy hem
    if (bg) {
      const open = b < 18 ? ss(b, .2, 1.5) : 1 - ss(b, 34.7, 35.5), edge = mix(16.5, 2.4, open);
      for (let y = 0; y < 31; y++) for (let x = 0; x < W; x++) {
        const d = min(x, 31 - x), drag = open > 0 && open < 1 ? (b < 18 ? 1 : -1) * sin(open * PI) * (y / 31) * 3 : 0, e = edge + drag + (y > 27 ? .6 : 0);
        const val = y < 2 || y === 2 && x % 6 < 4 && x % 6 > 0;
        if (d < e || val) { const fold = floor(d * (16.5 / max(4, edge)) * .9 + y * .04) % 4, c = y === 30 || !val && d + 1 >= e ? 28 : fold === 0 ? 26 : fold === 2 ? 27 : 25; (edge > 3 ? top : back)[y * W + x] = c; }
      }
    }
    let out = new Uint8Array(W * W);
    const sil = b < 2; // before the light hits he is only a shape
    for (let i = 0; i < W * W; i++) out[i] = top[i] || (sil && bg && g[i] ? 1 : sil && bg && ol[i] ? (b > .9 ? 17 : 1) : 0) || g[i] || ol[i] || fx[i] || back[i];
    // the floor takes the hit
    if (hit && hit.n === 3 && hit.a < 4 && bg) { const dy = [1, -1, 1, 0][hit.a], o2 = new Uint8Array(W * W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) o2[y * W + x] = out[clamp(y - dy, 0, 31) * W + x]; out = o2; }
    return out;
  }
  const SCENES = [['Reveal', 0], ['Hip hits', 4.5], ['Twist', 8], ['Brush it off', 12], ['Slide and spin', 15.6], ['Splits', 20.4], ['Kicks', 23.5], ['Leap and shades', 28], ['Bow', 33]];
  const api = { W, FPS, BEAT, BEATS, N, PAL, SCENES, leaves, drawFrame, hits: K.filter(k => k.hit).map(k => [round(k.t * BEAT), k.hit]),
    render(bg = true) { const l = leaves(); return Array.from({ length: N }, (_, f) => drawFrame(f, l, bg)); } };
  if (typeof module !== 'undefined') module.exports = api; else root.Show = api;
})(typeof self !== 'undefined' ? self : this);
