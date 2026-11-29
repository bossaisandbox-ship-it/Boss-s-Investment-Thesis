// Source records. Edit here; every [[Sxx]] token in the content files links to one of these.
// kind: "Observed fact" | "Vendor-reported claim" | "Estimate or forecast" | "Documentation" | "Research"
// tier: "Primary" (publisher of the fact) | "Secondary" (reporting on someone else's fact)
// accessed: date this research pass read the source (ISO). date: publication or update date when shown.

export const ACCESS_DATE = "2026-11-28";

export const SOURCES = [
  {
    id: "S01", publisher: "Stanford HAI", tier: "Primary", kind: "Research",
    title: "AI Index 2025: State of AI in 10 Charts", date: "2025-04-07",
    url: "https://hai.stanford.edu/news/ai-index-2025-state-of-ai-in-10-charts",
    claim: "The cost of querying a model at GPT-3.5 level on MMLU fell from $20 to $0.07 per million tokens between Nov 2022 and Oct 2024, a more than 280-fold drop; depending on task, inference prices fell 9 to 900 times per year."
  },
  {
    id: "S02", publisher: "Gartner", tier: "Primary", kind: "Estimate or forecast",
    title: "Gartner Predicts Over 40% of Agentic AI Projects Will Be Canceled by End of 2027", date: "2025-06-25",
    url: "https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027",
    claim: "Forecast that over 40% of agentic AI projects will be canceled by end of 2027 because of escalating costs, unclear business value or inadequate risk controls; Gartner estimates only about 130 of thousands of agentic AI vendors are real."
  },
  {
    id: "S03", publisher: "McKinsey & Company", tier: "Primary", kind: "Research",
    title: "The state of AI in 2026: On the road to ROI", date: "2026",
    url: "https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai",
    claim: "40% of respondents from organizations with revenue above $1B report scaling AI agents, up from 27% the year before; smaller organizations flat at 22%. About 20% say AI operating costs constrained use."
  },
  {
    id: "S04", publisher: "McKinsey & Company", tier: "Primary", kind: "Research",
    title: "The state of AI in 2025: Agents, innovation, and transformation", date: "2025",
    url: "https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai-2025",
    claim: "23% of respondents report scaling an agentic AI system somewhere; in any given business function no more than 10% report scaling agents."
  },
  {
    id: "S05", publisher: "ABA Banking Journal (reporting FBI IC3)", tier: "Secondary", kind: "Observed fact",
    title: "FBI: Cybercrime losses increased 26% in 2025", date: "2026-04",
    url: "https://bankingjournal.aba.com/2026/04/fbi-cybercrime-losses-increased-26-in-2025/",
    claim: "FBI IC3 received more than one million complaints in 2025; business email compromise accounted for $3 billion in reported losses. Check the primary IC3 2025 Internet Crime Report PDF before external use."
  },
  {
    id: "S06", publisher: "Mimecast (vendor blog summarizing FBI IC3)", tier: "Secondary", kind: "Observed fact",
    title: "The FBI's $20 billion warning", date: "2026-04",
    url: "https://www.mimecast.com/blog/the-fbis-20-billion-warning/",
    claim: "Summarizes IC3 2025: BEC accounted for $3.047 billion across 24,768 incidents, an average of about $123,000 per case. Vendor summary; verify against the IC3 PDF."
  },
  {
    id: "S07", publisher: "Association for Financial Professionals (AFP)", tier: "Primary", kind: "Research",
    title: "Over 75 percent of US firms experienced payments fraud in 2025 while AI adoption for fraud mitigation lags (press release)", date: "2026-04-14",
    url: "https://www.financialprofessionals.org/about/learn-more/press-releases/Details/over-75-percent-of-us-firms-experienced-payments-fraud-in-2025-while-ai-adoption-for-fraud-mitigation-lags",
    claim: "74% of organizations were affected by business email compromise in 2025; just 17% use AI to combat payments fraud."
  },
  {
    id: "S08", publisher: "AFP", tier: "Primary", kind: "Research",
    title: "The 2026 Payments Fraud Outlook: Lessons from Real-World Fraud Scenarios", date: "2026-05-01",
    url: "https://www.financialprofessionals.org/training-resources/resources/articles/Details/the-2026-payments-fraud-outlook-lessons-from-real-world-fraud-scenarios",
    claim: "Survey respondent scenario: a fraudster infiltrated a vendor's email account and sent legitimate-looking messages requesting updated banking details."
  },
  {
    id: "S09", publisher: "AFP", tier: "Primary", kind: "Research",
    title: "2025 AFP Payments Fraud and Control Survey Report (summary page)", date: "2025",
    url: "https://financialprofessionals.org/training-resources/resources/survey-research-economic-data/details/payments-fraud",
    claim: "79% of organizations were targets of payments fraud attacks or attempts in 2024; vendor impersonation cited by 60% of respondents; 22% recovered 75% or more of funds lost, down from 41% in 2023."
  },
  {
    id: "S10", publisher: "SAP Community (practitioner blog)", tier: "Secondary", kind: "Documentation",
    title: "Automatic payment blocking when changing the bank details of the business partner/vendor (dual control)", date: "2023-10-19",
    url: "https://blogs.sap.com/2023/10/19/automatic-payment-blocking-when-changing-the-bank-details-of-the-business-partnervendor-dual-control-functionality-in-sap/",
    claim: "If a field in the vendor master is defined as sensitive, the vendor is blocked for payment when that field changes, until the change is confirmed (transaction FK08)."
  },
  {
    id: "S11", publisher: "SAP Support", tier: "Primary", kind: "Documentation",
    title: "KBA 3557252: Dual Control Sensitive Fields for Supplier/Customer Master in SAP S/4HANA Cloud Public Edition", date: "n.d.",
    url: "https://userapps.support.sap.com/sap/support/knowledge/en/3557252",
    claim: "Changes to sensitive supplier fields must be confirmed by another business user; confirmation is required during the automatic payment run and cheque printing, not during invoice posting or manual payment."
  },
  {
    id: "S12", publisher: "SAP Support", tier: "Primary", kind: "Documentation",
    title: "KBA 3404779: Sensitive fields for dual control defined, but no restriction during posting of invoices and payments", date: "n.d.",
    url: "https://userapps.support.sap.com/sap/support/knowledge/en/3404779",
    claim: "Dual-control sensitive fields can be defined while no restriction applies during posting of vendor invoices and payments (manual posting and clearing)."
  },
  {
    id: "S13", publisher: "SAP", tier: "Primary", kind: "Vendor-reported claim",
    title: "Accounts Payable Assistant (Joule)", date: "n.d.",
    url: "https://www.sap.com/use-cases/joule-assistant/accounts-payable-ai",
    claim: "SAP markets an AP assistant that orchestrates Joule agents and custom agents, pre-validates payments, and verifies and activates supplier bank accounts."
  },
  {
    id: "S14", publisher: "Oracle", tier: "Primary", kind: "Vendor-reported claim",
    title: "This agent takes the hassle out of electronic invoicing (Payables Agent)", date: "n.d.",
    url: "https://blogs.oracle.com/fusioninsider/this-agent-takes-the-hassle-out-of-electronic-invoicing",
    claim: "The Payables Agent in Oracle Fusion Cloud ERP automates end-to-end invoice processing using document agents and LLMs."
  },
  {
    id: "S15", publisher: "SAP (partner listing)", tier: "Primary", kind: "Vendor-reported claim",
    title: "Trustpair detects and prevents payment fraud worldwide, directly in your SAP ERP", date: "n.d.",
    url: "https://www.sap.com/estonia/products/financial-management/partners/trustpair-trustpair-payment-fraud-prevention.html",
    claim: "Trustpair is listed by SAP as a partner product offering account validation and continuous vendor-database monitoring in SAP ECC and S/4HANA. A listing establishes availability, not adoption."
  },
  {
    id: "S16", publisher: "Trustpair", tier: "Primary", kind: "Vendor-reported claim",
    title: "Trustpair Connect", date: "n.d.",
    url: "https://trustpair.com/connect",
    claim: "Trustpair says it offers 20+ connectors (SAP, Coupa, Kyriba, Ivalua, Zycus and others) and bank-account verification in 190 countries, and acts as a control layer inside existing ERP, P2P and TMS systems."
  },
  {
    id: "S17", publisher: "Eftsure", tier: "Primary", kind: "Vendor-reported claim",
    title: "Pricing", date: "n.d.",
    url: "https://www.eftsure.com/en-sg/pricing/",
    claim: "Eftsure pricing scales with annual expenditure and number of new vendors onboarded monthly; no list price is published."
  },
  {
    id: "S18", publisher: "Nacha", tier: "Primary", kind: "Documentation",
    title: "Risk Management Topics: Fraud Monitoring Phase 1", date: "n.d.",
    url: "https://www.nacha.org/rules/risk-management-topics-fraud-monitoring-phase-1",
    claim: "Effective March 20, 2026 for all ODFIs and for non-consumer Originators, TPSPs and TPSs with annual ACH origination volume of 6 million or more in 2023; requires risk-based fraud monitoring processes reviewed at least annually."
  },
  {
    id: "S19", publisher: "Nacha", tier: "Primary", kind: "Documentation",
    title: "Risk Management Topics: Fraud Monitoring Phase 2", date: "n.d.",
    url: "https://www.nacha.org/rules/risk-management-topics-fraud-monitoring-phase-2",
    claim: "Phase 2 extends originator fraud monitoring to all remaining non-consumer Originators, TPSPs and TPSs (page states June 19, 2026; other Nacha pages state June 22, 2026; confirm the operative date)."
  },
  {
    id: "S20", publisher: "European External Action Service (Council of the EU announcement)", tier: "Primary", kind: "Documentation",
    title: "Artificial Intelligence: Council gives final green light to simplify and streamline rules", date: "2026",
    url: "https://eeas.europa.eu/delegations/chile/artificial-intelligence-council-gives-final-green-light-simplify-and-streamline-rules_en",
    claim: "Under the Digital Omnibus on AI, high-risk rules apply from 2 December 2027 for stand-alone high-risk systems and 2 August 2028 for high-risk systems embedded in products."
  },
  {
    id: "S21", publisher: "Orrick", tier: "Secondary", kind: "Documentation",
    title: "EU AI Act Update: Digital Omnibus Finalizes 8 Compliance Changes", date: "2026-07-29",
    url: "https://www.orrick.com/ja-JP/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes",
    claim: "The Digital Omnibus has been published in the Official Journal and its amendments to the AI Act are in force; Annex III high-risk obligations take effect 2 December 2027 instead of 2 August 2026."
  },
  {
    id: "S22", publisher: "Amazon Web Services", tier: "Primary", kind: "Documentation",
    title: "Amazon Bedrock AgentCore now includes Policy (preview), Evaluations (preview) and more", date: "2025-12-02",
    url: "https://aws.amazon.com/about-aws/whats-new/2025/12/amazon-bedrock-agentcore-policy-evaluations-preview",
    claim: "AgentCore Policy integrates with AgentCore Gateway to intercept tool calls; policies written in natural language convert to Cedar, AWS's open-source policy language."
  },
  {
    id: "S23", publisher: "Amazon Web Services", tier: "Primary", kind: "Documentation",
    title: "Policy in Amazon Bedrock AgentCore is now generally available", date: "2026-03-03",
    url: "https://aws.amazon.com/about-aws/whats-new/2026/03/policy-amazon-bedrock-agentcore-generally-available",
    claim: "Policy in AgentCore became generally available on March 3, 2026, providing centralized, fine-grained controls for agent-tool interactions."
  },
  {
    id: "S24", publisher: "AWS News Blog", tier: "Primary", kind: "Documentation",
    title: "Amazon Bedrock AgentCore adds quality evaluations and policy controls for deploying trusted AI agents", date: "2026-03-31 (update)",
    url: "https://aws.amazon.com/fr/blogs/aws/amazon-bedrock-agentcore-adds-quality-evaluations-and-policy-controls-for-deploying-trusted-ai-agents/",
    claim: "Post updated March 31, 2026: AgentCore Evaluations is generally available; online evaluations with built-in and custom evaluators."
  },
  {
    id: "S25", publisher: "Microsoft Learn", tier: "Primary", kind: "Documentation",
    title: "What is the Microsoft agent identity platform", date: "n.d.",
    url: "https://learn.microsoft.com/en-us/entra/agent-id/what-is-agent-id-platform",
    claim: "Microsoft Entra Agent ID is part of Microsoft Agent 365; using Agent ID features requires a Microsoft Agent 365 or Microsoft 365 E7 license."
  },
  {
    id: "S26", publisher: "Microsoft Tech Community", tier: "Primary", kind: "Documentation",
    title: "Build AI agents for production with secure identities from day one", date: "2026",
    url: "https://techcommunity.microsoft.com/blog/microsoft-entra-blog/build-ai-agents-for-production-with-secure-identities-from-day-one/4524606",
    claim: "Microsoft Entra Agent ID is generally available; agents built in Microsoft Foundry, Copilot Studio and Security Copilot get an Agent ID automatically."
  },
  {
    id: "S27", publisher: "Okta", tier: "Primary", kind: "Documentation",
    title: "Okta for AI Agents is now generally available", date: "2026-04-29",
    url: "https://www.okta.com/es-es/blog/ai/okta-for-ai-agents-general-availability/",
    claim: "Okta for AI Agents is GA: agent registration in Universal Directory, scoped short-lived tokens in place of hardcoded credentials, and lifecycle governance."
  },
  {
    id: "S28", publisher: "Okta", tier: "Primary", kind: "Vendor-reported claim",
    title: "Okta brings first-class identity to AI agents with Agent SSO", date: "2026",
    url: "https://okta.com/newsroom/press-releases/okta-brings-first-class-identity-to-ai-agents-with-agent-sso/",
    claim: "Agent SSO is included in core Okta SSO plans at no additional cost; Okta's own report says only 34% of organizations apply the same security controls to AI agents as to human workers."
  },
  {
    id: "S29", publisher: "Palo Alto Networks", tier: "Primary", kind: "Observed fact",
    title: "Palo Alto Networks Completes Acquisition of CyberArk to Secure the AI Era", date: "2026-02-11",
    url: "https://paloaltonetworks.com/company/press/2026/palo-alto-networks-completes-acquisition-of-cyberark-to-secure-the-ai-era",
    claim: "Palo Alto Networks completed its acquisition of CyberArk (reported at about $25 billion), positioning it to secure human, machine and agentic identities."
  },
  {
    id: "S30", publisher: "Palo Alto Networks", tier: "Primary", kind: "Observed fact",
    title: "Palo Alto Networks Completes Acquisition of Protect AI", date: "2025-07-22",
    url: "https://www.paloaltonetworks.com/company/press/2025/palo-alto-networks-completes-acquisition-of-protect-ai",
    claim: "Palo Alto Networks completed its acquisition of Protect AI and folded model scanning, posture management, red teaming, runtime protection and agent security into Prisma AIRS."
  },
  {
    id: "S31", publisher: "OpenAI", tier: "Primary", kind: "Observed fact",
    title: "OpenAI to acquire Promptfoo", date: "2026-03-09",
    url: "https://openai.com/blog/openai-to-acquire-promptfoo",
    claim: "OpenAI agreed to acquire Promptfoo, an AI security testing and evaluation platform, to integrate into OpenAI Frontier."
  },
  {
    id: "S32", publisher: "Infosecurity Magazine", tier: "Secondary", kind: "Vendor-reported claim",
    title: "OpenAI's Promptfoo Deal Plugs Agentic AI Testing Gap", date: "2026-03",
    url: "https://infosecurity-magazine.com/news/openai-promptfoo-deal-agentic-ai",
    claim: "OpenAI says Promptfoo tools are used by over 25% of Fortune 500 companies and that the product suite will remain open source; no financial terms disclosed."
  },
  {
    id: "S33", publisher: "ClickHouse", tier: "Primary", kind: "Observed fact",
    title: "ClickHouse raises $400M Series D, acquires Langfuse, launches Postgres", date: "2026-01-16",
    url: "https://clickhouse.com/blog/clickhouse-raises-400-million-series-d-acquires-langfuse-launches-postgres",
    claim: "ClickHouse acquired Langfuse, the open-source LLM observability platform, alongside a $400M Series D."
  },
  {
    id: "S34", publisher: "ClickHouse", tier: "Primary", kind: "Documentation",
    title: "ClickHouse welcomes Langfuse: The future of open-source LLM observability", date: "2026-01-16",
    url: "https://clickhouse.com/fr/blog/clickhouse-acquires-langfuse-open-source-llm-observability",
    claim: "Langfuse remains open source under its MIT license for core features, including self-hosting at production scale; Langfuse Cloud continues as a standalone service."
  },
  {
    id: "S35", publisher: "Axios Pro", tier: "Secondary", kind: "Observed fact",
    title: "AI observability startup Braintrust raises $80 million at $800 million valuation", date: "2026-02-17",
    url: "https://www.axios.com/pro/enterprise-software-deals/2026/02/17/ai-observability-braintrust-80-million-800-million",
    claim: "Braintrust raised an $80M Series B led by Iconiq at an $800M post-money valuation (reported by the CEO to Axios)."
  },
  {
    id: "S36", publisher: "Datadog", tier: "Primary", kind: "Documentation",
    title: "LLM Observability", date: "n.d.",
    url: "https://datadoghq.com/product/llm-observability",
    claim: "Free tier includes up to 40K LLM spans per month; Pro starts at $160 per month with 100K LLM spans."
  },
  {
    id: "S37", publisher: "LangChain", tier: "Primary", kind: "Documentation",
    title: "LangSmith pricing", date: "n.d.",
    url: "https://www.langchain.com/pricing",
    claim: "LangSmith Plus is $39 per seat per month with 10K base traces, then pay as you go; Enterprise is custom."
  },
  {
    id: "S38", publisher: "SiliconANGLE", tier: "Secondary", kind: "Observed fact",
    title: "AI security startup Noma Security closes $100M funding round", date: "2025-07-31",
    url: "https://siliconangle.com/2025/07/31/ai-security-startup-noma-security-closes-100m-funding-round/",
    claim: "Noma Security raised a $100M Series B led by Evolution Equity Partners with Ballistic Ventures and Glilot Capital."
  },
  {
    id: "S39", publisher: "PR Newswire (via Bolsamania syndication)", tier: "Primary", kind: "Vendor-reported claim",
    title: "OpenBox AI Launches First Enterprise AI Trust Platform Built for Everyone, Backed by $5M Seed Round", date: "2026-03-31",
    url: "https://www.bolsamania.com/nota-de-prensa/mercados/openbox-ai-launches-first-enterprise-ai-trust-platform-built-for-everyone-backed-by-5m-seed-round--22216301.html",
    claim: "OpenBox announced its public launch and a $5M seed led by Tykhe Ventures; positions the product as runtime governance with audit trails and cryptographic attestation."
  },
  {
    id: "S40", publisher: "CopilotKit Docs", tier: "Primary", kind: "Documentation",
    title: "OpenBox Governance (cookbook)", date: "n.d.",
    url: "https://docs.copilotkit.ai/cookbook/openbox-governed-copilotkit",
    claim: "Third-party integration docs describe OpenBox as a runtime governance layer that sits between an agent and its actions and evaluates every tool call against policies before execution, with human-in-the-loop approvals."
  },
  {
    id: "S41", publisher: "SecurityWeek", tier: "Secondary", kind: "Observed fact",
    title: "Asymptote Labs Lands $5.5 Million Seed for AI Agent Runtime Security", date: "2026-10",
    url: "https://securityweek.com/asymptote-labs-lands-5-5-million-seed-for-ai-agent-runtime-security",
    claim: "Asymptote Labs raised a $5.5M seed led by Tower Research Ventures to build runtime control and visibility infrastructure for enterprise AI agents."
  },
  {
    id: "S42", publisher: "FinTech Global", tier: "Secondary", kind: "Vendor-reported claim",
    title: "Asymptote Labs raises $5.5m to tame unchecked AI agents", date: "2026-10-21",
    url: "https://fintech.global/2026/10/21/asymptote-labs-raises-5-5m-to-tame-unchecked-ai-agents/",
    claim: "Asymptote's open-source Beacon records agent activity across Claude Code, Codex, Cursor and 20+ harnesses, normalized into a runtime data model built on OpenTelemetry."
  },
  {
    id: "S43", publisher: "SecurityWeek", tier: "Secondary", kind: "Observed fact",
    title: "AIUC Raises $40 Million to Certify Enterprise AI Agents", date: "2026-09",
    url: "https://www.securityweek.com/aiuc-raises-40-million-to-certify-enterprise-ai-agents/",
    claim: "AIUC raised a $40M Series A led by Ribbit Capital (total $55M); its AIUC-1 standard tests agents against jailbreaks, prompt injection and unauthorized actions. AIUC says agents from Cursor, ElevenLabs, Fin, Harvey, KPMG, Lovable and UiPath are certified."
  },
  {
    id: "S44", publisher: "SiliconANGLE", tier: "Secondary", kind: "Vendor-reported claim",
    title: "AI agent certification startup AIUC raises $40M to begin auditing frontier models", date: "2026-09-15",
    url: "https://siliconangle.com/2026/09/15/ai-agent-certification-startup-aiuc-raises-40m-to-begin-auditing-frontier-models/",
    claim: "ElevenLabs used AIUC-1 certification in February 2026 to secure what it described as first-of-its-kind insurance for AI agents."
  },
  {
    id: "S45", publisher: "Gartner", tier: "Primary", kind: "Estimate or forecast",
    title: "Gartner Forecasts the Market for Securing AI Will Reach $4.8 Billion in 2027", date: "2026-08-26",
    url: "https://www.gartner.com/en/newsroom/press-releases/2026-08-26-gartner-forecasts-the-market-for-securing-ai-will-reach-almost-5-billion-in-2027",
    claim: "2026 spending: AI application security $508M, AI usage control $433M, AI governance platforms $275M, AI gateway $251M. Gartner expects major vendors to keep the lead in governance platforms and gateways by adding AI features or integrating specialists."
  },
  {
    id: "S46", publisher: "Gartner", tier: "Primary", kind: "Estimate or forecast",
    title: "Global AI Regulations Fuel Billion-Dollar Market for AI Governance Platforms", date: "2026-02-17",
    url: "https://www.gartner.com/en/newsroom/press-releases/2026-02-17-gartner-global-ai-regulations-fuel-billion-dollar-market-for-ai-governance-platforms",
    claim: "Spending on AI governance expected to reach $492M in 2026 and surpass $1B by 2030. Its definition differs from the August 2026 segment figure; do not add the two."
  },
  {
    id: "S47", publisher: "arXiv (Yao, Shinn, Razavi, Narasimhan)", tier: "Primary", kind: "Research",
    title: "τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains", date: "2024-06-17",
    url: "https://arxiv.org/abs/2406.12045",
    claim: "Proposes pass^k, the chance that all k trials of a task succeed; state-of-the-art function-calling agents succeeded on under 50% of tasks and were inconsistent (pass^8 under 25% in retail)."
  },
  {
    id: "S48", publisher: "arXiv (Zheng et al.)", tier: "Primary", kind: "Research",
    title: "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena", date: "2023",
    url: "https://arxiv.org/abs/2306.05685",
    claim: "Strong LLM judges reached over 80% agreement with human preferences; the paper documents position, verbosity and self-enhancement biases and limited reasoning."
  },
  {
    id: "S49", publisher: "arXiv (Shi et al.)", tier: "Primary", kind: "Research",
    title: "Judging the Judges: A Systematic Study of Position Bias in LLM-as-a-Judge", date: "2024",
    url: "https://arxiv.org/abs/2406.07791",
    claim: "Position bias varies significantly across judge models and tasks and is not explained by random variation."
  },
  {
    id: "S50", publisher: "OWASP GenAI Security Project", tier: "Primary", kind: "Documentation",
    title: "OWASP Top 10 for Agentic Applications for 2026", date: "2025-12-09",
    url: "https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications/",
    claim: "Peer-reviewed framework of the most critical security risks for agentic AI systems (for example ASI01 Agent Goal Hijack)."
  },
  {
    id: "S51", publisher: "US SBA Office of Advocacy", tier: "Primary", kind: "Observed fact",
    title: "Frequently Asked Questions About Small Business 2026", date: "2026-02",
    url: "https://advocacy.sba.gov/wp-content/uploads/2026/02/FINAL_FAQsAboutSmallBusiness_2026_012826.pdf",
    claim: "There are 21,041 large businesses (500 or more employees) in the United States."
  },
  {
    id: "S52", publisher: "Microsoft Learn", tier: "Primary", kind: "Documentation",
    title: "Agent identities in Microsoft Entra Agent ID", date: "n.d.",
    url: "https://learn.microsoft.com/lb-lu/entra/agent-id/agent-identities",
    claim: "An agent identity can request user tokens for an authenticated user, where the token subject is the user and the actor is the agent identity."
  },
  {
    id: "S53", publisher: "AOL (Reuters report on Gartner)", tier: "Secondary", kind: "Estimate or forecast",
    title: "Over 40% of agentic AI projects will be scrapped by 2027, Gartner says", date: "2025-06-25",
    url: "https://www.aol.com/over-40-agentic-ai-projects-100510793.html",
    claim: "Gartner predicts 33% of enterprise software applications will include agentic AI by 2028 and at least 15% of day-to-day work decisions will be made autonomously by 2028."
  },
  {
    id: "S54", publisher: "Coupa", tier: "Primary", kind: "Vendor-reported claim",
    title: "The Agentic Enterprise Is Here", date: "2026-08-20",
    url: "https://www.coupa.com/?p=68343",
    claim: "Coupa's September 2026 release describes Navi agents and Coupa MCP to connect AI experiences and agents to live spend data."
  },
  {
    id: "S55", publisher: "Business Wire (Trustpair)", tier: "Primary", kind: "Vendor-reported claim",
    title: "Trustpair and Coupa Expand Partnership to Help Enterprises Prevent AI-Driven Vendor Payment Fraud", date: "2026-03-19",
    url: "https://www.businesswire.com/news/home/20260319613262/en/",
    claim: "Trustpair embeds account validation and vendor verification in procurement and treasury workflows and integrates with SAP, Coupa, Ivalua, Oracle and Kyriba."
  },
  {
    id: "S56", publisher: "SAPinsider", tier: "Secondary", kind: "Documentation",
    title: "Monitor Sensitive Fields with R/3's Dual Control Functionality", date: "n.d.",
    url: "https://sapinsider.org/monitor-sensitive-fields-with-r-3s-dual-control-functionality/",
    claim: "Dual control forces changes to sensitive vendor master fields to be checked by another authorized employee; confirming your own change in FK08 produces an error."
  },
  {
    id: "S57", publisher: "GitHub Docs", tier: "Primary", kind: "Documentation",
    title: "Configuring a publishing source for your GitHub Pages site", date: "accessed 2026-11-28",
    url: "https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site",
    claim: "You can publish when changes are pushed to a specific branch and choose the branch and folder (root or /docs) as the publishing source."
  },
  {
    id: "S58", publisher: "Vercel Docs", tier: "Primary", kind: "Documentation",
    title: "Configure a build", date: "accessed 2026-11-28",
    url: "https://vercel.com/docs/builds/configure-a-build",
    claim: "Choosing the 'Other' framework preset sets the output directory to public if it exists, otherwise the project root."
  }
];

