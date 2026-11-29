// Model assumptions. Every input says whether it is sourced or assumed.
// "sourced" inputs carry a source id; "assumed" inputs carry a validation note.
// Units are stated on every field. Percentages are stored as whole numbers (25 = 25%).

export const SIZING_INPUTS = [
  { key: "accounts", label: "US firms with 500+ employees", unit: "firms", step: 1, min: 0, max: 100000,
    basis: "sourced", source: "S51",
    note: "All industries. The addressable unit is one enterprise with a centralized AP function." },
  { key: "fit", label: "Share running ERP-based AP with a real supplier base", unit: "%", step: 1, min: 0, max: 100,
    basis: "assumed",
    note: "Validate with SAP and Oracle install-base data and Census SUSB by industry. Excludes firms whose AP is outsourced or run on spreadsheets." },
  { key: "adoption", label: "Share that let agents propose supplier-master changes by the horizon year", unit: "%", step: 1, min: 0, max: 100,
    basis: "assumed",
    note: "Anchor only: 40% of $1B+ firms say they scale agents in some function [[S03]], but no more than 10% did so in any single function in 2025 [[S04]]. Validate in diligence interviews." },
  { key: "acv", label: "Annual contract value, beachhead product", unit: "$ per year", step: 1000, min: 0, max: 2000000,
    basis: "assumed",
    note: "No public price exists for this control [[S17]]. Validate with three to five quotes for payee-verification tools." },
  { key: "workflows", label: "Additional money-moving workflows sold into the same account", unit: "workflows", step: 1, min: 0, max: 10,
    basis: "assumed",
    note: "For example payment release, payroll bank changes, customer refunds, treasury transfers. Counted as ACV expansion in existing accounts, never as new customers." },
  { key: "uplift", label: "ACV added per extra workflow, as a share of beachhead ACV", unit: "%", step: 1, min: 0, max: 200,
    basis: "assumed", note: "Validate with pricing tests during design partnerships." },
  { key: "overlap", label: "Overlap discount on extra workflows (shared budget and buyer)", unit: "%", step: 1, min: 0, max: 100,
    basis: "assumed",
    note: "Corrects for the same controller budget paying for adjacent workflows. 0% means no overlap; 100% means extra workflows add nothing." },
  { key: "share", label: "Share of adopting accounts one startup wins by the horizon", unit: "%", step: 1, min: 0, max: 100,
    basis: "assumed", note: "Category leaders rarely exceed 20% of adopters within five years of launch." },
  { key: "horizon", label: "Horizon year", unit: "year", step: 1, min: 2027, max: 2040,
    basis: "assumed", note: "Five years from the research cutoff." }
];

export const PRESETS = {
  bear: { label: "Bear", accounts: 21041, fit: 50, adoption: 10, acv: 35000, workflows: 0, uplift: 0, overlap: 0, share: 3, horizon: 2031 },
  base: { label: "Base", accounts: 21041, fit: 65, adoption: 25, acv: 60000, workflows: 3, uplift: 40, overlap: 25, share: 10, horizon: 2031 },
  bull: { label: "Bull", accounts: 21041, fit: 80, adoption: 40, acv: 100000, workflows: 4, uplift: 45, overlap: 20, share: 20, horizon: 2031 }
};

// Venture return math: what ARR does one seed deal need to return the fund?
export const VENTURE_INPUTS = [
  { key: "fund", label: "Fund size", unit: "$", step: 1000000, min: 1, max: 5000000000, basis: "assumed", note: "Typical seed fund." },
  { key: "target", label: "Return this one deal must deliver", unit: "× fund", step: 0.1, min: 0.1, max: 10, basis: "assumed", note: "1.0 means the deal returns the fund on its own." },
  { key: "entryOwn", label: "Ownership at entry", unit: "%", step: 0.5, min: 0.1, max: 100, basis: "assumed", note: "Seed lead." },
  { key: "dilution", label: "Dilution from entry to exit", unit: "%", step: 1, min: 0, max: 95, basis: "assumed", note: "Series A through exit, including option pool refreshes." },
  { key: "multiple", label: "Exit value ÷ ARR", unit: "×", step: 0.5, min: 0.5, max: 50, basis: "assumed", note: "Enterprise security and finance software range." }
];

export const VENTURE_DEFAULTS = { fund: 100000000, target: 1, entryOwn: 15, dilution: 50, multiple: 10 };

