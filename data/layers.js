// The tech stack for consequential agent actions, bottom (closest to the model) to top (closest to the auditor).
// Each layer answers one question about an action. The Opportunities page reads the `opportunity` block.
// call: "Actively source" | "Monitor" | "Pass" | "Context" (not a venture segment)

export const STAGES = [
  { id: "build", label: "Before deployment", desc: "Decide whether an agent is good enough for a task." },
  { id: "runtime", label: "At the moment of action", desc: "Decide whether this specific action may execute." },
  { id: "after", label: "After the action", desc: "Show what happened and who answers for it." }
];

export const LAYERS = [
  {
    id: "L0", name: "Systems of record and existing controls", short: "Systems of record",
    question: "Where does the action actually execute, and what already guards it?",
    stage: "runtime", job: "Record and execute",
    holders: { platforms: "SAP S/4HANA, Oracle Fusion, Coupa, Workday", incumbents: "Banks and payment networks", startups: "Trustpair, Eftsure (payee verification)", oss: "None material" },
    summary: "The ERP and the bank are the only systems that can actually stop a payment. SAP's dual control blocks automatic payment runs after a sensitive vendor field changes until a different user confirms it [[S10]] [[S56]]. Payee-verification vendors already sell account-ownership checks into these systems [[S15]] [[S16]].",
    bundling: "Already the incumbent position",
    standardFeature: "Dual control on bank fields, payment blocks, payee verification connectors.",
    call: "Context",
    opportunity: {
      thesis: "Not a venture segment. This layer is the competitor every other layer must beat, and the most likely acquirer.",
      win: "Startups win here only by becoming the control that SAP, Oracle or Coupa call for agent-initiated changes, through certified connectors and marketplaces.",
      asset: "Certified ERP integrations and a seat inside the approval object (the FK08-style confirmation step).",
      captures: "SAP, Oracle and payee-verification networks, which already own the enforcement point and the verified account data.",
      flip: "Not applicable. Track ERP release notes for agent-specific controls on sensitive fields."
    }
  },
  {
    id: "L1", name: "Model and agent platforms", short: "Agent platforms",
    question: "Which platform builds, hosts and orchestrates the agent?",
    stage: "build", job: "Build and host",
    holders: { platforms: "AWS Bedrock AgentCore, Microsoft Foundry and Agent 365, OpenAI Frontier", incumbents: "ERP-native agents (SAP Joule, Oracle Payables Agent)", startups: "Agent frameworks", oss: "LangGraph, other frameworks" },
    summary: "Platforms are absorbing the layers above them. AWS shipped agent policy (GA March 3, 2026) and evaluations (GA March 31, 2026) inside AgentCore [[S23]] [[S24]]; OpenAI is folding Promptfoo into Frontier [[S31]]. ERP vendors ship their own AP agents [[S13]] [[S14]].",
    bundling: "Bundler",
    standardFeature: "Tool-call policy, built-in evaluators, tracing.",
    call: "Context",
    opportunity: {
      thesis: "The platform is the bundling threat, not the opportunity.",
      win: "A startup that is neutral across AWS, Microsoft, OpenAI and ERP-native agents can sell to a customer running more than one.",
      asset: "Neutrality and coverage of every agent that touches the same system of record.",
      captures: "Cloud and model platforms for single-platform customers.",
      flip: "If large finance teams standardize on one agent platform, neutrality is worth little."
    }
  },
  {
    id: "L2", name: "Agent identity and access", short: "Identity and access",
    question: "Who is this agent, and what is it allowed to reach?",
    stage: "runtime", job: "Agent identity and authorization",
    holders: { platforms: "Microsoft Entra Agent ID", incumbents: "Okta for AI Agents; Palo Alto Networks with CyberArk", startups: "Specialist agent-identity startups (not profiled here)", oss: "OAuth-based standards such as Cross App Access" },
    summary: "This layer consolidated in 2026. Entra Agent ID is GA and ships inside Agent 365 or Microsoft 365 E7 [[S25]] [[S26]]; Okta for AI Agents is GA and Agent SSO comes at no added cost in core SSO plans [[S27]] [[S28]]; Palo Alto Networks closed CyberArk to secure 'human, machine and agentic' identities [[S29]].",
    bundling: "High",
    standardFeature: "Agent registration, scoped short-lived tokens, access reviews, kill switch.",
    call: "Pass",
    opportunity: {
      thesis: "Identity answers who the agent is and what it can reach. It does not answer whether this particular bank change is correct.",
      win: "Little room at seed. A niche could exist in delegated-user tokens, where the token subject is the user and the actor is the agent [[S52]], and finance needs to know which actions the agent took on a person's behalf.",
      asset: "None a startup can own against identity providers with existing seats.",
      captures: "Microsoft, Okta, Palo Alto Networks.",
      flip: "Evidence that identity providers will not model business context such as vendor, amount or change type."
    }
  },
  {
    id: "L3", name: "AI application security", short: "AI app security",
    question: "Is the agent being manipulated, and is its supply chain safe?",
    stage: "runtime", job: "AI application security",
    holders: { platforms: "OpenAI Frontier (Promptfoo)", incumbents: "Palo Alto Networks Prisma AIRS (Protect AI)", startups: "Noma Security and peers", oss: "Promptfoo (remains open source)" },
    summary: "Gartner sizes AI application security at $508M of 2026 spend, the largest securing-AI segment [[S45]]. It is also consolidating: Palo Alto Networks closed Protect AI [[S30]], OpenAI is buying Promptfoo [[S31]], and Noma raised a $100M Series B [[S38]]. OWASP's agentic Top 10 gives buyers a common checklist [[S50]].",
    bundling: "High",
    standardFeature: "Prompt-injection detection, AI posture management, red-team testing.",
    call: "Pass",
    opportunity: {
      thesis: "Real budget, wrong stage. The CISO buys this from a platform vendor, and the leaders are already funded at growth prices.",
      win: "Only a seed company with a technical edge in agent goal hijack within a regulated workflow (OWASP ASI01) could break in, and it would likely be acquired as a feature.",
      asset: "Attack telemetry at scale, which incumbents already have.",
      captures: "Palo Alto Networks, other security platforms, model providers.",
      flip: "A wave of agent-specific breaches that incumbent tools demonstrably miss."
    }
  },
  {
    id: "L4", name: "Runtime policy and authorization", short: "Runtime authorization",
    question: "May this specific action execute now, under these conditions?",
    stage: "runtime", job: "Runtime policy enforcement",
    holders: { platforms: "AWS AgentCore Policy (Cedar)", incumbents: "Okta runtime controls", startups: "OpenBox AI, Asymptote Labs", oss: "Cedar, policy engines" },
    summary: "Horizontal runtime policy is being commoditized: AWS intercepts tool calls at its gateway and compiles policy to open-source Cedar [[S22]]. Startups such as OpenBox ($5M seed) [[S39]] and Asymptote Labs ($5.5M seed) [[S41]] sell neutrality across frameworks. What no one has shown is a policy engine that knows the business facts of an action: vendor, amount, bank-account ownership, who asked, and which ERP approval it maps to.",
    bundling: "Medium (horizontal) / Low (finance-specific)",
    standardFeature: "Allow or deny on tool name and arguments; human approval step.",
    call: "Actively source",
    callNote: "Only the finance-specific version. Horizontal runtime governance: Monitor.",
    opportunity: {
      thesis: "Source the finance action gate: a control that sits where an agent's proposed change to payment-critical data is executed or stopped, verifies it against authoritative records, and records why it was allowed.",
      win: "Agent-initiated supplier bank changes and payment releases in SAP and Oracle shops. ERP dual control checks that a second person clicked; it does not record what the agent read, which policy allowed the proposal, or whether the account belongs to the supplier. SAP's block also applies to automatic payment runs, not manual payments [[S11]] [[S12]].",
      asset: "Integration into the ERP approval step, access to account-ownership data (own network or partner), and rights to use verified outcomes across customers.",
      captures: "If the startup fails to own the approval step: SAP, Oracle and payee-verification networks.",
      flip: "SAP or Oracle shipping agent-specific authorization and evidence for sensitive vendor fields as a standard feature before a startup reaches $5M ARR."
    }
  },
  {
    id: "L5", name: "Evaluation and testing", short: "Evaluation",
    question: "Is this agent reliable enough for this task, before we let it act?",
    stage: "build", job: "Evaluation and testing",
    holders: { platforms: "AWS AgentCore Evaluations, OpenAI Frontier", incumbents: "Datadog (evals inside observability)", startups: "Braintrust, LangSmith", oss: "Promptfoo, Langfuse, research benchmarks such as τ-bench" },
    summary: "Horizontal evaluation has a clear leader and public prices. Braintrust raised at an $800M post-money valuation [[S35]]; LangSmith lists $39 per seat [[S37]]; AWS made evaluations GA [[S24]]. Research shows why single-run scores mislead for agents: τ-bench's pass^k fell below 25% at k=8 for agents that passed far more often once [[S47]].",
    bundling: "High (horizontal) / Low (outcome-labeled, domain-specific)",
    standardFeature: "Golden datasets, LLM-as-judge scoring, trace-based regression tests.",
    call: "Actively source",
    callNote: "Only outcome-based evaluation tied to the finance action gate. Horizontal eval tooling: Pass at seed.",
    opportunity: {
      thesis: "Evaluation earns a moat only when it is graded by outcomes the customer cannot see alone: payments returned, disputes, confirmed fraud, audit exceptions.",
      win: "Deciding how much autonomy an AP agent gets (propose only, auto-clear low-risk, auto-clear with evidence) using labels that arrive weeks after the action.",
      asset: "Contractual rights to pool de-identified outcome labels across customers, and the link from each label back to the decision that caused it.",
      captures: "Horizontal eval vendors capture build-time testing; customers and ERPs keep the labels if contracts do not grant pooling rights.",
      flip: "Customers refuse cross-tenant outcome pooling, or payee-verification networks already hold the same labels."
    }
  },
  {
    id: "L6", name: "Production observability", short: "Observability",
    question: "What did the agent do, step by step, in production?",
    stage: "after", job: "Production observability",
    holders: { platforms: "AWS (AgentCore Observability)", incumbents: "Datadog", startups: "Braintrust, LangSmith, Arize", oss: "Langfuse (ClickHouse), OpenTelemetry-based tools such as Asymptote's Beacon" },
    summary: "Tracing is cheap and increasingly open. Datadog's Pro tier starts at $160 per month [[S36]]; ClickHouse bought Langfuse and kept its core MIT-licensed [[S33]] [[S34]]; Asymptote open-sourced its telemetry layer on OpenTelemetry [[S42]].",
    bundling: "High",
    standardFeature: "Traces, spans, cost and latency dashboards, online scoring.",
    call: "Pass",
    opportunity: {
      thesis: "Necessary plumbing, no pricing power. A trace shows what happened; it does not decide whether it should have.",
      win: "None at seed beyond what the action gate needs for its own evidence record.",
      asset: "None defensible; open source sets the price.",
      captures: "Datadog, ClickHouse and Langfuse, cloud platforms.",
      flip: "Evidence that buyers pay premium prices for agent-specific forensic replay that general tools cannot provide."
    }
  },
  {
    id: "L7", name: "Audit, assurance and liability", short: "Assurance and liability",
    question: "Can we prove to an auditor, regulator or insurer what happened and who answers for it?",
    stage: "after", job: "Audit and assurance",
    holders: { platforms: "Governance modules from GRC and platform vendors", incumbents: "Audit firms, insurers", startups: "AIUC (standard, audit, insurance); OpenBox (signed audit trails)", oss: "OWASP, NIST-aligned frameworks" },
    summary: "Gartner puts AI governance platforms at $275M of 2026 spend in its securing-AI forecast and expects major vendors to keep the lead [[S45]]; a separate Gartner definition puts AI governance at $492M in 2026 [[S46]]. AIUC raised a $40M Series A and pairs its AIUC-1 standard with insurance [[S43]] [[S44]]. EU high-risk obligations now start December 2, 2027 [[S20]].",
    bundling: "Medium",
    standardFeature: "Policy inventories, model cards, control mapping to EU AI Act, NIST AI RMF and ISO 42001.",
    call: "Monitor",
    opportunity: {
      thesis: "Liability is where scarcity ends up, but the standard-setter and insurer is already funded, and generic governance software is a GRC feature.",
      win: "Finance-specific evidence that an external auditor accepts for SOX testing of agent-initiated changes, produced as a by-product of the action gate.",
      asset: "Auditor acceptance; loss data that lets an insurer price agent risk.",
      captures: "AIUC and insurers for liability; GRC suites for generic governance.",
      flip: "An insurer or Big Four firm publicly prices or accepts agent-action evidence from a third-party control."
    }
  }
];
