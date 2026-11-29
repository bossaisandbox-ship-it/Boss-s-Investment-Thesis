import { STEPS, CASES, CONTROL_TYPES } from "../data/workflow.js";
import { COMPANIES, JOBS, BUYERS, DEPLOYMENT, TYPES } from "../data/landscape.js";
import { esc, t } from "./util.js";

/* ---------- Workflow explorer ---------- */

const wf = { caseKey: "noAuthority", step: "propose" };

// The illustrative request card. Hypothetical supplier and digits.
const DOC = {
  noAuthority: {
    chan: "⚠ Email from a compromised supplier mailbox", chanWarn: true, srcLabel: "Account in email",
    src: "306447", ext: "306447", note: "✓ Every digit read correctly", noteWarn: false,
    auth: "✕ Impostor: not authorized", authBad: true, acc: "100%",
    stop: "Runtime authorization (step 3) or ERP block (step 6)"
  },
  wrongDetails: {
    chan: "✓ Known channel, genuine request", chanWarn: false, srcLabel: "Account in letter",
    src: "306447", ext: "306487", note: "✕ One digit misread from the scanned letter", noteWarn: true,
    auth: "✓ Verified request", authBad: false, acc: "5 of 6 digits",
    stop: "Payee verification on the exact account (step 4)"
  }
};

function docCard(key) {
  const d = DOC[key];
  const src = d.src.split(""), ext = d.ext.split("");
  return `
  <article class="doc" aria-label="Illustrative supplier bank-change request">
    <div class="doc-head"><strong>Supplier bank-change request</strong><span>Illustrative · hypothetical</span></div>
    <dl><dt>Supplier</dt><dd>Halvorsen Freight Ltd. (fictional)</dd><dt>Arrived via</dt><dd class="chan ${d.chanWarn ? "warn" : ""}">${esc(d.chan)}</dd></dl>
    <div class="doc-digits">
      <div class="digits-row">
        <span>${esc(d.srcLabel)}</span>
        <span class="digits" aria-label="${esc(d.srcLabel)}: ending ${d.src}"><span class="mask" aria-hidden="true">••••</span>${src.map((c) => `<span class="d" aria-hidden="true">${c}</span>`).join("")}</span>
        <span>Agent extracted</span>
        <span class="digits" aria-label="Agent extracted: ending ${d.ext}"><span class="mask" aria-hidden="true">••••</span>${ext.map((c, i) => `<span class="d ${c !== src[i] ? "bad" : ""}" aria-hidden="true">${c}</span>`).join("")}</span>
      </div>
      <span class="digit-note ${d.noteWarn ? "warn" : ""}">${esc(d.note)}</span>
    </div>
    <div class="doc-boxes">
      <div class="${d.authBad ? "bad" : ""}"><span class="k">Authority</span><span class="v">${esc(d.auth)}</span></div>
      <div><span class="k">Field accuracy</span><span class="v mono">${esc(d.acc)}</span></div>
      <div class="stopbox"><span class="k">Stopped by</span><span class="v">${esc(d.stop)}</span></div>
    </div>
  </article>`;
}

