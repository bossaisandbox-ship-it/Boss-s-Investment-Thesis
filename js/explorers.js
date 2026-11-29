import { STEPS, CASES, CONTROL_TYPES } from "../data/workflow.js";
import { COMPANIES, JOBS, BUYERS, DEPLOYMENT, TYPES } from "../data/landscape.js";
import { LAYERS } from "../data/layers.js";
import { esc, t } from "./util.js";

/* ---------- Workflow explorer ---------- */

const wf = { caseKey: "noAuthority", step: "propose" };

export function renderWorkflow(root) {
  const page = "workflow";
  const c = CASES[wf.caseKey];
  root.innerHTML = `
  <div class="tool" id="wf">
    <div class="tool-head"><h3 id="wf-title">Workflow explorer</h3>
      <div class="preset-row" role="radiogroup" aria-label="Failure case">
        ${Object.entries(CASES).map(([k, v]) => `<button type="button" role="radio" class="btn preset wf-case" data-case="${k}" aria-checked="${wf.caseKey === k}" tabindex="${wf.caseKey === k ? 0 : -1}">${esc(v.label)}</button>`).join("")}
      </div></div>
    <p class="case-summary">${t(c.summary, page)}</p>
    <div class="case-facts">
      <div><h4>What can actually stop execution</h4><p>${t(c.stopper, page)}</p></div>
      <div><h4>Does an existing ERP control already solve it?</h4><p>${t(c.erpSolves, page)}</p></div>
    </div>
    <p class="small" id="wf-hint">Select a step. Arrow keys move between steps.</p>
    <ol class="steps" role="tablist" aria-label="Workflow steps" aria-describedby="wf-hint">
      ${STEPS.map((s) => {
        const d = c.steps[s.id];
        return `<li role="presentation"><button type="button" role="tab" id="wf-tab-${s.id}" class="step ${d.canStop ? "can-stop" : ""}" data-step="${s.id}" aria-selected="${wf.step === s.id}" aria-controls="wf-panel" tabindex="${wf.step === s.id ? 0 : -1}">
          <span class="step-n">${s.n}</span><span class="step-label">${esc(s.label)}</span>${d.canStop ? `<span class="stop-dot" title="Can stop execution">●</span>` : ""}</button></li>`;
      }).join("")}
    </ol>
    <div id="wf-panel" role="tabpanel" aria-labelledby="wf-tab-${wf.step}" class="step-panel" tabindex="0"></div>
    <p class="small"><span class="stop-dot">●</span> marks a step where a system or person can actually stop execution.</p>
    <details class="disclosure"><summary>Show every step of this case as a table</summary>${workflowTable(c, page)}</details>
  </div>`;

  const panel = () => {
    const s = STEPS.find((x) => x.id === wf.step); const d = c.steps[wf.step];
    root.querySelector("#wf-panel").setAttribute("aria-labelledby", `wf-tab-${wf.step}`);
    root.querySelector("#wf-panel").innerHTML = `
      <h4>Step ${s.n}. ${esc(s.label)}</h4>
      <p class="meta">${esc(s.role)} · ${esc(s.system)}</p>
      <dl class="step-dl">
        <div><dt>What can go wrong</dt><dd>${t(d.wrong, page)}</dd></div>
        <div><dt>Control that detects or prevents it</dt><dd><span class="ctl ctl-${d.control}">${esc(CONTROL_TYPES[d.control])}</span></dd></div>
        <div><dt>Who owns it</dt><dd>${esc(d.owner)}</dd></div>
        <div><dt>Evidence that survives</dt><dd>${t(d.evidence, page)}</dd></div>
        <div><dt>Can this step stop execution?</dt><dd>${d.canStop ? "Yes" : "No"}</dd></div>
      </dl>`;
  };

  root.querySelectorAll(".wf-case").forEach((b, i, all) => {
    b.addEventListener("click", () => { wf.caseKey = b.dataset.case; renderWorkflow(root); root.querySelector(`[data-case="${wf.caseKey}"]`).focus(); });
    b.addEventListener("keydown", (e) => {
      if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault(); const next = all[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length];
        wf.caseKey = next.dataset.case; renderWorkflow(root); root.querySelector(`[data-case="${wf.caseKey}"]`).focus();
      }
    });
  });
  const tabs = [...root.querySelectorAll(".step")];
  const select = (id, focus) => {
    wf.step = id;
    tabs.forEach((x) => { const on = x.dataset.step === id; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; });
    panel();
    if (focus) root.querySelector(`[data-step="${id}"]`).focus();
  };
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => select(b.dataset.step, false));
    b.addEventListener("keydown", (e) => {
      let j = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j].dataset.step, true); }
    });
  });
  panel();
}

