// Thesis text. Edit freely. [[Sxx]] tokens become clickable citations; keep them next to the claim they support.
// Plain HTML is allowed inside strings. Mark my own conclusions with class="judgment".

export const META = {
  author: "Aitthisak “Boss” Promthanaphat",
  title: "When AI Can Act: The Finance Action Gate",
  cutoff: "November 28, 2026",
  stage: "Seed and Series A",
  lens: "Global landscape, US enterprise go-to-market",
  excludes: "Consumer agents, model-level safety research, defense, crypto payment rails, companies under 500 employees, non-US go-to-market, and growth-stage rounds. Market figures cover US firms only."
};

export const HOME = {
  eyebrow: "Investment thesis · Seed and Series A · Research cutoff November 28, 2026",
  headline: "When AI can act, proof becomes the scarce input.",
  abundance: "Proposed actions. The cost of a GPT-3.5-level model call fell more than 280-fold in about 18 months [[S01]], so an agent can draft a supplier change, a refund or a payment for almost nothing.",
  scarcity: "Verifiable authority: the ability to show, at the speed the workflow needs, that a specific action is correct and authorized against an authoritative record.",
  capture: "I believe value goes to whoever controls the point where execution can be stopped and keeps the evidence of why it was allowed. Today that is the ERP and the payee-verification networks; a startup earns a place only by becoming the cross-system authorization and evidence layer those systems call for agent-initiated actions.",
  evidence: "Strongest evidence: the verification step is already painful, and a commercial category already serves it. 74% of organizations were hit by business email compromise in 2025 [[S07]], BEC losses reported to the FBI reached $3 billion [[S05]], and payee-verification products are already sold into SAP and Coupa through certified listings [[S15]] [[S55]].",
  assumption: "Largest unresolved assumption: that agent-initiated changes create verification demand ERP dual control cannot meet, at a price controllers will pay. No public price exists for this control [[S17]], and I have not measured reviewer minutes per exception in production. In the model, the call flips from source to monitor if platforms bundle the capability for one in five accounts.",
  callShort: "I would actively source startups that <strong>authorize and verify agent-initiated changes to payment-critical data</strong>, starting with supplier bank changes in accounts payable. I would pass on horizontal agent identity, AI application security and observability, which platforms are already bundling.",
  call: "Actively source the finance action gate: authorization, payee verification and outcome-based evaluation for agent-initiated changes to payment-critical data, starting with supplier bank changes. Pass on horizontal agent identity, AI application security and LLM observability at seed. Monitor horizontal runtime governance and AI assurance."
};

