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

function setFields(root, prefix, specs, values) {
  specs.forEach((spec) => {
    const el = root.querySelector(`#${prefix}-${spec.key}`);
    if (el) { el.value = values[spec.key]; el.removeAttribute("aria-invalid"); }
    const err = root.querySelector(`#${prefix}-${spec.key}-err`);
    if (err) err.textContent = "";
  });
}

/* ---------- Market-sizing calculator ---------- */

export function renderCalculator(root) {
  const page = "model";
  root.innerHTML = `
  <div class="tool" id="calc">
    <div class="tool-head">
      <h3 id="calc-title">Market-sizing calculator: AP supplier-change beachhead, US</h3>
      <div class="preset-row" role="group" aria-label="Scenario presets">
        ${["bear", "base", "bull"].map((k) => `<button type="button" class="btn preset" data-preset="${k}" aria-pressed="${state.preset === k}">${PRESETS[k].label}</button>`).join("")}
        <button type="button" class="btn btn-ghost" id="calc-reset">Reset to base</button>
      </div>
    </div>
    <p class="legend"><span class="basis basis-sourced">Sourced</span> input comes from a cited source. <span class="basis basis-assumed">Assumption</span> is mine and needs validation. Customer unit: one US enterprise with 500+ employees and a centralized AP function.</p>
    <div class="tool-grid">
      <form class="inputs" id="calc-form" aria-labelledby="calc-title" novalidate>
        ${SIZING_INPUTS.map((s) => field("sz", s, state.sizing[s.key], page)).join("")}
      </form>
      <div class="outputs" aria-live="polite" id="calc-out"></div>
    </div>
    <details class="disclosure">
      <summary>Venture return math: what ARR does one seed deal need?</summary>
      <form class="inputs inputs-compact" id="vc-form" novalidate>
        ${VENTURE_INPUTS.map((s) => field("vc", s, state.venture[s.key], page)).join("")}
      </form>
      <div id="vc-out" aria-live="polite"></div>
    </details>
  </div>`;

  const update = () => {
    const r = sizing(state.sizing);
    const v = requiredArr(state.venture);
    const s = state.sizing;
    const zero = r.adopters === 0;
    root.querySelector("#calc-out").innerHTML = `
      ${zero ? `<p class="notice">No adopting accounts with these inputs, so every result is zero. Raise accounts, fit or adoption above zero.</p>` : ""}
      <dl class="results">
        <div><dt>Eligible accounts</dt><dd>${num(r.eligible)}</dd></div>
        <div><dt>Adopting accounts by ${num(s.horizon)}</dt><dd>${num(r.adopters)}</dd></div>
        <div><dt>Effective ACV with expansion</dt><dd>${money(r.effectiveAcv)}</dd></div>
        <div class="hl"><dt>Total eligible annual spend</dt><dd>${money(r.totalSpend)}</dd></div>
        <div class="hl2"><dt>Obtainable annual revenue (one startup)</dt><dd>${money(r.obtainableArr)}</dd></div>
        <div><dt>Customers</dt><dd>${num(r.customers)}</dd></div>
        <div><dt>Of which beachhead only</dt><dd>${money(r.beachheadOnlyArr)}</dd></div>
        <div><dt>ARR one deal needs to return the fund</dt><dd>${money(v.arrNeeded)}</dd></div>
      </dl>
      <div class="ratio" aria-label="Obtainable revenue as a share of required ARR">
        <div class="ratio-bar"><span style="width:${Math.min(100, (r.obtainableArr / v.arrNeeded) * 100)}%"></span></div>
        <p>${isFinite(v.arrNeeded) ? `Obtainable revenue is <strong>${pctStr(r.obtainableArr / v.arrNeeded)}</strong> of the ARR needed to return the fund.` : "Required ARR cannot be computed with these venture inputs."}</p>
      </div>
      <h4>Formulas, with your numbers</h4>
      <ol class="formulas">
        <li>Eligible accounts = accounts × fit = ${num(s.accounts)} × ${s.fit}% = <strong>${num(r.eligible)}</strong></li>
        <li>Adopting accounts = eligible × adoption = ${num(r.eligible)} × ${s.adoption}% = <strong>${num(r.adopters)}</strong></li>
        <li>Expansion factor = 1 + workflows × uplift × (1 − overlap) = 1 + ${s.workflows} × ${s.uplift}% × (1 − ${s.overlap}%) = <strong>${r.expansionFactor.toFixed(2)}</strong></li>
        <li>Effective ACV = ACV × expansion factor = ${money(s.acv, { full: true })} × ${r.expansionFactor.toFixed(2)} = <strong>${money(r.effectiveAcv)}</strong></li>
        <li>Total eligible annual spend = adopting accounts × effective ACV = <strong>${money(r.totalSpend)}</strong></li>
        <li>Obtainable revenue = total eligible spend × share = ${money(r.totalSpend)} × ${s.share}% = <strong>${money(r.obtainableArr)}</strong></li>
      </ol>
      <p class="small">Adjacent workflows are counted only as ACV inside the same accounts, discounted for shared budget. No second market is added, so customers are never counted twice.</p>`;
    root.querySelector("#vc-out").innerHTML = `<p class="formula-line">Required ARR = fund × target ÷ (entry ownership × (1 − dilution)) ÷ exit multiple = ${money(state.venture.fund)} × ${state.venture.target} ÷ (${state.venture.entryOwn}% × (1 − ${state.venture.dilution}%)) ÷ ${state.venture.multiple}× = <strong>${money(v.arrNeeded)}</strong>. Ownership at exit: ${pctStr(v.exitOwn, 1)}; exit value needed: ${money(v.exitValueNeeded)}.</p>`;
    root.querySelectorAll(".preset").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === state.preset)));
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

