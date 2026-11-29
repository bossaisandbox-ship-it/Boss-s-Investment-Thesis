import { SIZING_INPUTS, PRESETS, VENTURE_INPUTS, VENTURE_DEFAULTS, STRESS_INPUTS, STRESS_DEFAULTS, DECISION_RULES, BOTTLENECK_INPUTS, BOTTLENECK_DEFAULTS } from "../data/model.js";
import { sizing, requiredArr, applyStress, decide, bottleneck, bottleneckReading, evalExample } from "./math.js";
import { esc, t, money, num, pctStr, field, readNumber, callBadge } from "./util.js";

// Shared state survives route changes, so the workflow page and the model page show the same bottleneck inputs.
export const state = {
  sizing: { ...PRESETS.base },
  preset: "base",
  venture: { ...VENTURE_DEFAULTS },
  stress: { ...STRESS_DEFAULTS },
  bottleneck: { ...BOTTLENECK_DEFAULTS },
  scale: 1
};

function bindFields(root, prefix, specs, target, onChange) {
  specs.forEach((spec) => {
    const el = root.querySelector(`#${prefix}-${spec.key}`);
    if (!el) return;
    const err = root.querySelector(`#${prefix}-${spec.key}-err`);
    el.addEventListener("input", () => {
      const r = readNumber(el, spec);
      if (r.ok) {
        target[spec.key] = r.value;
        el.removeAttribute("aria-invalid");
        err.textContent = "";
      } else {
        el.setAttribute("aria-invalid", "true");
        err.textContent = `${r.msg} Results use the last valid value (${num(target[spec.key], spec.step < 1 ? 1 : 0)}).`;
      }
      onChange();
    });
  });
}

const res = (k, v, cls = "") => `<div class="${cls}"><dt>${esc(k)}</dt><dd>${v}</dd></div>`;

/* ---------- Market-sizing calculator ---------- */