export function workflowTable(c, page) {
  return `<div class="table-wrap" role="region" aria-label="${esc(c.label)} by step" tabindex="0"><table class="data">
    <thead><tr><th scope="col">Step</th><th scope="col">What can go wrong</th><th scope="col">Control</th><th scope="col">Owner</th><th scope="col">Evidence that survives</th><th scope="col">Can stop?</th></tr></thead>
    <tbody>${STEPS.map((s) => { const d = c.steps[s.id]; return `<tr><th scope="row">${s.n}. ${esc(s.label)}</th><td>${t(d.wrong, page)}</td><td>${esc(CONTROL_TYPES[d.control])}</td><td>${esc(d.owner)}</td><td>${t(d.evidence, page)}</td><td>${d.canStop ? "Yes" : "No"}</td></tr>`; }).join("")}</tbody>
  </table></div>`;
}

/* ---------- Filterable landscape ---------- */

const lf = { job: "", buyer: "", deployment: "", type: "", selected: null };

export function renderLandscape(root) {
  const page = "layers";
  const opt = (arr, v) => `<option value="">All</option>` + arr.map((x) => `<option value="${esc(x)}" ${v === x ? "selected" : ""}>${esc(x)}</option>`).join("");
  root.innerHTML = `
  <div class="tool" id="ls">
    <div class="tool-head"><h3 id="ls-title">Filterable landscape</h3>
      <button type="button" class="btn btn-ghost" id="ls-clear">Clear filters</button></div>
    <form class="filters" aria-labelledby="ls-title" onsubmit="return false">
      <div class="filter"><label for="ls-job">Customer job</label><select id="ls-job">${opt(JOBS, lf.job)}</select></div>
      <div class="filter"><label for="ls-buyer">Buyer</label><select id="ls-buyer">${opt(BUYERS, lf.buyer)}</select></div>
      <div class="filter"><label for="ls-dep">Deployment point</label><select id="ls-dep">${opt(DEPLOYMENT, lf.deployment)}</select></div>
      <div class="filter"><label for="ls-type">Company type</label><select id="ls-type">${opt(TYPES, lf.type)}</select></div>
    </form>
    <p class="small" id="ls-count" aria-live="polite"></p>
    <div class="ls-grid">
      <ul class="ls-list" id="ls-list" aria-label="Companies"></ul>
      <div class="ls-detail" id="ls-detail" aria-live="polite" tabindex="-1"></div>
    </div>
  </div>`;

  const list = root.querySelector("#ls-list"); const detail = root.querySelector("#ls-detail");
  const matches = () => COMPANIES.filter((c) =>
    (!lf.job || c.job === lf.job || c.secondary.includes(lf.job)) &&
    (!lf.buyer || c.buyer === lf.buyer) &&
    (!lf.deployment || c.deployment === lf.deployment) &&
    (!lf.type || c.type === lf.type));

  const showDetail = () => {
    const c = COMPANIES.find((x) => x.id === lf.selected);
    if (!c) { detail.innerHTML = `<p class="placeholder">Select a company to see its evidence, alternatives and the question I would ask in diligence.</p>`; return; }
    const layer = LAYERS.find((l) => l.id === c.layer);
    detail.innerHTML = `
      <h4>${esc(c.name)}</h4>
      <p class="meta">${esc(c.type)} · ${esc(layer ? layer.short : "")} · ${esc(c.deployment)} · buyer: ${esc(c.buyer)}</p>
      <p class="meta">Primary job: <strong>${esc(c.job)}</strong>${c.secondary.length ? ` · also touches: ${c.secondary.map(esc).join(", ")}` : ""}</p>
      <dl class="evidence-dl">
        <div class="ev-doc"><dt>Documented capability</dt><dd>${t(c.documented, page)}</dd></div>
        <div class="ev-claim"><dt>Vendor claim (not verified)</dt><dd>${t(c.claim, page)}</dd></div>
        <div class="ev-adopt"><dt>Verified adoption</dt><dd>${t(c.adoption, page)}</dd></div>
        <div><dt>Alternatives</dt><dd>${esc(c.alternatives)}</dd></div>
        <div class="ev-q"><dt>Unanswered diligence question</dt><dd>${esc(c.question)}</dd></div>
      </dl>`;
  };

  const draw = () => {
    const m = matches();
    root.querySelector("#ls-count").textContent = `${m.length} of ${COMPANIES.length} shown. Each company is counted once, under its primary job; a filter on a job also shows companies that touch it as a secondary job.`;
    if (!m.length) {
      list.innerHTML = `<li class="empty"><p><strong>No company matches all four filters.</strong> That combination may itself be whitespace, or the map may simply not cover it yet. Try removing the buyer or deployment filter.</p><button type="button" class="btn" id="ls-empty-clear">Clear filters</button></li>`;
      list.querySelector("#ls-empty-clear").addEventListener("click", clear);
      lf.selected = null; showDetail(); return;
    }
    if (lf.selected && !m.find((c) => c.id === lf.selected)) lf.selected = null;
    list.innerHTML = m.map((c) => `<li><button type="button" class="ls-item" data-id="${c.id}" aria-pressed="${lf.selected === c.id}">
      <span class="ls-name">${esc(c.name)}</span><span class="ls-sub">${esc(c.job)} · ${esc(c.type)}</span></button></li>`).join("");
    list.querySelectorAll(".ls-item").forEach((b) => b.addEventListener("click", () => {
      lf.selected = b.dataset.id;
      list.querySelectorAll(".ls-item").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      showDetail();
      if (window.matchMedia("(max-width: 820px)").matches) detail.focus();
    }));
    showDetail();
  };

  const clear = () => {
    lf.job = lf.buyer = lf.deployment = lf.type = "";
    ["#ls-job", "#ls-buyer", "#ls-dep", "#ls-type"].forEach((s) => (root.querySelector(s).value = ""));
    draw(); root.querySelector("#ls-job").focus();
  };
  root.querySelector("#ls-job").addEventListener("change", (e) => { lf.job = e.target.value; draw(); });
  root.querySelector("#ls-buyer").addEventListener("change", (e) => { lf.buyer = e.target.value; draw(); });
  root.querySelector("#ls-dep").addEventListener("change", (e) => { lf.deployment = e.target.value; draw(); });
  root.querySelector("#ls-type").addEventListener("change", (e) => { lf.type = e.target.value; draw(); });
  root.querySelector("#ls-clear").addEventListener("click", clear);
  draw();
}

export function overlapMatrix() {
  const counts = JOBS.map((j) => ({ j, primary: COMPANIES.filter((c) => c.job === j).length, touches: COMPANIES.filter((c) => c.secondary.includes(j)).length }));
  return `<div class="table-wrap" role="region" aria-label="Companies by customer job" tabindex="0"><table class="data compact">
    <caption>How overlap is handled: each company counts once (primary job). The right column shows how many others also touch that job. No revenue is summed across jobs.</caption>
    <thead><tr><th scope="col">Customer job</th><th scope="col">Counted here</th><th scope="col">Also touch it</th></tr></thead>
    <tbody>${counts.map((r) => `<tr><th scope="row">${esc(r.j)}</th><td>${r.primary}</td><td>${r.touches}</td></tr>`).join("")}
    <tr class="total"><th scope="row">Total companies</th><td>${COMPANIES.length}</td><td>—</td></tr></tbody></table></div>`;
}
