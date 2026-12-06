// ==========================================================
// Light pulses travelling along the neuron branches of the
// background picture, like signals firing. The picture itself
// is untouched: the pulses are drawn on a transparent layer.
// Paths come from tools/paths.py (js/paths-bg.js).
// ==========================================================
(() => {
  const COUNT = 14;                       // pulses on screen at once
  const canvas = document.createElement("canvas");
  canvas.className = "pulses";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  let paths = [], imgW = 1, imgH = 1, W = 0, H = 0, dpr = 1, sx = 1, ox = 0, oy = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sx = Math.max(W / imgW, H / imgH);       // same as background-size: cover
    ox = (W - imgW * sx) / 2; oy = (H - imgH * sx) / 2;
  }

  // a pulse: walks along one path, leaving a fading tail
  function spawn() {
    const p = paths[Math.floor(Math.random() * paths.length)];
    const pts = Math.random() < 0.5 ? p : p.slice().reverse();
    const lens = [0];
    for (let i = 1; i < pts.length; i++) {
      const dx = (pts[i][0] - pts[i - 1][0]) * imgW, dy = (pts[i][1] - pts[i - 1][1]) * imgH;
      lens.push(lens[i - 1] + Math.hypot(dx, dy));
    }
    return { pts, lens, total: lens[lens.length - 1], d: -Math.random() * 300,
             speed: 70 + Math.random() * 70, hue: Math.random() < 0.7 ? 205 : 320 };
  }
  function at(pl, d) {
    d = Math.max(0, Math.min(pl.total, d));
    let i = 1; while (i < pl.lens.length - 1 && pl.lens[i] < d) i++;
    const t = (d - pl.lens[i - 1]) / (pl.lens[i] - pl.lens[i - 1] || 1);
    const a = pl.pts[i - 1], b = pl.pts[i];
    return [ox + (a[0] + (b[0] - a[0]) * t) * imgW * sx, oy + (a[1] + (b[1] - a[1]) * t) * imgH * sx];
  }

  let pulses = [], last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (const pl of pulses) {
      pl.d += pl.speed * dt;
      if (pl.d < 0) continue;
      const fade = Math.min(1, pl.d / 40, (pl.total - pl.d + 60) / 60);
      // tail
      for (let k = 6; k >= 1; k--) {
        const [x, y] = at(pl, pl.d - k * 7);
        ctx.fillStyle = `hsla(${pl.hue}, 100%, 75%, ${0.16 * (7 - k) / 6 * fade})`;
        ctx.beginPath(); ctx.arc(x, y, 3 * sx, 0, Math.PI * 2); ctx.fill();
      }
      // glowing head
      const [x, y] = at(pl, pl.d), r = 13 * sx;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${0.95 * fade})`);
      g.addColorStop(0.25, `hsla(${pl.hue}, 100%, 70%, ${0.7 * fade})`);
      g.addColorStop(1, "hsla(0,0%,0%,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    pulses = pulses.map((pl) => (pl.d > pl.total + 60 ? spawn() : pl));
    requestAnimationFrame(frame);
  }

  const data = window.BT_PATHS;            // from js/paths-bg.js (works offline too)
  if (!data) { canvas.remove(); return; }
  paths = data.paths; imgW = data.w; imgH = data.h;
  resize(); window.addEventListener("resize", resize);
  pulses = Array.from({ length: COUNT }, spawn);
  requestAnimationFrame(frame);
})();