export const MEMO = {
  title: "IC memo: the finance action gate",
  decision: "Actively source seed and Series A companies that authorize, verify and evidence agent-initiated changes to payment-critical data, starting with supplier bank-account changes in accounts payable. The call is conditional: it holds in my base case by a thin margin and flips to Monitor if ERP or cloud bundles take one in five accounts.",
  sections: [
    { id: "opportunity", h: "Opportunity",
      body: "ERP and procurement vendors now market agents that work inside accounts payable: SAP's AP Assistant claims to verify and activate supplier bank accounts [[S13]], Oracle ships a Payables Agent [[S14]], and Coupa exposes live spend data to outside agents through MCP [[S54]]. The supplier bank change is where a correct-looking action can move money that is hard to get back. The product I want sits between the agent's proposal and the ERP's execution: it checks the change against authoritative records, maps it to the ERP approval, and records what the agent read and which policy allowed it." },
    { id: "buyer", h: "Buyer and budget",
      body: "The economic buyer is the controller or VP of finance operations. Internal audit and the CISO hold veto; the ERP center of excellence deploys. The budget is the payment-fraud and AP-automation line that funds payee verification today, a category sold through SAP and Coupa listings [[S15]] [[S55]], not a new AI-governance line, which Gartner sizes at only $275M of 2026 spend worldwide [[S45]]." },
    { id: "why-now", h: "Why now",
      body: "<ol><li>Agents are gaining write paths into finance systems [[S13]] [[S54]].</li><li>Fraud pressure is high before agents arrive: BEC caused $3 billion of reported 2025 losses [[S05]] and hit 74% of organizations [[S07]].</li><li>Nacha now requires risk-based fraud monitoring by ACH originators: March 20, 2026 for large originators, mid-2026 for the rest [[S18]] [[S19]].</li><li>Platforms validate the job while commoditizing the horizontal layer: AWS made agent policy GA in March 2026 [[S23]]. That leaves the domain-specific layer open.</li></ol>" },
    { id: "counter", h: "Best counterargument",
      body: "<p>The ERP already solves this. SAP dual control blocks automatic payment runs after a bank-field change until a different user confirms [[S10]] [[S56]], and payee-verification vendors already sell account-ownership checks into SAP, Oracle and Coupa [[S16]] [[S55]]. An agent is just another requester. If so, value goes to SAP and Trustpair, and an AI-native startup is a feature.</p><p class=\"judgment\">Why I still source: dual control proves that a second person clicked, not that the evidence behind the click was sound. SAP's own notes say the block applies to automatic payment runs and cheque printing, not to manual payments [[S11]] [[S12]]. None of these controls records what the agent read, which policy allowed the proposal, or how the outcome turned out. That record, and the outcome labels it produces, is the startup's asset.</p>" },
    { id: "competing", h: "Strongest competing thesis",
      body: "<p>Horizontal evaluation and observability become the control plane for every agent, and the winner is already visible: Braintrust raised at an $800M post-money valuation [[S35]].</p><p class=\"judgment\">I pass at seed. Pricing is public and low (Datadog from $160 a month, LangSmith $39 a seat [[S36]] [[S37]]), open source sets the floor [[S34]], and acquirers are absorbing the category (ClickHouse bought Langfuse; OpenAI is buying Promptfoo [[S33]] [[S31]]). The buyer is an AI platform team that measures quality, not the controller who owns the loss.</p>" },
    { id: "change", h: "What would change my decision",
      body: "<ul><li>SAP or Oracle ships agent-specific authorization and evidence for sensitive vendor fields as a standard feature before any startup reaches $5M ARR.</li><li>Design-partner logs show exceptions below 5% of requests and under 5 minutes each, even at higher volume: no bottleneck.</li><li>Controllers will not pay more than $25K a year for the control.</li><li>External auditors refuse to rely on third-party evidence for SOX testing of agent-initiated changes.</li></ul>" },
    { id: "founder", h: "Why me",
      body: "At Invora, a Thai KYB compliance startup I co-founded, I worked on a product that combined deterministic ownership calculations with an LLM-assisted sanctions workflow. That experience is why I care how an enterprise decides whether an AI-assisted action is correct, authorized and auditable." }
  ],
  segments: [
    { seg: "Finance action gate (runtime authorization + payee verification + outcome evaluation)", call: "Actively source", why: "Scarcity sits here; ERP controls stop short of agent evidence." },
    { seg: "Horizontal runtime governance", call: "Monitor", why: "AWS AgentCore Policy GA [[S23]]; neutral startups still unproven [[S39]] [[S41]]." },
    { seg: "AI assurance, certification and liability", call: "Monitor", why: "Funded leader (AIUC) [[S43]]; finance-specific auditor acceptance not yet shown." },
    { seg: "Agent identity and access", call: "Pass", why: "Okta, Microsoft and Palo Alto Networks bundle it [[S27]] [[S25]] [[S29]]." },
    { seg: "AI application security", call: "Pass", why: "Consolidating into platforms [[S30]] [[S31]]; leaders priced at growth stage [[S38]]." },
    { seg: "Horizontal evaluation and observability", call: "Pass", why: "Public low prices, open source, acquirers active [[S36]] [[S33]]." }
  ],
  sentence: "I would actively source companies that <strong>sit where an agent's proposed change to payment-critical data is executed or stopped, verify it against authoritative records, and leave evidence an auditor accepts</strong>, because <strong>that is where verification is scarce and where ERP-native dual control stops short of cross-system, agent-specific evidence</strong>. I would change my view if <strong>SAP or Oracle ship that evidence as a standard feature, or if design-partner data shows extraction errors, not authority, drive the losses</strong>."
};

