// ---------- Neural arrow pointing at "yazid" ----------
// An arrow grown out of tiny neurons and their connections. It pierces the
// "made by" box and its tip stops right next to the name. Light pulses fire
// from the tail and travel to the tip. In Arabic it comes from the other side.
(function () {
  const cv = document.getElementById("nerve");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const W = 300, H = 165;                       // drawing units (stage units)
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // seeded random so the network looks the same on every visit
  let seed = 4731;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const jit = (a) => (rnd() * 2 - 1) * a;

  let nodes = [], edges = [], twigs = [], rtl = false, born = 0;

  function bez(t) {                             // arrow shaft: tail (bottom right) -> tip
    const P = [[290, 160], [230, 150], [150, 120], [16, 36]];
    const C = [[290, 160], [205, 165], [95, 40], [16, 36]];
    const u = 1 - t;
    return [
      u*u*u*C[0][0] + 3*u*u*t*C[1][0] + 3*u*t*t*C[2][0] + t*t*t*C[3][0],
      u*u*u*C[0][1] + 3*u*u*t*C[1][1] + 3*u*t*t*C[2][1] + t*t*t*C[3][1],
    ];
  }

  function addNode(x, y, t, r, kind) {
    nodes.push({ x, y, ox: x, oy: y, t, r, kind, ph: rnd() * 6.28, glow: 0 });
  }

  function connect(list, maxD, k) {
    list.forEach((a) => {
      const near = list
        .filter((b) => b !== a)
        .map((b) => [b, Math.hypot(a.x - b.x, a.y - b.y)])
        .filter((p) => p[1] < maxD)
        .sort((p, q) => p[1] - q[1])
        .slice(0, k);
      near.forEach(([b]) => {
        if (edges.some((e) => (e.a === b && e.b === a))) return;
        edges.push({ a, b, bend: jit(0.35) });
      });
    });
  }

  function build() {
    seed = 4731; nodes = []; edges = []; twigs = [];
    rtl = document.documentElement.dir === "rtl";

    // shaft: thicker and busier near the tail, thinner at the tip
    for (let i = 0; i <= 46; i++) {
      const t = i / 46, [x, y] = bez(t);
      const spread = 9 - 6 * t, n = t < 0.5 ? 3 : 2;
      for (let j = 0; j < n; j++) addNode(x + jit(spread), y + jit(spread), t, 0.7 + rnd() * 1.1, "a");
      if (rnd() < 0.18) addNode(x + jit(3), y + jit(3), t, 2.2 + rnd() * 1.2, "a"); // a bigger cell body
    }
    // arrow head: two short lines going back from the tip
    const tip = bez(1);
    [[40, -22], [36, 26]].forEach(([dx, dy]) => {
      for (let i = 0; i <= 16; i++) {
        const f = i / 16;
        addNode(tip[0] + dx * f + jit(1.6), tip[1] + dy * f + jit(1.6), 1 - f * 0.02, 0.8 + rnd() * 0.9, "a");
        if (rnd() < 0.5) addNode(tip[0] + dx * f + jit(3), tip[1] + dy * f + jit(3), 1 - f * 0.02, 0.6 + rnd() * 0.6, "a");
      }
    });
    addNode(tip[0], tip[1], 1, 3, "a");
    const arrow = nodes.slice();
    connect(arrow, 13, 3);

    // short dendrite twigs sticking out of some cells
    arrow.forEach((n) => {
      if (rnd() < 0.22) {
        const a = rnd() * 6.28, l = 5 + rnd() * 9;
        twigs.push({ n, x: n.x + Math.cos(a) * l, y: n.y + Math.sin(a) * l, c: jit(4) });
      }
    });

    born = performance.now();
  }

  // put the canvas so the arrow tip (16, 36 in arrow space) lands just beside the name
  const me = document.getElementById("me");
  function place() {
    const stage = cv.offsetParent;
    if (!stage || !me) return;
    const s = stage.getBoundingClientRect(), m = me.getBoundingClientRect();
    const u = cv.getBoundingClientRect().width / W;          // px per drawing unit
    const gap = 3 * u, tipX = 16 * u, tipY = 36 * u;
    const midY = m.top + m.height / 2 - s.top;
    const left = rtl ? (m.left - s.left) - gap - (W * u - tipX) : (m.right - s.left) + gap - tipX;
    cv.style.right = "auto";
    cv.style.left = left + "px";
    cv.style.top = (midY - tipY) + "px";
  }

  let scale = 1;
  function size() {
    place();
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    scale = cv.width / W;
  }

  const pulses = [];
  let nextPulse = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const age = (now - born) / 1000;
    const grown = still ? 1.2 : Math.min(1.2, age / 1.6);   // grow from tail to tip on load

    if (!still && now > nextPulse && grown >= 1.2) {
      pulses.push({ p: -0.05, v: 0.42 + rnd() * 0.12 });
      nextPulse = now + 900 + rnd() * 1400;
    }
    pulses.forEach((q) => (q.p += q.v / 60));
    while (pulses.length && pulses[0].p > 1.25) pulses.shift();

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    // arrow space -> canvas; mirrored in Arabic so the tip faces the box
    ctx.setTransform(rtl ? -scale : scale, 0, 0, scale, rtl ? cv.width : 0, 0);
    ctx.globalCompositeOperation = "lighter";

    nodes.forEach((n) => {
      let g = 0;
      pulses.forEach((q) => { const d = (n.t - q.p) / 0.05; g += Math.exp(-d * d); });
      n.glow = Math.max(n.glow * 0.92, Math.min(1, g));
      n.alive = n.t <= grown ? Math.min(1, (grown - n.t) * 6) : 0;
    });

    // connections
    ctx.lineCap = "round";
    edges.forEach((e) => {
      const al = Math.min(e.a.alive, e.b.alive);
      if (al <= 0) return;
      const g = Math.min(1, (e.a.glow + e.b.glow) / 2);
      ctx.strokeStyle = `rgba(${143 + 112 * g | 0},${124 + 120 * g | 0},255,${(0.48 + 0.45 * g) * al})`;
      ctx.lineWidth = 0.6 + 0.9 * g;
      const mx = (e.a.x + e.b.x) / 2 - (e.b.y - e.a.y) * e.bend;
      const my = (e.a.y + e.b.y) / 2 + (e.b.x - e.a.x) * e.bend;
      ctx.beginPath(); ctx.moveTo(e.a.x, e.a.y); ctx.quadraticCurveTo(mx, my, e.b.x, e.b.y); ctx.stroke();
    });
    twigs.forEach((w) => {
      if (w.n.alive <= 0) return;
      ctx.strokeStyle = `rgba(143,124,255,${0.22 * w.n.alive})`;
      ctx.lineWidth = 0.45;
      ctx.beginPath(); ctx.moveTo(w.n.x, w.n.y);
      ctx.quadraticCurveTo((w.n.x + w.x) / 2 + w.c, (w.n.y + w.y) / 2 - w.c, w.x, w.y); ctx.stroke();
    });

    // cells
    nodes.forEach((n) => {
      if (n.alive <= 0) return;
      const g = Math.min(1, n.glow);
      const r = n.r * (1 + 0.35 * g);
      const halo = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 3);
      halo.addColorStop(0, `rgba(169,149,255,${(0.28 + 0.35 * g) * n.alive})`);
      halo.addColorStop(1, "rgba(105,79,184,0)");
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(n.x, n.y, r * 3, 0, 6.29); ctx.fill();
      ctx.fillStyle = `rgba(${200 + 55 * g | 0},${190 + 65 * g | 0},255,${(0.8 + 0.2 * g) * n.alive})`;
      ctx.beginPath(); ctx.arc(n.x, n.y, r * 0.6, 0, 6.29); ctx.fill();
    });
    ctx.globalCompositeOperation = "source-over";
  }

  let visible = true;
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(cv);
  // setLanguage changes dir first and the name text right after, so wait a frame
  new MutationObserver(() => requestAnimationFrame(() => { build(); size(); }))
    .observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
  addEventListener("resize", size);

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    build(); size(); requestAnimationFrame(frame);
  });
})();