export function renderCalculator(root) {
  const page = "model";
  root.innerHTML = `
  <div class="tool" id="calc">
    <div class="stake" id="stake" aria-live="polite"></div>
    <div class="tool-head">
      <h3 id="calc-title">Market-sizing calculator: AP supplier-change beachhead, US</h3>
    </div>
    <div class="preset-row" role="group" aria-label="Scenario presets">
      ${["bear", "base", "bull"].map((k) => `<button type="button" class="btn preset" data-preset="${k}" aria-pressed="${state.preset === k}">${PRESETS[k].label}</button>`).join("")}
      <button type="button" class="btn btn-text" id="calc-reset">Reset to base</button>
    </div>
    <p class="legend"><span class="basis basis-sourced">Sourced</span> input comes from a cited source. <span class="basis basis-assumed">Assumption</span> is mine and needs validation. Customer unit: one US enterprise with 500+ employees and a centralized AP function.</p>
    <div class="tool-grid">
      <form class="inputs" id="calc-form" aria-labelledby="calc-title" novalidate>
        ${SIZING_INPUTS.map((s) => field("sz", s, state.sizing[s.key], page)).join("")}
        <details class="disclosure">
          <summary>Venture return math: what ARR does one seed deal need?</summary>
          <div class="inputs-compact" id="vc-form">
            ${VENTURE_INPUTS.map((s) => field("vc", { ...s, basis: undefined }, state.venture[s.key], page)).join("")}
          </div>
          <div id="vc-out" aria-live="polite"></div>
        </details>
      </form>
      <div class="outputs" aria-live="polite" id="calc-out"></div>
    </div>
  </div>`;

  const update = () => {
    const r = sizing(state.sizing);
    const v = requiredArr(state.venture);
    const s = state.sizing;
    const zero = r.adopters === 0;
    root.querySelector("#calc-out").innerHTML = `
      ${zero ? `<p class="notice">No adopting accounts with these inputs, so every result is zero. Raise accounts, fit or adoption above zero.</p>` : ""}
      <dl class="results">
        ${res("Eligible accounts", num(r.eligible))}
        ${res(`Adopting accounts by ${num(s.horizon)}`, num(r.adopters))}
        ${res("Effective ACV with expansion", money(r.effectiveAcv))}
        ${res("Total eligible annual spend", money(r.totalSpend), "hl")}
        ${res("Obtainable annual revenue (one startup)", money(r.obtainableArr), "hl2")}
        ${res("Customers", num(r.customers))}
        ${res("Of which beachhead only", money(r.beachheadOnlyArr))}
        ${res("ARR one deal needs to return the fund", money(v.arrNeeded))}
      </dl>
      <div class="ratio" aria-label="Obtainable revenue as a share of required ARR">
        <div class="ratio-bar"><span style="width:${Math.min(100, (r.obtainableArr / v.arrNeeded) * 100 || 0)}%"></span></div>
        <p>${isFinite(v.arrNeeded) ? `Obtainable revenue is <strong>${pctStr(r.obtainableArr / v.arrNeeded)}</strong> of the ARR needed to return the fund.` : "Required ARR cannot be computed with these venture inputs."}</p>
      </div>
      <div><span class="tag">Formulas, with your numbers</span></div>
      <ol class="formulas">
        <li>Eligible accounts = accounts × fit = ${num(s.accounts)} × ${s.fit}% = ${num(r.eligible)}</li>
        <li>Adopting accounts = eligible × adoption = ${num(r.eligible)} × ${s.adoption}% = ${num(r.adopters)}</li>
        <li>Expansion factor = 1 + workflows × uplift × (1 − overlap) = 1 + ${s.workflows} × ${s.uplift}% × (1 − ${s.overlap}%) = ${r.expansionFactor.toFixed(2)}</li>
        <li>Effective ACV = ACV × expansion factor = ${money(s.acv, { full: true })} × ${r.expansionFactor.toFixed(2)} = ${money(r.effectiveAcv)}</li>
        <li>Total eligible annual spend = adopting accounts × effective ACV = ${money(r.totalSpend)}</li>
        <li>Obtainable revenue = total eligible spend × share = ${money(r.totalSpend)} × ${s.share}% = ${money(r.obtainableArr)}</li>
      </ol>
      <p class="small">Adjacent workflows are counted only as ACV inside the same accounts, discounted for shared budget. No second market is added, so customers are never counted twice.</p>`;
    root.querySelector("#vc-out").innerHTML = `<p class="formula-line">Required ARR = fund × target ÷ (entry ownership × (1 − dilution)) ÷ exit multiple = ${money(state.venture.fund)} × ${state.venture.target} ÷ (${state.venture.entryOwn}% × (1 − ${state.venture.dilution}%)) ÷ ${state.venture.multiple}× = <strong>${money(v.arrNeeded)}</strong>. Ownership at exit: ${pctStr(v.exitOwn, 1)}; exit value needed: ${money(v.exitValueNeeded)}.</p>`;
    root.querySelectorAll(".preset").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === state.preset)));
    root.querySelector("#stake").innerHTML = stakeChart(r, v, s);
  };

  bindFields(root, "sz", SIZING_INPUTS, state.sizing, () => { state.preset = "custom"; update(); });
  bindFields(root, "vc", VENTURE_INPUTS, state.venture, update);
  root.querySelectorAll(".preset").forEach((b) => b.addEventListener("click", () => {
    state.preset = b.dataset.preset; state.sizing = { ...PRESETS[b.dataset.preset] };
    renderCalculator(root); root.querySelector(`[data-preset="${state.preset}"]`).focus();
  }));
  root.querySelector("#calc-reset").addEventListener("click", () => {
    state.preset = "base"; state.sizing = { ...PRESETS.base }; state.venture = { ...VENTURE_DEFAULTS };
    renderCalculator(root); root.querySelector("#calc-reset").focus();
  });
  update();
}