// Gaps that matter: what is missing and which exact source would close it.
export const EVIDENCE_GAPS = [
  {
    rank: 1,
    gap: "No public price for agent-action authorization or payee verification.",
    why: "Every revenue figure in the model depends on ACV. Eftsure and Trustpair do not publish prices [[S17]], so the ACV range is illustrative.",
    check: "Three to five procurement quotes or customer references for Trustpair, Eftsure or SAP AP Assistant add-ons; Vendr or similar price benchmarks; public filings of any listed payment-verification vendor."
  },
  {
    rank: 2,
    gap: "No production measurement that verification is the binding constraint.",
    why: "The tenfold volume case is a thought experiment. I have no observed exception rate, reviewer minutes per exception, or callback turnaround from an AP team running agents.",
    check: "AP benchmark data (APQC Open Standards Benchmarking for accounts payable), the full AFP 2026 survey report (members only; $295 for non-members), and design-partner time studies."
  },
  {
    rank: 3,
    gap: "Eligible-account filter and adoption rates are assumptions.",
    why: "21,041 US firms have 500+ employees [[S51]], but the share running ERP-based AP with agents allowed to propose vendor-master changes is not published. Startup adoption claims (OpenBox, Asymptote) are vendor statements, not verified customers.",
    check: "Census SUSB 2022 tables by employment size and industry; ERP install-base estimates (SAP and Oracle investor materials); customer references from OpenBox and Asymptote Labs."
  }
];