export const LENS = {
  intro: "I start with a simple belief: every economic era has a defining abundance and a defining scarcity. When something becomes cheap and widely available, I ask what becomes harder to obtain as a result. As an investor, I look for the business that can relieve that constraint and keep enough of the value it creates.",
  abundance: {
    h: "The abundance: proposed actions",
    body: "<p>The unit becoming cheaper is the cost of a proposed action. Model prices collapsed: a GPT-3.5-level query fell from $20 to $0.07 per million tokens in about 18 months [[S01]]. Adoption followed in large companies: 40% of respondents at firms with revenue above $1B report scaling AI agents, up from 27% [[S03]], and Gartner expects a third of enterprise software applications to include agentic AI by 2028 [[S53]].</p><p>A falling model price is not a falling workflow cost. About one in five organizations say AI operating costs constrained use [[S03]], and Gartner expects over 40% of agentic projects to be canceled by 2027 for cost, unclear value or weak risk controls [[S02]]. The proposal is cheap; completing the workflow is not.</p>"
  },
  candidates: [
    { pair: "Reviewer attention", test: "If verification were simply labor, more volume would mean more reviewers and the buying case would be labor savings.", evidence: "At today's volumes most AP teams absorb exceptions; the tenfold case is a thought experiment.", verdict: "Partly true. Labor savings alone make a weak buying case (see the bottleneck tool)." },
    { pair: "Access to authoritative records", test: "If the constraint were data, the winner would be whoever holds verified bank-account ownership.", evidence: "Payee-verification networks already sell this data into ERPs [[S15]] [[S16]].", verdict: "Strong. It shapes who captures value, but it is the incumbents' asset, not a startup's." },
    { pair: "Organizational willingness to delegate", test: "If the constraint were trust, adoption would lag regardless of tooling.", evidence: "Only 17% of organizations use AI to fight payments fraud [[S07]]; Gartner cites inadequate risk controls in cancellations [[S02]].", verdict: "Real, but it is a symptom: companies delegate when they can verify and evidence what the agent did." },
    { pair: "Verifiable authority (chosen)", test: "If this is the constraint, the queue moves to the step where someone must prove an action is correct and authorized, and buyers pay to make that proof fast and defensible.", evidence: "Dual control and callback procedures exist because this step is where fraud lands [[S10]] [[S08]].", verdict: "Chosen. It explains the other three and points at a specific control point." }
  ],
  chosen: "<p><strong>Abundance:</strong> proposed actions. <strong>Scarcity:</strong> verifiable authority, the ability to show at workflow speed that an action is correct and authorized against an authoritative record.</p><p class=\"judgment\">The refinement from my starting hypothesis: the scarce input is not reviewer time. It is access to an authoritative answer (does this account belong to this supplier; did an authorized person ask) plus evidence that holds up later. Software can make that faster where the record is reachable by API; it cannot replace it where only a human callback produces the answer.</p>",
  thought: "<p><strong>Thought experiment, not data:</strong> an AP agent processes ten times as many supplier-change requests while the finance team keeps the same reviewers. Extraction is no longer the queue. The queue moves to the exceptions: name mismatches, new bank countries, requests from unverified channels. Software can clear the ones it can check against an authoritative record. The rest still need a callback to a contact on file and an accountable approver. Use the bottleneck tool to see where the hours go.</p>",
  security_vs_eval: "<p><strong>Where evaluation changes the decision:</strong> an agent that misreads a digit in 1 of 200 scanned letters should stay in propose-only mode for scanned inputs, even if its average accuracy looks excellent. Evaluation decides the autonomy level.</p><p><strong>Where authorization prevents the loss even with a perfect model:</strong> an impostor's request read flawlessly is still an impostor's request. Only a runtime rule (email-originated bank changes may be drafted, never committed) and the ERP block stop it. See Case A in the workflow.</p><p class=\"judgment\">Who buys: the controller buys these together as one control on money movement; the AI platform team buys horizontal evaluation separately from vendors it already uses. The startup should sell the combination to finance.</p>",
  money: "<p>Four parties, four roles. The <strong>loss</strong> falls on the paying company (and sometimes its bank). The <strong>scarce resource</strong> (verified account ownership and an accountable approver) sits with payee-verification networks and the customer's own staff. The <strong>budget</strong> sits with the controller. The <strong>enforcement point</strong>, the only place execution stops, is the ERP and the bank.</p><p class=\"judgment\">If a startup only flags a suspicious change while the customer makes the call and the ERP blocks payment, it contributes speed and evidence. It can charge for exceptions cleared without a callback and for evidence that cuts audit testing, and the customer renews if those numbers hold. The ERP vendor's case is stronger on distribution and enforcement; the startup's case rests on covering agents and systems the ERP does not see and on owning outcome labels across customers.</p>",
  duration: "<p>If models get more accurate, Case B errors shrink but Case A does not: an impostor's request is still unauthorized. If evaluation tools get cheaper, horizontal testing becomes free, but outcome labels do not. If platforms bundle authorization, the generic allow-or-deny check disappears into AWS, Microsoft and Okta, leaving the business-context check and the evidence record. The asset a startup must control is the combination of rights to use verified outcomes, access to authoritative records, and a seat inside the ERP approval.</p><p class=\"judgment\">Evidence that would persuade me it becomes a bundled feature: SAP, Oracle or Coupa release notes adding agent-specific fields to dual control (agent identity, inputs read, policy version) and including them in the standard license.</p>",
  falsify: [
    { kind: "Would invalidate the scarcity", text: "Time studies from three or more AP teams running agents show exception review under 5% of requests and under 5 minutes each at twice current volume. Verification is not the bottleneck; integration or data access is." },
    { kind: "Would confirm the scarcity but kill the startup", text: "The queue grows, but at least 80% of exceptions still require the same human callback, and only the ERP can block payment. Demand is real; software's resolvable share is too small to price." }
  ]
};

