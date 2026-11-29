// Worked example (hypothetical): an agent handles a request to change a supplier's bank account, then payment is released.
// Roles: agent, human approver, ERP, payment system. Control types:
//   eval = offline evaluation, monitor = production monitoring, authz = runtime authorization,
//   audit = post-action audit evidence, erp = existing ERP control, verify = payee verification

export const CONTROL_TYPES = {
  eval: "Offline evaluation",
  monitor: "Production monitoring",
  authz: "Runtime authorization",
  audit: "Post-action audit evidence",
  erp: "Existing ERP control",
  verify: "Payee verification"
};

export const STEPS = [
  { id: "intake", n: 1, label: "Request arrives", role: "Supplier or impostor → AP inbox", system: "Email or supplier portal" },
  { id: "extract", n: 2, label: "Agent extracts details", role: "AP agent", system: "Document and LLM extraction" },
  { id: "propose", n: 3, label: "Agent proposes the change", role: "AP agent → ERP", system: "ERP vendor master (API or MCP)" },
  { id: "verify", n: 4, label: "Ownership and origin checked", role: "Vendor-master team, verification service", system: "Payee verification, callback to contact on file" },
  { id: "approve", n: 5, label: "Second person confirms", role: "Human approver", system: "ERP dual control (e.g. SAP FK08)" },
  { id: "schedule", n: 6, label: "Payment scheduled", role: "ERP", system: "Automatic payment run" },
  { id: "release", n: 7, label: "Funds released", role: "Treasury → bank", system: "Payment system, bank fraud monitoring" },
  { id: "evidence", n: 8, label: "Evidence and reconciliation", role: "Internal audit, AP", system: "Audit log, returns, supplier inquiries" }
];

export const CASES = {
  noAuthority: {
    label: "Case A: correct account, missing approval",
    summary: "An impostor emails from a compromised supplier mailbox, a pattern AFP respondents describe [[S08]]. The agent reads every digit correctly. Evaluation says 100%. The action should never execute.",
    stopper: "Runtime authorization at step 3 or the ERP block at step 6. Evaluation cannot stop it, because nothing was misread.",
    erpSolves: "Partly. SAP dual control blocks the automatic payment run until another user confirms [[S10]] [[S11]]. It does not stop a manual payment [[S11]] [[S12]], and it does not tell the approver that the request came from an untrusted channel.",
    steps: {
      intake: { wrong: "The request comes from a compromised or look-alike supplier mailbox. The agent treats the email as an instruction.", control: "authz", owner: "AP manager with security", evidence: "Message headers; channel classified as untrusted", canStop: false },
      extract: { wrong: "Nothing. Extraction is perfect, which gives false comfort.", control: "eval", owner: "AI or automation team", evidence: "A passing field-accuracy score that says nothing about authority", canStop: false },
      propose: { wrong: "The agent holds write access to the vendor master, often through a delegated user token [[S52]], and could commit the change directly.", control: "authz", owner: "Finance systems owner", evidence: "Policy decision: allow draft, deny commit; policy version; inputs read", canStop: true },
      verify: { wrong: "The account belongs to a different entity. A callback to the number in the email would 'confirm' it.", control: "verify", owner: "Vendor-master team", evidence: "Ownership check result; callback to the contact on file, not the email", canStop: true },
      approve: { wrong: "The approver sees a clean agent summary and confirms without independent checks.", control: "erp", owner: "Approver (accountable)", evidence: "Dual-control confirmation log (user, time)", canStop: true },
      schedule: { wrong: "If confirmed, the vendor enters the next payment run.", control: "erp", owner: "ERP", evidence: "Payment proposal and block status", canStop: true },
      release: { wrong: "A manual payment path can bypass the dual-control block [[S11]]. Funds leave.", control: "monitor", owner: "Treasury; bank", evidence: "Originator fraud monitoring now required for ACH originators [[S18]] [[S19]]", canStop: true },
      evidence: { wrong: "Discovered when the real supplier asks why it was not paid. Recovery is unlikely; only 22% of organizations recovered 75% or more of lost funds in 2024 [[S09]].", control: "audit", owner: "Internal audit", evidence: "Who proposed, who confirmed, which checks ran, which policy allowed it", canStop: false }
    }
  },
  wrongDetails: {
    label: "Case B: approved change, wrong account digit",
    summary: "A real supplier really did change banks, and the request is verified. The agent misreads one digit of the account number on a scanned letter, or picks the superseded account from the email thread. Every authority check passes.",
    stopper: "Payee verification at step 4, if it matches ownership to the exact account. Runtime authorization does not help: the action is authorized.",
    erpSolves: "No. Dual control confirms that a second person approved the change; it does not check that the account number is the supplier's.",
    steps: {
      intake: { wrong: "Nothing. The request is genuine and arrives through a known channel.", control: "authz", owner: "AP manager", evidence: "Channel classified as trusted", canStop: false },
      extract: { wrong: "One digit misread, or the older account selected from the thread.", control: "eval", owner: "AI or automation team", evidence: "Field-level accuracy on a golden set; deterministic format checks (IBAN check digits catch most single-character errors; US account numbers have no check digit)", canStop: false },
      propose: { wrong: "Policy allows the proposal because requester and channel are legitimate.", control: "authz", owner: "Finance systems owner", evidence: "Allow decision recorded, correctly", canStop: false },
      verify: { wrong: "A callback confirms 'yes, we changed banks' without reading back the full number. The wrong digits pass.", control: "verify", owner: "Vendor-master team", evidence: "Ownership match on the exact account; read-back on a known channel", canStop: true },
      approve: { wrong: "The approver confirms a change they are authorized to approve.", control: "erp", owner: "Approver", evidence: "Dual-control log shows a valid, wrong approval", canStop: false },
      schedule: { wrong: "Payment is scheduled to the wrong account.", control: "erp", owner: "ERP", evidence: "Payment proposal", canStop: false },
      release: { wrong: "Payment is returned (account does not exist) or lands in someone else's real account.", control: "monitor", owner: "Treasury; bank", evidence: "Return codes; supplier 'where is my payment' inquiries", canStop: false },
      evidence: { wrong: "The truth arrives days or weeks later. This delayed label is the most valuable data in the workflow.", control: "monitor", owner: "AP and internal audit", evidence: "Outcome label linked to the original decision; feeds outcome-based evaluation", canStop: false }
    }
  }
};