// Common-scale chart: beachhead revenue, revenue with expansion, and the ARR needed to return the fund.
function stakeChart(r, v, s) {
  const req = v.arrNeeded, fund = state.venture.fund;
  const finite = isFinite(req) && req > 0;
  const max = Math.max(finite ? req : 0, r.obtainableArr, r.beachheadOnlyArr, 1) * 1.08;
  const P = (x) => `${Math.max(0, Math.min(100, (x / max) * 100))}%`;
  const pos = finite ? (req / max) * 100 : 0;
  const marker = (lbl) => finite ? `<span class="stake-marker" style="left:${pos}%" aria-hidden="true"></span>${lbl ? `<span class="stake-marker-lbl ${pos > 55 ? "flip" : ""}" style="left:${pos}%">Return the fund: ${money(req)}</span>` : ""}` : "";
  const head = s.workflows > 0
    ? `The beachhead alone reaches <strong>${money(r.beachheadOnlyArr)}</strong> of obtainable revenue by ${s.horizon}. Selling ${s.workflows} more money-moving workflow${s.workflows === 1 ? "" : "s"} into the same accounts takes it to <strong>${money(r.obtainableArr)}</strong>`
    : `With no expansion workflows, obtainable revenue by ${s.horizon} is <strong>${money(r.obtainableArr)}</strong>`;
  const tail = finite ? `, which is ${pctStr(r.obtainableArr / req)} of the <strong>${money(req)}</strong> one seed deal needs to return a ${money(fund)} fund.` : ".";
  return `<span class="tag cy">What is at stake</span>
    <p class="stake-head">${head}${tail}</p>
    <div class="stake-chart" role="img" aria-label="Beachhead only ${money(r.beachheadOnlyArr)}; with expansion ${money(r.obtainableArr)}${finite ? `; ARR needed to return the fund ${money(req)}` : ""}">
      <div class="stake-row"><span class="lbl">Beachhead only<span class="v">${money(r.beachheadOnlyArr)}</span></span><span class="stake-track"><span class="stake-bar" style="width:${P(r.beachheadOnlyArr)}"></span>${marker(true)}</span></div>
      <div class="stake-row"><span class="lbl">With expansion<span class="v">${money(r.obtainableArr)}</span></span><span class="stake-track"><span class="stake-bar exp" style="width:${P(r.obtainableArr)}"></span>${marker(false)}</span></div>
      <div class="stake-row"><span></span><span class="stake-axis" aria-hidden="true"><span>$0</span><span>${money(max)}</span></span></div>
    </div>
    <p class="small">Common scale. Obtainable annual revenue for one startup in the horizon year. The assumptions that drive both bars are directly below.</p>`;
}

