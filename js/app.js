import { META, HOME, MEMO, LENS, EVALUATION, MONEY, DURABILITY, DILIGENCE } from "../data/content.js";
import { LAYERS, STAGES } from "../data/layers.js";
import { CASES, GENERALIZATION } from "../data/workflow.js";
import { COMPANIES } from "../data/landscape.js";
import { SOURCES, EVIDENCE_GAPS, ACCESS_DATE } from "../data/sources.js";
import { SIZING_INPUTS, BOTTLENECK_INPUTS } from "../data/model.js";
import { esc, t, idsIn, resetCiteCounter, callBadge, SOURCE_BY_ID } from "./util.js";
import { renderCalculator, renderStress, renderBottleneck, scenarioTable, sensitivityTable, evalExampleHtml } from "./tools.js";
import { renderWorkflow, renderLandscape, overlapMatrix } from "./explorers.js";
import { renderStack3D, stop as stopStack } from "./stack3d.js";

const TOOLS = [
  { href: "#/", label: "3D stack and action trace", d: "Rotate the eight layers; trace Case A or B to see which layer stops a bad payment." },
  { href: "#/workflow", label: "Workflow explorer", d: "Two failure cases, eight steps: what goes wrong, which control acts, who owns it." },
  { href: "#/layers", label: "Filterable landscape", d: "Filter 20 companies by job, buyer, deployment point and type; open the evidence." },
  { href: "#/model", label: "Market-sizing calculator", d: "Bear, base and bull presets; every formula shown with your numbers." },
  { href: "#/model", label: "Thesis stress test", d: "Move bundling, adoption and price; watch the call change by written rules." },
  { href: "#/model", label: "Where does the bottleneck move?", d: "Volume, exceptions, review time and capacity, today and at 10×." }
];

const PAGES = [
  { id: "", label: "Overview", title: "Overview" },
  { id: "memo", label: "IC memo", title: "IC memo" },
  { id: "lens", label: "Lens", title: "Abundance and scarcity" },
  { id: "layers", label: "Layers", title: "Tech layers and landscape" },
  { id: "opportunities", label: "Opportunities", title: "Opportunity by layer" },
  { id: "workflow", label: "Workflow", title: "Worked example" },
  { id: "evaluation", label: "Evaluation", title: "AI evaluation in depth" },
  { id: "money", label: "Money", title: "Follow the money" },
  { id: "model", label: "Model", title: "Market model and stress test" },
  { id: "durability", label: "Durability", title: "Durability and predictions" },
  { id: "diligence", label: "Diligence", title: "30-day diligence plan" },
  { id: "sources", label: "Sources", title: "Sources and evidence gaps" }
];

// Which pages cite which sources (for "cited in" links on the sources page).
const CITED_IN = (() => {
  const map = {};
  const reg = {
    "": HOME, memo: MEMO, lens: LENS, layers: [LAYERS.map(({ opportunity, ...rest }) => rest), COMPANIES], opportunities: LAYERS.map((l) => l.opportunity),
    workflow: [CASES, GENERALIZATION], evaluation: EVALUATION, money: MONEY, model: [SIZING_INPUTS, BOTTLENECK_INPUTS],
    durability: DURABILITY, diligence: DILIGENCE, sources: EVIDENCE_GAPS
  };
  Object.entries(reg).forEach(([page, obj]) => idsIn(obj).forEach((id) => { (map[id] ||= new Set()).add(page); }));
  return map;
})();

const main = document.getElementById("main");
let returnTo = null;

function nav(current) {
  const ul = document.getElementById("nav-list");
  ul.innerHTML = PAGES.map((p) => `<li><a href="#/${p.id}" ${p.id === current ? 'aria-current="page"' : ""}>${esc(p.label)}</a></li>`).join("");
}

function next(id) {
  const i = PAGES.findIndex((p) => p.id === id);
  const n = PAGES[i + 1];
  return n ? `<nav class="next" aria-label="Next section"><a href="#/${n.id}">Next: ${esc(n.title)} →</a></nav>` : "";
}

function header(kicker, h1, lede = "") {
  return `<header class="page-head"><p class="kicker">${esc(kicker)}</p><h1 tabindex="-1">${h1}</h1>${lede ? `<p class="lede">${lede}</p>` : ""}</header>`;
}

/* ---------- Pages ---------- */