export function scenarioTable() {
  const v = requiredArr(VENTURE_DEFAULTS);
  const rows = ["bear", "base", "bull"].map((k) => {
    const p = PRESETS[k]; const r = sizing(p);
    return `<tr><th scope="row">${p.label}</th><td>${p.fit}%</td><td>${p.adoption}%</td><td>${money(p.acv)}</td><td>${p.workflows}</td><td>${p.share}%</td><td>${num(r.adopters)}</td><td>${money(r.totalSpend)}</td><td><strong>${money(r.obtainableArr)}</strong></td><td>${pctStr(r.obtainableArr / v.arrNeeded)}</td></tr>`;
  }).join("");
  return `<div class="table-wrap" role="region" aria-label="Scenario results" tabindex="0"><table class="data">
    <caption>Bear, base and bull at default venture inputs (required ARR ${money(v.arrNeeded)}). Accounts: 21,041 in all cases.</caption>
    <thead><tr><th scope="col">Case</th><th scope="col">Fit</th><th scope="col">Adoption</th><th scope="col">ACV</th><th scope="col">Extra workflows</th><th scope="col">Share</th><th scope="col">Adopting accounts</th><th scope="col">Total eligible spend</th><th scope="col">Obtainable ARR</th><th scope="col">Share of required ARR</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

export function sensitivityTable() {
  const base = PRESETS.base; const b0 = sizing(base).obtainableArr;
  const keys = [["fit", "Fit"], ["adoption", "Adoption"], ["acv", "ACV"], ["share", "Share won"], ["uplift", "Uplift per workflow"], ["overlap", "Overlap discount"]];
  const rows = keys.map(([k, label]) => {
    const lo = sizing({ ...base, [k]: base[k] * 0.8 }).obtainableArr;
    const hi = sizing({ ...base, [k]: Math.min(k === "acv" ? Infinity : 100, base[k] * 1.2) }).obtainableArr;
    return `<tr><th scope="row">${label}</th><td>${money(lo)}</td><td>${money(b0)}</td><td>${money(hi)}</td><td>${pctStr((hi - lo) / b0)}</td></tr>`;
  });
  const wLo = sizing({ ...base, workflows: base.workflows - 1 }).obtainableArr;
  const wHi = sizing({ ...base, workflows: base.workflows + 1 }).obtainableArr;
  rows.push(`<tr><th scope="row">Extra workflows (±1)</th><td>${money(wLo)}</td><td>${money(b0)}</td><td>${money(wHi)}</td><td>${pctStr((wHi - wLo) / b0)}</td></tr>`);
  return `<div class="table-wrap" role="region" aria-label="Sensitivity of base-case revenue" tabindex="0"><table class="data">
    <caption>Base-case obtainable ARR when one input moves 20% down or up (others held at base).</caption>
    <thead><tr><th scope="col">Input</th><th scope="col">−20%</th><th scope="col">Base</th><th scope="col">+20%</th><th scope="col">Swing ÷ base</th></tr></thead>
    <tbody>${rows.join("")}</tbody></table></div>`;
}

/* ---------- Thesis stress test ---------- */

export function renderStress(root) {
  root.innerHTML = `
  <div class="tool" id="stress">
    <div class="tool-head"><h3 id="stress-title">Thesis stress test</h3>
      <button type="button" class="btn btn-ghost" id="stress-reset">Reset</button></div>
    <p class="small">The levers act on the base and bull presets above. The call comes from four written rules, shown below; there is no confidence score.</p>
    <div class="tool-grid">
      <form class="inputs" id="stress-form" aria-labelledby="stress-title" novalidate>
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
        <div><dt>Base obtainable ARR</dt><dd>${money(b.obtainableArr)}</dd></div>
        <div><dt>Bull obtainable ARR</dt><dd>${money(u.obtainableArr)}</dd></div>
        <div><dt>Required ARR (default venture math)</dt><dd>${money(req)}</dd></div>
        <div><dt>Base ÷ required</dt><dd>${pctStr(d.baseRatio)}</dd></div>
        <div><dt>Bull ÷ required</dt><dd>${pctStr(d.bullRatio)}</dd></div>
        <div><dt>Effective base adoption</dt><dd>${baseS.adoption.toFixed(1)}%</dd></div>
      </dl>
      <h4>Decision rules, in order</h4>
      <ol class="rules">${DECISION_RULES.map((r) => `<li class="${r.id === d.rule ? "fired" : ""}"><strong>${r.id}.</strong> ${esc(r.text)}${r.id === d.rule ? ` <span class="fired-tag">fires</span>` : ""}</li>`).join("")}</ol>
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
  root.innerHTML = `
  <div class="tool" id="bn-${page}">
    <div class="tool-head"><h3 id="bn-title-${page}">Where does the bottleneck move?</h3>
      <div class="preset-row" role="group" aria-label="Volume scenario">
        <button type="button" class="btn preset bn-scale" data-scale="1" aria-pressed="${state.scale === 1}">Today's volume</button>
        <button type="button" class="btn preset bn-scale" data-scale="10" aria-pressed="${state.scale === 10}">10× volume (thought experiment)</button>
        <button type="button" class="btn btn-ghost bn-reset">Reset</button>
      </div></div>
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
    const max = Math.max(r.hoursRequired, b.reviewerHours, 1);
    const bar = (v, cls, label) => `<div class="hbar"><span class="hbar-label">${label}</span><span class="hbar-track"><span class="hbar-fill ${cls}" style="width:${(v / max) * 100}%"></span><span class="hbar-cap" style="left:${(b.reviewerHours / max) * 100}%" aria-hidden="true"></span></span><span class="hbar-val">${num(v, 1)} h</span></div>`;
    const catchErr = b.catchAfter < b.catchBefore ? `<p class="notice">The new control's catch rate is below the current one; avoided losses are set to zero.</p>` : "";
    root.querySelector(`#bn-out-${page}`).innerHTML = `
      <div class="bars" role="img" aria-label="Review hours required before and after software, against reviewer capacity of ${num(b.reviewerHours)} hours per week">
        ${bar(r.hoursRequired, "fill-before", "Review hours needed")}
        ${bar(r.hoursAfter, "fill-after", "After software")}
        <p class="cap-legend"><span class="cap-swatch" aria-hidden="true"></span> Reviewer capacity: ${num(b.reviewerHours)} h per week</p>
      </div>
      <dl class="results">
        <div><dt>Requests per week</dt><dd>${num(r.volume)}</dd></div>
        <div><dt>Exceptions per week</dt><dd>${num(r.exceptions, 1)}</dd></div>
        <div class="hl"><dt>Human review hours required</dt><dd>${num(r.hoursRequired, 1)}</dd></div>
        <div><dt>Hours above capacity</dt><dd>${num(r.hoursOver, 1)}</dd></div>
        <div><dt>Hours required after software</dt><dd>${num(r.hoursAfter, 1)}</dd></div>
        <div class="hl2"><dt>Remaining capacity after software</dt><dd>${r.remainingCapacity >= 0 ? num(r.remainingCapacity, 1) + " h spare" : num(-r.remainingCapacity, 1) + " h short"}</dd></div>
      </dl>
      <p class="reading reading-${reading.tone}"><strong>Investment implication.</strong> ${esc(reading.text)}</p>
      <h4>Arithmetic</h4>
      <ol class="formulas">
        <li>Exceptions = ${num(r.volume)} requests × ${b.exceptionRate}% = ${num(r.exceptions, 1)} per week</li>
        <li>Review hours = ${num(r.exceptions, 1)} × ${b.minutes} min ÷ 60 = ${num(r.hoursRequired, 1)} h per week</li>
        <li>Above capacity = max(0, ${num(r.hoursRequired, 1)} − ${num(b.reviewerHours)}) = ${num(r.hoursOver, 1)} h</li>
        <li>After software = ${num(r.hoursRequired, 1)} × (1 − ${b.softwareShare}%) = ${num(r.hoursAfter, 1)} h; remaining capacity = ${num(b.reviewerHours)} − ${num(r.hoursAfter, 1)} = ${num(r.remainingCapacity, 1)} h</li>
      </ol>
      <h4>Kept apart on purpose: labor versus avoided losses (per year)</h4>
      ${catchErr}
      <dl class="results two">
        <div><dt>Labor value of hours removed</dt><dd>${money(r.laborSavingsYear)}</dd></div>
        <div><dt>Of which cash savings on the current team</dt><dd>${money(r.cashLaborSavingsYear)}</dd></div>
        <div class="hl"><dt>Avoided losses</dt><dd>${money(r.avoidedLossYear)}</dd></div>
        <div><dt>Extra attempts stopped</dt><dd>${num(r.extraCaught, 1)} of ${num(r.attemptsYear, 0)}</dd></div>
      </dl>
      <ol class="formulas">
        <li>Labor value = ${num(r.hoursSaved, 1)} h × 52 × ${money(b.loadedRate, { full: true })} = ${money(r.laborSavingsYear)}. When reviewers are over capacity, removed hours avoid hiring or delay rather than cutting today's payroll, so cash savings can be zero.</li>
        <li>Avoided losses = ${num(r.attemptsYear, 0)} attempts × (${b.catchAfter}% − ${b.catchBefore}%) × ${money(b.avgLoss)} × (1 − ${b.recovery}% recovered) = ${money(r.avoidedLossYear)}</li>
      </ol>`;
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
  <div class="example">
    <h3>A small numerical example (illustrative)</h3>
    <p>An AP agent extracts bank details for <strong>10,000</strong> supplier changes a year at <strong>99.5%</strong> accuracy.</p>
    <ul>
      <li>That is <strong>${num(e.errors)}</strong> wrong bank accounts a year.</li>
      <li>At an illustrative $50K average payment and 60% never recovered, the errors cost <strong>${money(e.errorCost)}</strong>.</li>
      <li>The labor the agent saves (20 minutes per change at $65 an hour) is worth <strong>${money(e.laborValue)}</strong>.</li>
    </ul>
    <p>The agent saves about ${money(e.laborValue)} and loses about ${money(e.errorCost)}. High average accuracy can still be commercially unacceptable, because the cost of one error is far larger than the value of one success.</p>
    <p><strong>Compounding steps.</strong> If each of 5 steps is 99% reliable, the whole action is right ${pctStr(e.endToEnd, 1)} of the time.</p>
    <p><strong>Rare failures.</strong> If 0.5% of requests are fraud (${num(e.positives)} a year) and a detector catches 99% of them with 98% specificity, it raises ${num(e.truePos, 1)} true alarms and ${num(e.falsePos)} false ones. Only ${pctStr(e.precision)} of flags are real, so reviewers learn to ignore them unless each flag carries evidence.</p>
  </div>`;
}