export function renderWorkflow(root) {
  const page = "workflow";
  const c = CASES[wf.caseKey];
  const tabLabel = { noAuthority: "Case A · Correct account, missing approval", wrongDetails: "Case B · Approved change, wrong account digit" };
  root.innerHTML = `
  <section class="sec" aria-label="Workflow explorer" id="wf">
    <div class="tabs" role="radiogroup" aria-label="Failure case">
      ${Object.keys(CASES).map((k) => `<button type="button" role="radio" class="tab wf-case" data-case="${k}" aria-checked="${wf.caseKey === k}" tabindex="${wf.caseKey === k ? 0 : -1}">${esc(tabLabel[k])}</button>`).join("")}
    </div>
    <div class="wf-top">
      ${docCard(wf.caseKey)}
      <div class="wf-side">
        <p>${t(c.summary, page)}</p>
        <div class="rule-block"><span class="tag cy">What can actually stop execution</span><span class="body">${t(c.stopper, page)}</span></div>
        <div class="rule-block am"><span class="tag am">Does an existing ERP control already solve it?</span><span class="body sub">${t(c.erpSolves, page)}</span></div>
      </div>
    </div>
    <p class="small" id="wf-hint">Select a step. Arrow keys move between steps.</p>
    <ol class="steps" role="tablist" aria-label="Workflow steps" aria-describedby="wf-hint">
      ${STEPS.map((s) => {
        const d = c.steps[s.id];
        return `<li role="presentation"><button type="button" role="tab" id="wf-tab-${s.id}" class="step ${d.canStop ? "can-stop" : ""}" data-step="${s.id}" aria-selected="${wf.step === s.id}" aria-controls="wf-panel" tabindex="${wf.step === s.id ? 0 : -1}">
          <span class="step-n">${String(s.n).padStart(2, "0")}</span><span class="step-label">${esc(s.label)}</span>
          <span class="step-ctl">${esc(CONTROL_TYPES[d.control])}</span><span class="step-stop">${d.canStop ? "■ Can stop" : "□ Cannot stop"}</span></button></li>`;
      }).join("")}
    </ol>
    <div id="wf-panel" role="tabpanel" aria-labelledby="wf-tab-${wf.step}" class="step-panel" tabindex="0" aria-live="polite"></div>
    <details class="disclosure"><summary>Show every step of this case as a table</summary>${workflowTable(c, page)}</details>
  </section>`;

  const panel = () => {
    const s = STEPS.find((x) => x.id === wf.step); const d = c.steps[wf.step];
    const p = root.querySelector("#wf-panel");
    p.setAttribute("aria-labelledby", `wf-tab-${wf.step}`);
    p.innerHTML = `
      <div class="full"><span class="meta">Step ${s.n} · ${esc(s.role)} · ${esc(s.system)}</span><h4>${esc(s.label)}</h4></div>
      <div><span class="k am">What can go wrong</span><span class="v">${t(d.wrong, page)}</span></div>
      <div><span class="k">Control that detects or prevents it · owner</span><span class="v">${esc(CONTROL_TYPES[d.control])} · ${esc(d.owner)}</span></div>
      <div><span class="k">Evidence that survives</span><span class="v">${t(d.evidence, page)}</span></div>
      <div><span class="k">Can this step stop execution?</span><span class="v ${d.canStop ? "stop-yes" : "stop-no"}">${d.canStop ? "■ Yes, it can stop execution" : "□ No"}</span></div>`;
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

const lf = { job: "", buyer: "", deployment: "", type: "" };

export function renderLandscape(root) {
  const page = "layers";
  const opt = (arr, v) => `<option value="">All</option>` + arr.map((x) => `<option value="${esc(x)}" ${v === x ? "selected" : ""}>${esc(x)}</option>`).join("");
  const counts = Object.fromEntries(JOBS.map((j) => [j, COMPANIES.filter((c) => c.job === j).length]));
  root.innerHTML = `
  <div class="sec" id="ls">
    <div class="chips" role="group" aria-label="Filter by customer job">
      ${[["", "All jobs", COMPANIES.length], ...JOBS.map((j) => [j, j, counts[j]])].map(([v, label, n]) => `<button type="button" class="chip" data-job="${esc(v)}" aria-pressed="${lf.job === v}">${esc(label)} <span class="cnt">${n}</span></button>`).join("")}
    </div>
    <form class="filters" aria-label="More filters" onsubmit="return false">
      <div class="filter"><label for="ls-buyer">Buyer</label><select id="ls-buyer">${opt(BUYERS, lf.buyer)}</select></div>
      <div class="filter"><label for="ls-dep">Deployment point</label><select id="ls-dep">${opt(DEPLOYMENT, lf.deployment)}</select></div>
      <div class="filter"><label for="ls-type">Company type</label><select id="ls-type">${opt(TYPES, lf.type)}</select></div>
      <button type="button" class="btn" id="ls-clear">Clear filters</button>
    </form>
    <p class="small" id="ls-count" aria-live="polite"></p>
    <ul class="co-grid" id="ls-list" aria-label="Companies"></ul>
  </div>`;

  const list = root.querySelector("#ls-list");
  const matches = () => COMPANIES.filter((c) =>
    (!lf.job || c.job === lf.job || c.secondary.includes(lf.job)) &&
    (!lf.buyer || c.buyer === lf.buyer) &&
    (!lf.deployment || c.deployment === lf.deployment) &&
    (!lf.type || c.type === lf.type));

  const card = (c) => `<li><article class="co" id="co-${c.id}" tabindex="-1">
    <div class="co-head"><h3>${esc(c.name)}</h3><span class="co-layer">${esc(c.layer)}</span></div>
    <span class="co-meta">${esc(c.type)} · ${esc(c.buyer)} · ${esc(c.deployment)}</span>
    <span class="co-meta">Primary job: ${esc(c.job)}${c.secondary.length ? ` · also touches: ${c.secondary.map(esc).join(", ")}` : ""}</span>
    <dl>
      <div class="ev-doc"><dt>Documented</dt><dd>${t(c.documented, page)}</dd></div>
      <div class="ev-claim"><dt>Vendor claim (not verified)</dt><dd>${t(c.claim, page)}</dd></div>
      <div class="ev-adopt"><dt>Verified adoption</dt><dd>${t(c.adoption, page)}</dd></div>
      <div><dt>Alternatives</dt><dd>${esc(c.alternatives)}</dd></div>
      <div class="ev-q"><dt>Diligence question</dt><dd>${esc(c.question)}</dd></div>
    </dl></article></li>`;

  const draw = () => {
    const m = matches();
    root.querySelectorAll(".chip").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.job === lf.job)));
    root.querySelector("#ls-count").textContent = `${m.length} of ${COMPANIES.length} shown. Each company is counted once, under its primary job; a job filter also shows companies that touch that job as a secondary job.`;
    if (!m.length) {
      list.innerHTML = `<li class="empty"><p><strong>No company matches all of these filters.</strong> That combination may itself be whitespace, or the map may not cover it yet. Try removing the buyer or deployment filter.</p><button type="button" class="btn" id="ls-empty-clear">Clear filters</button></li>`;
      list.querySelector("#ls-empty-clear").addEventListener("click", clear);
      return;
    }
    list.innerHTML = m.map(card).join("");
  };

  const clear = () => {
    lf.job = lf.buyer = lf.deployment = lf.type = "";
    ["#ls-buyer", "#ls-dep", "#ls-type"].forEach((s) => (root.querySelector(s).value = ""));
    draw(); root.querySelector('.chip[data-job=""]').focus();
  };
  root.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => { lf.job = b.dataset.job; draw(); }));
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
    <thead><tr><th scope="col">Customer job</th><th scope="col" class="num">Counted here</th><th scope="col" class="num">Also touch it</th></tr></thead>
    <tbody>${counts.map((r) => `<tr><th scope="row">${esc(r.j)}</th><td class="num">${r.primary}</td><td class="num">${r.touches}</td></tr>`).join("")}
    <tr class="total"><th scope="row">Total companies</th><td class="num">${COMPANIES.length}</td><td class="num">—</td></tr></tbody></table></div>`;
}