// Second workflow, to test whether the thesis generalizes. Hypothetical.
export const GENERALIZATION = {
  title: "Second workflow: an IT service agent grants privileged access (hypothetical)",
  setup: "An engineer asks an IT service agent for production database admin rights for a weekend migration. The agent opens the ticket, checks the request, and grants access through the identity provider.",
  rows: [
    { control: "Offline evaluation", helps: "Tests whether the agent maps requests to the right role.", stops: "No" },
    { control: "Production monitoring", helps: "Flags unusual grants and long-lived access.", stops: "No" },
    { control: "Runtime authorization", helps: "Requires a manager approval and a time limit for privileged roles.", stops: "Yes, at the identity provider or privileged-access system" },
    { control: "Post-action audit evidence", helps: "Shows who requested, approved and used the access.", stops: "No" }
  ],
  verdict: "The pattern generalizes: the same four controls apply and only the system at the enforcement point can stop execution. The startup opportunity does not. Here the enforcement point and the authoritative record (the directory, the role model) both sit inside the identity provider, and Okta, Microsoft and Palo Alto Networks now sell agent identity and privileged-access controls [[S27]] [[S25]] [[S29]]. Finance differs in two ways: the authoritative record for a bank account is outside the company, and a wrong action moves money that is hard to recover."
};

// The one fictional record used on the overview. Only the missing approval or the wrong digit animates.
export const RECORD = {
  supplier: "Halvorsen Freight Ltd. (fictional)",
  request: "Change remittance bank account",
  nextPayment: "$48,200 on the next payment run (illustrative)",
  source: "306447",
  cases: {
    A: {
      tab: "Correct account, missing approval",
      channel: "Email, reply-to address changed",
      extracted: "306447",
      approval: null,
      authority: { ok: false, text: "No authorized approver. The request came from an untrusted channel." },
      correctness: { ok: true, text: "All 6 digits match the source document." },
      kind: "A security problem",
      lesson: "The action is correct but not authorized. A better model would not help, because nothing was misread.",
      catches: "Runtime authorization (L4) holds the change as a draft until an approver confirms through a known channel. The ERP payment block (L0) is the backstop for automatic runs."
    },
    B: {
      tab: "Approved change, wrong account digit",
      channel: "Supplier portal, verified contact",
      extracted: "306487",
      approval: "Second approver, AP lead · callback to the number on file",
      authority: { ok: true, text: "Approved by an authorized second approver after a callback." },
      correctness: { ok: false, text: "Digit 5 reads 8; the source document says 4." },
      kind: "An evaluation problem",
      lesson: "The action is authorized but not correct. Authorization would not help, because the change really is approved.",
      catches: "Payee verification against the exact account (L0) stops the payment. Outcome-based evaluation (L5) decides how much autonomy the agent keeps on scanned letters."
    }
  }
};