function home() {
  const p = "";
  return `
  <section class="hero" aria-labelledby="hero-h">
    <p class="kicker">${esc(HOME.eyebrow)}</p>
    <h1 id="hero-h" tabindex="-1">${esc(HOME.headline)}</h1>
    <div class="pair">
      <div class="pair-card"><p class="pair-label">Defining abundance</p><p>${t(HOME.abundance, p)}</p></div>
      <div class="pair-arrow" aria-hidden="true">→</div>
      <div class="pair-card scarce"><p class="pair-label">Resulting scarcity</p><p>${t(HOME.scarcity, p)}</p></div>
    </div>
    <p class="capture judgment">${t(HOME.capture, p)}</p>
    <div class="evidence-pair">
      <p class="ev-strong">${t(HOME.evidence, p)}</p>
      <p class="ev-gap">${t(HOME.assumption, p)}</p>
    </div>
  </section>
  <section aria-labelledby="s3d-h">
    <h2 id="s3d-h">Explore the stack: where does an agent's action get stopped?</h2>
    <p>Eight layers sit between an agent's proposal and the auditor's question. Drag to rotate, select a layer to read it, or trace a hypothetical bad supplier-bank change through the stack.</p>
    <div id="stack3d-mount"></div>
  </section>
  <section class="call-box" aria-labelledby="call-h">
    <h2 id="call-h">The investment call</h2>
    <p>${t(HOME.call, p)}</p>
    <div class="table-wrap" role="region" aria-label="Calls by segment" tabindex="0"><table class="data compact">
      <thead><tr><th scope="col">Segment</th><th scope="col">Call</th><th scope="col">Why, in one line</th></tr></thead>
      <tbody>${MEMO.segments.map((s) => `<tr><th scope="row">${esc(s.seg)}</th><td>${callBadge(s.call)}</td><td>${t(s.why, p)}</td></tr>`).join("")}</tbody>
    </table></div>
  </section>
  <section aria-labelledby="tools-h">
    <h2 id="tools-h">Interactive tools</h2>
    <ol class="tools-index">${TOOLS.map((x, i) => `<li><a href="${x.href}" ${x.href === "#/" ? 'data-scroll="stack3d-mount"' : ""}><span class="ti-n">${i + 1}</span><span><strong>${esc(x.label)}</strong><span class="ti-d">${esc(x.d)}</span></span></a></li>`).join("")}</ol>
  </section>
  <section aria-labelledby="go-h">
    <h2 id="go-h">Go directly to</h2>
    <ul class="jump">
      <li><a href="#/memo"><strong>IC memo</strong><span>One page: buyer, budget, why now, best counterargument, what would change my mind.</span></a></li>
      <li><a href="#/layers"><strong>Tech layers and landscape</strong><span>Eight layers of the agent-action stack, who holds each, and a filterable company map.</span></a></li>
      <li><a href="#/opportunities"><strong>Opportunity by layer</strong><span>Where a startup can win in each layer, and my call.</span></a></li>
      <li><a href="#/workflow"><strong>Workflow</strong><span>A supplier bank change, step by step, in two failure cases.</span></a></li>
      <li><a href="#/model"><strong>Market model</strong><span>Bottom-up sizing, stress test and the bottleneck tool.</span></a></li>
      <li><a href="#/diligence"><strong>Diligence plan</strong><span>30 days of interviews, questions and downgrade triggers.</span></a></li>
      <li><a href="#/sources"><strong>Sources</strong><span>${SOURCES.length} source records and the three evidence gaps that matter most.</span></a></li>
    </ul>
  </section>
  <section class="scope" aria-labelledby="scope-h">
    <h2 id="scope-h">Scope</h2>
    <dl class="scope-dl">
      <div><dt>Research cutoff</dt><dd>${esc(META.cutoff)}</dd></div>
      <div><dt>Assumed stage</dt><dd>${esc(META.stage)}</dd></div>
      <div><dt>Lens</dt><dd>${esc(META.lens)}</dd></div>
      <div><dt>Excludes</dt><dd>${esc(META.excludes)}</dd></div>
    </dl>
    <p class="small">The worked examples are hypothetical. No interviews were conducted. Every material factual claim links to a source; my own conclusions are marked <span class="judgment-tag">Judgment</span>.</p>
  </section>`;
}

