// ==========================================================
// Yazid's photo on the word "yazid":
//  - hover: a small photo follows the mouse
//  - click: the photo opens big; a click anywhere closes it
//  - protection: no right-click / drag / long-press save, the photo
//    is stored as shuffled tiles and rebuilt on a canvas, and it turns
//    black with a message on Print Screen or when the page loses focus.
//    (Nothing on the web can block a phone screenshot or a camera.)
// ==========================================================
(() => {
  const SRC = "assets/images/p.jpg";     // scrambled by scramble.py
  const GRID = 8, SEED = 473;

  const me      = document.getElementById("me");
  const follow  = document.getElementById("photoFollow");
  const box     = document.getElementById("photoBox");
  const canvases = document.querySelectorAll(".photo-canvas");
  if (!me) return;

  // ---------- rebuild the photo from its shuffled tiles ----------
  function perm(n, seed) {
    let state = seed;
    const p = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      state = (state * 16807) % 2147483647;
      const j = state % (i + 1);
      [p[i], p[j]] = [p[j], p[i]];
    }
    return p;
  }

  const img = new Image();
  img.onload = () => {
    const size = img.width, t = size / GRID, p = perm(GRID * GRID, SEED);
    canvases.forEach((c) => {
      c.width = size; c.height = size;
      const ctx = c.getContext("2d");
      for (let k = 0; k < GRID * GRID; k++) {
        const sx = (p[k] % GRID) * t, sy = Math.floor(p[k] / GRID) * t;
        const dx = (k % GRID) * t,    dy = Math.floor(k / GRID) * t;
        ctx.drawImage(img, sx, sy, t, t, dx, dy, t, t);
      }
    });
  };
  img.src = SRC;

  // ---------- no right-click, drag or long-press on the photo ----------
  [follow, box, me].forEach((el) => {
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    el.addEventListener("dragstart", (e) => e.preventDefault());
  });

  // ---------- small photo follows the mouse ----------
  let tx = 0, ty = 0, x = 0, y = 0, running = false, hovering = false;
  function step() {
    x += (tx - x) * 0.22; y += (ty - y) * 0.22;
    follow.style.transform = `translate(${x}px, ${y}px)`;
    if (hovering || Math.abs(tx - x) + Math.abs(ty - y) > 0.5) requestAnimationFrame(step);
    else running = false;
  }
  function place(e) {
    // keep the photo on screen, next to the mouse
    const w = follow.offsetWidth, h = follow.offsetHeight, gap = 18;
    tx = e.clientX + gap; ty = e.clientY + gap;
    if (tx + w > window.innerWidth - 8) tx = e.clientX - w - gap;
    if (ty + h > window.innerHeight - 8) ty = e.clientY - h - gap;
  }
  me.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    hovering = true; place(e); x = tx; y = ty;
    follow.classList.add("is-on");
    if (!running) { running = true; requestAnimationFrame(step); }
  });
  me.addEventListener("pointermove", (e) => { if (hovering) place(e); });
  me.addEventListener("pointerleave", () => { hovering = false; follow.classList.remove("is-on"); });

  // ---------- big photo ----------
  function openBox() {
    hovering = false; follow.classList.remove("is-on");
    box.hidden = false;
  }
  function closeBox() { box.hidden = true; }
  me.addEventListener("click", openBox);
  box.addEventListener("click", closeBox);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) closeBox(); });

  // ---------- turns black on screenshot attempts ----------
  let unshotTimer, lockUntil = 0;
  function shot(hold = 0) {
    lockUntil = Math.max(lockUntil, Date.now() + hold);
    follow.classList.add("is-shot");
    box.classList.add("is-shot");
    clearTimeout(unshotTimer);
  }
  function unshot(delay) {
    clearTimeout(unshotTimer);
    delay = Math.max(delay, lockUntil - Date.now());
    unshotTimer = setTimeout(() => {
      follow.classList.remove("is-shot");
      box.classList.remove("is-shot");
    }, delay);
  }
  document.addEventListener("keyup", (e) => {
    if (e.key === "PrintScreen") { shot(3000); unshot(3000); }
  });
  document.addEventListener("keydown", (e) => {
    // Print Screen, Windows snip (Win+Shift+S), Mac screenshots (Cmd+Shift+3/4/5)
    if (e.key === "PrintScreen" || (e.shiftKey && (e.metaKey || e.key === "Meta")) ||
        (e.metaKey && e.shiftKey && ["3", "4", "5", "s", "S"].includes(e.key))) shot();
  });
  window.addEventListener("blur", () => shot());                 // snipping tool, switching app
  document.addEventListener("visibilitychange", () => { if (document.hidden) shot(); });
  window.addEventListener("focus", () => unshot(800));
  document.addEventListener("pointermove", () => { if (document.hasFocus()) unshot(800); });
})();
