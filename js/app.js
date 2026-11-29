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
import { mountFig, stopFig } from "./fig1.js";
import { renderRecord } from "./record.js";
import { animate, tilt, layerArt } from "./motion.js";

const TOOLS = [
  { href: "#/", scroll: "tx", label: "One record, two cases", d: "Missing approval versus wrong digit: the difference between security and evaluation in two clicks." },
  { href: "#/layers", label: "3D stack and action trace", d: "Rotate the eight layers; trace each case to see which layer stops a bad payment." },
  { href: "#/workflow", label: "Workflow explorer", d: "Two failure cases, eight steps: what goes wrong, which control acts, who owns it." },
  { href: "#/layers", label: "Filterable landscape", d: "Filter 20 companies by job, buyer, deployment point and type; open the evidence." },
  { href: "#/model", label: "Market-sizing calculator", d: "Bear, base and bull presets; every formula shown with your numbers." },
  { href: "#/model", label: "Thesis stress test", d: "Move bundling, adoption and price; watch the call change by written rules." },
  { href: "#/model", label: "Where does the bottleneck move?", d: "Volume, exceptions, review time and capacity, today and at 10×." }
];

// Reading order. Groups appear as headings in the sidebar.
const GROUPS = ["The thesis", "How it works", "Economics & diligence"];
const PAGES = [
  { id: "", label: "Overview", title: "Overview", group: 0 },
  { id: "memo", label: "IC memo", title: "IC memo", group: 0 },
  { id: "lens", label: "Abundance & scarcity", title: "Abundance and scarcity", group: 0 },
  { id: "workflow", label: "Workflow", title: "Worked example", group: 1 },
  { id: "layers", label: "Tech layers", title: "Tech layers and landscape", group: 1 },
  { id: "opportunities", label: "Opportunities", title: "Opportunity by layer", group: 1 },
  { id: "evaluation", label: "Evaluation", title: "AI evaluation in depth", group: 1 },
  { id: "buyer", label: "Buyer & budget", title: "Buyer and budget", group: 2 },
  { id: "model", label: "Market model", title: "Market model and stress test", group: 2 },
  { id: "durability", label: "Durability", title: "Durability and predictions", group: 2 },
  { id: "diligence", label: "Diligence plan", title: "30-day diligence plan", group: 2 },
  { id: "sources", label: "Sources", title: "Sources and evidence gaps", group: 2 }
];
const ALIASES = { money: "buyer" };

// Which pages cite which sources (for "cited in" links on the sources page).
const CITED_IN = (() => {
  const map = {};
  const reg = {
    "": HOME, memo: MEMO, lens: LENS, layers: [LAYERS.map(({ opportunity, ...rest }) => rest), COMPANIES], opportunities: LAYERS.map((l) => l.opportunity),
    workflow: [CASES, GENERALIZATION], evaluation: EVALUATION, buyer: MONEY, model: [SIZING_INPUTS, BOTTLENECK_INPUTS],
    durability: DURABILITY, diligence: DILIGENCE, sources: EVIDENCE_GAPS
  };
  Object.entries(reg).forEach(([page, obj]) => idsIn(obj).forEach((id) => { (map[id] ||= new Set()).add(page); }));
  return map;
})();

const main = document.getElementById("main");
let returnTo = null;
const pad = (i) => String(i).padStart(2, "0");

function nav(current) {
  document.getElementById("nav-list").innerHTML = GROUPS.map((g, gi) => `<li class="nav-group"><p class="nav-group-h" id="ng-${gi}">${esc(g)}</p><ul aria-labelledby="ng-${gi}">${
    PAGES.map((p, i) => ({ p, i })).filter(({ p }) => p.group === gi).map(({ p, i }) =>
      `<li><a href="#/${p.id}" ${p.id === current ? 'aria-current="page"' : ""}><span class="n">${pad(i)}</span>${esc(p.label)}</a></li>`).join("")}</ul></li>`).join("");
}

function footer(id) {
  const i = PAGES.findIndex((p) => p.id === id);
  const n = PAGES[i + 1];
  return `<footer class="site-foot"><p>Worked examples are hypothetical; no interviews were conducted. Not investment advice.</p>
    ${n ? `<a class="next" href="#/${n.id}"><span class="n">${pad(i + 1)}</span>Next: ${esc(n.title)} →</a>` : `<a class="next" href="#/"><span class="n">00</span>Back to the overview →</a>`}</footer>`;
}

function header(id, kicker, h1, lede = "") {
  const i = PAGES.findIndex((p) => p.id === id);
  return `<header class="page-head"><p class="kicker"><span class="n">${pad(i)}</span> / ${esc(kicker)}</p><h1 tabindex="-1">${h1}</h1>${lede ? `<p class="lede">${lede}</p>` : ""}</header>`;
}

