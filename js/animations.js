// ==========================================================
// Animations: red ribbon pull + settings bubble + menu grow
// ==========================================================
(() => {
  const gear     = document.getElementById("menuOpen");
  const pill     = document.getElementById("menuPill");
  const closeBtn = document.getElementById("menuClose");
  const ribbon   = document.getElementById("toTop");

  // ---------- Ribbon: pull like a cord, spring back, jump to the top ----------
  ribbon.addEventListener("click", () => {
    // start the pull from where it is (already a bit longer if the mouse is on it)
    ribbon.style.setProperty("--rb-start", ribbon.matches(":hover") ? "var(--rb-pull)" : "1");
    ribbon.classList.remove("is-pulled");
    void ribbon.offsetWidth;                 // restart the animation on every click
    ribbon.classList.add("is-pulled");
    // jump to the top the moment the cord is released
    setTimeout(() => window.scrollTo({ top: 0, behavior: "instant" }), 270);
  });
  ribbon.addEventListener("animationend", (e) => {
    if (e.animationName === "ribbonPull") ribbon.classList.remove("is-pulled");
  });

  // ---------- Settings gear: rubber bubble that leans toward the mouse ----------
  const STRENGTH = 0.28;                     // how much it follows the mouse ("أخف")
  let tx = 0, ty = 0, ts = 1;                // target  (offset px, scale)
  let x = 0, y = 0, s = 1, vx = 0, vy = 0, vs = 0;
  let running = false, inside = false, open = false, busy = false;

  // size of one "demo pixel" on this screen (the demo gear was 52px)
  const unit = () => gear.offsetWidth / 52;

  function step() {
    const k = 0.18, damp = 0.72;
    vx = (vx + (tx - x) * k) * damp;
    vy = (vy + (ty - y) * k) * damp;
    vs = (vs + (ts - s) * k) * damp;
    x += vx; y += vy; s += vs;

    const u = unit();
    const speed   = Math.min((Math.hypot(vx, vy) / u) * 0.06, 0.25);
    const lean    = Math.min(Math.hypot(x, y) / (12 * u), 1) * 0.12 * STRENGTH;
    const stretch = speed + lean;
    const angle   = (Math.atan2(y, x) * 180) / Math.PI;

    const resting = tx === 0 && ty === 0 && ts === 1 &&
      Math.abs(x) + Math.abs(y) + Math.abs(s - 1) + Math.abs(vx) + Math.abs(vy) + Math.abs(vs) < 0.002;

    if (resting || open) {
      gear.style.transform = "";
      x = y = vx = vy = vs = 0; s = 1;
      running = false;
      return;
    }
    gear.style.transform =
      `translate(${x}px, ${y}px) rotate(${angle}deg) ` +
      `scale(${s * (1 + stretch)}, ${s * (1 - stretch * 0.6)}) rotate(${-angle}deg)`;
    requestAnimationFrame(step);
  }

  function wake() {
    if (!running) { running = true; requestAnimationFrame(step); }
  }

  function reset() {
    if (!inside) return;
    inside = false; tx = 0; ty = 0; ts = 1; wake();
  }

  // the bubble reacts while the mouse is near it (an area about twice its size)
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || open || busy) return;
    const r = gear.getBoundingClientRect();
    const u = unit();
    const cx = r.left + r.width / 2 - x;     // centre without the current offset
    const cy = r.top + r.height / 2 - y;
    const zone = (gear.offsetWidth / 2) * (55 / 26);
    const dx = (e.clientX - cx) / zone;
    const dy = (e.clientY - cy) / zone;
    if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
      inside = true;
      tx = dx * 9 * STRENGTH * u;
      ty = dy * 9 * STRENGTH * u;
      ts = 1 + 0.14 * Math.min(1, STRENGTH * 2);
      wake();
    } else {
      reset();
    }
  });
  document.addEventListener("pointerleave", reset);
  window.addEventListener("blur", reset);

  // ---------- Menu: grows out of the gear, and shrinks back into it ----------
  let lastPointer = "mouse";
  gear.addEventListener("pointerdown", (e) => { lastPointer = e.pointerType; });

  function openMenu() {
    open = busy = true;
    gear.style.transform = "";
    gear.classList.add("spin-out");
    setTimeout(() => {
      gear.hidden = true;
      gear.classList.remove("spin-out");
      gear.setAttribute("aria-expanded", "true");
      pill.hidden = false;
      pill.classList.remove("shrink");
      pill.classList.add("grow");
      closeBtn.focus({ preventScroll: true });
      setTimeout(() => { busy = false; }, 600);
    }, 150);
  }

  function closeMenu() {
    busy = true;
    pill.classList.remove("grow");
    pill.classList.add("shrink");
    setTimeout(() => {
      pill.hidden = true;
      pill.classList.remove("shrink");
      gear.hidden = false;
      gear.setAttribute("aria-expanded", "false");
      gear.classList.add("spin-in");
      gear.focus({ preventScroll: true });
      setTimeout(() => {
        gear.classList.remove("spin-in");
        open = busy = false;
      }, 460);
    }, 450);
  }

  gear.addEventListener("click", () => {
    if (open || busy) return;
    if (lastPointer === "touch") {
      // phone: a small bubble wobble first, then the menu
      busy = true;
      ts = 1.12; wake();
      setTimeout(() => { ts = 1; wake(); }, 120);
      setTimeout(() => { busy = false; openMenu(); }, 300);
    } else {
      openMenu();
    }
  });

  closeBtn.addEventListener("click", () => {
    if (!open || busy) return;
    closeMenu();
  });
})();

// ---------- Long section titles: shrink to fit between the gear and the ribbon ----------
function fitTitles() {
  const phone = window.matchMedia("(max-width: 700px)").matches;
  const u = Math.min(window.innerWidth / 880, window.innerHeight / 495);
  document.querySelectorAll(".sec-title").forEach((t) => {
    t.style.fontSize = "";
    if (phone) return;
    const max = 600 * u;                       // free space in the middle of the stage
    const w = t.getBoundingClientRect().width;
    if (w > max) t.style.fontSize = `${parseFloat(getComputedStyle(t).fontSize) * (max / w)}px`;
  });
}
window.addEventListener("resize", fitTitles);
document.fonts.ready.then(fitTitles);
fitTitles();