function memo() {
  const p = "memo";
  const body = `
  ${header("IC memo · " + META.stage + " · " + META.cutoff, esc(MEMO.title))}
  <div class="memo-actions no-print"><button type="button" class="btn" id="print-memo">Print or save as PDF</button></div>
  <article class="memo">
    <p class="decision"><strong>Decision.</strong> ${t(MEMO.decision, p)}</p>
    <div class="memo-cols">${MEMO.sections.map((s) => `<section id="m-${s.id}"><h2>${esc(s.h)}</h2>${s.body.startsWith("<") ? t(s.body, p) : `<p>${t(s.body, p)}</p>`}</section>`).join("")}
    <section id="m-calls-print" class="print-only"><h2>Calls by segment</h2><ul class="calls-list">${MEMO.segments.map((s) => `<li><strong>${esc(s.call)}:</strong> ${esc(s.seg)}</li>`).join("")}</ul></section></div>
    <section id="m-calls" class="screen-only"><h2>Calls by segment</h2>
      <div class="table-wrap" role="region" aria-label="Calls by segment" tabindex="0"><table class="data compact"><thead><tr><th scope="col">Segment</th><th scope="col">Call</th><th scope="col">Reason</th></tr></thead>
      <tbody>${MEMO.segments.map((s) => `<tr><th scope="row">${esc(s.seg)}</th><td>${callBadge(s.call)}</td><td>${t(s.why, p)}</td></tr>`).join("")}</tbody></table></div>
    </section>
    <section id="m-sentence" class="judgment"><h2>The call in one sentence</h2><p>${MEMO.sentence}</p></section>
    <section id="m-scope"><h2>Scope and limits</h2><p>Stage: ${esc(META.stage)}. ${esc(META.lens)}. Research cutoff ${esc(META.cutoff)}. Excludes: ${esc(META.excludes)} Worked examples are hypothetical; no interviews were conducted.</p></section>
    <section id="m-refs" class="refs"><h2>Sources cited in this memo</h2><ol>${idsIn(MEMO).sort().map((id) => { const s = SOURCE_BY_ID[id]; return `<li value="${s.n}">${esc(s.publisher)}, “${esc(s.title)},” ${esc(s.date)}. <a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.url)}</a> (accessed ${ACCESS_DATE})</li>`; }).join("")}</ol></section>
  </article>
  <p class="byline">${esc(META.author)}</p>
  ${next("memo")}`;
  return body;
}

function lens() {
  const p = "lens";
  return `
  ${header("Investment lens", "Abundance and scarcity", esc(LENS.intro))}
  <section><h2>${esc(LENS.abundance.h)}</h2>${t(LENS.abundance.body, p)}</section>
  <section><h2>Four candidate scarcities, tested</h2>
    <div class="table-wrap" role="region" aria-label="Candidate scarcities" tabindex="0"><table class="data">
      <thead><tr><th scope="col">Candidate scarcity</th><th scope="col">If true, we would see</th><th scope="col">Evidence</th><th scope="col">Verdict</th></tr></thead>
      <tbody>${LENS.candidates.map((c) => `<tr><th scope="row">${esc(c.pair)}</th><td>${t(c.test, p)}</td><td>${t(c.evidence, p)}</td><td>${t(c.verdict, p)}</td></tr>`).join("")}</tbody></table></div>
  </section>
  <section><h2>The pairing I chose</h2>${t(LENS.chosen, p)}</section>
  <section><h2>Follow one transaction to the constraint</h2>${t(LENS.thought, p)}<p><a class="btn" href="#/model">Open the bottleneck tool</a> <a class="btn btn-ghost" href="#/workflow">See the workflow</a></p></section>
  <section><h2>Security and evaluation against the same constraint</h2>${t(LENS.security_vs_eval, p)}</section>
  <section><h2>Trace the money</h2>${t(LENS.money, p)}</section>
  <section><h2>How long the scarcity lasts</h2>${t(LENS.duration, p)}</section>
  <section><h2>Making it falsifiable</h2>
    <p class="judgment">${MEMO.sentence}</p>
    <ul class="falsify">${LENS.falsify.map((f) => `<li><strong>${esc(f.kind)}:</strong> ${t(f.text, p)}</li>`).join("")}</ul>
  </section>
  ${next("lens")}`;
}