export const EVALUATION = {
  intro: "Evaluation matters to this thesis only where it changes a deployment decision or produces a label that compounds. Below: what each method measures, how it fails, and who pays when it is wrong.",
  methods: [
    { m: "Golden datasets", measures: "Field-level accuracy on curated cases (account number, name, bank country).", fails: "Stale and unrepresentative; misses new fraud patterns; rewards reading, not judging authority.", falsePass: "AI team ships; AP absorbs the loss.", falseBlock: "Slower rollout." },
    { m: "Deterministic checks", measures: "Formats, check digits, policy rules, match to the vendor master.", fails: "Only catches what can be written as a rule; US account numbers have no check digit.", falsePass: "Finance systems owner.", falseBlock: "AP throughput; supplier friction." },
    { m: "Human review", measures: "Judgment on ambiguous or high-value cases.", fails: "Fatigue and rubber-stamping, especially when an agent summary looks clean; expensive.", falsePass: "The approver, who is accountable.", falseBlock: "Delayed supplier payments." },
    { m: "Model-based graders (LLM as judge)", measures: "Scaled scoring of free-text reasoning and summaries.", fails: "Over 80% agreement with humans in chat settings [[S48]], but position, verbosity and self-enhancement biases [[S48]], and position bias varies by judge and task [[S49]]. Needs calibration per workflow.", falsePass: "Whoever trusted the grader without calibration.", falseBlock: "Wasted reviewer time." },
    { m: "Tool-call and trajectory evaluation", measures: "Whether the agent called the right tools with the right arguments in the right order.", fails: "Right path, wrong world state. Single-run scores overstate reliability: τ-bench agents fell below 25% when required to succeed 8 times out of 8 [[S47]].", falsePass: "Platform team.", falseBlock: "Over-constrained agents." },
    { m: "Outcome-based production evaluation", measures: "What actually happened: payment returned, supplier dispute, confirmed fraud, audit exception.", fails: "Delayed (days to weeks), rare, and censored: blocked actions never get an outcome, so the labels are biased toward what was allowed.", falsePass: "Finance.", falseBlock: "Finance (lost discounts, supplier relations)." }
  ],
  hard: [
    { h: "Delayed ground truth", t: "A misdirected payment surfaces when the supplier calls weeks later. Evaluation that stops at deployment never sees it." },
    { h: "Rare, costly failures", t: "Fraud attempts are a small fraction of requests. A detector with excellent sensitivity still produces mostly false alarms at low base rates (see the example)." },
    { h: "Grader calibration", t: "An LLM judge calibrated on chat preferences is not calibrated on bank-change risk. Each workflow needs its own agreement study against expert labels." },
    { h: "Changing workflows", t: "New suppliers, new bank countries, new ERP fields and new fraud scripts shift the distribution. Golden sets decay; outcome labels refresh." }
  ],
  moat: "<p class=\"judgment\"><strong>When labels compound into a moat:</strong> when the startup has contractual rights to use de-identified outcomes across customers, when failures are too rare for one customer to learn from alone, and when each outcome links back to the decision and policy that allowed it. Exception histories then make the next decision cheaper for every customer.</p><p class=\"judgment\"><strong>When customers or platforms keep the advantage:</strong> when contracts forbid pooling, when the ERP holds the payment outcome and does not expose it, or when payee-verification networks already pool account data across their customers [[S16]]. In those cases the startup sells software, not a learning system.</p>"
};