function callTiles(p) {
  return `<div class="callgrid" role="list">${MEMO.segments.map((s) => {
    const cls = s.call === "Actively source" ? "ct-src" : s.call === "Monitor" ? "ct-mon" : "ct-pass";
    return `<div role="listitem" class="ct ${cls}"><span class="ct-tag"><span class="dot" aria-hidden="true"></span>${esc(s.call)}</span><span class="ct-seg">${esc(s.seg)}</span><span class="ct-why">${t(s.why, p)}</span></div>`;
  }).join("")}</div>`;
}

const prose = (html, p) => `<div class="prose">${t(html.startsWith("<") ? html : `<p>${html}</p>`, p)}</div>`;

/* ---------- Pages ---------- */

function home() {
  const p = "";
  // Each word rises in turn; the last two are the amber emphasis.
  const words = HOME.headline.split(" ");
  const w = (x, i) => `<span class="w" style="--i:${i}">${esc(x)}</span>`;
  const headline = words.slice(0, -2).map(w).join(" ") + ` <em>${words.slice(-2).map((x, j) => w(x, words.length - 2 + j)).join(" ")}</em>`;
  return `
  <section class="cover" aria-labelledby="ph">
    <div class="cover-text">
      <p class="eyebrow">${esc(HOME.eyebrow)}</p>
      <h1 id="ph" class="display" tabindex="-1">${headline}</h1>
      <p class="cover-call">${HOME.callShort}</p>
      <a class="cta" href="#/" data-scroll="tx">Follow a supplier bank change <span aria-hidden="true">→</span></a>
    </div>
    <figure class="fig" id="fig1" aria-labelledby="fig-cap">
      <div class="fig-bar"><span>Fig. 1 · Illustration, not data</span>
        <span class="stats"><span>Volume <span class="v-cy" data-vol>1×</span></span><span>Waiting <span class="v-am" data-wait>0</span></span><span>Cleared <span class="v-iv" data-clr>0</span></span></span></div>
      <div class="fig-labels" aria-hidden="true"><span>● Proposed actions</span><span>Review</span><span>✓ Cleared</span></div>
      <svg viewBox="0 0 600 200" role="img" aria-label="Illustration: proposed actions arrive at a review gate that clears at a fixed rate while arrivals accelerate.">
        <line x1="0" y1="190" x2="600" y2="190" stroke="#2a3532"></line>
        <rect x="270" y="24" width="4" height="150" fill="#e6ebe3"></rect>
        <rect x="326" y="24" width="4" height="150" fill="#e6ebe3"></rect>
        <g class="slips"></g>
      </svg>
      <div class="fig-foot"><figcaption id="fig-cap">Decisions get cheaper. Verification becomes the constraint.</figcaption>
        <div class="preset-row"><button type="button" class="btn btn-dbl" aria-pressed="false">Double the volume</button><button type="button" class="btn btn-replay">↻ Replay</button></div></div>
    </figure>
  </section>
  <section class="sec" id="tx" aria-labelledby="tx-h" tabindex="-1">
    <div class="sec-head"><h2 id="tx-h">Follow a supplier bank change</h2><span class="aside-note">One fictional record · two ways it goes wrong</span></div>
    <p>An AP agent proposes changing a supplier's bank account before the next payment run. Switch between the two cases. The first is a security problem; the second is an evaluation problem.</p>
    <div id="record-mount"></div>
  </section>
  <section class="tiles" aria-label="Abundance and scarcity">
    <div><span class="tag cy">Defining abundance →</span><p>${t(HOME.abundance.replace(/^Proposed actions\./, "<strong>Proposed actions.</strong>"), p)}</p></div>
    <div><span class="tag am">⏸ Resulting scarcity</span><p>${t(HOME.scarcity.replace(/^Verifiable authority:/, "<strong>Verifiable authority:</strong>"), p)}</p></div>
    <div class="ivory"><span class="tag">Who captures the value · Judgment</span><p>${t(HOME.capture, p)}</p></div>
  </section>
  <section class="rules2" aria-label="Evidence and assumption">
    <div class="rule-block"><span class="tag cy">▲ Strongest evidence</span><p>${t(HOME.evidence.replace(/^Strongest evidence: /, ""), p)}</p></div>
    <div class="rule-block am"><span class="tag am">? Largest unresolved assumption</span><p>${t(HOME.assumption.replace(/^Largest unresolved assumption: /, ""), p)}</p></div>
  </section>
  <section class="sec" aria-labelledby="call-h">
    <div class="sec-head"><h2 id="call-h" style="font-weight:800;font-size:clamp(32px,4vw,56px);letter-spacing:-.035em">The investment call</h2><a class="link-mono" href="#/memo">Read the IC memo →</a></div>
    <p>${t(HOME.call, p)}</p>
    ${callTiles(p)}
  </section>
  <section class="sec" aria-labelledby="tools-h">
    <h2 id="tools-h">Interactive tools</h2>
    <ol class="tools-index">${TOOLS.map((x, i) => `<li><a href="${x.href}" ${x.scroll ? `data-scroll="${x.scroll}"` : ""}><span class="ti-n">${pad(i + 1)}</span><strong>${esc(x.label)}</strong><span class="ti-d">${esc(x.d)}</span></a></li>`).join("")}</ol>
  </section>
  <section class="scope" aria-labelledby="scope-h">
    <h2 id="scope-h">Scope</h2>
    <dl>
      <div><dt>Research cutoff</dt><dd>${esc(META.cutoff)}</dd></div>
      <div><dt>Assumed stage</dt><dd>${esc(META.stage)}</dd></div>
      <div><dt>Lens</dt><dd>${esc(META.lens)}</dd></div>
      <div><dt>Excludes</dt><dd>${esc(META.excludes)}</dd></div>
    </dl>
    <p>The worked examples are hypothetical and the supplier is fictional. No interviews were conducted. ${SOURCES.length} source records back the factual claims; my own conclusions are marked <span class="judgment-tag">Judgment</span>.</p>
  </section>
  ${footer("")}`;
}