export function scenarioTable() {
  const v = requiredArr(VENTURE_DEFAULTS);
  const rows = ["bear", "base", "bull"].map((k) => {
    const p = PRESETS[k]; const r = sizing(p);
    return `<tr><th scope="row">${p.label}</th><td class="num">${p.fit}%</td><td class="num">${p.adoption}%</td><td class="num">${money(p.acv)}</td><td class="num">${p.workflows}</td><td class="num">${p.share}%</td><td class="num">${num(r.adopters)}</td><td class="num">${money(r.totalSpend)}</td><td class="num hl-cy">${money(r.obtainableArr)}</td><td class="num">${pctStr(r.obtainableArr / v.arrNeeded)}</td></tr>`;
  }).join("");
  return `<div class="table-wrap" role="region" aria-label="Scenario results" tabindex="0"><table class="data">
    <caption>Bear, base and bull at default venture inputs (required ARR ${money(v.arrNeeded)}). Accounts: 21,041 in all cases.</caption>
    <thead><tr><th scope="col">Case</th><th scope="col" class="num">Fit</th><th scope="col" class="num">Adoption</th><th scope="col" class="num">ACV</th><th scope="col" class="num">Extra workflows</th><th scope="col" class="num">Share</th><th scope="col" class="num">Adopting accounts</th><th scope="col" class="num">Total eligible spend</th><th scope="col" class="num">Obtainable ARR</th><th scope="col" class="num">Share of required ARR</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

export function sensitivityTable() {
  const base = PRESETS.base; const b0 = sizing(base).obtainableArr;
  const keys = [["fit", "Fit"], ["adoption", "Adoption"], ["acv", "ACV"], ["share", "Share won"], ["uplift", "Uplift per workflow"], ["overlap", "Overlap discount"]];
  const row = (label, lo, hi) => `<tr><th scope="row">${label}</th><td class="num">${money(lo)}</td><td class="num">${money(b0)}</td><td class="num">${money(hi)}</td><td class="num">${pctStr((hi - lo) / b0)}</td></tr>`;
  const rows = keys.map(([k, label]) => row(label,
    sizing({ ...base, [k]: base[k] * 0.8 }).obtainableArr,
    sizing({ ...base, [k]: Math.min(k === "acv" ? Infinity : 100, base[k] * 1.2) }).obtainableArr));
  rows.push(row("Extra workflows (±1)", sizing({ ...base, workflows: base.workflows - 1 }).obtainableArr, sizing({ ...base, workflows: base.workflows + 1 }).obtainableArr));
  return `<div class="table-wrap" role="region" aria-label="Sensitivity of base-case revenue" tabindex="0"><table class="data compact">
    <caption>Base-case obtainable ARR when one input moves 20% down or up (others held at base).</caption>
    <thead><tr><th scope="col">Input</th><th scope="col" class="num">−20%</th><th scope="col" class="num">Base</th><th scope="col" class="num">+20%</th><th scope="col" class="num">Swing ÷ base</th></tr></thead>
    <tbody>${rows.join("")}</tbody></table></div>`;
}

/* ---------- Thesis stress test ---------- */

export function renderStress(root) {
  root.innerHTML = `
  <div class="tool" id="stress">
    <div class="tool-head"><h3 id="stress-title">Thesis stress test</h3>
      <button type="button" class="btn" id="stress-reset">Reset</button></div>
    <div class="tool-grid">
      <form class="inputs" id="stress-form" aria-labelledby="stress-title" novalidate>
        <p class="small">The levers act on the base and bull presets above. The call comes from four written rules, shown beside; there is no confidence score.</p>
        ${STRESS_INPUTS.map((s) => `
          <div class="field">
            <label for="st-${s.key}"><span class="field-label">${esc(s.label)}</span></label>
            <div class="slider-row">
              <input type="range" id="st-${s.key}-range" min="${s.min}" max="${s.max}" step="${s.step}" value="${state.stress[s.key]}" aria-label="${esc(s.label)} slider" aria-describedby="st-${s.key}-note">
              <div class="field-input"><input id="st-${s.key}" type="number" min="${s.min}" max="${s.max}" step="${s.step}" value="${state.stress[s.key]}" aria-describedby="st-${s.key}-note st-${s.key}-err"><span class="unit">${esc(s.unit)}</span></div>
            </div>
            <p class="field-note" id="st-${s.key}-note">${esc(s.note)}</p>
            <p class="field-err" id="st-${s.key}-err" role="alert"></p>
          </div>`).join("")}
      </form>
      <div class="outputs" id="stress-out" aria-live="polite"></div>
    </div>
  </div>`;

  const update = () => {
    const req = requiredArr(VENTURE_DEFAULTS).arrNeeded;
    const baseS = applyStress(PRESETS.base, state.stress);
    const bullS = applyStress(PRESETS.bull, state.stress);
    const b = sizing(baseS); const u = sizing(bullS);
    const d = decide({ baseArr: b.obtainableArr, bullArr: u.obtainableArr, required: req, bundling: state.stress.bundling });
    root.querySelector("#stress-out").innerHTML = `
      <div class="verdict">${callBadge(d.call)}<p>Rule <strong>${d.rule}</strong> decides.</p></div>
      <dl class="results">
        ${res("Base obtainable ARR", money(b.obtainableArr))}
        ${res("Bull obtainable ARR", money(u.obtainableArr))}
        ${res("Required ARR (default venture math)", money(req))}
        ${res("Base ÷ required", pctStr(d.baseRatio))}
        ${res("Bull ÷ required", pctStr(d.bullRatio))}
        ${res("Effective base adoption", baseS.adoption.toFixed(1) + "%")}
      </dl>
      <div><span class="tag">Decision rules, in order</span></div>
      <ol class="rules">${DECISION_RULES.map((r) => `<li class="${r.id === d.rule ? "fired" : ""}"><strong>${r.id}.</strong> ${esc(r.text)}${r.id === d.rule ? ` <span class="fired-tag">← fires</span>` : ""}</li>`).join("")}</ol>
      <p class="small">Bundling removes adopting accounts (adoption × (1 − bundling)). Price scales beachhead and expansion ACV together. Adoption is capped at 100%.</p>`;
  };

  STRESS_INPUTS.forEach((s) => {
    const n = root.querySelector(`#st-${s.key}`); const r = root.querySelector(`#st-${s.key}-range`);
    const err = root.querySelector(`#st-${s.key}-err`);
    n.addEventListener("input", () => {
      const v = readNumber(n, s);
      if (v.ok) { state.stress[s.key] = v.value; r.value = v.value; n.removeAttribute("aria-invalid"); err.textContent = ""; }
      else { n.setAttribute("aria-invalid", "true"); err.textContent = `${v.msg} Using ${state.stress[s.key]}.`; }
      update();
    });
    r.addEventListener("input", () => { state.stress[s.key] = Number(r.value); n.value = r.value; n.removeAttribute("aria-invalid"); err.textContent = ""; update(); });
  });
  root.querySelector("#stress-reset").addEventListener("click", () => { state.stress = { ...STRESS_DEFAULTS }; renderStress(root); root.querySelector("#stress-reset").focus(); });
  update();
}

