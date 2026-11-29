// Fig. 1 on the overview: proposed actions arrive faster and faster at a review gate that clears at a fixed rate.
// An illustration, not data. Deterministic (seeded) so every replay looks the same.
const CY = "#62c9de", AM = "#e2a95e", IV = "#e6ebe3", DONE = "#3c4a46";
const SVC = 0.55, ARR_END = 4.0, END = 5.4, SPD = 240, ROWS = 5, MAXQ = 50;
const NS = "http://www.w3.org/2000/svg";

let raf = null;
let sim = null;
let mult = 1;

const interval = (t, m) => (t < 1.6 ? 0.6 : Math.max(0.085, 0.6 * Math.exp(-(t - 1.6) * 1.25))) / m;
const approach = (v, t, d) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d));

export function stopFig() { cancelAnimationFrame(raf); raf = null; }

export function mountFig(root) {
  stopFig();
  const g = root.querySelector(".slips");
  const waitEl = root.querySelector("[data-wait]");
  const clrEl = root.querySelector("[data-clr]");
  const volEl = root.querySelector("[data-vol]");
  const cap = root.querySelector("figcaption");
  const dbl = root.querySelector(".btn-dbl");
  const replay = root.querySelector(".btn-replay");
  const svg = root.querySelector("svg");

  const stats = (done) => {
    const wait = sim.slips.filter((x) => x.st === "waiting").length;
    waitEl.textContent = wait; clrEl.textContent = sim.cleared;
    cap.classList.toggle("show", done);
    if (done) svg.setAttribute("aria-label", `Illustration: proposed actions arrive at a review gate that clears at a fixed rate while arrivals accelerate. ${wait} wait in the queue, ${sim.cleared} cleared.`);
  };

  const step = (dt) => {
    const s = sim; s.t += dt;
    const q = s.slips.filter((x) => x.st === "moving" || x.st === "waiting");
    while (s.t >= s.next && s.next <= ARR_END) {
      if (q.length < MAXQ) { const sl = { x: -24, y: 30 + s.rng() * 130, st: "moving" }; s.slips.push(sl); q.push(sl); }
      s.next += interval(s.next, s.m);
    }
    q.forEach((sl, k) => {
      const tx = 242 - Math.floor(k / ROWS) * 26, ty = 94 + ((k % ROWS) - 2) * 17;
      sl.x = approach(sl.x, tx, SPD * dt); sl.y += (ty - sl.y) * Math.min(1, dt * 6);
      if (sl.st === "moving" && Math.abs(sl.x - tx) < 0.5 && !(k === 0 && !s.serving)) sl.st = "waiting";
    });
    if (!s.serving && q[0] && Math.abs(q[0].x - 242) < 0.5) { s.serving = q[0]; q[0].st = "serving"; s.servT = 0; }
    if (s.serving) {
      const v = s.serving; v.x = approach(v.x, 290, SPD * dt); v.y += (94 - v.y) * Math.min(1, dt * 10); s.servT += dt;
      if (s.servT >= SVC && s.t < END - 0.45) { v.st = "cleared"; v.c = s.cleared++; s.serving = null; }
    }
    s.slips.forEach((sl) => {
      if (sl.st !== "cleared") return;
      const tx = 350 + (sl.c % 9) * 26, ty = 34 + Math.floor(sl.c / 9) * 17;
      sl.x = approach(sl.x, tx, SPD * 1.4 * dt); sl.y += (ty - sl.y) * Math.min(1, dt * 8);
    });
  };

  const draw = () => {
    sim.slips.forEach((sl) => {
      if (!sl.el) {
        const r = document.createElementNS(NS, "rect");
        r.setAttribute("width", "20"); r.setAttribute("height", "12"); r.setAttribute("rx", "2"); r.setAttribute("stroke-width", "2");
        g.appendChild(r); sl.el = r; sl.last = null;
      }
      sl.el.setAttribute("x", sl.x.toFixed(1)); sl.el.setAttribute("y", sl.y.toFixed(1));
      if (sl.last !== sl.st) {
        sl.last = sl.st;
        sl.el.setAttribute("fill", sl.st === "waiting" ? AM : sl.st === "cleared" ? DONE : CY);
        sl.el.setAttribute("stroke", sl.st === "serving" ? IV : "none");
      }
    });
  };

  const run = (m) => {
    stopFig(); mult = m;
    while (g.firstChild) g.removeChild(g.firstChild);
    let seed = 11; const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    sim = { t: 0, m, slips: [], next: 0.05, serving: null, servT: 0, cleared: 0, rng };
    volEl.textContent = `${m}×`;
    dbl.setAttribute("aria-pressed", String(m === 2));
    dbl.textContent = m === 2 ? "Volume doubled ✓" : "Double the volume";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      while (sim.t < END) step(1 / 60);
      draw(); stats(true); return;
    }
    let last = null, ls = 0;
    const loop = (ts) => {
      if (!document.body.contains(g)) return;
      if (last == null) last = ts;
      const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      step(dt); draw();
      if (ts - ls > 120) { ls = ts; stats(false); }
      if (sim.t < END) raf = requestAnimationFrame(loop); else stats(true);
    };
    raf = requestAnimationFrame(loop);
  };

  dbl.addEventListener("click", () => run(mult === 2 ? 1 : 2));
  replay.addEventListener("click", () => run(mult));
  run(mult);
}