function layers() {
  const p = "layers";
  const ordered = [...LAYERS].reverse();
  return `
  ${header("Market map", "Tech layers and landscape", "An agent's action passes through up to eight layers, from the system that executes it to the auditor who later asks why it was allowed. Each layer answers one question. The map below shows who holds each layer today and how fast it is being bundled.")}
  <section aria-labelledby="stack-h">
    <h2 id="stack-h">The agent-action stack</h2>
    <div id="stack3d-mount"></div>
    <p class="small">The same stack as a list. Top: closest to the auditor. Bottom: where execution happens. Select a layer for detail.</p>
    <div class="stack">
      ${ordered.map((l) => `
      <div class="layer layer-${l.stage} ${l.call === "Actively source" ? "is-target" : ""}">
        <button type="button" class="layer-btn" aria-expanded="false" aria-controls="ld-${l.id}" id="lb-${l.id}">
          <span class="layer-id">${l.id}</span>
          <span class="layer-name">${esc(l.name)}<span class="layer-q">${esc(l.question)}</span></span>
          <span class="layer-stage">${esc(STAGES.find((s) => s.id === l.stage).label)}</span>
          <span class="layer-call">${callBadge(l.call)}</span>
        </button>
        <div class="layer-detail" id="ld-${l.id}" hidden>
          <p>${t(l.summary, p)}</p>
          <dl class="mini">
            <div><dt>Bundling pressure</dt><dd>${esc(l.bundling)}</dd></div>
            <div><dt>Likely standard feature</dt><dd>${esc(l.standardFeature)}</dd></div>
            ${l.callNote ? `<div><dt>Call note</dt><dd>${esc(l.callNote)}</dd></div>` : ""}
          </dl>
          <p><a href="#/opportunities" data-layer="${l.id}" class="to-opp">Opportunity in this layer →</a></p>
        </div>
      </div>`).join("")}
    </div>
    <div class="stage-key">${STAGES.map((s) => `<span class="sk sk-${s.id}"><strong>${esc(s.label)}:</strong> ${esc(s.desc)}</span>`).join("")}</div>
  </section>
  <section aria-labelledby="holders-h">
    <h2 id="holders-h">Who holds each layer</h2>
    <div class="table-wrap" role="region" aria-label="Who holds each layer" tabindex="0"><table class="data">
      <thead><tr><th scope="col">Layer</th><th scope="col">Cloud and model platforms</th><th scope="col">Incumbents</th><th scope="col">Startups</th><th scope="col">Open source</th><th scope="col">Bundling</th></tr></thead>
      <tbody>${ordered.map((l) => `<tr><th scope="row">${l.id} ${esc(l.short)}</th><td>${esc(l.holders.platforms)}</td><td>${esc(l.holders.incumbents)}</td><td>${esc(l.holders.startups)}</td><td>${esc(l.holders.oss)}</td><td>${esc(l.bundling)}</td></tr>`).join("")}</tbody>
    </table></div>
    <p class="small">Naming a company here is not a claim about its revenue or adoption. Evidence for each company is in the landscape below.</p>
  </section>
  <section aria-labelledby="spend-h">
    <h2 id="spend-h">What the spend looks like</h2>
    <p>Gartner's August 2026 forecast puts 2026 securing-AI spend at $508M for AI application security, $433M for AI usage control, $275M for AI governance platforms and $251M for AI gateways [[S45]]. These are worldwide category figures, not an addressable market for this thesis, and they use a different definition from Gartner's February figure of $492M for AI governance [[S46]]. I do not add them together, and I size the beachhead bottom-up instead.</p>
  </section>
  <section aria-labelledby="ls-h">
    <h2 id="ls-h">Landscape by customer job</h2>
    <p>Six customer jobs from the brief, plus the system of record and the option to buy nothing new. For each company the map separates three things: what documentation shows, what the vendor claims, and what independent evidence shows about adoption. A marketplace listing shows availability; a logo does not show revenue.</p>
    <div id="landscape-mount"></div>
    <details class="disclosure"><summary>How overlap is handled without double counting</summary>${overlapMatrix()}</details>
  </section>
  ${next("layers")}`.replace(/\[\[S\d{2}\]\]/g, (m) => t(m, p));
}

function opportunities() {
  const p = "opportunities";
  return `
  ${header("Opportunity by layer", "Where a startup can win, layer by layer", "For each layer: the opportunity in one sentence, the narrow place a startup could win, the asset it would need to control, who captures the value if it cannot, and what would flip my call.")}
  <div class="opp-summary" role="list">
    ${LAYERS.map((l) => `<a role="listitem" href="#/opportunities" class="opp-chip" data-layer="${l.id}"><span>${l.id} ${esc(l.short)}</span>${callBadge(l.call)}</a>`).join("")}
  </div>
  ${LAYERS.map((l) => `
  <section class="opp ${l.call === "Actively source" ? "is-target" : ""}" id="opp-${l.id}" tabindex="-1" aria-labelledby="oh-${l.id}">
    <div class="opp-head"><h2 id="oh-${l.id}">${l.id}. ${esc(l.name)}</h2>${callBadge(l.call)}</div>
    <p class="opp-thesis judgment">${t(l.opportunity.thesis, p)}</p>
    ${l.callNote ? `<p class="small">${esc(l.callNote)}</p>` : ""}
    <dl class="opp-dl">
      <div><dt>Where a startup can win</dt><dd>${t(l.opportunity.win, p)}</dd></div>
      <div><dt>Asset it must control</dt><dd>${t(l.opportunity.asset, p)}</dd></div>
      <div><dt>Who captures the value otherwise</dt><dd>${t(l.opportunity.captures, p)}</dd></div>
      <div><dt>What would flip this call</dt><dd>${t(l.opportunity.flip, p)}</dd></div>
    </dl>
  </section>`).join("")}
  <section class="callout"><h2>Reading across the layers</h2>
    <p class="judgment">The layers that answer generic questions (who is the agent, is it being attacked, what did it do) are being absorbed by platforms with distribution. The opportunity left at seed is where a generic answer is not enough: whether this payment-critical change is correct and authorized, checked against records the agent platform does not hold, and evidenced for an auditor. That is why L4 and L5 are sourced only in their finance-specific form, and why I expect the winning company to sell both as one control to the controller.</p>
  </section>
  ${next("opportunities")}`;
}

