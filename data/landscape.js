// Market map by customer job. Each company is counted once, under its primary job.
// `secondary` lists other jobs it also touches; secondary jobs never add a second count or revenue.
// Three evidence fields stay separate on purpose:
//   documented: product capability shown in documentation or an official announcement
//   claim: what the vendor says about itself (not verified here)
//   adoption: independent evidence of production use, revenue or renewal (usually missing)

export const JOBS = [
  "AI application security",
  "Agent identity and authorization",
  "Runtime policy enforcement",
  "Evaluation and testing",
  "Production observability",
  "Audit and assurance",
  "Payee verification and system of record",
  "Buy nothing new"
];

export const BUYERS = ["CISO and security", "Identity team", "AI platform team", "Controller and finance ops", "Internal audit and GRC"];

export const DEPLOYMENT = ["Build-time testing", "Identity provider", "Runtime gateway", "System of record", "Production telemetry", "Post-action assurance"];

export const TYPES = ["Startup", "Cloud or model platform", "Incumbent security vendor", "Incumbent observability vendor", "ERP or workflow incumbent", "Open source", "Internal build"];

export const COMPANIES = [
  {
    id: "aws-agentcore", name: "AWS Bedrock AgentCore (Policy, Evaluations)", type: "Cloud or model platform", layer: "L4",
    job: "Runtime policy enforcement", secondary: ["Evaluation and testing", "Production observability"],
    buyer: "AI platform team", deployment: "Runtime gateway",
    documented: "Policy intercepts tool calls through AgentCore Gateway; policies compile to open-source Cedar [[S22]]. Policy GA March 3, 2026 [[S23]]; Evaluations GA March 31, 2026 [[S24]].",
    claim: "Positions AgentCore as the platform to scale agents with governance and quality controls.",
    adoption: "Not independently verified in this research.",
    alternatives: "OpenBox AI, Okta runtime controls, internal Cedar or OPA policies.",
    question: "Does AgentCore Policy see business facts such as vendor, amount and change type, or only tool names and arguments?"
  },
  {
    id: "entra-agent-id", name: "Microsoft Entra Agent ID", type: "Cloud or model platform", layer: "L2",
    job: "Agent identity and authorization", secondary: [],
    buyer: "Identity team", deployment: "Identity provider",
    documented: "Agent identities are special service principals; an agent can request user tokens where the user is the subject and the agent is the actor [[S52]]. Requires Agent 365 or Microsoft 365 E7 [[S25]]. GA [[S26]].",
    claim: "Extends Conditional Access, governance and protection to agents.",
    adoption: "Not independently verified. Agents built in Foundry and Copilot Studio receive an ID automatically [[S26]], which is availability rather than adoption.",
    alternatives: "Okta for AI Agents, CyberArk (Palo Alto Networks).",
    question: "Can a controller see which ERP changes an agent made under a delegated user token rather than its own identity?"
  },
  {
    id: "okta-agents", name: "Okta for AI Agents", type: "Incumbent security vendor", layer: "L2",
    job: "Agent identity and authorization", secondary: ["Runtime policy enforcement"],
    buyer: "Identity team", deployment: "Identity provider",
    documented: "GA April 29, 2026: agent registration, scoped short-lived tokens, lifecycle governance [[S27]]. Agent SSO included in core SSO plans at no added cost [[S28]].",
    claim: "Okta's own report: only 34% of organizations apply the same controls to agents as to people [[S28]].",
    adoption: "Okta reports a large SSO customer base; uptake of agent features not verified.",
    alternatives: "Microsoft Entra Agent ID, CyberArk.",
    question: "Will Okta's runtime controls ever evaluate the content of a business transaction, or stop at access scope?"
  },
  {
    id: "panw", name: "Palo Alto Networks (Prisma AIRS, CyberArk)", type: "Incumbent security vendor", layer: "L3",
    job: "AI application security", secondary: ["Agent identity and authorization"],
    buyer: "CISO and security", deployment: "Runtime gateway",
    documented: "Completed Protect AI acquisition July 22, 2025 [[S30]] and CyberArk acquisition February 11, 2026 [[S29]].",
    claim: "Says it can secure every identity, human, machine and agentic [[S29]].",
    adoption: "Large installed base; AI-specific module adoption not verified.",
    alternatives: "Noma Security, model-provider security tooling.",
    question: "Does Palo Alto ever sell to the controller, or only to the CISO? A finance-owned control may sit outside its motion."
  },
  {
    id: "noma", name: "Noma Security", type: "Startup", layer: "L3",
    job: "AI application security", secondary: ["Audit and assurance"],
    buyer: "CISO and security", deployment: "Runtime gateway",
    documented: "Raised $100M Series B led by Evolution Equity Partners, July 2025 [[S38]].",
    claim: "Describes a platform for AI security posture, application security, governance and agent security.",
    adoption: "Not independently verified.",
    alternatives: "Palo Alto Networks Prisma AIRS, OpenAI Frontier security.",
    question: "What share of revenue comes from agent action controls rather than model and prompt security?"
  },
  {
    id: "promptfoo", name: "Promptfoo (being acquired by OpenAI)", type: "Open source", layer: "L5",
    job: "Evaluation and testing", secondary: ["AI application security"],
    buyer: "AI platform team", deployment: "Build-time testing",
    documented: "OpenAI agreed to acquire Promptfoo to integrate into OpenAI Frontier, March 9, 2026 [[S31]].",
    claim: "Used by over 25% of Fortune 500 companies; open-source suite to remain available [[S32]].",
    adoption: "Usage claim is from OpenAI and Promptfoo, not independently verified.",
    alternatives: "Braintrust, LangSmith, AWS AgentCore Evaluations.",
    question: "Does open-source red-team tooling set the price of pre-deployment agent testing at zero?"
  },
  {
    id: "braintrust", name: "Braintrust", type: "Startup", layer: "L5",
    job: "Evaluation and testing", secondary: ["Production observability"],
    buyer: "AI platform team", deployment: "Build-time testing",
    documented: "Raised $80M Series B at $800M post-money led by Iconiq, February 2026 [[S35]].",
    claim: "Positions itself as the observability and evaluation layer for AI.",
    adoption: "Revenue, renewal and production scale are not public.",
    alternatives: "LangSmith, Langfuse, Datadog, AWS AgentCore Evaluations.",
    question: "Will Braintrust move into business-outcome labels for regulated workflows, or stay a developer tool?"
  },
  {
    id: "langsmith", name: "LangSmith (LangChain)", type: "Startup", layer: "L5",
    job: "Evaluation and testing", secondary: ["Production observability"],
    buyer: "AI platform team", deployment: "Build-time testing",
    documented: "Public pricing: Plus at $39 per seat per month with 10K base traces [[S37]].",
    claim: "Platform for teams building and deploying agents.",
    adoption: "Not independently verified.",
    alternatives: "Braintrust, Langfuse.",
    question: "What share of eval spend is seat-based developer tooling versus usage tied to production volume?"
  },
  {
    id: "langfuse", name: "Langfuse (ClickHouse)", type: "Open source", layer: "L6",
    job: "Production observability", secondary: ["Evaluation and testing"],
    buyer: "AI platform team", deployment: "Production telemetry",
    documented: "Acquired by ClickHouse, January 16, 2026 [[S33]]; core remains MIT-licensed and self-hostable [[S34]].",
    claim: "ClickHouse calls Langfuse the leader in open-source LLM observability.",
    adoption: "ClickHouse lists enterprise users; not independently verified.",
    alternatives: "Datadog, Braintrust, LangSmith.",
    question: "If tracing is free and self-hosted, what is left to charge for besides decisions?"
  },
  {
    id: "datadog", name: "Datadog LLM Observability", type: "Incumbent observability vendor", layer: "L6",
    job: "Production observability", secondary: ["Evaluation and testing"],
    buyer: "AI platform team", deployment: "Production telemetry",
    documented: "Free up to 40K LLM spans per month; Pro from $160 per month with 100K spans [[S36]].",
    claim: "Monitoring and evaluation for LLM applications and agents.",
    adoption: "Large observability installed base; LLM module adoption not verified.",
    alternatives: "Langfuse, Braintrust, Arize.",
    question: "Does a $160 entry price anchor what finance will pay for agent monitoring?"
  },
  {
    id: "openbox", name: "OpenBox AI", type: "Startup", layer: "L4",
    job: "Runtime policy enforcement", secondary: ["Audit and assurance"],
    buyer: "AI platform team", deployment: "Runtime gateway",
    documented: "Integration docs describe a layer that evaluates every tool call against policy before execution, with human-in-the-loop approvals [[S40]]. Public launch and $5M seed led by Tykhe Ventures, March 31, 2026 [[S39]].",
    claim: "Runtime governance, cryptographic verification of agent actions, compliance mapping [[S39]].",
    adoption: "Not independently verified. No named production customers found.",
    alternatives: "AWS AgentCore Policy, Asymptote Labs, internal policy engines.",
    question: "Who signs the contract: an AI platform team, or a controller? Can policies reference ERP objects such as a vendor master change?"
  },
  {
    id: "asymptote", name: "Asymptote Labs", type: "Startup", layer: "L4",
    job: "Runtime policy enforcement", secondary: ["Production observability"],
    buyer: "CISO and security", deployment: "Runtime gateway",
    documented: "Raised $5.5M seed led by Tower Research Ventures, October 2026 [[S41]]. Open-source Beacon telemetry on OpenTelemetry across coding-agent harnesses [[S42]].",
    claim: "Runtime detection, response, policy gates and approvals on top of Beacon.",
    adoption: "Not independently verified. Current focus is coding agents.",
    alternatives: "OpenBox AI, Datadog, AWS AgentCore.",
    question: "Does the runtime data model extend from coding agents to business-system actions such as payments?"
  },
  {
    id: "aiuc", name: "AIUC (Artificial Intelligence Underwriting Company)", type: "Startup", layer: "L7",
    job: "Audit and assurance", secondary: ["Evaluation and testing"],
    buyer: "Internal audit and GRC", deployment: "Post-action assurance",
    documented: "Raised $40M Series A led by Ribbit Capital; total $55M [[S43]]. ElevenLabs used AIUC-1 certification to obtain agent insurance in February 2026 [[S44]].",
    claim: "AIUC-1 certifies agents from Cursor, ElevenLabs, Fin, Harvey, KPMG, Lovable and UiPath [[S43]].",
    adoption: "Certification names are vendor-reported; the ElevenLabs insurance policy is reported by the press.",
    alternatives: "Big Four AI assurance practices, GRC suites.",
    question: "Does AIUC-1 test action authorization in finance workflows, and will insurers price AP-agent risk from it?"
  },
  {
    id: "sap", name: "SAP S/4HANA (dual control, AP Assistant)", type: "ERP or workflow incumbent", layer: "L0",
    job: "Payee verification and system of record", secondary: ["Runtime policy enforcement"],
    buyer: "Controller and finance ops", deployment: "System of record",
    documented: "Sensitive-field dual control blocks payment runs until another user confirms [[S10]] [[S11]]; the block applies to automatic payment runs and cheque printing, not manual payment [[S11]] [[S12]].",
    claim: "AP Assistant verifies and activates supplier bank accounts and pre-validates payments [[S13]].",
    adoption: "Dual control is a long-standing standard function; AP Assistant adoption not verified.",
    alternatives: "Oracle Fusion, Coupa, payee-verification vendors.",
    question: "Will SAP extend dual control to agent-specific evidence (what the agent read, which policy allowed it)?"
  },
  {
    id: "oracle", name: "Oracle Fusion Cloud ERP (Payables Agent)", type: "ERP or workflow incumbent", layer: "L0",
    job: "Payee verification and system of record", secondary: [],
    buyer: "Controller and finance ops", deployment: "System of record",
    documented: "Oracle describes a Payables Agent that automates invoice processing with document agents and LLMs [[S14]].",
    claim: "Shifts AP teams toward exceptions and analytics [[S14]].",
    adoption: "Not independently verified.",
    alternatives: "SAP, Coupa.",
    question: "Does the Payables Agent touch supplier bank data, or only invoices?"
  },
  {
    id: "coupa", name: "Coupa (Navi agents, Coupa MCP)", type: "ERP or workflow incumbent", layer: "L0",
    job: "Payee verification and system of record", secondary: [],
    buyer: "Controller and finance ops", deployment: "System of record",
    documented: "Coupa says its September 2026 release adds Navi agents and an MCP interface to live spend data [[S54]].",
    claim: "Calls itself the platform for autonomous spend management.",
    adoption: "Not independently verified.",
    alternatives: "SAP Ariba, Oracle.",
    question: "When outside agents connect through Coupa MCP, which system authorizes a supplier bank change?"
  },
  {
    id: "trustpair", name: "Trustpair", type: "Startup", layer: "L0",
    job: "Payee verification and system of record", secondary: ["Runtime policy enforcement"],
    buyer: "Controller and finance ops", deployment: "System of record",
    documented: "Listed on SAP as a partner product for SAP ECC and S/4HANA [[S15]]; marketplace integration with Coupa [[S55]].",
    claim: "20+ connectors and bank-account verification in 190 countries [[S16]].",
    adoption: "A marketplace listing establishes availability, not adoption or revenue.",
    alternatives: "Eftsure, bank account-validation services, SAP AP Assistant.",
    question: "Is Trustpair the natural owner of agent-initiated bank changes, or does it lack the agent context?"
  },
  {
    id: "eftsure", name: "Eftsure", type: "Startup", layer: "L0",
    job: "Payee verification and system of record", secondary: [],
    buyer: "Controller and finance ops", deployment: "System of record",
    documented: "Pricing scales with annual expenditure and monthly new-vendor onboarding; no list price [[S17]].",
    claim: "Continuous verification of supplier, entity and bank account.",
    adoption: "Not independently verified.",
    alternatives: "Trustpair, SAP AP Assistant.",
    question: "What do customers pay per year, and how much of it is driven by vendor-change volume?"
  },
  {
    id: "cedar", name: "Cedar policy language (open source)", type: "Open source", layer: "L4",
    job: "Runtime policy enforcement", secondary: [],
    buyer: "AI platform team", deployment: "Runtime gateway",
    documented: "AWS uses Cedar as the target language for AgentCore Policy [[S22]].",
    claim: "Not applicable.",
    adoption: "Used by AWS in production services; enterprise use for agent policy not measured.",
    alternatives: "Other open-source policy engines, vendor policy engines.",
    question: "If policy logic is free, the product is the data the policy checks against. Who has it?"
  },
  {
    id: "buy-nothing", name: "Buy nothing new: ERP dual control plus callback plus existing payee verification", type: "Internal build", layer: "L0",
    job: "Buy nothing new", secondary: ["Runtime policy enforcement", "Audit and assurance"],
    buyer: "Controller and finance ops", deployment: "System of record",
    documented: "Dual control on bank fields exists in SAP [[S10]]; payee verification sells into SAP and Coupa today [[S15]] [[S55]]; agent platforms log tool calls [[S22]].",
    claim: "Not applicable.",
    adoption: "The default for most enterprises today.",
    alternatives: "Every product on this map.",
    question: "What specific failure does this stack miss once agents propose changes at volume? If I cannot name one from a design partner's logs, the thesis fails."
  }
];
