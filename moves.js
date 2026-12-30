// AbStreak moves: original exercise animations drawn in code. No images, no libraries, works offline.
// Use: AbMoves.play(canvas, exerciseId) -> {pause(), resume(), stop()}   AbMoves.has(id)
// Units are cm. x = along the mat (head at -x), y = up, z = toward the viewer.
(function (root) {
  'use strict';
  const { sin, cos, PI, sqrt, hypot, max, min, abs, atan2 } = Math, R = PI / 180;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len = a => hypot(a[0], a[1], a[2]);
  const unit = a => mul(a, 1 / (len(a) || 1)), mix = (a, b, k) => add(a, sub(b, a), k);
  const lerp = (a, b, k) => a + (b - a) * k;
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const spin = (v, k, t) => add(add(mul(v, cos(t)), cross(k, v), sin(t)), k, dot(k, v) * (1 - cos(t)));
  const ease = k => k * k * k * (k * (k * 6 - 15) + 10);
  // 0 -> 1 -> 0 over one rep, with a short hold at each end
  const rep = (p, hold = .1) => {
    const m = .5 - hold;
    return p < m ? ease(p / m) : p < .5 ? 1 : p < .5 + m ? 1 - ease((p - .5) / m) : 0;
  };
  const Z = [0, 0, 1], UP = [0, 1, 0], S = [1, -1];
  const ARM = [29, 25], LEG = [43, 42];

  function bend(a, b, [l1, l2], pole) { // two-bone reach
    let d = sub(b, a), L = min(max(len(d), abs(l1 - l2) + .5), l1 + l2 - .05);
    d = unit(d);
    const m = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = sqrt(max(0, l1 * l1 - m * m));
    const side = unit(sub(pole, mul(d, dot(pole, d))));
    return [add(add(a, d, m), side, h), add(a, d, L)];
  }

  /* ---------- poses ---------- */
  // lying on the back, upper body curled by `a` degrees and twisted by `tw`
  function supine(a, tw = 0) {
    const P = [0, 10, 0], W = [-21, 9.5, 0], u = [-cos(a * R), sin(a * R), 0], f = [sin(a * R), cos(a * R), 0];
    const C = add(W, u, 29), sz = spin(Z, u, tw * R), h = (a * 1.15 + 4) * R;
    const hu = [-cos(h), sin(h), 0], hf = spin([sin(h), cos(h), 0], u, tw * .5 * R);
    return { P, W, C, sz, hz: Z, f, hf, hu, H: add(C, hu, 20) };
  }
  const handsBehindHead = b => {
    b.hands = S.map(s => add(add(add(b.H, b.hf, -5), b.sz, s * 10), b.hu, -1));
    b.elbow = S.map(s => add(add(mul(b.sz, s), b.hu, .35), b.hf, .25));
  };
  const armsOnFloor = b => {
    b.hands = S.map(s => [b.C[0] + 52, 4, s * 25]);
    b.elbow = S.map(s => [0, .1, s]);
  };
  const feetFlat = (b, x) => {
    b.feet = S.map(s => [x, 6, s * 10]); b.knee = S.map(() => UP); b.toe = S.map(() => [1, -.12, 0]);
  };

  const M = {
    0: { name: 'Abdominal Crunches', sec: 2.8, cam: [-24, 13], pose(p) {
      const b = supine(lerp(2, 42, rep(p))); handsBehindHead(b); feetFlat(b, 40); return b;
    } },
    1: { name: 'Leg Raises', sec: 3.6, cam: [-24, 13], pose(p) {
      const b = supine(0), t = lerp(9, 86, rep(p)) * R, d = [cos(t), sin(t), 0]; armsOnFloor(b);
      b.feet = S.map(s => add([0, 10, s * 8], d, 84.4)); b.knee = S.map(() => [-sin(t), cos(t), 0]);
      b.toe = S.map(() => unit([-sin(t) + d[0] * .8, cos(t) + d[1] * .8, 0])); return b;
    } },
    3: { name: 'Plank', sec: 3.6, cam: [-22, 11], pose(p) {
      const br = sin(p * 2 * PI) * .9, C = [-55, 35 + br * .5, 0], P = [-5.5, 30 + br, 0];
      return { C, P, W: add(mix(C, P, .58), [0, br * .5, 0]), sz: Z, hz: Z, f: [0, -1, 0], hu: unit([-1, .12, 0]), hf: [-.12, -1, 0],
        H: add(C, unit([-1, .12, 0]), 20), hands: S.map(s => [-81, 4, s * 13]), elbow: S.map(s => [.6, -1, s * .1]),
        feet: S.map(s => [78, 16, s * 9]), knee: S.map(() => [0, -1, 0]), toe: S.map(() => unit([-.3, -1, 0])) };
    } },
    7: { name: 'Russian Twist', sec: 2.8, cam: [-42, 14], pose(p) {
      const k = 1 - 2 * rep(p, .06), lean = 36 * R, u = [-sin(lean), cos(lean), 0], f = [cos(lean), sin(lean), 0];
      const P = [0, 10, 0], C = add(P, u, 50), t = k * 48 * R, ff = spin(f, u, -t), sz = spin(Z, u, -t);
      const hand = add(add(C, ff, 34), u, -14 - 15 * k * k);
      return { P, C, W: add(add(P, u, 22), f, -3), sz, hz: spin(Z, u, -t * .15), f: ff, hu: unit(add(u, f, .25)), hf: spin(f, u, -t * .75),
        H: add(C, unit(add(u, f, .25)), 19), hands: S.map(s => add(hand, sz, s * 2.5)), elbow: S.map(s => add(mul(sz, s), u, -.8)),
        feet: S.map(s => [50, 24, s * 7 - k * 3]), knee: S.map(() => UP), toe: S.map(() => unit([1, .35, 0])) };
    } },
    8: { name: 'Bicycle Crunches', sec: 2.6, cam: [-26, 14], pose(p) {
      const w = rep(p, .05), k = 2 * w - 1, b = supine(36, k * -30); handsBehindHead(b);
      b.feet = S.map(s => { const q = s > 0 ? w : 1 - w; return [lerp(82, 26, q), lerp(24, 42, q) + sin(q * PI) * 6, s * 8]; });
      b.knee = S.map(() => [-.7, 1, 0]); b.toe = S.map(() => unit([1, .45, 0])); return b;
    } },
    12: { name: 'Mountain Climber', sec: 1.5, cam: [-22, 11], pose(p) {
      const w = .5 - .5 * cos(p * 2 * PI), hop = sin(p * 2 * PI) ** 2 * 6, C = [-52, 57, 0], P = [-4, 51 + hop, 0], hu = unit([-1, .2, 0]);
      return { C, P, W: add(mix(C, P, .58), [0, 1.5, 0]), sz: Z, hz: Z, f: [0, -1, 0], hu, hf: unit([-.35, -1, 0]), H: add(C, hu, 20),
        hands: S.map(s => [-54, 4, s * 18]), elbow: S.map(s => [1, 0, s * .4]),
        feet: S.map(s => { const q = s > 0 ? w : 1 - w; return [lerp(70, 6, q), 16 + sin(q * PI) * 10, s * 9]; }),
        knee: S.map(() => [-1, -.35, 0]), toe: S.map(() => unit([-.35, -1, 0])) };
    } },
    15: { name: 'Jumping Jacks', sec: 1.5, cam: [-14, 8], stand: true, pose(p) {
      const w = .5 - .5 * cos(p * 2 * PI), hop = sin(p * 2 * PI) ** 2 * 7, X = [1, 0, 0], sp = lerp(9, 36, w);
      const y = 6 + hop + sqrt(84 * 84 - (sp - 9) ** 2) - 1.2, a = lerp(14, 163, w) * R, P = [0, y, 0], C = [0, y + 50, 0];
      return { P, C, W: [0, y + 22, 0], sz: X, hz: X, f: Z, hu: UP, hf: Z, H: [0, y + 70, 1],
        hands: S.map(s => add([s * 17, y + 50, 0], [s * sin(a), -cos(a), .1], 53)), elbow: S.map(s => [s, 0, -.3]),
        feet: S.map(s => [s * sp, 6 + hop, 0]), knee: S.map(s => [s * .3, 0, 1]), toe: S.map(s => unit([s * .45, -.12 - hop * .06, 1])) };
    } },
    48: { name: 'Butt Bridge', sec: 3, cam: [-24, 13], pose(p) {
      const t = lerp(1, 25, rep(p, .14)) * R, b = supine(0), d = [cos(t), sin(t), 0];
      b.P = add(b.C, d, 50); b.W = add(b.C, d, 29); b.f = [-sin(t), cos(t), 0]; armsOnFloor(b); feetFlat(b, 37); return b;
    } }
  };

  /* ---------- the rest: helpers ---------- */
  const dir = t => [-cos(t * R), sin(t * R), 0], front = t => [sin(t * R), cos(t * R), 0];
  // upper body in the side view. t0 = lower back angle, t1 = chest angle (0 flat, 90 upright), g = -1 for face down
  function trunk(P, t0, t1, { tw = 0, lat = 0, g = 1, nod = 5 } = {}) {
    const f0 = mul(front(t1), g); let u = dir(t1), sz = Z;
    const turn = v => spin(spin(v, f0, lat * R), u, tw * R);
    const ul = spin(u, f0, lat * R), W = add(P, dir(t0), 21), C = add(W, ul, 29);
    sz = spin(spin(Z, f0, lat * R), ul, tw * R);
    const f = spin(f0, ul, tw * R), hu = spin(dir(t1 + nod), f0, lat * 1.2 * R), hf = spin(mul(front(t1 + nod), g), ul, tw * .6 * R);
    return { P, W, C, sz, hz: Z, f, hu, hf, H: add(C, hu, 20) };
  }
  // upper body lying on the right side, facing the viewer
  function sideTrunk(P, t0, t1) {
    const u = dir(t1), v = dir(t0), W = add(P, v, 21);
    const C = add(W, u, 29), hu = dir(t1 + 3), down = w => [-w[1], w[0], 0];
    return { P, W, C, sz: down(u), hz: down(v), f: Z, hf: Z, hu, H: add(C, hu, 20) };
  }
  const legs = (b, fn) => { const a = S.map(fn); b.feet = a.map(x => x[0]); b.knee = a.map(x => x[1]); b.toe = a.map(x => unit(x[2])); return b; };
  const arms = (b, fn) => { const a = S.map(fn); b.hands = a.map(x => x[0]); b.elbow = a.map(x => x[1]); return b; };
  const shoulder = (b, s) => add(b.C, b.sz, s * 16.5), hip = (b, s) => add(b.P, b.hz, s * 8.5);
  // straight leg, a = height angle, sp = sideways angle
  const straight = (b, s, a, sp = 0) => { const d = [cos(a * R) * cos(sp * R), sin(a * R), sin(sp * R)]; return [add(hip(b, s), d, 84.4), [-d[1], d[0] + .01, 0], add([-d[1], abs(d[0]), 0], d, .8)]; };
  const tuck = (x, y, s, z = 8) => [[x, y, s * z], [-.8, 1, 0], [1, .3, 0]];
  const mixLeg = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
  const flatLegs = (b, x = 40) => legs(b, s => [[x, 6, s * 10], UP, [1, -.12, 0]]);
  const sideArms = b => arms(b, s => [[b.C[0] + 52, 4, s * 25], [0, .1, s]]);
  const teeArms = b => arms(b, s => [[-52, 4, s * 68], [0, 1, 0]]);
  const ears = b => { handsBehindHead(b); return b; };
  const table = s => [[42, 53, s * 8], [-.5, 1, 0], [1, .25, 0]];
  const turns = p => [p < .5 ? rep(p * 2, .08) : 0, p < .5 ? 0 : rep(p * 2 - 1, .08)]; // one side, then the other
  const breath = p => sin(p * 2 * PI);
  const bell = (at, ax) => [{ at, ax }];
  const LIE = [-24, 13], SIDE = [-12, 12], STAND = [-38, 8];
  const flipOf = (id, name) => ({ ...M[id], name, flip: true });

  /* standing */
  M[33] = { name: 'High Stepping', sec: 1.3, cam: STAND, stand: true, pose(p) {
    const w = .5 - .5 * cos(p * 2 * PI), b = trunk([0, 89, 0], 90, 92, { tw: (w - .5) * 24 });
    legs(b, s => { const q = s > 0 ? w : 1 - w, e = ease(max(0, q * 2 - 1)); return [[lerp(0, 34, e), lerp(6, 52, e), s * 9], [1, .1, 0], [1, -.12 - .4 * e, 0]]; });
    return arms(b, s => { const q = s > 0 ? 1 - w : w; return [[lerp(-8, 38, q), lerp(94, 128, q), s * 21], [-1, -.6, s * .2]]; });
  } };
  M[167] = { name: 'Standing Bicycle Crunches', sec: 3, cam: STAND, stand: true, pose(p) {
    const [r, l] = turns(p), b = trunk([0, 89, 0], 90 + (r + l) * 5, 90 + (r + l) * 26, { tw: (l - r) * 34 });
    legs(b, s => { const q = s > 0 ? r : l; return [[lerp(0, 24, q), lerp(6, 62, q), s * 9], [1, .3 * q, 0], [1, -.12 - .3 * q, 0]]; });
    return ears(b);
  } };
  M[248] = { name: 'Dumbbell Side Bend Right', sec: 3, cam: [-12, 7], stand: true, even: true, pose(p) {
    const a = lerp(-5, 30, rep(p)), X = [-1, 0, 0], u0 = spin(UP, Z, a * .4 * R), u = spin(UP, Z, a * R), P = [a * .12, 89, 0];
    const W = add(P, u0, 21), C = add(W, u, 29), b = { P, W, C, sz: spin(X, Z, a * R), hz: X, f: Z, hu: u, hf: Z, H: add(C, u, 20) };
    legs(b, s => [[-s * 13, 6, 0], [0, 0, 1], [-s * .4, -.12, 1]]);
    const h = add(add(b.C, b.sz, 19), [0, -1, 0], 51);
    b.hands = [h, add(add(b.H, u, 0), b.sz, -10).map((v, i) => i === 2 ? -5 : v)]; b.elbow = [[-.2, 0, -1], add(mul(b.sz, -1), u, .4)];
    b.prop = bell(add(h, [0, -6, 0]), [0, 0, 1]); return b;
  } };
  M[247] = flipOf(248, 'Dumbbell Side Bend Left');

  /* crunches, knees bent */
  const crunch = (name, fn, hi = 42, o = {}) => ({ name, sec: 2.8, cam: LIE, ...o, pose(p) { const k = rep(p), b = trunk([0, 10, 0], 0, lerp(2, hi, k)); flatLegs(b); return fn(b, k, p) || b; } });
  M[13] = crunch('Cross Arm Crunches', b => arms(b, s => [add(add(add(b.C, b.f, 11.5 + s), b.sz, -s * 8), dir(0), -3), add(add(mul(b.sz, s), b.f, .5), b.hu, -1)]));
  M[6] = crunch('Long Arm Crunches', b => arms(b, s => [add(add(shoulder(b, s), b.hu, 53), b.sz, -s * 10), b.sz.map(v => v * s)]));
  M[249] = crunch('Dumbbell Crunches', b => {
    const h = add(add(b.C, b.f, 17), b.hu, -3); b.prop = bell(h, b.sz);
    return arms(b, s => [add(h, b.sz, s * 4), add(mul(b.sz, s), b.hu, -.8)]);
  });
  M[232] = crunch('Crunches With Legs Raised', b => ears(legs(b, table)));
  M[2] = { name: 'Sit-Ups', sec: 3.4, cam: LIE, pose(p) { const k = rep(p); return ears(flatLegs(trunk([0, 10, 0], 60 * k, 2 + 78 * k))); } };
  M[241] = { name: 'Sit-Up Twist', sec: 5.6, cam: LIE, pose(p) {
    const [r, l] = turns(p), k = r + l, t = max(0, k * 2 - 1); return ears(flatLegs(trunk([0, 10, 0], 58 * k, 2 + 72 * k, { tw: (l > r ? 1 : -1) * 38 * t })));
  } };
  M[127] = { name: 'Heel Touch', sec: 2.6, cam: [-30, 20], pose(p) {
    const k = 2 * rep(p, .06) - 1, b = flatLegs(trunk([0, 10, 0], 0, 20, { lat: -k * 16 }), 34);
    return arms(b, s => [[lerp(2, 20, .5 + s * k * .5), 8, s * 23], [0, .3, s]]);
  } };
  M[124] = { name: 'Crossover Crunch', sec: 4, cam: LIE, pose(p) {
    const [r, l] = turns(p), b = trunk([0, 10, 0], 0, 4 + 38 * (r + l), { tw: (l - r) * 32 });
    legs(b, s => mixLeg([[40, 6, s * 10], UP, [1, -.12, 0]], tuck(26, 46, s), s > 0 ? r : l)); return ears(b);
  } };
  M[169] = { name: 'Clapping Crunches', sec: 4, cam: LIE, pose(p) {
    const [r, l] = turns(p), k = r + l, a = r > l ? 1 : -1, b = trunk([0, 10, 0], 6 * k, 4 + 48 * k);
    legs(b, s => mixLeg([[42, 6, s * 10], UP, [1, -.12, 0]], [[34, 60, s * 8], [-1, .7, 0], [1, .3, 0]], s > 0 ? r : l));
    return arms(b, s => [mix([-2, 8, s * 32], [9, 34, a * 8 + s * 5], k), [-.2, -.5, s]]);
  } };
  M[229] = { name: 'X Man Crunch', sec: 3.4, cam: [-30, 22], pose(p) {
    const k = rep(p), b = trunk([0, 10, 0], 8 * k, 2 + 48 * k);
    legs(b, s => mixLeg(straight(b, s, 2, s * 26), tuck(32, 42, s), k));
    return arms(b, s => { const a = add(shoulder(b, s), unit([-.8, 0, s * .6]), 52); return [add(mix([a[0], 7, a[2]], [16, 46, s * 21], k), UP, sin(k * PI) * 14), [0, .4, s]]; });
  } };

  /* legs up, on the back */
  M[177] = { name: 'Dead Bug', sec: 4.6, cam: LIE, pose(p) {
    const [r, l] = turns(p), b = trunk([0, 10, 0], 0, 0);
    legs(b, s => mixLeg(table(s), straight(b, s, 7), s > 0 ? r : l));
    return arms(b, s => { const a = lerp(88, 172, s > 0 ? l : r) * R; return [add(shoulder(b, s), [cos(a), sin(a), 0], 53), [0, 0, s]]; });
  } };
  M[125] = { name: 'Flutter Kicks', sec: .9, cam: LIE, pose(p) {
    const w = breath(p), b = trunk([0, 10, 0], 0, 10); legs(b, s => straight(b, s, 16 + s * w * 9)); return sideArms(b);
  } };
  M[175] = { name: 'Bent Leg Twist', sec: 4.4, cam: [-32, 18], pose(p) {
    const a = (2 * rep(p, .08) - 1) * 52 * R, X = [1, 0, 0], b = trunk([0, 11, 0], 0, 0); b.hz = spin(Z, X, a * .6);
    legs(b, s => [add(b.P, spin([40, 42, s * 7], X, a)), spin([-.4, 1, 0], X, a), [1, .1, 0]]); return teeArms(b);
  } };
  const hipLift = (P, k) => { const b = trunk([0, 10, 0], 0, 0); b.P = P; b.W = add(mix(b.C, P, .56), [0, -2 * k, 0]); return sideArms(b); };
  M[4] = { name: 'Reverse Crunches', sec: 3, cam: LIE, pose(p) {
    const k = rep(p), b = hipLift([-4 * k, 10 + 14 * k, 0], k); return legs(b, s => mixLeg([[42, 7, s * 8], [-.2, 1, 0], [1, -.1, 0]], [[8, 62, s * 8], [-1, .4, 0], [.6, 1, 0]], k));
  } };
  const seg = (p, a, z) => ease(min(1, max(0, (p - a) / (z - a)))); // 0 -> 1 between a and z
  // knees up until the thighs are upright, then straighten the legs and lift the hips
  M[236] = { name: 'Reverse Crunches With Leg Raised', sec: 4.4, cam: LIE, pose(p) {
    const k = seg(p, .02, .24) - seg(p, .8, .98), up = seg(p, .3, .5) - seg(p, .6, .78), b = hipLift([-6 * up, 10 + 18 * up, 0], up);
    legs(b, s => mixLeg(mixLeg(straight(b, s, 4), table(s), k), (l => [l[0], l[1], [-.9, .5, 0]])(straight(b, s, 88)), up));
    return arms(b, s => [[-1, 3, s * 11], [0, .1, s]]);
  } };
  M[228] = { name: 'Heels To The Heavens', sec: 2.6, cam: LIE, pose(p) {
    const k = rep(p), b = hipLift([-6 * k, 10 + 18 * k, 0], k); return legs(b, s => { const l = straight(b, s, 88); l[2] = [-.9, .5, 0]; return l; });
  } };
  // lower one leg; raise it and lift the hips; then the other leg
  M[235] = { name: 'One Down Two Ups', sec: 6.4, cam: LIE, pose(p) {
    const q = (p * 2) % 1, side = p < .5 ? 1 : -1, down = seg(q, .02, .32) - seg(q, .38, .66), up = seg(q, .46, .7) - seg(q, .8, .98);
    const b = hipLift([-6 * up, 10 + 18 * up, 0], up); return legs(b, s => straight(b, s, 88 - (s === side ? 81 * down : 0)));
  } };

  /* sitting and V shapes */
  M[377] = { name: 'Crunch Kicks', sec: 2.6, cam: LIE, pose(p) {
    const k = rep(p), b = trunk([0, 10, 0], 6, 30); legs(b, s => mixLeg(straight(b, s, 12), tuck(28, 46, s), k));
    return arms(b, s => [[8, 10, s * 26], [-.2, 0, s]]);
  } };
  M[165] = { name: 'V Crunch', sec: 2.8, cam: LIE, pose(p) {
    const k = rep(p), b = trunk([0, 10, 0], 14 + 40 * k, 20 + 48 * k); legs(b, s => mixLeg(straight(b, s, 10), tuck(38, 44, s), k));
    return arms(b, s => [add(shoulder(b, s), unit(mix([.9, .5, 0], [1, -.08, 0], k)), 52), [0, -1, s * .4]]);
  } };
  M[541] = { name: 'Leg In and Outs', sec: 2.6, cam: LIE, pose(p) {
    const k = rep(p), b = trunk([0, 10, 0], 44 + 8 * k, 48 + 14 * k); legs(b, s => mixLeg(straight(b, s, 8), tuck(34, 34, s), k));
    return arms(b, s => [[-52, 4, s * 23], [-1, .2, s * .3]]);
  } };
  const circle = sgn => p => {
    const a = p * 2 * PI * sgn, b = trunk([0, 10, 0], 42, 48); legs(b, s => straight(b, s, 30 + 15 * cos(a), 20 * sin(a)));
    return arms(b, s => [[-54, 4, s * 23], [-1, .2, s * .3]]);
  };
  M[245] = { name: 'Seated Abs Clockwise Circles', sec: 3, cam: [-42, 16], pose: circle(1) };
  M[246] = { name: 'Seated Abs Counterclockwise Circles', sec: 3, cam: [-42, 16], pose: circle(-1) };
  M[194] = { name: 'V-Up', sec: 3, cam: LIE, pose(p) {
    const k = rep(p), b = trunk([0, 10, 0], 52 * k, 60 * k); legs(b, s => straight(b, s, 3 + 55 * k)); const a = lerp(176, 20, k) * R;
    return arms(b, s => [add(shoulder(b, s), [cos(a), sin(a), 0], 53), [0, .2, s]]);
  } };
  M[242] = { name: 'Alt V-Up', sec: 4.4, cam: LIE, pose(p) {
    const [r, l] = turns(p), k = r + l, b = trunk([0, 10, 0], 38 * k, 2 + 52 * k, { tw: (l - r) * 18 }); legs(b, s => straight(b, s, 4 + 58 * (s > 0 ? r : l)));
    return arms(b, s => { const q = s > 0 ? l : r, a = lerp(170, 18, q) * R; return q > 0 ? [add(shoulder(b, s), [cos(a), sin(a), 0], 53), [0, .2, s]] : [mix(add(shoulder(b, s), [cos(170 * R), sin(170 * R), 0], 53), [-44, 5, s * 40], ease(min(1, k * 1.4))), [-.3, .3, s]]; });
  } };
  M[237] = { name: 'V-Hold', sec: 3.4, cam: LIE, pose(p) {
    const w = breath(p), b = trunk([0, 10, 0], 48 + w, 54 + w); legs(b, s => straight(b, s, 36 + w)); return arms(b, s => [add(shoulder(b, s), unit([1, -.08, 0]), 53), [0, -1, 0]]);
  } };
  M[178] = { name: 'Reclined Oblique Twist', sec: 3, cam: [-42, 14], pose(p) {
    const k = 1 - 2 * rep(p, .06), b = trunk([0, 10, 0], 44, 50, { tw: -k * 42 }); flatLegs(b, 46); const h = add(add(b.C, b.f, 42), UP, -26);
    return arms(b, s => [add(h, b.sz, s * 2.5), add(mul(b.sz, s), UP, -.6)]);
  } };
  M[250] = { ...M[7], name: 'Dumbbell Russian Twist', pose(p) { const b = M[7].pose(p); b.prop = bell(add(mix(b.hands[0], b.hands[1], .5), b.f, 5), b.sz); return b; } };
  M[252] = { name: 'Dumbbell Torture Tucks', sec: 3.4, cam: LIE, pose(p) {
    const k = rep(p), b = trunk([0, 10, 0], 34 * k, 3 + 52 * k); legs(b, s => mixLeg(straight(b, s, 9), tuck(30, 40, s), k));
    const a = lerp(168, 24, k) * R, h = add(b.C, [cos(a), sin(a), 0], 49); b.prop = bell(add(h, [cos(a), sin(a), 0], 5), Z); return arms(b, s => [add(h, Z, s * 4), [0, .1, s]]);
  } };
  M[253] = { name: 'Dumbbell Bicycle Passes', sec: 3.2, cam: [-34, 14], pose(p) {
    const q = p * 2 * PI, w = .5 - .5 * cos(q), b = trunk([0, 10, 0], 50, 58); legs(b, s => mixLeg(straight(b, s, 12), [[42, 50, s * 9], [-.8, 1, 0], [1, .2, 0]], s > 0 ? w : 1 - w));
    const z = -21 * cos(q), h = [12, 27 + 34 * max(0, -sin(q)), z]; b.prop = bell(add(h, [4, -2, 0]), [1, 0, 0]);
    return arms(b, s => { const g = ease(min(1, max(0, .5 + s * z / 12 + .25))); return [mix([2, 42, s * 25], h, g), [-.4, -.4, s]]; });
  } };

  /* face down */
  M[198] = { name: 'Cobra Stretch', sec: 6, cam: LIE, pose(p) {
    const k = rep(p, .22), b = trunk([0, 10, 0], 3 + 27 * k, 4 + 58 * k, { g: -1, nod: 4 + 10 * k }); legs(b, s => [[84, 7, s * 9], [0, -1, 0], [1, -.15, 0]]); return arms(b, s => [[-42, 4, s * 21], [1, .5, s * .2]]);
  } };
  M[144] = { name: "Child's Pose", sec: 5, cam: LIE, pose(p) {
    const k = .5 + .5 * breath(p), b = trunk([20 + k * 2, 28 - k, 0], 9, -17 - k * 2, { g: -1, nod: -4 }); legs(b, s => [[25, 5, s * 9], [-1, -.2, 0], [1, -.1, 0]]); return arms(b, s => [[-84, 4, s * 15], [0, 1, s]]);
  } };
  M[168] = { name: 'Swimmer And Superman', sec: 3.4, cam: LIE, pose(p) {
    const [r, l] = turns(p), b = trunk([0, 11, 0], 2, 6 + 4 * (r + l), { g: -1, nod: 8 }); legs(b, s => { const a = lerp(-3, 15, s > 0 ? l : r) * R; return [add(hip(b, s), [cos(a), sin(a), 0], 84), [0, -1, 0], [1, .1, 0]]; });
    return arms(b, s => { const a = lerp(-9, 18, s > 0 ? r : l) * R; return [add(shoulder(b, s), [-cos(a), sin(a), 0], 53), [0, 0, s]]; });
  } };
  M[243] = { name: 'Cross Knee Plank', sec: 3.2, cam: [-26, 12], pose(p) {
    const [r, l] = turns(p), k = r + l, hu = unit([-1, .2, 0]), C = [-52, 57, 0], P = [-4, 44 + 8 * k, 0], a = (l - r) * 16 * R;
    const b = { C, P, W: add(mix(C, P, .58), [0, 1.5 + k, 0]), sz: Z, hz: spin(Z, [1, 0, 0], a), f: [0, -1, 0], hu, hf: unit([-.2, -1, 0]), H: add(C, hu, 20) };
    legs(b, s => { const q = s > 0 ? r : l; return [[lerp(75, 4, q), 16 + sin(q * PI) * 10 + 8 * q, s * lerp(9, -4, q)], [-1, -.35, -s * .7 * q], [-.35, -1, 0]]; });
    return arms(b, s => [[-54, 4, s * 18], [1, 0, s * .4]]);
  } };
  M[509] = { name: 'T Plank Left', sec: 5, cam: [-16, 10], pose(p) {
    const k = rep(p, .12), F = [lerp(76, 66, k), lerp(15, 9, k), 0], C = [-50, lerp(57, 73, k), 0], u = unit(sub(C, F)), P = add(C, u, -50), t = k * PI / 2;
    const f = spin(unit([u[1], -u[0], 0].map(v => -v)), u, 0), f0 = f[1] > 0 ? mul(f, -1) : f, sz = spin(Z, u, t), ff = spin(f0, u, t);
    const b = { C, P, W: mix(C, P, .58), sz, hz: sz, f: ff, hu: u, hf: ff, H: add(C, u, 20) };
    b.feet = S.map(s => add(F, sz, s * lerp(9, 4, k))); b.knee = S.map(() => ff); b.toe = S.map(() => unit(add(ff, u, .2)));
    b.hands = [add(add(C, sz, 16.5), [0, -cos(k * PI), sin(k * PI)], 53), [-52, 4, -18 * (1 - k)]]; b.elbow = [[1, 0, 0], [1, 0, -.2]]; return b;
  } };
  M[510] = flipOf(509, 'T Plank Right');

  /* on the side (right side down; the left ones are mirrored) */
  const prop = (b, x) => { // lower forearm on the floor, top hand on the hip
    b.hands = [[x - 13, 4, 21], add(add(b.P, b.hz, -11), unit(sub(b.C, b.P)), 7)]; b.elbow = [[0, -1, -.3], add(mul(b.sz, -1), [0, 0, -.5])]; return b;
  };
  const plankSide = (name, py, o) => ({ name, cam: SIDE, even: true, ...o, pose(p) {
    const C = [-52, 51, 0], P = [-4, py(p), 0], K = o.kneel ? [38, 9, 0] : [79, 10, 0], b = sideTrunk(P, 0, 0), u = unit(sub(C, P));
    b.C = C; b.W = add(mix(P, C, .43), [0, (P[1] - 34) * .12, 0]); b.sz = unit([-.36, -.93, 0]); b.hz = unit([-.3, -.95, 0]); b.hu = unit(add(u, [-1, .45, 0])); b.H = add(C, b.hu, 20);
    if (o.kneel) { b.feet = S.map(s => [47, 7 - s * 2 + (s < 0 ? 5 : 0), -36]); b.knee = S.map(s => sub([K[0], K[1] - s * 5, 4], hip(b, s))); b.toe = S.map(() => unit([.2, -.1, -1])); }
    else { b.feet = S.map(s => add(K, b.hz, s * 4)); b.knee = S.map(() => Z); b.toe = S.map(() => unit([.1, 0, 1])); }
    return prop(b, -57);
  } });
  M[29] = plankSide('Side Plank Right', p => 36 + .8 * breath(p), { sec: 3.6 });
  M[35] = flipOf(29, 'Side Plank Left');
  M[180] = plankSide('Side Bridges Right', p => lerp(18, 40, rep(p)), { sec: 2.8 });
  M[179] = flipOf(180, 'Side Bridges Left');
  M[469] = plankSide('Kneeling Side Plank Right', p => 31 + .8 * breath(p), { sec: 3.6, kneel: 1 });
  M[468] = flipOf(469, 'Kneeling Side Plank Left');
  M[562] = plankSide('Bent Knee Side Hip Raises Right', p => lerp(17, 34, rep(p)), { sec: 2.8, kneel: 1 });
  M[563] = flipOf(562, 'Bent Knee Side Hip Raises Left');
  const topHand = b => { b.hands[1] = add(add(b.H, b.sz, -10), Z, -4); b.elbow[1] = add(add(mul(b.sz, -1), b.hu, .6), Z, .2); return b; };
  M[231] = { name: 'Side Crunches Right', sec: 2.8, cam: SIDE, even: true, pose(p) {
    const k = rep(p), b = sideTrunk([0, 12, 0], 3 + 4 * k, 5 + 32 * k); legs(b, s => [[44, 11 - s * 5, -4], [-.1, 0, 1], [.5, 0, 1]]);
    b.hands = [[-22, 14, 19], 0]; b.elbow = [[-.3, -.4, 1], 0]; return topHand(b);
  } };
  M[230] = flipOf(231, 'Side Crunches Left');
  M[234] = { name: 'Oblique V-Ups Right', sec: 3, cam: SIDE, even: true, pose(p) {
    const k = rep(p), b = sideTrunk([0, 12, 0], 3 + 14 * k, 5 + 38 * k), a = lerp(2, 34, k) * R, d = [cos(a), sin(a), 0]; b.hz = unit([-.1 * k, -1, 0]);
    legs(b, s => [add(hip(b, s), d, 84), Z, add([0, 0, 1], d, .4)]); b.hands = [[-34, 4, 40], 0]; b.elbow = [[-1, 0, .4], 0]; return topHand(b);
  } };
  M[233] = flipOf(234, 'Oblique V-Ups Left');
  M[240] = { name: 'Lying Twist Stretch Right', sec: 6, cam: [-30, 20], pose(p) {
    const k = rep(p, .2), b = trunk([0, 10 + 2 * k, 0], 0, 0), a = 70 * k * R; b.hz = [0, -sin(a), cos(a)]; b.hf = spin([0, 1, 0], [-1, 0, 0], .8 * k);
    legs(b, s => mixLeg([[40, 6, s * 10], UP, [1, -.12, 0]], [[46, 10 - s * 4, 20], [-.1, .1, 1], [1, 0, .4]], k)); return teeArms(b);
  } };
  M[239] = flipOf(240, 'Lying Twist Stretch Left');

  /* ---------- body ---------- */
  // each group = one limb; each shape = the outline around a few spheres [point, radius]
  function body(b) {
    const g = [], u = unit(sub(b.C, b.W)), v = unit(sub(b.W, b.P));
    const sh = S.map(s => add(b.C, b.sz, s * 16.5)), hp = S.map(s => add(b.P, b.hz, s * 8.5));
    const wz = unit(add(b.sz, b.hz));
    const chest = S.map(s => [add(add(b.C, u, -9), b.sz, s * 7.5), 9.8]), waist = S.map(s => [add(b.W, wz, s * 5.5), 8.3]);
    const pel = S.map(s => [add(hp[s > 0 ? 0 : 1], v, 1), 9.6]);
    g.push({ at: mix(b.C, b.P, .5), s: [
      ['skin', [[add(b.C, u, -3), 5.2], [add(b.H, b.hu, -6), 4.6]]],
      ['short', [...pel, ...waist.map(([p, r]) => [add(p, v, -4), r])]],
      ['top', [...waist, ...S.map(s => [add(add(b.P, v, 9), b.hz, s * 6), 8.6])]],
      ['top', [...chest, ...waist]],
      ['top', [...chest, ...sh.map(p => [add(p, u, -1), 5.6]), [add(b.C, u, 1), 5.5]]]] });
    g.push({ at: add(b.H, b.hf, 2), s: [
      ['hair', [[add(add(b.H, b.hf, -2.2), b.hu, 2), 10.6]]],
      ['skin', [[add(add(b.H, b.hf, 2.2), b.hu, -1.2), 9], [add(add(b.H, b.hf, 4), b.hu, -6), 5]]],
      ['skin', [[add(add(b.H, b.hf, 11), b.hu, -2.5), 1.7], [add(add(b.H, b.hf, 9), b.hu, .5), 1.5]]]], head: 1 });
    S.forEach((s, i) => {
      const [e, h] = bend(sh[i], b.hands[i], ARM, b.elbow[i]), fd = unit(sub(h, e));
      g.push({ at: mix(e, mix(sh[i], h, .5), .5), s: [
        ['skin', [[sh[i], 5], [mix(sh[i], e, .5), 4.9], [e, 3.7]]],
        ['skin', [[e, 3.7], [mix(e, h, .3), 4.1], [h, 2.7]]],
        ['skin', [[add(h, fd, 1.5), 3.2], [add(h, fd, 6), 2.7]]],
        ['top', [[sh[i], 5.9], [mix(sh[i], e, .42), 5.6]]]] });
      const [k, a] = bend(hp[i], b.feet[i], LEG, b.knee[i]), ld = unit(sub(a, k)), t = b.toe[i];
      g.push({ at: mix(k, mix(hp[i], a, .5), .4), s: [
        ['skin', [[hp[i], 8.6], [mix(hp[i], k, .5), 7.6], [k, 5.3]]],
        ['skin', [[k, 5.3], [mix(k, a, .3), 5.6], [a, 3.1]]],
        ['short', [[hp[i], 9.4], [mix(hp[i], k, .5), 8.3]]],
        ['shoe', [[add(add(a, t, -2.5), ld, 1), 3.7], [add(add(a, t, 13), ld, 2), 2.7], [add(add(a, t, 5), ld, 0), 3.5]]]] });
    });
    for (const { at, ax } of b.prop || []) { const a = unit(ax); // dumbbell
      g.push({ at, prop: 1, s: [['shoe', [[add(at, a, -7), 1.8], [add(at, a, 7), 1.8]]], ...S.map(s => ['iron', [[add(at, a, s * 7), 5.2], [add(at, a, s * 11), 4.8]]])] }); }
    return g;
  }

  /* ---------- drawing ---------- */
  function camera({ cam: [yaw, pitch], flip }) {
    const cy = cos(yaw * R), sy = sin(yaw * R), cp = cos(pitch * R), sp = sin(pitch * R);
    const f = ([x, y, z]) => { if (flip) x = -x; const X = x * cy + z * sy, z1 = -x * sy + z * cy; return [X, -(y * cp - z1 * sp), y * sp + z1 * cp]; };
    f.flat = sp; return f;
  }
  function hull(pts) {
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = a => { const h = []; for (const p of a) { while (h.length > 1) { const q = h[h.length - 1], o = h[h.length - 2];
      if ((q[0] - o[0]) * (p[1] - o[1]) - (q[1] - o[1]) * (p[0] - o[0]) <= 0) h.pop(); else break; } h.push(p); } h.pop(); return h; };
    return half(pts).concat(half(pts.slice().reverse()));
  }
  const RING = Array.from({ length: 28 }, (_, i) => [cos(i / 14 * PI), sin(i / 14 * PI)]);
  function trace(ctx, balls, k = 1, dx = 0, dy = 0, flat = 1) {
    const pts = [];
    for (const [p, r] of balls) for (const [c, s] of RING) pts.push([p[0] + c * r * k + dx * r, p[1] + s * r * k * flat + dy * r]);
    hull(pts).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  }
  const MAT = [[-90, -36], [98, -36], [98, 36], [-90, 36]];
  const box = {};
  function bounds(id) {
    if (box[id]) return box[id];
    const m = M[id], cam = camera(m), b = [1e9, 1e9, -1e9, -1e9];
    const put = (x, y, r) => { b[0] = min(b[0], x - r); b[1] = min(b[1], y - r); b[2] = max(b[2], x + r); b[3] = max(b[3], y + r); };
    for (let i = 0; i < 24; i++) for (const g of body(m.pose(i / 24))) for (const [, s] of g.s) for (const [p, r] of s) { const q = cam(p); put(q[0], q[1], r); }
    if (!m.stand) for (const [x, z] of MAT) { const q = cam([x, 0, z]); put(q[0], q[1], 2); }
    return box[id] = b;
  }
  const LIGHT = { skin: ['#d79a72', '#b97a55'], top: ['#ff5a1f', '#d8430d'], short: ['#33363f', '#202229'], hair: ['#2b211d', '#1b1412'], iron: ['#767c8a', '#565b67'], shoe: ['#4a4e5a', '#2f323b'], mat: '#e9e4da', edge: '#d6cfc1', shadow: 'rgba(40,25,10,.2)' };
  const DARK = { skin: ['#dca27b', '#b67a57'], top: ['#ff6a33', '#d14310'], short: ['#747b8c', '#565c6b'], hair: ['#5a4238', '#432f27'], iron: ['#a9afbd', '#80869a'], shoe: ['#eceae6', '#bdbab4'], mat: '#2e3038', edge: '#24262c', shadow: 'rgba(0,0,0,.42)' };
  const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };

  function draw(cv, id, p, dark = isDark()) {
    const m = M[id]; if (!m) return;
    const dpr = min(root.devicePixelRatio || 1, 2.5), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const ctx = cv.getContext('2d'), c = dark ? DARK : LIGHT, cam = camera(m), b = bounds(id), pad = 6;
    const k = min(w / (b[2] - b[0] + pad * 2), h / (b[3] - b[1] + pad * 2));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(k * dpr, 0, 0, k * dpr, (w / 2 - k * (b[0] + b[2]) / 2) * dpr, (h / 2 - k * (b[1] + b[3]) / 2) * dpr);
    if (!m.stand) for (const [y, col] of [[-2, c.edge], [0, c.mat]]) {
      ctx.beginPath(); trace(ctx, MAT.map(([x, z]) => [cam([x - Math.sign(x) * 4, y, z - Math.sign(z) * 4]), 4]), 1, 0, 0, .5); ctx.fillStyle = col; ctx.fill();
    }
    const groups = body(m.pose(((p % 1) + 1) % 1));
    ctx.beginPath();
    for (const g of groups) for (const [, s] of g.s) trace(ctx, s.map(([q, r]) => [cam([q[0], 0, q[2]]), r * max(.55, 1 - q[1] / 260)]), 1, 0, 0, cam.flat);
    ctx.fillStyle = c.shadow; ctx.fill();
    const mid = cam(groups[0].at)[2];
    for (const g of groups) g.z = cam(g.at)[2];
    groups.sort((x, y) => x.z - y.z);
    for (const g of groups) {
      const far = min(1, max(0, (mid - g.z - 3) / 14)) * (g.head || g.prop || m.even ? 0 : .26);
      const parts = g.s.map(([col, s]) => [col, s.map(([q, r]) => [cam(q), r])]);
      for (let i = 0, j; i < parts.length; i = j) { // neighbours of one colour share a shade, lit side on top
        const col = parts[i][0]; for (j = i; j < parts.length && parts[j][0] === col;) j++;
        const run = parts.slice(i, j);
        ctx.beginPath(); for (const [, s] of run) trace(ctx, s); ctx.fillStyle = c[col][1]; ctx.fill();
        ctx.beginPath(); for (const [, s] of run) trace(ctx, s, .84, -.05, -.15); ctx.fillStyle = c[col][0]; ctx.fill();
      }
      if (far) { ctx.beginPath(); for (const [, s] of parts) trace(ctx, s); ctx.fillStyle = `rgba(20,12,10,${far})`; ctx.fill(); }
    }
  }

  function play(cv, id, { still = false } = {}) {
    let on = !still, raf = 0, t = still ? .4 * M[id].sec : 0, last = 0;
    const loop = now => { if (last) t += min(.1, (now - last) / 1000); last = now; draw(cv, id, t / M[id].sec); raf = on ? requestAnimationFrame(loop) : 0; };
    raf = requestAnimationFrame(loop);
    return { pause() { on = false; cancelAnimationFrame(raf); raf = 0; last = 0; }, resume() { if (!on || !raf) { on = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); } },
      redraw() { if (!on) draw(cv, id, t / M[id].sec); }, stop() { on = false; cancelAnimationFrame(raf); raf = 0; }, get playing() { return on; } };
  }
  root.AbMoves = { play, draw, has: id => id in M, ids: Object.keys(M), name: id => M[id].name };
})(window);