function workflow() {
  const p = "workflow";
  return `
  ${header("Worked example · hypothetical", "A supplier bank change, from request to evidence", "Follow a hypothetical request to change a supplier's bank account and release payment. Four roles: the agent, a human approver, the ERP, and the payment system. Switch between two failure cases and select any step.")}
  <div id="workflow-mount"></div>
  <section aria-labelledby="ctl-h"><h2 id="ctl-h">Where each control helps</h2>
    <div class="table-wrap" role="region" aria-label="Controls compared" tabindex="0"><table class="data">
      <thead><tr><th scope="col">Control</th><th scope="col">Case A: perfect extraction, no authority</th><th scope="col">Case B: authorized, wrong details</th></tr></thead>
      <tbody>
        <tr><th scope="row">Offline evaluation</th><td>Passes, and gives false comfort.</td><td>Catches the error rate before launch; sets the autonomy level for scanned inputs.</td></tr>
        <tr><th scope="row">Production monitoring</th><td>Sees the loss after funds leave.</td><td>Sees returns and supplier inquiries days or weeks later; produces outcome labels.</td></tr>
        <tr><th scope="row">Runtime authorization</th><td>Stops it: email-originated bank changes may be drafted, never committed.</td><td>Does not help; the action is authorized.</td></tr>
        <tr><th scope="row">Payee verification</th><td>Stops it if the ownership check runs on the new account.</td><td>Stops it if the check matches the exact account number.</td></tr>
        <tr><th scope="row">Post-action audit evidence</th><td>Explains what happened; does not recover funds.</td><td>Links the outcome to the decision for future evaluation.</td></tr>
        <tr><th scope="row">Existing ERP control</th><td>Blocks the automatic payment run until a second user confirms [[S11]].</td><td>Confirms a valid but wrong approval.</td></tr>
      </tbody></table></div>
  </section>
  <section aria-labelledby="bn-h"><h2 id="bn-h">Shared with the market model</h2>
    <p>The same inputs drive this tool on the market model page. Change them here or there.</p>
    <div id="bottleneck-mount"></div>
  </section>
  <section aria-labelledby="gen-h"><h2 id="gen-h">${esc(GENERALIZATION.title)}</h2>
    <p>${esc(GENERALIZATION.setup)}</p>
    <div class="table-wrap" role="region" aria-label="Second workflow" tabindex="0"><table class="data compact">
      <thead><tr><th scope="col">Control</th><th scope="col">What it does here</th><th scope="col">Can it stop execution?</th></tr></thead>
      <tbody>${GENERALIZATION.rows.map((r) => `<tr><th scope="row">${esc(r.control)}</th><td>${esc(r.helps)}</td><td>${esc(r.stops)}</td></tr>`).join("")}</tbody></table></div>
    <p class="judgment">${t(GENERALIZATION.verdict, p)}</p>
  </section>
  ${next("workflow")}`.replace(/\[\[S\d{2}\]\]/g, (m) => t(m, p));
}

