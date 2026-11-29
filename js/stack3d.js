// Interactive 3D view of the agent-action stack, built with CSS 3D transforms (no libraries).
// Drag or use the buttons to rotate; select a layer to read it; trace Case A or B to see where an action stops.
import { LAYERS, STAGES } from "../data/layers.js";
import { TRACES, TRACE_STATUS } from "../data/trace.js";
import { esc, t, callBadge } from "./util.js";

const view = { rz: -38, rx: 58, spread: false, selected: "L4", trace: null, step: -1, playing: false };
let timer = null;
let listeners = null; // aborts window listeners from the previous render

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function renderStack3D(root, page = "home") {
  stop();
  listeners?.abort(); listeners = new AbortController();
  const sig = { signal: listeners.signal };
  const order = [...LAYERS]; // L0 at the bottom, L7 at the top
  root.innerHTML = `
  <div class="s3d" id="s3d-${page}">
    <div class="s3d-toolbar" role="toolbar" aria-label="3D stack controls">
      <div class="s3d-group" role="group" aria-label="Trace an action">
        <span class="s3d-glabel">Trace an action:</span>
        <button type="button" class="btn preset s3d-trace" data-trace="A" aria-pressed="${view.trace === "A"}">Case A: missing approval</button>
        <button type="button" class="btn preset s3d-trace" data-trace="B" aria-pressed="${view.trace === "B"}">Case B: wrong digit</button>
      </div>
      <div class="s3d-group" role="group" aria-label="View">
        <button type="button" class="btn btn-ghost s3d-rot" data-d="-20" aria-label="Rotate left">⟲</button>
        <button type="button" class="btn btn-ghost s3d-rot" data-d="20" aria-label="Rotate right">⟳</button>
        <button type="button" class="btn btn-ghost s3d-spread" aria-pressed="${view.spread}">Separate layers</button>
        <button type="button" class="btn btn-ghost s3d-reset">Reset view</button>
      </div>
    </div>
    <div class="s3d-body">
      <div class="s3d-scene" aria-label="Agent-action stack in 3D. Drag to rotate. Use the layer buttons or arrow keys to move between layers." role="group">
        <div class="s3d-fit">
          <div class="s3d-world">
            ${order.map((l, i) => `
            <div class="slab slab-${l.stage} ${l.call === "Actively source" ? "slab-target" : ""}" data-layer="${l.id}" style="--i:${i}">
              <div class="face top"><span class="top-id">${l.id}</span><span class="top-call">${esc(l.call)}</span><span class="pulse" aria-hidden="true"></span></div>
              <div class="face front"><button type="button" class="slab-btn" data-layer="${l.id}" aria-pressed="false">${l.id} · ${esc(l.short)}</button></div>
              <div class="face side"></div>
              <span class="status-tag" aria-hidden="true"></span>
            </div>`).join("")}
          </div>
        </div>
        <p class="s3d-hint" aria-hidden="true">Drag to rotate</p>
      </div>
      <div class="s3d-panel" aria-live="polite" tabindex="-1"></div>
    </div>
    <div class="s3d-legend">
      ${STAGES.map((s) => `<span class="sk sk-${s.id}"><strong>${esc(s.label)}</strong></span>`).join("")}
      <span class="sk sk-target"><strong>Where I would source</strong></span>
    </div>
  </div>`;

  const el = root.querySelector(".s3d");
  const world = el.querySelector(".s3d-world");
  const fit = el.querySelector(".s3d-fit");
  const scene = el.querySelector(".s3d-scene");
  const panel = el.querySelector(".s3d-panel");

  const apply = () => {
    world.style.transform = `rotateX(${view.rx}deg) rotateZ(${view.rz}deg)`;
    el.classList.toggle("spread", view.spread);
    el.querySelector(".s3d-spread").setAttribute("aria-pressed", String(view.spread));
  };

  const scale = () => {
    const w = scene.clientWidth;
    fit.style.transform = `scale(${Math.min(1, Math.max(0.55, w / 560))})`;
  };
  const ro = new ResizeObserver(scale); ro.observe(scene);

  const paint = () => {
    const tr = view.trace ? TRACES[view.trace] : null;
    const step = tr && view.step >= 0 ? tr.steps[view.step] : null;
    el.querySelectorAll(".slab").forEach((s) => {
      const id = s.dataset.layer;
      const isSel = !tr && id === view.selected;
      const isActive = step && step.layer === id;
      const done = tr ? tr.steps.slice(0, view.step + 1).find((x) => x.layer === id) : null;
      s.classList.toggle("selected", isSel || !!isActive);
      s.classList.toggle("active", !!isActive);
      s.classList.toggle("dim", !!tr && !done);
      ["pass", "stop", "backstop", "partial", "after"].forEach((k) => s.classList.toggle(`st-${k}`, !!done && done.status === k));
      s.querySelector(".status-tag").textContent = done ? TRACE_STATUS[done.status] : "";
      s.querySelector(".slab-btn").setAttribute("aria-pressed", String(isSel || !!isActive));
    });
    el.querySelectorAll(".s3d-trace").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.trace === view.trace)));

    if (tr) {
      panel.innerHTML = `
        <p class="kicker">${esc(tr.label)}</p>
        <p class="s3d-short">${esc(tr.short)}</p>
        <p class="s3d-statuskey" aria-label="Colour key">${Object.entries(TRACE_STATUS).map(([k, v]) => `<span class="st-badge st-${k}">${esc(v)}</span>`).join("")}</p>
        <ol class="s3d-steps">${tr.steps.map((s, i) => {
          const l = LAYERS.find((x) => x.id === s.layer);
          const state = i < view.step ? "done" : i === view.step ? "now" : "todo";
          return `<li class="${state} st-${s.status}" ${i === view.step ? 'aria-current="step"' : ""}>
            <span class="s3d-step-head">${l.id} ${esc(l.short)} <span class="st-badge st-${s.status}">${esc(TRACE_STATUS[s.status])}</span></span>
            ${i <= view.step ? `<span class="s3d-step-text">${t(s.text, "trace-" + page)}</span>` : ""}
          </li>`;
        }).join("")}</ol>
        <div class="s3d-stepctl">
          <button type="button" class="btn btn-ghost s3d-prev" ${view.step <= 0 ? "disabled" : ""}>Previous</button>
          <button type="button" class="btn s3d-play">${view.playing ? "Pause" : view.step >= tr.steps.length - 1 ? "Replay" : "Play"}</button>
          <button type="button" class="btn btn-ghost s3d-next" ${view.step >= tr.steps.length - 1 ? "disabled" : ""}>Next</button>
          <button type="button" class="btn btn-ghost s3d-exit">Exit trace</button>
        </div>
        ${view.step >= tr.steps.length - 1 ? `<p class="s3d-lesson judgment">${view.trace === "A"
          ? "A perfect model does not stop this loss. Only runtime authorization and the ERP block, which are layers that know the business context, can stop it."
          : "Authorization does not stop this loss. Only a check against an authoritative record can, and the delayed outcome is the label that makes evaluation worth paying for."}</p>` : ""}`;
      const now = panel.querySelector("li.now");
      if (now) panel.scrollTop = Math.max(0, now.offsetTop - 120);
      panel.querySelector(".s3d-prev").onclick = () => { pause(); view.step = Math.max(0, view.step - 1); paint(); };
      panel.querySelector(".s3d-next").onclick = () => { pause(); view.step = Math.min(tr.steps.length - 1, view.step + 1); paint(); };
      panel.querySelector(".s3d-play").onclick = () => {
        if (view.playing) { pause(); paint(); return; }
        if (view.step >= tr.steps.length - 1) view.step = -1;
        play();
      };
      panel.querySelector(".s3d-exit").onclick = () => { pause(); view.trace = null; view.step = -1; paint(); el.querySelector(`.slab-btn[data-layer="${view.selected}"]`).focus(); };
    } else {
      const l = LAYERS.find((x) => x.id === view.selected);
      const stage = STAGES.find((s) => s.id === l.stage);
      panel.innerHTML = `
        <p class="kicker">${l.id} · ${esc(stage.label)}</p>
        <h3 class="s3d-title">${esc(l.name)}</h3>
        <p class="s3d-q">${esc(l.question)}</p>
        <p>${callBadge(l.call)} ${l.callNote ? `<span class="small">${esc(l.callNote)}</span>` : ""}</p>
        <dl class="mini">
          <div><dt>Platforms</dt><dd>${esc(l.holders.platforms)}</dd></div>
          <div><dt>Incumbents</dt><dd>${esc(l.holders.incumbents)}</dd></div>
          <div><dt>Startups</dt><dd>${esc(l.holders.startups)}</dd></div>
          <div><dt>Bundling</dt><dd>${esc(l.bundling)}</dd></div>
        </dl>
        <p class="s3d-opp judgment">${t(l.opportunity.thesis, "s3d-" + page)}</p>
        <p><a href="#/opportunities" class="s3d-more" data-layer="${l.id}">Opportunity in ${l.id} →</a></p>`;
    }
  };

  function play() {
    const tr = TRACES[view.trace];
    view.playing = true;
    const tick = () => {
      if (view.step >= tr.steps.length - 1) { view.playing = false; paint(); return; }
      view.step += 1; paint();
      timer = setTimeout(tick, reduceMotion() ? 0 : 1700);
    };
    if (reduceMotion()) { view.playing = false; view.step = Math.max(view.step, 0); paint(); return; }
    tick();
  }
  function pause() { view.playing = false; clearTimeout(timer); }

  // Layer selection and keyboard movement between layers (Up = higher layer).
  el.querySelectorAll(".slab-btn").forEach((b) => {
    b.addEventListener("click", (e) => {
      if (dragged) { e.preventDefault(); return; }
      pause(); view.trace = null; view.step = -1; view.selected = b.dataset.layer; paint();
    });
    b.addEventListener("keydown", (e) => {
      const idx = order.findIndex((l) => l.id === b.dataset.layer);
      let j = null;
      if (e.key === "ArrowUp") j = Math.min(order.length - 1, idx + 1);
      if (e.key === "ArrowDown") j = Math.max(0, idx - 1);
      if (e.key === "ArrowLeft") { e.preventDefault(); view.rz -= 15; apply(); return; }
      if (e.key === "ArrowRight") { e.preventDefault(); view.rz += 15; apply(); return; }
      if (j !== null) {
        e.preventDefault(); pause(); view.trace = null; view.step = -1; view.selected = order[j].id; paint();
        el.querySelector(`.slab-btn[data-layer="${view.selected}"]`).focus();
      }
    });
  });

  el.querySelectorAll(".s3d-trace").forEach((b) => b.addEventListener("click", () => {
    pause(); view.trace = b.dataset.trace; view.step = -1; play();
  }));
  el.querySelectorAll(".s3d-rot").forEach((b) => b.addEventListener("click", () => { view.rz += Number(b.dataset.d); apply(); }));
  el.querySelector(".s3d-spread").addEventListener("click", () => { view.spread = !view.spread; apply(); });
  el.querySelector(".s3d-reset").addEventListener("click", () => { view.rz = -38; view.rx = 58; view.spread = false; apply(); });
  panel.addEventListener("click", (e) => {
    const a = e.target.closest(".s3d-more");
    if (a) { e.preventDefault(); window.dispatchEvent(new CustomEvent("goto-opportunity", { detail: a.dataset.layer })); }
  });

  // Drag to rotate (mouse, pen or touch). Small movements still count as clicks.
  let start = null, dragged = false;
  scene.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, rz: view.rz, rx: view.rx }; dragged = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (!start || !document.body.contains(scene)) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!dragged && Math.hypot(dx, dy) < 6) return;
    if (!dragged) { dragged = true; scene.classList.add("dragging"); try { scene.setPointerCapture(e.pointerId); } catch (_) {} }
    view.rz = start.rz + dx * 0.4;
    view.rx = Math.max(30, Math.min(75, start.rx - dy * 0.25));
    apply();
  }, sig);
  window.addEventListener("pointerup", () => {
    if (!start) return; start = null; scene.classList.remove("dragging");
    setTimeout(() => { dragged = false; }, 0);
  }, sig);

  apply(); paint();
}

export function stop() { view.playing = false; clearTimeout(timer); }