export const MONEY = {
  intro: "Two opportunities, traced from the person who touches the product to the metric that decides renewal.",
  table: [
    { k: "User", sec: "Vendor-master and AP operations staff; the agent itself as the caller", ev: "AI and automation engineers building finance agents" },
    { k: "Economic buyer", sec: "Controller or VP finance operations", ev: "Head of AI platform or finance transformation lead" },
    { k: "Veto holder", sec: "Internal audit (SOX), CISO, ERP owner", ev: "Internal audit; model risk management in banks" },
    { k: "Budget source", sec: "Payment-fraud prevention and AP automation", ev: "AI platform budget; finance transformation program" },
    { k: "Purchase trigger", sec: "First agent allowed to propose vendor-master changes; a BEC incident; an audit finding; Nacha monitoring rules [[S18]]", ev: "A go or no-go decision on raising an agent's autonomy" },
    { k: "Integration burden", sec: "High: ERP connector (SAP, Oracle), agent frameworks, identity provider, payee-verification source", ev: "Medium: traces from agent frameworks plus outcome feeds from the ERP" },
    { k: "Deployment owner", sec: "Finance systems or ERP center of excellence", ev: "AI platform team" },
    { k: "Renewal metric", sec: "Share of agent-proposed changes cleared with evidence auditors accept; exceptions closed without a callback; losses prevented", ev: "Autonomy granted per workflow; how well offline scores predicted production outcomes" }
  ],
  standalone: [
    { h: "Buying standalone", t: "Neutral across agent platforms and ERPs; deeper finance logic; owns outcome labels. Costs another vendor review and another integration." },
    { h: "Buying inside a platform", t: "SAP AP Assistant, AWS AgentCore Policy, Okta or Trustpair: one contract, existing security review, native enforcement. Sees only that platform's agents and data." }
  ],
  wtp: [
    { kind: "Public evidence", text: "Payee verification is a commercial category: products are listed inside SAP and Coupa [[S15]] [[S55]] and Eftsure prices by spend and vendor onboarding [[S17]]. Listings show availability, not price levels or adoption. Developers pay for evaluation and observability at public prices [[S36]] [[S37]]. Investors priced a horizontal leader at $800M [[S35]]." },
    { kind: "Not public", text: "Any price for agent-action authorization in finance. The $35K to $100K beachhead ACV in the model is hypothetical." }
  ],
  first10: "<p><strong>First ten customers.</strong> Founder-led sales to SAP or Oracle shops already piloting AP agents and already paying for payee verification. Start with a design partnership that includes internal audit from day one, so the evidence format is accepted before it is priced. Source through ERP implementation partners and audit-firm technology practices; list on the SAP Store and Coupa marketplace early (availability, not proof).</p><p><strong>The next hundred.</strong> Requires three changes: a standard evidence format auditors recognize (a SOC 2 style artifact for agent actions), a channel through ERP partners or a payee-verification network, and a second money-moving workflow per account so ACV grows without new logos. If any of the three fails, the company stalls near the beachhead ceiling the model shows.</p>"
};