/* ---------- Where does the bottleneck move? ---------- */

export function renderBottleneck(root, page = "model") {
  const B = BOTTLENECK_INPUTS;
  const core = B.slice(0, 5); const econ = B.slice(5);
  const kicker = page === "workflow" ? "Shared with the market model · per week" : "Shared with the workflow page · per week";
  root.innerHTML = `
  <div class="tool" id="bn-${page}">
    <div class="tool-head"><div><span class="tag">${kicker}</span><h3 id="bn-title-${page}">Where does the bottleneck move?</h3></div></div>
    <div class="preset-row" role="group" aria-label="Volume scenario">
      <button type="button" class="btn preset bn-scale" data-scale="1" aria-pressed="${state.scale === 1}">Today's volume</button>
      <button type="button" class="btn preset bn-scale" data-scale="10" aria-pressed="${state.scale === 10}">10× volume (thought experiment)</button>
      <button type="button" class="btn btn-text bn-reset">Reset assumptions</button>
    </div>
    <p class="small">All inputs are per week. Defaults are illustrative, not measured. The 10× button multiplies request volume only; reviewer hours stay fixed.</p>
    <div class="tool-grid">
      <form class="inputs" aria-labelledby="bn-title-${page}" novalidate>
        ${core.map((s) => field(`bn${page}`, s, state.bottleneck[s.key], page)).join("")}
        <details class="disclosure"><summary>Loss and labor assumptions (annualized)</summary>
          ${econ.map((s) => field(`bn${page}`, s, state.bottleneck[s.key], page)).join("")}
        </details>
      </form>
      <div class="outputs" aria-live="polite" id="bn-out-${page}"></div>
    </div>
  </div>`;

  const update = () => {
    const b = state.bottleneck; const r = bottleneck(b, state.scale);
    const reading = bottleneckReading(r, b);
    const max = Math.max(r.hoursRequired, b.reviewerHours, 1) * 1.08;
    const P = (x) => `${Math.max(0, Math.min(100, (x / max) * 100))}%`;
    const bar = (v, label) => `<div class="bar"><div class="bar-head"><span>${label}</span><span class="v">${num(v, 1)} h</span></div>
      <div class="bar-track"><span class="bar-in" style="width:${P(Math.min(v, b.reviewerHours))}"></span><span class="bar-over" style="left:${P(Math.min(v, b.reviewerHours))};width:${P(Math.max(0, v - b.reviewerHours))}"></span><span class="bar-cap" style="left:${P(b.reviewerHours)}" aria-hidden="true"></span></div></div>`;
    const catchErr = b.catchAfter < b.catchBefore ? `<p class="notice">The new control's catch rate is below the current one; avoided losses are set to zero.</p>` : "";
    const tone = reading.tone === "strong" ? "reading-strong" : reading.tone === "weak" ? "reading-weak" : "";
    root.querySelector(`#bn-out-${page}`).innerHTML = `
      <div class="bars" role="img" aria-label="Review hours required ${num(r.hoursRequired, 1)} before and ${num(r.hoursAfter, 1)} after software, against reviewer capacity of ${num(b.reviewerHours)} hours per week">
        ${bar(r.hoursRequired, "Review hours needed")}
        ${bar(r.hoursAfter, "After software")}
        <div class="bar-key"><span><i></i>Within capacity</span><span><i class="am"></i>Above capacity</span><span><i class="cap"></i>Reviewer capacity: ${num(b.reviewerHours)} h per week</span></div>
      </div>
      <dl class="results">
        ${res("Requests per week", num(r.volume))}
        ${res("Exceptions per week", num(r.exceptions, 1))}
        ${res("Human review hours required", num(r.hoursRequired, 1))}
        ${res("Hours above capacity", `<span class="${r.hoursOver > 0 ? "v-am" : ""}">${num(r.hoursOver, 1)}</span>`)}
        ${res("Hours required after software", num(r.hoursAfter, 1))}
        ${res("Remaining capacity after software", r.remainingCapacity >= 0 ? `<span class="v-cy">${num(r.remainingCapacity, 1)} h spare</span>` : `<span class="v-am">${num(-r.remainingCapacity, 1)} h short</span>`)}
      </dl>
      <div class="reading ${tone}"><span class="tag">Investment implication</span><p>${esc(reading.text)}</p></div>
      <div><span class="tag">Arithmetic</span></div>
      <ol class="formulas">
        <li>Exceptions = ${num(r.volume)} requests × ${b.exceptionRate}% = ${num(r.exceptions, 1)} per week</li>
        <li>Review hours = ${num(r.exceptions, 1)} × ${b.minutes} min ÷ 60 = ${num(r.hoursRequired, 1)} h per week</li>
        <li>Above capacity = max(0, ${num(r.hoursRequired, 1)} − ${num(b.reviewerHours)}) = ${num(r.hoursOver, 1)} h</li>
        <li>After software = ${num(r.hoursRequired, 1)} × (1 − ${b.softwareShare}%) = ${num(r.hoursAfter, 1)} h; remaining capacity = ${num(b.reviewerHours)} − ${num(r.hoursAfter, 1)} = ${num(r.remainingCapacity, 1)} h</li>
      </ol>
      <h4>Kept apart on purpose: labor versus avoided losses (per year)</h4>
      ${catchErr}
      <div class="econ">
        <div><span class="tag">Labor value of hours removed</span><span class="big">${money(r.laborSavingsYear)}</span>
          <p>Of which cash savings on the current team: <strong>${money(r.cashLaborSavingsYear)}</strong></p>
          <p class="formula-line">Labor value = ${num(r.hoursSaved, 1)} h × 52 × ${money(b.loadedRate, { full: true })} = ${money(r.laborSavingsYear)}. When reviewers are over capacity, removed hours avoid hiring or delay rather than cutting today's payroll, so cash savings can be zero.</p></div>
        <div class="am"><span class="tag am">Avoided losses</span><span class="big">${money(r.avoidedLossYear)}</span>
          <p>Extra attempts stopped: <strong>${num(r.extraCaught, 1)} of ${num(r.attemptsYear, 0)}</strong></p>
          <p class="formula-line">Avoided losses = ${num(r.attemptsYear, 0)} attempts × (${b.catchAfter}% − ${b.catchBefore}%) × ${money(b.avgLoss)} × (1 − ${b.recovery}% recovered) = ${money(r.avoidedLossYear)}</p></div>
      </div>`;
  };

  bindFields(root, `bn${page}`, B, state.bottleneck, update);
  root.querySelectorAll(".bn-scale").forEach((btn) => btn.addEventListener("click", () => {
    state.scale = Number(btn.dataset.scale);
    root.querySelectorAll(".bn-scale").forEach((x) => x.setAttribute("aria-pressed", String(x === btn)));
    update();
  }));
  root.querySelector(".bn-reset").addEventListener("click", () => {
    state.bottleneck = { ...BOTTLENECK_DEFAULTS }; state.scale = 1; renderBottleneck(root, page); root.querySelector(".bn-reset").focus();
  });
  update();
}