// Stress test levers. Applied on top of the base and bull presets.
export const STRESS_INPUTS = [
  { key: "bundling", label: "Accounts lost to ERP or cloud bundles", unit: "%", step: 5, min: 0, max: 100,
    note: "Share of adopting accounts that take the capability inside SAP, Oracle, AWS, Microsoft or Okta instead of buying a startup." },
  { key: "adoptionScale", label: "Agent adoption versus plan", unit: "% of plan", step: 5, min: 0, max: 300,
    note: "100% keeps preset adoption. 50% models adoption lagging by half." },
  { key: "priceScale", label: "Achievable price versus plan", unit: "% of plan", step: 5, min: 0, max: 300,
    note: "Scales beachhead ACV and expansion ACV together." }
];

export const STRESS_DEFAULTS = { bundling: 0, adoptionScale: 100, priceScale: 100 };

// Decision rules (no confidence score). Evaluated in order.
export const DECISION_RULES = [
  { id: "R1", text: "Pass if bundling takes 70% or more of adopting accounts: the market exists but belongs to platforms." },
  { id: "R2", text: "Pass if the bull case does not reach the ARR needed to return the fund: no upside worth a seed check." },
  { id: "R3", text: "Monitor if bundling takes 50% to 69%, or if the base case reaches less than 25% of required ARR." },
  { id: "R4", text: "Actively source if the bull case clears required ARR and the base case reaches at least 25% of it." }
];

// "Where does the bottleneck move?" Weekly time basis everywhere.
export const BOTTLENECK_INPUTS = [
  { key: "volume", label: "Supplier-change requests", unit: "per week", step: 10, min: 0, max: 1000000, basis: "assumed",
    note: "Illustrative mid-size enterprise. Validate with vendor-master change logs (SAP change documents)." },
  { key: "exceptionRate", label: "Requests that become exceptions", unit: "%", step: 1, min: 0, max: 100, basis: "assumed",
    note: "Exception: anything that cannot clear without a person, such as a name mismatch or a new bank country." },
  { key: "minutes", label: "Average review time per exception", unit: "minutes", step: 1, min: 0, max: 600, basis: "assumed",
    note: "Includes callback to the supplier contact on file. Validate with a time study." },
  { key: "reviewerHours", label: "Reviewer hours available", unit: "hours per week", step: 1, min: 0, max: 100000, basis: "assumed",
    note: "Hours the vendor-master team can spend on exceptions." },
  { key: "softwareShare", label: "Exceptions software can resolve safely", unit: "%", step: 1, min: 0, max: 100, basis: "assumed",
    note: "Resolved against an authoritative record (account-ownership match, known contact confirmed) with no human callback." },
  { key: "loadedRate", label: "Loaded reviewer cost", unit: "$ per hour", step: 1, min: 0, max: 1000, basis: "assumed",
    note: "Salary plus benefits and overhead." },
  { key: "attemptRate", label: "Requests that are fraud attempts", unit: "%", step: 0.1, min: 0, max: 100, basis: "assumed",
    note: "Illustrative. AFP reports 74% of organizations hit by BEC in 2025 [[S07]] but publishes no per-request rate." },
  { key: "avgLoss", label: "Loss per successful attempt", unit: "$", step: 1000, min: 0, max: 100000000, basis: "sourced", source: "S06",
    note: "Reference only: about $123K average per BEC case reported to IC3 in 2025 [[S06]]. Not specific to AP." },
  { key: "catchBefore", label: "Attempts stopped by current controls", unit: "%", step: 1, min: 0, max: 100, basis: "assumed",
    note: "Dual control plus callback procedures." },
  { key: "catchAfter", label: "Attempts stopped with the new control", unit: "%", step: 1, min: 0, max: 100, basis: "assumed",
    note: "Must be at least as high as current controls." },
  { key: "recovery", label: "Share of a loss recovered later", unit: "%", step: 1, min: 0, max: 100, basis: "assumed",
    note: "AFP: only 22% of organizations recovered 75% or more of lost funds in 2024 [[S09]]." }
];

export const BOTTLENECK_DEFAULTS = {
  volume: 200, exceptionRate: 30, minutes: 20, reviewerHours: 25, softwareShare: 50,
  loadedRate: 65, attemptRate: 0.5, avgLoss: 123000, catchBefore: 90, catchAfter: 97, recovery: 30
};
