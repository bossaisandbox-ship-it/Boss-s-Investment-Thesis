// Overview interaction: one fictional supplier-change record, two failure modes.
// The document stays still; only the missing approval or the mismatched digit animates.
import { RECORD } from "../data/workflow.js";
import { esc } from "./util.js";

let current = "A";

export function renderRecord(root) {
  const c = RECORD.cases[current];
  const src = RECORD.source.split(""), ext = c.extracted.split("");
  const check = (label, r) => `<div class="tx-check ${r.ok ? "ok" : "bad"}">
      <span class="tx-mark" aria-hidden="true">${r.ok ? "✓" : "✕"}</span>
      <span><span class="tag">${label}</span><span class="tx-check-v">${r.ok ? "Passes" : "Fails"}</span><span class="tx-check-t">${esc(r.text)}</span></span></div>`;

  root.innerHTML = `
  <div class="tabs tx-tabs" role="radiogroup" aria-label="Choose what goes wrong">
    ${Object.entries(RECORD.cases).map(([k, v]) => `<button type="button" role="radio" class="tab" data-case="${k}" aria-checked="${k === current}" tabindex="${k === current ? 0 : -1}">Case ${k} · ${esc(v.tab)}</button>`).join("")}
  </div>
  <div class="tx-grid">
    <article class="doc tx-doc" aria-label="Fictional supplier bank-change record, case ${current}">
      <div class="doc-head"><strong>Supplier bank-change record</strong><span>Fictional · one record, two cases</span></div>
      <dl>
        <dt>Supplier</dt><dd>${esc(RECORD.supplier)}</dd>
        <dt>Request</dt><dd>${esc(RECORD.request)}</dd>
        <dt>Arrived via</dt><dd>${esc(c.channel)}</dd>
        <dt>At stake</dt><dd>${esc(RECORD.nextPayment)}</dd>
      </dl>
      <div class="doc-digits">
        <div class="digits-row">
          <span>Source document</span>
          <span class="digits" aria-label="Source document account ending ${RECORD.source}"><span class="mask" aria-hidden="true">••••</span>${src.map((d) => `<span class="d" aria-hidden="true">${d}</span>`).join("")}</span>
          <span>Agent extracted</span>
          <span class="digits" aria-label="Agent extracted account ending ${c.extracted}${c.extracted !== RECORD.source ? ", which does not match" : ""}"><span class="mask" aria-hidden="true">••••</span>${ext.map((d, i) => `<span class="d ${d !== src[i] ? "bad tx-anim" : ""}" aria-hidden="true">${d}</span>`).join("")}</span>
        </div>
      </div>
      <div class="tx-sign">
        <span class="k">Approval</span>
        ${c.approval
          ? `<span class="tx-signed"><span class="tx-sig" aria-hidden="true">✓ Approved</span><span>${esc(c.approval)}</span></span>`
          : `<span class="tx-missing tx-anim"><span class="tx-sig" aria-hidden="true">Signature missing</span><span>No authorized approver on this change</span></span>`}
      </div>
    </article>
    <div class="tx-side" aria-live="polite">
      ${check("Authority · security", c.authority)}
      ${check("Correctness · evaluation", c.correctness)}
      <div class="tx-verdict"><span class="tag ${current === "A" ? "am" : "cy"}">${esc(c.kind)}</span><p>${esc(c.lesson)}</p></div>
      <div class="rule-block"><span class="tag cy">What catches it</span><p>${esc(c.catches)}</p></div>
      <a class="link-mono" href="#/workflow">See all eight steps, owners and evidence in the workflow →</a>
    </div>
  </div>`;

  const tabs = [...root.querySelectorAll(".tx-tabs .tab")];
  const pick = (k, focus) => { current = k; renderRecord(root); if (focus) root.querySelector(`.tx-tabs [data-case="${k}"]`).focus(); };
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => pick(b.dataset.case, true));
    b.addEventListener("keydown", (e) => {
      if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault(); pick(tabs[(i + 1) % tabs.length].dataset.case, true);
      }
    });
  });
}