/* ---------- Evaluation numerical example ---------- */

export function evalExampleHtml() {
  const e = evalExample();
  return `
  <div class="sec">
    <h2>A small numerical example (illustrative)</h2>
    <p>An AP agent extracts bank details for <strong>10,000</strong> supplier changes a year at <strong>99.5%</strong> accuracy.</p>
    <div class="ex-stats">
      <div><span class="big am">${num(e.errors)}</span><p>wrong bank accounts a year</p></div>
      <div><span class="big am">${money(e.errorCost)}</span><p>cost of errors at a $50K average payment, 60% never recovered (illustrative)</p></div>
      <div><span class="big cy">${money(e.laborValue)}</span><p>labor saved: 20 minutes per change at $65 an hour</p></div>
      <div><span class="big">${pctStr(e.precision)}</span><p>of fraud flags that are real at a 0.5% base rate</p></div>
    </div>
    <p>The agent saves about ${money(e.laborValue)} and loses about ${money(e.errorCost)}. High average accuracy can still be commercially unacceptable, because the cost of one error is far larger than the value of one success.</p>
    <p><strong>Compounding steps.</strong> If each of 5 steps is 99% reliable, the whole action is right ${pctStr(e.endToEnd, 1)} of the time.</p>
    <p><strong>Rare failures.</strong> If 0.5% of requests are fraud (${num(e.positives)} a year) and a detector catches 99% of them with 98% specificity, it raises ${num(e.truePos, 1)} true alarms and ${num(e.falsePos)} false ones. Only ${pctStr(e.precision)} of flags are real, so reviewers learn to ignore them unless each flag carries evidence.</p>
  </div>`;
}