function memo() {
  const p = "memo";
  return `
  ${header("memo", `IC memo · ${META.stage} · ${META.cutoff}`, esc(MEMO.title))}
  <div class="memo-actions no-print"><button type="button" class="btn" id="print-memo">Print or save as PDF</button></div>
  <article class="memo">
    <div class="decision"><span class="tag cy">Decision</span><p>${t(MEMO.decision, p)}</p></div>
    <div class="memo-cols">${MEMO.sections.map((s) => `<section id="m-${s.id}"><h2>${esc(s.h)}</h2>${s.body.startsWith("<") ? t(s.body, p) : `<p>${t(s.body, p)}</p>`}</section>`).join("")}
      <section id="m-calls-print" class="print-only"><h2>Calls by segment</h2><ul class="calls-list">${MEMO.segments.map((s) => `<li><strong>${esc(s.call)}:</strong> ${esc(s.seg)}</li>`).join("")}</ul></section></div>
    <section id="m-calls" class="sec screen-only"><h2>Calls by segment</h2>${callTiles(p)}</section>
    <section id="m-sentence" class="sentence"><span class="tag">The call in one sentence · Judgment</span><p>${MEMO.sentence}</p></section>
    <section id="m-scope" class="sec"><h2 style="font-size:20px">Scope and limits</h2><p class="small">Stage: ${esc(META.stage)}. ${esc(META.lens)}. Research cutoff ${esc(META.cutoff)}. Excludes: ${esc(META.excludes)} Worked examples are hypothetical; no interviews were conducted.</p></section>
    <section id="m-refs" class="refs"><h2>Sources cited in this memo</h2><ol>${idsIn(MEMO).sort().map((id) => { const s = SOURCE_BY_ID[id]; return `<li value="${s.n}">${esc(s.publisher)}, “${esc(s.title)},” ${esc(s.date)}. (accessed ${ACCESS_DATE}) <a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.url)}</a></li>`; }).join("")}</ol></section>
  </article>
  <p class="byline">${esc(META.author)}</p>
  ${footer("memo")}`;
}