export const DURABILITY = {
  factors: [
    { f: "Platform bundling", risk: "High", ev: "AWS Policy and Evaluations GA [[S23]] [[S24]]; Okta Agent SSO at no added cost [[S28]]; SAP AP Assistant bank verification [[S13]].", standard: "Allow or deny on tool calls; agent identity; basic evaluators." },
    { f: "Incumbent distribution", risk: "High", ev: "Palo Alto Networks closed CyberArk and Protect AI [[S29]] [[S30]]; Trustpair sells through SAP and Coupa [[S15]] [[S55]].", standard: "Payee verification inside the ERP." },
    { f: "Open-source substitution", risk: "Medium", ev: "Cedar for policy [[S22]]; Langfuse core MIT [[S34]]; Promptfoo stays open [[S32]]; Beacon open source [[S42]].", standard: "Tracing, red-team tests, policy languages." },
    { f: "Procurement friction", risk: "Medium", ev: "A finance-owned control needs security, audit and ERP sign-off; three veto holders.", standard: "Not applicable." },
    { f: "Data access rights", risk: "High", ev: "Outcome labels live in the customer's ERP and bank; pooling needs explicit contract rights.", standard: "Not applicable." },
    { f: "Deployment latency", risk: "Medium", ev: "ERP integrations and change management take quarters, not weeks.", standard: "Not applicable." },
    { f: "Liability", risk: "Medium", ev: "AIUC pairs standards with insurance [[S43]] [[S44]]; a startup that says 'approved' invites claims when it is wrong.", standard: "Insurance-backed certification may become a procurement checkbox." },
    { f: "Agent adoption lag", risk: "High", ev: "No more than 10% scaled agents in any one function in 2025 [[S04]]; Gartner expects over 40% of agentic projects canceled by 2027 [[S02]].", standard: "Not applicable." }
  ],
  passCase: "<p><strong>The strongest case for passing.</strong> Agents in AP will mostly propose, not commit, for years, because controllers will not let them write bank details. In propose-only mode, the existing stack works: the agent drafts, a person runs the same callback and dual-control steps they run today, and the payee-verification vendor they already pay checks the account. The only new requirement is a log of what the agent did, which platforms provide for free [[S22]] [[S36]]. Meanwhile SAP markets bank-account verification inside its AP assistant [[S13]], so the one piece of new value lands with the ERP. A startup in this gap sells an audit-friendly user interface to a buyer with three veto holders, a long integration and no public price anchor. In the model, a 30% lower price or half the expected adoption is enough to move the call to Monitor.</p><p class=\"judgment\">I take this seriously. It is why the call is conditional and why the diligence plan tries to break it first.</p>",
  predictions: [
    { p: "Agents stay in propose-only mode for supplier bank changes because verification, not extraction, is the blocker.", threshold: "At least 3 public case studies or survey items (AFP 2027 or 2028 survey, ERP customer stories) show agents drafting but not committing bank-detail changes, with verification or approval cited as the reason.", horizon: "By December 31, 2027", evidence: "AFP survey reports; SAP, Oracle and Coupa customer stories; audit-firm publications." },
    { p: "ERP vendors do not ship agent-specific evidence for sensitive vendor fields in the standard license.", threshold: "Neither SAP nor Oracle releases GA functionality that records agent identity, inputs read and policy version on dual-control confirmations at no added cost.", horizon: "By December 31, 2027", evidence: "SAP S/4HANA and Oracle Fusion release notes; licensing guides." },
    { p: "Buyers pay for the finance action gate at venture scale.", threshold: "At least one independent startup focused on authorization of finance actions discloses $10M ARR or 50 enterprise customers.", horizon: "By June 30, 2028", evidence: "Funding announcements, investor letters, credible press with named customers." }
  ]
};

export const DILIGENCE = {
  note: "This is a plan. No interviews have been conducted, and no interview findings appear anywhere on this site.",
  weeks: [
    { w: "Week 1", focus: "Break the bottleneck assumption",
      targets: "8 AP and vendor-master managers at SAP or Oracle shops with 1,000+ active suppliers; 3 controllers.",
      questions: ["How many supplier bank changes do you process a week, and how many become exceptions?", "How long does a callback take, end to end, including waiting for the supplier?", "If an agent drafted every change tomorrow, which step would back up first?", "Have you ever paid through a manual path after a bank change? Who approved it?"] },
    { w: "Week 2", focus: "Test the ERP and verification incumbents",
      targets: "2 SAP or Oracle product managers or implementation partners; 3 Trustpair or Eftsure customers; 1 payee-verification executive.",
      questions: ["What would SAP need to add for dual control to cover agent-initiated changes?", "Does your verification vendor know a request came from an agent? Would it matter?", "What do you pay per year for payee verification, and what drives the price?"] },
    { w: "Week 3", focus: "Test evidence and liability",
      targets: "4 internal auditors or SOX leads; 2 Big Four technology-risk partners; 1 cyber or crime insurance underwriter.",
      questions: ["What evidence would you need to rely on an agent-proposed change in SOX testing?", "Would you accept a third-party record, or only the ERP's log?", "Would an underwriter price a policy differently with outcome data on agent actions?"] },
    { w: "Week 4", focus: "Test founders and pricing",
      targets: "4 founders in runtime governance and payee verification (including OpenBox AI and Asymptote Labs); 3 CISOs; 2 seed investors who passed on the space.",
      questions: ["Who signed your last three contracts: AI platform, CISO or controller?", "What share of exceptions does your product close without a human callback, measured how?", "What did the investors who passed see that I do not?"] }
  ],
  downgrade: [
    "Fewer than 3 of 8 AP managers report exception review as a constraint at current or doubled volume.",
    "Most exceptions (80%+) need a human callback that software cannot replace.",
    "Controllers will not budget more than $25K a year, or route the purchase through the AI platform team instead of finance.",
    "Internal auditors say they would only rely on the ERP's own log.",
    "SAP or Oracle shares a roadmap date for agent-specific dual-control evidence inside 12 months.",
    "Founders cannot show a contract signed by finance rather than an AI or security team."
  ]
};
