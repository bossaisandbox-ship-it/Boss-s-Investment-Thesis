// Cross-checks the model against hand-computed formulas. Run: node tools/check-math.mjs
import { sizing, requiredArr, applyStress, decide, bottleneck } from "../js/math.js";
import { PRESETS, VENTURE_DEFAULTS, BOTTLENECK_DEFAULTS } from "../data/model.js";

let fails = 0;
const near = (a, b, label) => {
  const ok = Math.abs(a - b) <= Math.max(1, Math.abs(b) * 1e-9);
  console.log(`${ok ? "PASS" : "FAIL"} ${label}: ${a.toFixed(2)} vs ${b.toFixed(2)}`);
  if (!ok) fails++;
};

// Hand formulas, written independently of js/math.js
for (const k of ["bear", "base", "bull"]) {
  const p = PRESETS[k];
  const adopters = p.accounts * (p.fit / 100) * (p.adoption / 100);
  const acvEff = p.acv * (1 + p.workflows * (p.uplift / 100) * (1 - p.overlap / 100));
  const r = sizing(p);
  near(r.adopters, adopters, `${k} adopting accounts`);
  near(r.totalSpend, adopters * acvEff, `${k} total eligible annual spend`);
  near(r.obtainableArr, adopters * acvEff * (p.share / 100), `${k} obtainable ARR`);
}
const req = requiredArr(VENTURE_DEFAULTS).arrNeeded;
near(req, 100e6 * 1 / (0.15 * 0.5) / 10, "required ARR at default venture inputs");

const call = (s) => decide({ baseArr: sizing(applyStress(PRESETS.base, s)).obtainableArr, bullArr: sizing(applyStress(PRESETS.bull, s)).obtainableArr, required: req, bundling: s.bundling }).call;
const expect = (s, want) => { const got = call(s); const ok = got === want; if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"} stress ${JSON.stringify(s)} -> ${got}`); };
expect({ bundling: 0, adoptionScale: 100, priceScale: 100 }, "Actively source");
expect({ bundling: 20, adoptionScale: 100, priceScale: 100 }, "Monitor");
expect({ bundling: 0, adoptionScale: 50, priceScale: 100 }, "Monitor");
expect({ bundling: 0, adoptionScale: 100, priceScale: 70 }, "Monitor");
expect({ bundling: 70, adoptionScale: 100, priceScale: 100 }, "Pass");

const b = BOTTLENECK_DEFAULTS;
near(bottleneck(b, 1).hoursRequired, b.volume * b.exceptionRate / 100 * b.minutes / 60, "review hours today");
near(bottleneck(b, 10).hoursOver, 10 * b.volume * b.exceptionRate / 100 * b.minutes / 60 - b.reviewerHours, "hours over capacity at 10x");

console.log(fails ? `\n${fails} failures` : "\nAll checks pass");
process.exit(fails ? 1 : 0);