function lens() {
  const p = "lens";
  const n = LENS.candidates.length;
  return `
  ${header("lens", "Investment lens", "Abundance and scarcity", esc(LENS.intro))}
  <section class="sec"><h2>${esc(LENS.abundance.h)}</h2>${prose(LENS.abundance.body, p)}</section>
  <section class="sec"><h2>Four candidate scarcities, tested</h2>
    <div class="cand-grid">${LENS.candidates.map((c, i) => `<article class="cand ${i === n - 1 ? "chosen" : ""}">
      <span class="tag ${i === n - 1 ? "cy" : ""}">${i === n - 1 ? "Chosen" : `Candidate ${i + 1}`}</span><h3>${esc(c.pair)}</h3>
      <dl><div><dt>If true, we would see</dt><dd>${t(c.test, p)}</dd></div><div><dt>Evidence</dt><dd>${t(c.evidence, p)}</dd></div><div><dt>Verdict</dt><dd>${t(c.verdict, p)}</dd></div></dl></article>`).join("")}</div>
  </section>
  <section class="sec"><h2>The pairing I chose</h2>${prose(LENS.chosen, p)}</section>
  <section class="sec"><h2>Follow one transaction to the constraint</h2>${prose(LENS.thought, p)}<div class="preset-row"><a class="btn cy-outline" href="#/model">Open the bottleneck tool</a><a class="btn" href="#/workflow">See the workflow</a></div></section>
  <section class="sec"><h2>Security and evaluation against the same constraint</h2>${prose(LENS.security_vs_eval, p)}</section>
  <section class="sec"><h2>Trace the money</h2>${prose(LENS.money, p)}</section>
  <section class="sec"><h2>How long the scarcity lasts</h2>${prose(LENS.duration, p)}</section>
  <section class="sec"><h2>Making it falsifiable</h2>
    <div class="sentence"><span class="tag">The call in one sentence · Judgment</span><p>${MEMO.sentence}</p></div>
    <ul class="falsify">${LENS.falsify.map((f, i) => `<li class="rule-block ${i ? "am" : "iv"}"><span class="tag ${i ? "am" : "iv"}">${esc(f.kind)}</span><p>${t(f.text, p)}</p></li>`).join("")}</ul>
  </section>
  ${footer("lens")}`;
}

function layers() {
  const p = "layers";
  const ordered = [...LAYERS].reverse();
  return `
  ${header("layers", "Market map", "Tech layers and landscape", "An agent's action passes through up to eight layers, from the system that executes it to the auditor who later asks why it was allowed. Each layer answers one question. The map below shows who holds each layer today and how fast it is being bundled.")}
  <section class="sec" aria-labelledby="stack-h">
    <div class="sec-head"><h2 id="stack-h">The agent-action stack</h2><span class="aside-note">Top: closest to the auditor · Bottom: where execution happens</span></div>
    <div id="stack3d-mount"></div>
    <p class="small">The same stack as a list. Select a layer for detail.</p>
    <div class="stack-list">
      ${ordered.map((l) => `
      <div class="layer layer-${l.stage} ${l.call === "Actively source" ? "is-target" : ""}">
        <button type="button" class="layer-btn" aria-expanded="false" aria-controls="ld-${l.id}" id="lb-${l.id}">
          <span class="layer-id">${l.id}</span>
          <span class="layer-name">${esc(l.name)}<span class="layer-q">${esc(l.question)}</span></span>
          <span class="layer-meta"><span class="layer-stage">${esc(STAGES.find((s) => s.id === l.stage).label)}</span>${callBadge(l.call)}<span class="chev" aria-hidden="true">+</span></span>
        </button>
        <div class="layer-detail" id="ld-${l.id}" hidden>
          <p>${t(l.summary, p)}</p>
          <dl class="mini">
            <div><dt>Bundling pressure</dt><dd>${esc(l.bundling)}</dd></div>
            <div><dt>Likely standard feature</dt><dd>${esc(l.standardFeature)}</dd></div>
            ${l.callNote ? `<div><dt>Call note</dt><dd>${esc(l.callNote)}</dd></div>` : ""}
          </dl>
          <a href="#/opportunities" data-layer="${l.id}" class="link-mono to-opp">Opportunity in this layer →</a>
        </div>
      </div>`).join("")}
    </div>
    <div class="stage-key">${STAGES.map((s) => `<span class="sk sk-${s.id}"><span><strong>${esc(s.label)}:</strong> ${esc(s.desc)}</span></span>`).join("")}</div>
  </section>
  <section class="sec" aria-labelledby="holders-h">
    <h2 id="holders-h">Who holds each layer</h2>
    <div class="table-wrap" role="region" aria-label="Who holds each layer" tabindex="0"><table class="data">
      <thead><tr><th scope="col">Layer</th><th scope="col">Cloud and model platforms</th><th scope="col">Incumbents</th><th scope="col">Startups</th><th scope="col">Open source</th><th scope="col">Bundling</th></tr></thead>
      <tbody>${ordered.map((l) => `<tr><th scope="row">${l.id} ${esc(l.short)}</th><td>${esc(l.holders.platforms)}</td><td>${esc(l.holders.incumbents)}</td><td>${esc(l.holders.startups)}</td><td>${esc(l.holders.oss)}</td><td>${esc(l.bundling)}</td></tr>`).join("")}</tbody>
    </table></div>
    <p class="small">Naming a company here is not a claim about its revenue or adoption. Evidence for each company is in the landscape below.</p>
  </section>
  <section class="split" aria-labelledby="spend-h">
    <h2 id="spend-h">What the spend looks like</h2>
    <p>${t("Gartner's August 2026 forecast puts 2026 securing-AI spend at $508M for AI application security, $433M for AI usage control, $275M for AI governance platforms and $251M for AI gateways [[S45]]. These are worldwide category figures, not an addressable market for this thesis, and they use a different definition from Gartner's February figure of $492M for AI governance [[S46]]. I do not add them together, and I size the beachhead bottom-up instead.", p)}</p>
  </section>
  <section class="sec" aria-labelledby="ls-h">
    <h2 id="ls-h">Landscape by customer job</h2>
    <p>Six customer jobs from the brief, plus the system of record and the option to buy nothing new. For each company the map separates three things: what documentation shows, what the vendor claims, and what independent evidence shows about adoption. A marketplace listing shows availability; a logo does not show revenue.</p>
    <div id="landscape-mount"></div>
    <details class="disclosure"><summary>How overlap is handled without double counting</summary>${overlapMatrix()}</details>
  </section>
  ${footer("layers")}`;
}

