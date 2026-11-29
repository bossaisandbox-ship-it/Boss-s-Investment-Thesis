// Motion: scroll reveals, cursor tilt with a spotlight, and the isometric layer illustrations.
// Everything here is decoration. With reduced motion, things fade instead of moving and cards light up instead of tilting.
// On touch screens there is no tilt. In print everything shows at once.

const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Elements that rise into view, and groups whose children arrive in sequence.
const REVEAL = [
  ".page-head > *", ".cover-text > *", ".cover .fig", ".sec-head", ".sec > p", ".split", ".callout", ".scope",
  ".rule-block", ".table-wrap", ".stage-key", "#stack3d-mount", "#record-mount", ".memo",
  ".opp", ".prose", ".econ", ".steps", ".tool", ".disclosure", ".site-foot", ".weeks", ".gaps"
].join(",");
const STAGGER = [".tiles", ".callgrid", ".tools-index", ".stack-list", ".opp-chips"];

let io = null;

export function animate(root) {
  if (io) io.disconnect();
  if (!("IntersectionObserver" in window)) return;
  const items = new Set(root.querySelectorAll(REVEAL));
  STAGGER.forEach((sel) => root.querySelectorAll(sel).forEach((g) => {
    [...g.children].forEach((c, i) => { c.style.setProperty("--i", Math.min(i, 8)); items.add(c); });
  }));
  io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
  items.forEach((el) => { el.classList.add("rv"); io.observe(el); });
  const stake = root.querySelector("#stake");
  if (stake) { stake.classList.add("grow"); setTimeout(() => stake.classList.remove("grow"), 1600); }
  // Safety net: nothing stays hidden if the observer never fires (print preview, odd embeds).
  setTimeout(() => root.querySelectorAll(".rv:not(.in)").forEach((el) => {
    const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add("in");
  }), 1600);
}

// Cursor tilt with a soft spotlight that follows the pointer.
const TILT = ".tiles > div, .ct, .co, .opp, .cover .fig, .tx-doc, .tools-index a, .rule-block";

// Delegated at the document so cards that redraw (landscape filters, the two-case record) keep the effect.
let current = null, raf = 0, bound = false;
const maxFor = (el) => reduce() ? 0 : el.matches(".opp, .tx-doc, .co") ? 2 : 4;
const settle = (el) => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); };

export function tilt() {
  if (bound || !finePointer()) return;
  bound = true;
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest?.(TILT) || null;
    if (el !== current) { if (current) settle(current); current = el; if (el) el.classList.add("tilt"); }
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, max = maxFor(el);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      el.style.setProperty("--ry", `${((x - 0.5) * max * 2).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${((0.5 - y) * max * 2).toFixed(2)}deg`);
    });
  }, { passive: true });
  document.addEventListener("pointerleave", () => { if (current) settle(current); current = null; });
}

// Isometric eight-layer stack with one layer lit. On hover the lit layer slides out and the rest part around it.
const TONE = { "Actively source": "src", "Monitor": "mon", "Pass": "pass", "Context": "ctx" };

export function layerArt(index, call, label) {
  const cx = 100, w = 124, h = 62, t = 6, gap = 11, base = 122;
  const slab = (i) => {
    const y = base - i * gap, d = i - index;
    const top = `${cx},${y - h / 2} ${cx + w / 2},${y} ${cx},${y + h / 2} ${cx - w / 2},${y}`;
    const left = `${cx - w / 2},${y} ${cx},${y + h / 2} ${cx},${y + h / 2 + t} ${cx - w / 2},${y + t}`;
    const right = `${cx + w / 2},${y} ${cx},${y + h / 2} ${cx},${y + h / 2 + t} ${cx + w / 2},${y + t}`;
    return `<g class="sl${d === 0 ? " hot" : ""}" style="--d:${d}"><polygon class="f-l" points="${left}"/><polygon class="f-r" points="${right}"/><polygon class="f-t" points="${top}"/>${
      d === 0 ? `<text x="${cx}" y="${y + 4}" text-anchor="middle" class="lbl">L${index}</text>` : ""}</g>`;
  };
  // Draw bottom to top so upper slabs overlap lower ones.
  const slabs = Array.from({ length: 8 }, (_, i) => slab(i)).join("");
  return `<figure class="layer-art tone-${TONE[call] || "ctx"}" aria-hidden="true">
    <svg viewBox="0 0 200 172" focusable="false"><g class="stack">${slabs}</g><line class="scan" x1="30" x2="170" y1="0" y2="0"/></svg>
    <figcaption>${label}</figcaption></figure>`;
}
