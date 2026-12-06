// nile.js: the Nile lesson as one continuous page, painted by the engine.
// Every element is a pure function of t. Nothing here touches canvas primitives:
// shapes come from the engine's geometry helpers and go through paint()/stroke().
(() => {
  PROJECT.duration = window.NILE_DUR;
  const c = window.NILE_CUES;

  // ---- the land the river sits in (depth: far is small and high, near is big and low)
  const SKY = 300;          // horizon, where the far bank meets the sky
  const FAR = 430;          // far bank ends, water begins
  const NEAR = 830;         // water ends, near bank begins

  const win = (t, k) => ease(seg(t, c[k].t0, c[k].t0 + Math.min(4.6, c[k].t1 - c[k].t0)));
  const partial = (P, p) => P.slice(0, Math.max(2, Math.round(P.length * clamp(p))));

  // A drawn line: a thin ribbon through the points, outlined by the ink brush.
  function stroke(P, w, col, sw = 0.9) {
    if (P.length < 2) return;
    paint(ribbon(P, w, w), { ink: col, sw });
  }
  // A wavy line across the page, so no edge in the picture is dead straight.
  function bankEdge(y, ph, amp, step = 120) {
    const P = [];
    for (let x = W + 120; x >= -120; x -= step) P.push([x, y + Math.sin(x * 0.0032 + ph) * amp]);
    return P;
  }
  // Perspective: things lower on the page are nearer, and drawn bigger.
  const depthScale = (y) => 0.55 + 0.9 * clamp((y - FAR) / (NEAR - FAR));

  function sky(t) {
    boilSeed('sky');
    const p = win(t, 0);
    paint(rectPts(-200, -200, W + 400, SKY + 260), { wash: PAL.sky, washOp: 80 * p, ink: null });
    const sp = ease(seg(t, 0.4, 3.2));
    if (sp > 0) {
      boilSeed('sun');
      glow(1580, 190, 190 * sp, '#FFD96A', 0.5 * sp);
      paint(ellPts(1580, 190, 82 * backOut(sp), 82 * backOut(sp), 26, 1.2),
        { wash: PAL.ochre, fill: PAL.cream, fillOp: 40 * sp, ink: PAL.ink, sw: 1 });
    }
  }

  function farBank(t) {
    const p = win(t, 0);
    if (p <= 0) return;
    boilSeed('farbank');
    // a low ridge of land across the horizon, small because it is far
    const ridge = [[W + 200, SKY + 40], [1500, SKY - 10], [1180, SKY + 26], [900, SKY - 4],
                   [640, SKY + 30], [360, SKY + 2], [120, SKY + 34], [-200, SKY + 20]];
    paint(through(ridge, 8).concat([[-200, FAR + 40], [W + 200, FAR + 40]]),
      { wash: mixCol(PAL.sap, PAL.sand || PAL.ochre, 0.45), washOp: 150 * p, ink: PAL.ink, sw: 0.9 });
  }

  function water(t) {
    boilSeed('water');
    const p = win(t, 0);
    paint(rectPts(-200, FAR - 20, W + 400, NEAR - FAR + 60), { wash: PAL.sky, washOp: 150 * p, ink: null });
    paint(rectPts(-200, NEAR - 210, W + 400, 240), { wash: PAL.teal, washOp: 80 * p, ink: null });
    // the two shores: curved, never a straight band edge
    boilSeed('shore');
    stroke(partial(bankEdge(FAR, 0.8, 16), p), 6, PAL.indigo, 1.0);
    stroke(partial(bankEdge(NEAR, 2.3, 12), p), 7, PAL.indigo, 1.0);
    // current: three flowing lines that thin out toward the far bank
    for (let k = 0; k < 3; k++) {
      boilSeed('cur' + k);
      const y = FAR + 90 + k * 130, ph = t * (0.6 + k * 0.25) + k * 2;
      stroke(partial(bankEdge(y, ph, 7, 110), seg(t, 1.2 + k * 0.6, 6.5)), 4 + k * 2,
        mixCol(PAL.sky, PAL.indigo, 0.5), 0.7);
    }
  }

  function nearBank(t) {
    const p = win(t, 0);
    if (p <= 0) return;
    boilSeed('nearbank');
    const edge = bankEdge(NEAR, 2.3, 12);
    paint(edge.concat([[-200, H + 200], [W + 200, H + 200]]),
      { wash: PAL.ochre, washOp: 120 * p, fill: mixCol(PAL.ochre, PAL.cream, 0.4), fillOp: 40 * p, ink: PAL.ink, sw: 1 });
    // a couple of stones on the near bank, big because they are close
    for (let i = 0; i < 2; i++) {
      boilSeed('stone' + i);
      const x = 420 + i * 900, y = NEAR + 130 + i * 40, r = 46 + i * 12;
      paint(ellPts(x, y, r, r * 0.6, 16, 1.1), { wash: mixCol(PAL.ochre, PAL.ink, 0.25), washOp: 200 * p, ink: PAL.ink, sw: 0.9 });
    }
  }

  // weeds: clusters at different depths, each plant its own height and lean
  function weeds(t) {
    const p = win(t, 1);
    if (p <= 0) return;
    const clusters = [
      { x: 240, y: NEAR - 40, n: 3, s: 1.25 },
      { x: 760, y: NEAR - 30, n: 4, s: 1.05 },
      { x: 1320, y: NEAR - 60, n: 3, s: 1.15 },
      { x: 1700, y: FAR + 120, n: 3, s: 0.5 },
      { x: 1080, y: FAR + 150, n: 2, s: 0.45 },
    ];
    let i = 0;
    for (const cl of clusters) {
      for (let k = 0; k < cl.n; k++, i++) {
        boilSeed('weed' + i);
        const x = cl.x + (hash(i) - 0.5) * 150 * cl.s;
        const h = (110 + hash(i + 40) * 150) * cl.s;
        const sway = Math.sin(t * 1.4 + i * 0.9) * 14 * cl.s;
        const lean = (hash(i + 11) - 0.5) * 0.5;
        const P = [];
        for (let j = 0; j <= 6; j++) {
          const u = j / 6;
          P.push([x + Math.sin(u * 2.2 + i) * 18 * cl.s + lean * u * h + sway * u * u, cl.y - h * u]);
        }
        paint(ribbon(P, (16 + hash(i + 7) * 14) * cl.s, 4 * cl.s),
          { wash: mixCol(PAL.sap, PAL.ink, hash(i + 3) * 0.25), washOp: 220 * p, ink: PAL.ink, sw: 0.7 });
      }
    }
  }

  function fish(t) {
    for (let i = 0; i < 3; i++) {
      boilSeed('fish' + i);
      const born = seg(t, c[2].t0 + 0.2 + i * 0.55, c[2].t0 + 1.4 + i * 0.55);
      if (born <= 0) continue;
      const y = FAR + 110 + i * 105;
      const s = depthScale(y) * (0.7 + hash(i + 3) * 0.3);
      const dir = i % 2 === 0 ? -1 : 1;
      const span = W + 400;
      const x = dir < 0 ? (W + 200) - ((t - c[2].t0) * (110 + i * 25)) % span
                        : -200 + ((t - c[2].t0) * (95 + i * 20)) % span;
      const yy = y + Math.sin(t * 2 + i) * 8;
      paint(ellPts(x, yy, 58 * s * backOut(born), 26 * s * backOut(born), 20, 1.2),
        { wash: PAL.ochre, fill: PAL.clayLt, fillOp: 40, ink: PAL.ink, sw: 0.85 });
      const flick = Math.sin(t * 7 + i * 2) * 12 * s;
      paint(ribbon([[x + dir * 54 * s, yy], [x + dir * 92 * s, yy - 24 * s + flick], [x + dir * 88 * s, yy + 4 * s],
                    [x + dir * 96 * s, yy + 24 * s + flick]], 24 * s, 4),
        { wash: PAL.clay, washOp: 220, ink: PAL.ink, sw: 0.7 });
      paint(ellPts(x - dir * 24 * s, yy - 6 * s, 5 * s, 5 * s, 8), { wash: PAL.ink, ink: null });
    }
  }

  function birds(t) {
    for (let i = 0; i < 3; i++) {
      boilSeed('bird' + i);
      const born = seg(t, c[3].t0 + 0.3 + i * 0.7, c[3].t0 + 1.3 + i * 0.7);
      if (born <= 0) continue;
      const x = 1400 - i * 230 - (t - c[3].t0) * (55 + i * 16);
      const y = 120 + i * 62 + Math.sin(t * 1.6 + i) * 12;
      const flap = Math.sin(t * 8 + i * 1.7) * 14;
      const s = 0.5 - i * 0.06;             // small: they are far away
      const P = [[x - 54 * s, y + flap], [x - 22 * s, y - 16 * s], [x, y + 4 * s], [x + 22 * s, y - 16 * s], [x + 54 * s, y + flap]];
      stroke(partial(P, born), 5, PAL.ink, 0.8);
    }
  }

  function crocodile(t) {
    const p = win(t, 4);
    if (p <= 0) return;
    boilSeed('croc');
    const g = backOut(clamp(p * 1.6));
    const x = 1080, y = NEAR + 90;          // on the near bank, so large
    const tail = Math.sin(t * 1.2) * 22;
    paint(ribbon([
      [x - 330 * g, y], [x - 170 * g, y - 10], [x, y - 12], [x + 160 * g, y - 6],
      [x + 280 * g, y + 12 + tail * 0.4], [x + 370 * g, y + 34 + tail],
    ], 104 * g, 18),
      { wash: PAL.sap, washOp: 235, fill: mixCol(PAL.sap, PAL.night, 0.35), fillOp: 55, ink: PAL.ink, sw: 1.05 });
    paint(ellPts(x - 372 * g, y - 6, 96 * g, 36 * g, 18, 1.1),
      { wash: mixCol(PAL.sap, PAL.night, 0.3), washOp: 235, ink: PAL.ink, sw: 1 });
    for (const k of [-1, 1]) {
      const lx = x - 130 * g + (k > 0 ? 220 * g : 0);
      paint(ribbon([[lx, y + 24], [lx + 16 * k, y + 66], [lx + 48 * k, y + 78]], 28, 10),
        { wash: mixCol(PAL.sap, PAL.night, 0.25), washOp: 220, ink: PAL.ink, sw: 0.8 });
    }
    for (let i = 0; i < 6; i++) {
      boilSeed('tooth' + i);
      const tx = x - 436 * g + i * 24 * g;
      stroke([[tx, y + 8], [tx + 8, y + 20], [tx + 16, y + 8]], 3, PAL.ink, 0.6);
    }
  }

  function nile(t) {
    sky(t); farBank(t); water(t); nearBank(t); weeds(t); fish(t); birds(t); crocodile(t);
  }

  shots([[0, nile]]);
})();