function evaluation() {
  const p = "evaluation";
  return `
  ${header("Evaluation", "AI evaluation: what each method measures, and who pays when it is wrong", esc(EVALUATION.intro))}
  <section><h2>Six methods compared</h2>
    <div class="table-wrap" role="region" aria-label="Evaluation methods" tabindex="0"><table class="data">
      <thead><tr><th scope="col">Method</th><th scope="col">What it measures</th><th scope="col">How it fails</th><th scope="col">Who owns a false pass</th><th scope="col">Who owns a false block</th></tr></thead>
      <tbody>${EVALUATION.methods.map((m) => `<tr><th scope="row">${esc(m.m)}</th><td>${t(m.measures, p)}</td><td>${t(m.fails, p)}</td><td>${esc(m.falsePass)}</td><td>${esc(m.falseBlock)}</td></tr>`).join("")}</tbody></table></div>
  </section>
  <section><h2>Four problems that decide whether evaluation is worth buying</h2>
    <div class="cards">${EVALUATION.hard.map((h) => `<div class="card"><h3>${esc(h.h)}</h3><p>${t(h.t, p)}</p></div>`).join("")}</div>
  </section>
  <section>${evalExampleHtml()}</section>
  <section><h2>When labels become a moat, and when they do not</h2>${t(EVALUATION.moat, p)}</section>
  ${next("evaluation")}`;
}

function money_() {
  const p = "money";
  return `
  ${header("Follow the money", "Who uses it, who pays, who can say no", esc(MONEY.intro))}
  <section><h2>The leading security and evaluation opportunities</h2>
    <div class="table-wrap" role="region" aria-label="Buyer map" tabindex="0"><table class="data">
      <thead><tr><th scope="col"></th><th scope="col">Security: finance action gate</th><th scope="col">Evaluation: outcome-based finance evals</th></tr></thead>
      <tbody>${MONEY.table.map((r) => `<tr><th scope="row">${esc(r.k)}</th><td>${t(r.sec, p)}</td><td>${t(r.ev, p)}</td></tr>`).join("")}</tbody></table></div>
  </section>
  <section><h2>Standalone versus inside a platform</h2><div class="cards two">${MONEY.standalone.map((s) => `<div class="card"><h3>${esc(s.h)}</h3><p>${t(s.t, p)}</p></div>`).join("")}</div></section>
  <section><h2>Willingness to pay: public evidence versus my hypothesis</h2>
    <ul class="wtp">${MONEY.wtp.map((w) => `<li><strong>${esc(w.kind)}.</strong> ${t(w.text, p)}</li>`).join("")}</ul></section>
  <section><h2>From ten customers to a hundred</h2>${t(MONEY.first10, p)}</section>
  <section><h2>Four parties, four roles</h2>${t(LENS.money, p)}</section>
  ${next("money")}`;
}

function model() {
  return `
  ${header("Market model", "Bottom-up sizing, stress test and the bottleneck", "One beachhead: agent-initiated supplier bank changes in US enterprises with 500+ employees. Results recalculate as you type. Total eligible annual spend and obtainable annual revenue are kept separate.")}
  <section aria-labelledby="calc-h"><h2 id="calc-h" class="visually-hidden">Calculator</h2><div id="calc-mount"></div></section>
  <section aria-labelledby="sc-h"><h2 id="sc-h">Scenarios at a glance</h2>${scenarioTable()}${sensitivityTable()}
    <p class="small">How to validate: replace "fit" with Census SUSB counts by industry and ERP install-base data; replace "adoption" and "ACV" with design-partner interviews and payee-verification quotes (see Sources, evidence gap 1). Market figures are US only.</p></section>
  <section aria-labelledby="st-h"><h2 id="st-h" class="visually-hidden">Stress test</h2><div id="stress-mount"></div></section>
  <section aria-labelledby="bnm-h"><h2 id="bnm-h" class="visually-hidden">Bottleneck</h2><div id="bottleneck-mount"></div></section>
  ${next("model")}`;
}

