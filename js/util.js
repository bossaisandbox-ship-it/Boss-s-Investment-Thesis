import { SOURCES } from "../data/sources.js";

export const SOURCE_BY_ID = Object.fromEntries(SOURCES.map((s, i) => [s.id, { ...s, n: i + 1 }]));

let citeCounter = 0;
export function resetCiteCounter() { citeCounter = 0; }

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Turn [[S01]] tokens into numbered, clickable citations. Input may contain trusted HTML from the content files.
export function t(str, page = "x") {
  return String(str ?? "").replace(/\s+(?=\[\[S\d{2}\]\])/g, "").replace(/\[\[(S\d{2})\]\]/g, (_, id) => {
    const s = SOURCE_BY_ID[id];
    if (!s) return `<span class="cite-missing" title="Missing source ${id}">[?]</span>`;
    citeCounter += 1;
    const cid = `c-${page}-${citeCounter}`;
    return `<sup class="cite-wrap"><a class="cite" id="${cid}" href="#/sources/${id}" data-cite="${id}" aria-label="Source ${s.n}: ${esc(s.publisher)}, ${esc(s.title)}">${s.n}</a></sup>`;
  });
}

export function idsIn(obj) {
  const found = new Set();
  JSON.stringify(obj).replace(/\[\[(S\d{2})\]\]/g, (_, id) => { found.add(id); return ""; });
  return [...found];
}

export function money(x, opts = {}) {
  if (!isFinite(x)) return "n/a";
  const a = Math.abs(x);
  const sign = x < 0 ? "−" : "";
  if (a >= 1e9) return `${sign}$${(a / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `${sign}$${(a / 1e6).toFixed(a >= 1e8 ? 0 : 1)}M`;
  if (a >= 1e3 && !opts.full) return `${sign}$${(a / 1e3).toFixed(a >= 1e5 ? 0 : 1)}K`;
  return `${sign}$${Math.round(a).toLocaleString("en-US")}`;
}

export function num(x, d = 0) {
  if (!isFinite(x)) return "n/a";
  return x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}

export function pctStr(x, d = 0) {
  if (!isFinite(x)) return "n/a";
  return `${(x * 100).toFixed(d)}%`;
}

export function callClass(call) {
  return { "Actively source": "b-source", "Monitor": "b-monitor", "Pass": "b-pass", "Context": "b-context" }[call] || "b-context";
}

const CALL_MARK = { "Actively source": "●", "Monitor": "◐", "Pass": "○", "Context": "" };

export function callBadge(call) {
  const m = CALL_MARK[call] ?? "";
  return `<span class="badge ${callClass(call)}">${m ? `<span aria-hidden="true">${m}</span> ` : ""}${esc(call)}</span>`;
}

// Validates a number input against min/max. Returns {ok, value, msg}.
export function readNumber(el, spec) {
  const raw = el.value.trim();
  if (raw === "") return { ok: false, msg: "Enter a number." };
  const v = Number(raw);
  if (!Number.isFinite(v)) return { ok: false, msg: "Enter a number, without symbols or commas." };
  if (spec.min !== undefined && v < spec.min) return { ok: false, msg: `Must be at least ${spec.min.toLocaleString("en-US")}.` };
  if (spec.max !== undefined && v > spec.max) return { ok: false, msg: `Must be at most ${spec.max.toLocaleString("en-US")}.` };
  return { ok: true, value: v };
}

export function basisBadge(spec) {
  if (spec.basis === "sourced") {
    const s = SOURCE_BY_ID[spec.source];
    return `<span class="basis basis-sourced" title="Sourced input">Sourced</span>`;
  }
  return `<span class="basis basis-assumed" title="Assumption to validate">Assumption</span>`;
}

// Renders a labelled number field with unit, basis badge, note and error slot.
export function field(prefix, spec, value, page) {
  const id = `${prefix}-${spec.key}`;
  return `<div class="field ${spec.basis === "sourced" ? "is-sourced" : "is-assumed"}">
    <label for="${id}"><span class="field-label">${esc(spec.label)}</span>${spec.basis ? basisBadge(spec) : ""}</label>
    <div class="field-input"><input id="${id}" name="${spec.key}" type="number" inputmode="decimal" step="${spec.step ?? "any"}" min="${spec.min ?? ""}" max="${spec.max ?? ""}" value="${value}" aria-describedby="${id}-unit ${id}-note ${id}-err"><span class="unit" id="${id}-unit">${esc(spec.unit)}</span></div>
    <p class="field-note" id="${id}-note">${t(spec.note || "", page)}</p>
    <p class="field-err" id="${id}-err" role="alert"></p>
  </div>`;
}