function opportunities() {
  const p = "opportunities";
  const cls = (c) => ({ "Actively source": "source", "Monitor": "monitor", "Context": "context" }[c] || "pass");
  return `
  ${header("opportunities", "Opportunity by layer", "Where a startup can win, layer by layer", "For each layer: the opportunity in one sentence, the narrow place a startup could win, the asset it would need to control, who captures the value if it cannot, and what would flip my call.")}
  <nav class="opp-chips" aria-label="Jump to a layer">
    ${LAYERS.map((l) => `<a href="#/opportunities" class="opp-chip ${cls(l.call)}" data-layer="${l.id}"><span class="dot" aria-hidden="true"></span>${l.id} ${esc(l.short)}<span class="visually-hidden"> (${esc(l.call)})</span></a>`).join("")}
  </nav>
  <div class="opp-list">
  ${LAYERS.map((l) => `
  <section class="opp has-art ${l.call === "Actively source" ? "is-target" : ""}" id="opp-${l.id}" tabindex="-1" aria-labelledby="oh-${l.id}">
    ${layerArt(LAYERS.indexOf(l), l.call, `${l.id} of the stack`)}
    <div class="opp-head"><h2 id="oh-${l.id}"><span class="opp-id">${l.id}</span>${esc(l.name)}</h2>${callBadge(l.call)}</div>
    <p class="opp-thesis judgment">${t(l.opportunity.thesis, p)}</p>
    ${l.callNote ? `<p class="small">${esc(l.callNote)}</p>` : ""}
    <dl class="opp-dl">
      <div><dt>Where a startup can win</dt><dd>${t(l.opportunity.win, p)}</dd></div>
      <div><dt>Asset it must control</dt><dd>${t(l.opportunity.asset, p)}</dd></div>
      <div><dt>Who captures the value otherwise</dt><dd>${t(l.opportunity.captures, p)}</dd></div>
      <div><dt>What would flip this call</dt><dd>${t(l.opportunity.flip, p)}</dd></div>
    </dl>
  </section>`).join("")}
  </div>
  <section class="callout"><h2>Reading across the layers</h2>
    <p class="judgment">The layers that answer generic questions (who is the agent, is it being attacked, what did it do) are being absorbed by platforms with distribution. The opportunity left at seed is where a generic answer is not enough: whether this payment-critical change is correct and authorized, checked against records the agent platform does not hold, and evidenced for an auditor. That is why L4 and L5 are sourced only in their finance-specific form, and why I expect the winning company to sell both as one control to the controller.</p>
  </section>
  ${footer("opportunities")}`;
}