function durability() {
  const p = "durability";
  return `
  ${header("Durability", "What could make this a feature, and three predictions to check me against")}
  <section><h2>Pressure test</h2>
    <div class="table-wrap" role="region" aria-label="Durability factors" tabindex="0"><table class="data">
      <thead><tr><th scope="col">Factor</th><th scope="col">Risk</th><th scope="col">Evidence</th><th scope="col">Likely to become a standard feature</th></tr></thead>
      <tbody>${DURABILITY.factors.map((f) => `<tr><th scope="row">${esc(f.f)}</th><td><span class="risk risk-${f.risk.toLowerCase()}">${esc(f.risk)}</span></td><td>${t(f.ev, p)}</td><td>${esc(f.standard)}</td></tr>`).join("")}</tbody></table></div>
  </section>
  <section class="passcase"><h2>The pass case, argued properly</h2>${t(DURABILITY.passCase, p)}</section>
  <section><h2>Three falsifiable predictions</h2>
    <ol class="predictions">${DURABILITY.predictions.map((x) => `<li><p class="pred">${t(x.p, p)}</p><dl class="mini"><div><dt>Threshold</dt><dd>${t(x.threshold, p)}</dd></div><div><dt>Horizon</dt><dd>${esc(x.horizon)}</dd></div><div><dt>Observable evidence</dt><dd>${t(x.evidence, p)}</dd></div></dl></li>`).join("")}</ol>
  </section>
  <section><h2>Regulatory dates, verified</h2>
    <div class="table-wrap" role="region" aria-label="Regulatory dates" tabindex="0"><table class="data compact">
      <thead><tr><th scope="col">Rule</th><th scope="col">Status</th><th scope="col">Date</th></tr></thead>
      <tbody>
        <tr><th scope="row">Nacha fraud monitoring, Phase 1 (ODFIs; originators with 6M+ ACH entries in 2023)</th><td>In effect</td><td>March 20, 2026 ${t("[[S18]]", p)}</td></tr>
        <tr><th scope="row">Nacha fraud monitoring, Phase 2 (all other non-consumer originators)</th><td>In effect</td><td>June 2026; Nacha pages state both June 19 and June 22 ${t("[[S19]]", p)}</td></tr>
        <tr><th scope="row">EU AI Act, stand-alone high-risk systems (Annex III), as amended by the Digital Omnibus</th><td>Adopted and in force; obligations not yet applicable</td><td>December 2, 2027 ${t("[[S20]] [[S21]]", p)}</td></tr>
        <tr><th scope="row">EU AI Act, high-risk systems embedded in products (Annex I)</th><td>Adopted; obligations not yet applicable</td><td>August 2, 2028 ${t("[[S20]]", p)}</td></tr>
      </tbody></table></div>
    <p class="small">The case must stand without regulation. Nacha rules raise the cost of weak originator controls today; EU dates matter only for US companies with EU exposure.</p>
  </section>
  ${next("durability")}`;
}

