// nile.js: the Nile lesson as one continuous page, painted by the engine.
// Every element is a pure function of t (the engine's rule), so a frame can be
// asked for at any time. Nothing here draws with canvas primitives: shapes come
// from the engine's own geometry helpers and go through paint()/inkLine().
(() => {
  PROJECT.duration = window.NILE_DUR;   // read by core.js as DUR at load time
  const HOR = 470;          // sky / water line
  const BED = 900;          // water / bank line
  const c = window.NILE_CUES;

  const win = (t, k) => ease(seg(t, c[k].t0, c[k].t0 + Math.min(4.6, c[k].t1 - c[k].t0)));

  // A path that draws on from its first point: the visible share follows p.
  function partial(P, p) {
    const n = Math.max(2, Math.round(P.length * clamp(p)));
    return P.slice(0, n);
  }
  // A drawn line: a very thin ribbon through the points, outlined by the ink brush.
  // (brush.spline, which inkLine uses, lays down nothing in this build.)
  function stroke(P, w, col, sw = 0.9) {
    if (P.length < 2) return;
    paint(ribbon(P, w, w), { ink: col, sw });
  }

  function ripple(y, x0, x1, ph, amp = 7, step = 90) {
    const P = [];
    for (let x = x0; x <= x1; x += step) P.push([x, y + Math.sin(x * 0.004 + ph) * amp]);
    return P;
  }

  function sky(t) {
    boilSeed('sky');
    const p = win(t, 0);
    paint(rectPts(-200, -200, W + 400, HOR + 220), { wash: PAL.sky, washOp: 90 * p, ink: null });
    const sp = ease(seg(t, 0.4, 3.2));
    if (sp > 0) {
      boilSeed('sun');
      glow(1590, 210, 210 * sp, '#FFD96A', 0.55 * sp);
      paint(ellPts(1590, 210, 96 * backOut(sp), 96 * backOut(sp), 26, 1.2), { wash: PAL.ochre, fill: PAL.cream, fillOp: 40 * sp, ink: PAL.ink, sw: 1 });
    }
  }

  function water(t) {
    boilSeed('water');
    const p = win(t, 0);
    paint(rectPts(-200, HOR, W + 400, BED - HOR + 60), { wash: PAL.sky, washOp: 150 * p, ink: null });
    paint(rectPts(-200, BED - 150, W + 400, 150), { wash: PAL.teal, washOp: 70 * p, ink: null });
    boilSeed('shore');
    stroke(partial(ripple(HOR, W + 120, -120, 0.6, 10, 70), p), 5, PAL.indigo, 0.9);
    stroke(partial(ripple(BED, W + 120, -120, 2.1, 8, 70), p), 4, PAL.indigo, 0.8);
    for (let k = 0; k < 3; k++) {
      boilSeed('cur' + k);
      const y = HOR + 110 + k * 120, ph = t * (0.5 + k * 0.2) + k * 2;
      stroke(partial(ripple(y, W + 60, 260, ph, 6, 110), seg(t, 1.2 + k * 0.5, 6.5)), 3, mixCol(PAL.sky, PAL.indigo, 0.5), 0.6);
    }
  }

  function weeds(t) {
    const p = win(t, 1);
    for (let i = 0; i < 7; i++) {
      boilSeed('weed' + i);
      const x = 260 + i * 235 + (hash(i) - 0.5) * 90;
      const h = 120 + hash(i + 40) * 130;
      const sway = Math.sin(t * 1.4 + i * 0.9) * 16;
      const P = [];
      for (let k = 0; k <= 6; k++) {
        const u = k / 6;
        P.push([x + Math.sin(u * 2.2 + i) * 22 + sway * u * u, BED - 10 - h * u]);
      }
      paint(ribbon(P, 20 + hash(i + 7) * 12, 6), { wash: PAL.sap, washOp: 210 * p, ink: PAL.ink, sw: 0.7 });
    }
  }

  function fish(t) {
    const p = win(t, 2);
    for (let i = 0; i < 3; i++) {
      boilSeed('fish' + i);
      const born = seg(t, c[2].t0 + 0.2 + i * 0.55, c[2].t0 + 1.4 + i * 0.55);
      if (born <= 0) continue;
      const dir = i % 2 === 0 ? -1 : 1;
      const span = W + 300;
      const x = dir < 0 ? (W + 150) - ((t - c[2].t0) * (110 + i * 25)) % span
                        : -150 + ((t - c[2].t0) * (95 + i * 20)) % span;
      const y = HOR + 130 + i * 105 + Math.sin(t * 2 + i) * 10;
      const s = 0.9 + hash(i + 3) * 0.35;
      paint(ellPts(x, y, 62 * s * backOut(born), 30 * s * backOut(born), 20, 1.2), { wash: PAL.ochre, fill: PAL.clayLt, fillOp: 40, ink: PAL.ink, sw: 0.85 });
      const flick = Math.sin(t * 7 + i * 2) * 12;
      const tail = ribbon([[x + dir * 58 * s, y], [x + dir * 96 * s, y - 26 + flick], [x + dir * 92 * s, y + 4], [x + dir * 100 * s, y + 26 + flick]], 26 * s, 4);
      paint(tail, { wash: PAL.clay, washOp: 220, ink: PAL.ink, sw: 0.7 });
      paint(ellPts(x - dir * 26 * s, y - 6 * s, 5 * s, 5 * s, 8), { wash: PAL.ink, ink: null });
    }
  }

  function birds(t) {
    for (let i = 0; i < 3; i++) {
      boilSeed('bird' + i);
      const born = seg(t, c[3].t0 + 0.3 + i * 0.7, c[3].t0 + 1.3 + i * 0.7);
      if (born <= 0) continue;
      const x = 1450 - i * 250 - (t - c[3].t0) * (60 + i * 18);
      const y = 150 + i * 70 + Math.sin(t * 1.6 + i) * 14;
      const flap = Math.sin(t * 8 + i * 1.7) * 18;
      const s = 1 - i * 0.12;
      const P = [[x - 54 * s, y + flap], [x - 22 * s, y - 16 * s], [x, y + 4 * s], [x + 22 * s, y - 16 * s], [x + 54 * s, y + flap]];
      stroke(partial(P, born), 6, PAL.ink, 0.9);
    }
  }

  function crocodile(t) {
    const p = win(t, 4);
    if (p <= 0) return;
    boilSeed('croc');
    const g = backOut(clamp(p * 1.6));
    const x = 980, y = BED + 90;
    const tail = Math.sin(t * 1.2) * 26;
    const body = ribbon([
      [x - 300 * g, y], [x - 150 * g, y - 8], [x, y - 10], [x + 150 * g, y - 4],
      [x + 260 * g, y + 10 + tail * 0.4], [x + 340 * g, y + 30 + tail],
    ], 96 * g, 18);
    paint(body, { wash: PAL.sap, washOp: 235, fill: mixCol(PAL.sap, PAL.night, 0.3), fillOp: 55, ink: PAL.ink, sw: 1.05 });
    paint(ellPts(x - 340 * g, y - 4, 90 * g, 34 * g, 18, 1.1), { wash: mixCol(PAL.sap, PAL.night, 0.25), washOp: 235, ink: PAL.ink, sw: 1 });
    for (const k of [-1, 1]) {
      const lx = x - 120 * g + (k > 0 ? 210 * g : 0);
      const leg = ribbon([[lx, y + 20], [lx + 14 * k, y + 62], [lx + 44 * k, y + 74]], 26, 10);
      paint(leg, { wash: mixCol(PAL.sap, PAL.night, 0.2), washOp: 220, ink: PAL.ink, sw: 0.8 });
    }
    for (let i = 0; i < 6; i++) {
      boilSeed('tooth' + i);
      const tx = x - 400 * g + i * 22 * g;
      stroke([[tx, y + 6], [tx + 7, y + 16], [tx + 14, y + 6]], 3, PAL.ink, 0.6);
    }
  }

  function closing(t) {
    const p = win(t, 5);
    if (p <= 0) return;
    boilSeed('close');
    paint(rectPts(-200, BED + 150, W + 400, 200), { wash: PAL.ochre, washOp: 55 * p, ink: null });
    const k = ease(seg(t, c[5].t0 + 0.4, c[5].t0 + 2.4));
    glow(1590, 210, 240 + 60 * Math.sin(t * 3) * k, '#FFD96A', 0.35 * k);
  }

  function nile(t) {
    sky(t); water(t); weeds(t); fish(t); birds(t); crocodile(t); closing(t);
  }

  shots([[0, nile]]);
})();