function workflow() {
  const p = "workflow";
  const rows = [
    ["Offline evaluation", "Passes, and gives false comfort.", "Catches the error rate before launch; sets the autonomy level for scanned inputs."],
    ["Production monitoring", "Sees the loss after funds leave.", "Sees returns and supplier inquiries days or weeks later; produces outcome labels."],
    ["Runtime authorization", "Stops it: email-originated bank changes may be drafted, never committed.", "Does not help; the action is authorized."],
    ["Payee verification", "Stops it if the ownership check runs on the new account.", "Stops it if the check matches the exact account number."],
    ["Post-action audit evidence", "Explains what happened; does not recover funds.", "Links the outcome to the decision for future evaluation."],
    ["Existing ERP control", "Blocks the automatic payment run until a second user confirms [[S11]].", "Confirms a valid but wrong approval."]
  ];
  return `
  ${header("workflow", "Worked example · hypothetical", "A supplier bank change, from request to evidence", "Follow a hypothetical request to change a supplier's bank account and release payment. Four roles: the agent, a human approver, the ERP, and the payment system. Switch between two failure cases and select any step.")}
  <div id="workflow-mount"></div>
  <p class="iq"><span class="tag">The investor question</span>Which part of this decision would a customer pay someone else to own?</p>
  <section class="sec" aria-labelledby="ctl-h"><h2 id="ctl-h">Where each control helps</h2>
    <div class="table-wrap" role="region" aria-label="Controls compared" tabindex="0"><table class="data">
      <thead><tr><th scope="col">Control</th><th scope="col">Case A: correct account, missing approval</th><th scope="col">Case B: approved change, wrong account digit</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${t(r[1], p)}</td><td>${t(r[2], p)}</td></tr>`).join("")}</tbody></table></div>
  </section>
  <section class="sec" aria-labelledby="gen-h"><h2 id="gen-h">${esc(GENERALIZATION.title)}</h2>
    <p>${esc(GENERALIZATION.setup)}</p>
    <div class="table-wrap" role="region" aria-label="Second workflow" tabindex="0"><table class="data compact">
      <thead><tr><th scope="col">Control</th><th scope="col">What it does here</th><th scope="col">Can it stop execution?</th></tr></thead>
      <tbody>${GENERALIZATION.rows.map((r) => `<tr><th scope="row">${esc(r.control)}</th><td>${esc(r.helps)}</td><td>${esc(r.stops)}</td></tr>`).join("")}</tbody></table></div>
    <p class="judgment">${t(GENERALIZATION.verdict, p)}</p>
  </section>
  <section aria-label="Bottleneck tool"><div id="bottleneck-mount"></div></section>
  ${footer("workflow")}`;
}

function evaluation() {
  const p = "evaluation";
  return `
  ${header("evaluation", "Evaluation", "AI evaluation: what each method measures, and who pays when it is wrong", esc(EVALUATION.intro))}
  <section class="sec"><h2>Six methods compared</h2>
    <div class="table-wrap" role="region" aria-label="Evaluation methods" tabindex="0"><table class="data">
      <thead><tr><th scope="col">Method</th><th scope="col">What it measures</th><th scope="col">How it fails</th><th scope="col">Who owns a false pass</th><th scope="col">Who owns a false block</th></tr></thead>
      <tbody>${EVALUATION.methods.map((m) => `<tr><th scope="row">${esc(m.m)}</th><td>${t(m.measures, p)}</td><td>${t(m.fails, p)}</td><td>${esc(m.falsePass)}</td><td>${esc(m.falseBlock)}</td></tr>`).join("")}</tbody></table></div>
  </section>
  <section class="sec"><h2>Four problems that decide whether evaluation is worth buying</h2>
    <div class="hard">${EVALUATION.hard.map((h) => `<div><h3>${esc(h.h)}</h3><p>${t(h.t, p)}</p></div>`).join("")}</div>
  </section>
  ${evalExampleHtml()}
  <section class="sec"><h2>When labels become a moat, and when they do not</h2>${prose(EVALUATION.moat, p)}</section>
  ${footer("evaluation")}`;
}

function money_() {
  const p = "money";
  return `
  ${header("buyer", "Buyer and budget", "Who uses it, who pays, who can say no", esc(MONEY.intro))}
  <section class="sec"><h2>The leading security and evaluation opportunities</h2>
    <div class="table-wrap" role="region" aria-label="Buyer map" tabindex="0"><table class="data">
      <thead><tr><th scope="col"></th><th scope="col">Security: finance action gate</th><th scope="col">Evaluation: outcome-based finance evals</th></tr></thead>
      <tbody>${MONEY.table.map((r) => `<tr><th scope="row">${esc(r.k)}</th><td>${t(r.sec, p)}</td><td>${t(r.ev, p)}</td></tr>`).join("")}</tbody></table></div>
  </section>
  <section class="sec"><h2>Standalone versus inside a platform</h2><div class="two-cards">${MONEY.standalone.map((s) => `<div><h3>${esc(s.h)}</h3><p>${t(s.t, p)}</p></div>`).join("")}</div></section>
  <section class="sec"><h2>Willingness to pay: public evidence versus my hypothesis</h2>
    <div class="rules2">${MONEY.wtp.map((w, i) => `<div class="rule-block ${i ? "am" : ""}"><span class="tag ${i ? "am" : "cy"}">${esc(w.kind)}</span><p>${t(w.text, p)}</p></div>`).join("")}</div></section>
  <section class="sec"><h2>From ten customers to a hundred</h2>${prose(MONEY.first10, p)}</section>
  <section class="sec"><h2>Four parties, four roles</h2>${prose(LENS.money, p)}</section>
  ${footer("buyer")}`;
}

function model() {
  return `
  ${header("model", "Market model", "Bottom-up sizing, stress test and the bottleneck", "One beachhead: agent-initiated supplier bank changes in US enterprises with 500+ employees. Results recalculate as you type. Total eligible annual spend and obtainable annual revenue are kept separate.")}
  <section aria-label="Calculator"><div id="calc-mount"></div></section>
  <section class="sec" aria-labelledby="sc-h"><h2 id="sc-h">Scenarios at a glance</h2>${scenarioTable()}${sensitivityTable()}
    <p class="small">How to validate: replace "fit" with Census SUSB counts by industry and ERP install-base data; replace "adoption" and "ACV" with design-partner interviews and payee-verification quotes (see Sources, evidence gap 1). Market figures are US only.</p></section>
  <section aria-label="Stress test"><div id="stress-mount"></div></section>
  <section aria-label="Bottleneck tool"><div id="bottleneck-mount"></div></section>
  ${footer("model")}`;
}

function durability() {
  const p = "durability";
  return `
  ${header("durability", "Durability", "What could make this a feature, and three predictions to check me against")}
  <section class="sec"><h2>Pressure test</h2>
    <div class="table-wrap" role="region" aria-label="Durability factors" tabindex="0"><table class="data">
      <thead><tr><th scope="col">Factor</th><th scope="col">Risk</th><th scope="col">Evidence</th><th scope="col">Likely to become a standard feature</th></tr></thead>
      <tbody>${DURABILITY.factors.map((f) => `<tr><th scope="row">${esc(f.f)}</th><td><span class="risk risk-${f.risk.toLowerCase()}">${esc(f.risk)}</span></td><td>${t(f.ev, p)}</td><td>${esc(f.standard)}</td></tr>`).join("")}</tbody></table></div>
  </section>
  <section class="passcase"><span class="tag am">The strongest case for passing</span><h2>The pass case, argued properly</h2>${t(DURABILITY.passCase.replace("<strong>The strongest case for passing.</strong> ", ""), p)}</section>
  <section class="sec"><h2>Three falsifiable predictions</h2>
    <ol class="predictions">${DURABILITY.predictions.map((x, i) => `<li><span class="pn">${pad(i + 1)}</span><p class="pred">${t(x.p, p)}</p><dl class="mini"><div><dt>Threshold</dt><dd>${t(x.threshold, p)}</dd></div><div><dt>Horizon</dt><dd>${esc(x.horizon)}</dd></div><div><dt>Observable evidence</dt><dd>${t(x.evidence, p)}</dd></div></dl></li>`).join("")}</ol>
  </section>
  <section class="sec"><h2>Regulatory dates, verified</h2>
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
  ${footer("durability")}`;
}

function diligence() {
  return `
  ${header("diligence", "Diligence", "A 30-day plan built to break the thesis first", esc(DILIGENCE.note))}
  <div class="weeks">${DILIGENCE.weeks.map((w) => `<section class="week"><span class="wk">${esc(w.w)}</span><h2>${esc(w.focus)}</h2><p><strong>Interview targets.</strong> ${esc(w.targets)}</p><p><strong>Pointed questions.</strong></p><ul>${w.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></section>`).join("")}</div>
  <section class="downgrade"><span class="tag am">Downgrade triggers</span><h2>Findings that would make me downgrade</h2><ul>${DILIGENCE.downgrade.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></section>
  ${footer("diligence")}`;
}

function sources(param) {
  const p = "sources";
  const pageLabel = (id) => (PAGES.find((x) => x.id === id) || {}).label || id;
  const back = returnTo ? `<p class="return no-print"><a href="${esc(returnTo.hash)}" id="return-link" data-target="${esc(returnTo.id)}">← Return to the analysis</a></p>` : "";
  return `
  ${header("sources", "Evidence", "Sources and evidence gaps", `Every source was accessed on ${ACCESS_DATE}. Each record states the precise claim it supports. Primary sources are publishers of the fact; secondary sources report on someone else's fact.`)}
  ${back}
  <section class="sec" aria-labelledby="gaps-h"><h2 id="gaps-h">The three evidence gaps that matter most</h2>
    <ol class="gaps">${EVIDENCE_GAPS.map((g, i) => `<li><span class="gn">Gap ${pad(i + 1)}</span><p class="gap-title">${esc(g.gap)}</p><p>${t(g.why, p)}</p><p class="check"><strong>Exact sources to check:</strong> ${esc(g.check)}</p></li>`).join("")}</ol>
  </section>
  <section class="sec" aria-labelledby="list-h"><div class="sec-head"><h2 id="list-h">Source records</h2>
    <div class="filters"><div class="filter"><label for="src-kind">Show</label><select id="src-kind"><option value="">All kinds</option>${[...new Set(SOURCES.map((s) => s.kind))].map((k) => `<option>${esc(k)}</option>`).join("")}</select></div></div></div>
    <ol class="sources" id="src-list">
      ${SOURCES.map((s, i) => `<li id="src-${s.id}" class="source ${param === s.id ? "is-target" : ""}" data-kind="${esc(s.kind)}" value="${i + 1}" tabindex="-1">
        <span class="src-n">${i + 1}</span>
        <p class="src-title"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></p>
        <p class="src-meta">${esc(s.publisher)} · ${esc(s.date)} · accessed ${ACCESS_DATE} · ${esc(s.kind)} · ${esc(s.tier)} · ${s.id}</p>
        <p class="src-claim"><strong>Supports:</strong> ${esc(s.claim)}</p>
        ${CITED_IN[s.id] ? `<p class="src-used">Cited in: ${[...CITED_IN[s.id]].map((pg) => `<a href="#/${pg}">${esc(pageLabel(pg))}</a>`).join(" · ")}</p>` : `<p class="src-used">Used for deployment guidance in the README.</p>`}
      </li>`).join("")}
    </ol>
  </section>
  ${footer("sources")}`;
}

const RENDER = { "": home, memo, lens, layers, opportunities, workflow, evaluation, buyer: money_, model, durability, diligence, sources };

/* ---------- Router ---------- */

let sessionScroll = null;
let firstRender = true;

function route() {
  const raw = location.hash.replace(/^#\/?/, "");
  let [pageId, param] = raw.split("/");
  if (ALIASES[pageId]) pageId = ALIASES[pageId];
  const known = Object.prototype.hasOwnProperty.call(RENDER, pageId || "");
  const id = known ? (pageId || "") : "";
  resetCiteCounter();
  stopFig(); stopStack();
  main.innerHTML = (known ? "" : `<p class="notice">That section does not exist. Showing the overview.</p>`) + RENDER[id](param);
  nav(id);
  const meta = PAGES.find((x) => x.id === id);
  document.title = `${meta.title} · When AI Can Act: The Finance Action Gate`;
  document.body.dataset.page = id || "home";
  mountTools(id, param);
  animate(main); tilt();
  closeMenu();
  // Focus management: land on the target if there is one, otherwise the heading.
  const pending = sessionScroll; sessionScroll = null;
  if (pending) {
    const el = document.getElementById(pending);
    if (el) { el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600); return; }
  }
  if (id === "sources" && param) {
    const el = document.getElementById(`src-${param}`);
    if (el) { el.scrollIntoView({ block: "start" }); el.focus({ preventScroll: true }); return; }
  }
  if (id === "opportunities" && param) {
    const el = document.getElementById(`opp-${param}`);
    if (el) { el.scrollIntoView({ block: "start" }); el.focus({ preventScroll: true }); return; }
  }
  window.scrollTo(0, 0);
  // On first load keep the natural tab order (skip link first); on later navigations move focus to the new heading.
  if (!firstRender) { const h1 = main.querySelector("h1"); if (h1) h1.focus({ preventScroll: true }); }
  firstRender = false;
}

function mountTools(id) {
  const s3 = document.getElementById("stack3d-mount");
  if (s3) renderStack3D(s3, id || "home");
  if (id === "") { mountFig(document.getElementById("fig1")); renderRecord(document.getElementById("record-mount")); }
  main.querySelectorAll("[data-scroll]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault(); const el = document.getElementById(a.dataset.scroll); if (el) { el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); el.focus({ preventScroll: true }); }
  }));
  if (id === "layers") {
    renderLandscape(document.getElementById("landscape-mount"));
    main.querySelectorAll(".layer-btn").forEach((b) => b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", String(!open));
      b.querySelector(".chev").textContent = open ? "+" : "−";
      document.getElementById(b.getAttribute("aria-controls")).hidden = open;
    }));
  }
  if (id === "layers" || id === "opportunities") {
    main.querySelectorAll("a[data-layer]").forEach((a) => a.addEventListener("click", (e) => {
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
function closeMenu() { menuBtn.setAttribute("aria-expanded", "false"); menuBtn.textContent = "Contents"; navEl.classList.remove("open"); }
menuBtn.addEventListener("click", () => {
  const open = menuBtn.getAttribute("aria-expanded") === "true";
  menuBtn.setAttribute("aria-expanded", String(!open)); menuBtn.textContent = open ? "Contents" : "Close"; navEl.classList.toggle("open", !open);
  if (!open) navEl.querySelector("a")?.focus();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && navEl.classList.contains("open")) { closeMenu(); menuBtn.focus(); } });

window.addEventListener("goto-opportunity", (e) => {
  sessionScroll = `opp-${e.detail}`;
  if (location.hash === "#/opportunities") route(); else location.hash = "#/opportunities";
});
window.addEventListener("hashchange", route);
route();