function diligence() {
  const p = "diligence";
  return `
  ${header("Diligence", "A 30-day plan built to break the thesis first", esc(DILIGENCE.note))}
  ${DILIGENCE.weeks.map((w) => `<section class="week"><h2>${esc(w.w)}: ${esc(w.focus)}</h2><p><strong>Interview targets.</strong> ${esc(w.targets)}</p><p><strong>Pointed questions.</strong></p><ul>${w.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></section>`).join("")}
  <section class="downgrade"><h2>Findings that would make me downgrade</h2><ul>${DILIGENCE.downgrade.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></section>
  ${next("diligence")}`;
}

function sources(param) {
  const p = "sources";
  const pageLabel = (id) => (PAGES.find((x) => x.id === id) || {}).label || id;
  const back = returnTo ? `<p class="return no-print"><a href="${esc(returnTo.hash)}" id="return-link" data-target="${esc(returnTo.id)}">← Return to the analysis</a></p>` : "";
  return `
  ${header("Evidence", "Sources and evidence gaps", `Every source was accessed on ${ACCESS_DATE}. Each record states the precise claim it supports. Primary sources are publishers of the fact; secondary sources report on someone else's fact.`)}
  ${back}
  <section aria-labelledby="gaps-h"><h2 id="gaps-h">The three evidence gaps that matter most</h2>
    <ol class="gaps">${EVIDENCE_GAPS.map((g) => `<li><p><strong>${esc(g.gap)}</strong> ${t(g.why, p)}</p><p class="small"><strong>Exact sources to check:</strong> ${esc(g.check)}</p></li>`).join("")}</ol>
  </section>
  <section aria-labelledby="list-h"><h2 id="list-h">Source records</h2>
    <div class="filters"><div class="filter"><label for="src-kind">Show</label><select id="src-kind"><option value="">All kinds</option>${[...new Set(SOURCES.map((s) => s.kind))].map((k) => `<option>${esc(k)}</option>`).join("")}</select></div></div>
    <ol class="sources" id="src-list">
      ${SOURCES.map((s, i) => `<li id="src-${s.id}" class="source ${param === s.id ? "is-target" : ""}" data-kind="${esc(s.kind)}" value="${i + 1}" tabindex="-1">
        <p class="src-title"><span class="src-n">${i + 1}</span> <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></p>
        <p class="src-meta">${esc(s.publisher)} · ${esc(s.date)} · accessed ${ACCESS_DATE} · <span class="kind">${esc(s.kind)}</span> · ${esc(s.tier)} · ${s.id}</p>
        <p class="src-claim"><strong>Supports:</strong> ${esc(s.claim)}</p>
        ${CITED_IN[s.id] ? `<p class="src-used">Cited in: ${[...CITED_IN[s.id]].map((pg) => `<a href="#/${pg}">${esc(pageLabel(pg))}</a>`).join(" · ")}</p>` : `<p class="src-used">Used for deployment guidance in the README.</p>`}
      </li>`).join("")}
    </ol>
  </section>`;
}

const RENDER = { "": home, memo, lens, layers, opportunities, workflow, evaluation, money: money_, model, durability, diligence, sources };

/* ---------- Router ---------- */

function route() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [pageId, param] = raw.split("/");
  const known = Object.prototype.hasOwnProperty.call(RENDER, pageId || "");
  const id = known ? (pageId || "") : "";
  resetCiteCounter();
  main.innerHTML = (known ? "" : `<p class="notice">That section does not exist. Showing the overview.</p>`) + RENDER[id](param);
  nav(id);
  const meta = PAGES.find((x) => x.id === id);
  document.title = `${meta.title} · ${META.title}`;
  document.body.dataset.page = id || "home";
  mountTools(id, param);
  closeMenu();
  // Focus management: land on the target if there is one, otherwise the heading.
  const pending = sessionScroll; sessionScroll = null;
  if (pending) {
    const el = document.getElementById(pending);
    if (el) { el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); return; }
  }
  if (id === "sources" && param) {
    const el = document.getElementById(`src-${param}`);
    if (el) { el.scrollIntoView({ block: "start" }); el.focus({ preventScroll: true }); return; }
  }
  window.scrollTo(0, 0);
  // On first load keep the natural tab order (skip link first); on later navigations move focus to the new heading.
  if (!firstRender) { const h1 = main.querySelector("h1"); if (h1) h1.focus({ preventScroll: true }); }
  firstRender = false;
}

let sessionScroll = null;
let firstRender = true;

function mountTools(id, param) {
  stopStack();
  const s3 = document.getElementById("stack3d-mount");
  if (s3) renderStack3D(s3, id || "home");
  main.querySelectorAll("[data-scroll]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault(); const el = document.getElementById(a.dataset.scroll); if (el) { el.scrollIntoView({ block: "start" }); el.querySelector("button")?.focus({ preventScroll: true }); }
  }));
  if (id === "layers") {
    renderLandscape(document.getElementById("landscape-mount"));
    main.querySelectorAll(".layer-btn").forEach((b) => b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", String(!open));
      document.getElementById(b.getAttribute("aria-controls")).hidden = open;
    }));
  }
  if (id === "layers" || id === "opportunities") {
    main.querySelectorAll("[data-layer]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault(); sessionScroll = `opp-${a.dataset.layer}`;
      if (location.hash === "#/opportunities") route(); else location.hash = "#/opportunities";
    }));
  }
  if (id === "workflow") { renderWorkflow(document.getElementById("workflow-mount")); renderBottleneck(document.getElementById("bottleneck-mount"), "workflow"); }
  if (id === "model") {
    renderCalculator(document.getElementById("calc-mount"));
    renderStress(document.getElementById("stress-mount"));
    renderBottleneck(document.getElementById("bottleneck-mount"), "model");
  }
  if (id === "memo") document.getElementById("print-memo").addEventListener("click", () => window.print());
  if (id === "sources") {
    const sel = document.getElementById("src-kind");
    sel.addEventListener("change", () => main.querySelectorAll(".source").forEach((li) => { li.hidden = !!sel.value && li.dataset.kind !== sel.value; }));
    const rl = document.getElementById("return-link");
    if (rl) rl.addEventListener("click", () => { sessionScroll = rl.dataset.target; });
  }
}

// Remember where a citation was clicked so the reader can return to it.
document.addEventListener("click", (e) => {
  const a = e.target.closest("a.cite");
  if (a) returnTo = { hash: location.hash || "#/", id: a.id };
});

/* ---------- Mobile menu ---------- */
const menuBtn = document.getElementById("menu-btn");
const navEl = document.getElementById("site-nav");
function closeMenu() { menuBtn.setAttribute("aria-expanded", "false"); navEl.classList.remove("open"); }
menuBtn.addEventListener("click", () => {
  const open = menuBtn.getAttribute("aria-expanded") === "true";
  menuBtn.setAttribute("aria-expanded", String(!open)); navEl.classList.toggle("open", !open);
  if (!open) navEl.querySelector("a")?.focus();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && navEl.classList.contains("open")) { closeMenu(); menuBtn.focus(); } });

window.addEventListener("goto-opportunity", (e) => {
  sessionScroll = `opp-${e.detail}`;
  if (location.hash === "#/opportunities") route(); else location.hash = "#/opportunities";
});
window.addEventListener("hashchange", route);
route();
