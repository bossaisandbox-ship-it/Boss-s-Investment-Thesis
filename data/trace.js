// Trace of one hypothetical agent action through the stack, used by the 3D view.
// status: "pass" (layer lets it through), "stop" (layer can stop execution), "backstop" (later safety net),
//         "partial" (helps only under conditions), "after" (sees it after the fact)

export const TRACE_STATUS = {
  pass: "Passes through",
  stop: "Stops it here",
  backstop: "Backstop",
  partial: "Helps only partly",
  after: "Sees it afterward"
};

export const TRACES = {
  A: {
    label: "Case A: correct account, missing approval",
    short: "An impostor emails new bank details; the agent reads them perfectly.",
    steps: [
      { layer: "L5", status: "pass", text: "Before launch, offline evaluation cleared the agent: field accuracy is perfect. That is false comfort, because nothing here was misread." },
      { layer: "L1", status: "pass", text: "The agent reads the email and proposes a change to the supplier's bank account." },
      { layer: "L2", status: "pass", text: "The agent holds a valid token with write access to the vendor master. Identity confirms who the agent is, not whether this request is legitimate." },
      { layer: "L3", status: "pass", text: "No prompt injection to detect, just a convincing impostor. AI application security is not built to judge business fraud." },
      { layer: "L4", status: "stop", text: "Stopped. Policy: bank changes that arrive by email may be drafted, never committed. The change waits for out-of-band verification." },
      { layer: "L0", status: "backstop", text: "Backstop. SAP dual control blocks the automatic payment run until a second user confirms [[S11]], but the block does not cover manual payments [[S12]]." },
      { layer: "L6", status: "after", text: "The trace records the blocked attempt, step by step." },
      { layer: "L7", status: "after", text: "Evidence survives: request channel, inputs the agent read, policy version and the decision." }
    ]
  },
  B: {
    label: "Case B: approved change, wrong account digit",
    short: "A real supplier changed banks and the change is approved; the agent misreads one digit of the account.",
    steps: [
      { layer: "L5", status: "partial", text: "Offline evaluation catches the error rate only if scanned letters are in the test set. If it does, the agent stays propose-only for scanned inputs." },
      { layer: "L1", status: "pass", text: "The agent misreads one digit of the new account and proposes the change." },
      { layer: "L2", status: "pass", text: "Valid token, legitimate request. Nothing for identity to object to." },
      { layer: "L3", status: "pass", text: "Nothing malicious to detect." },
      { layer: "L4", status: "pass", text: "Allowed: the requester, channel and approver are all authorized. Authorization cannot see that the digits are wrong." },
      { layer: "L0", status: "stop", text: "Stopped only if payee verification matches ownership to the exact account number. Otherwise dual control confirms a valid but wrong approval." },
      { layer: "L6", status: "after", text: "If it slipped through: the payment is returned, or the supplier asks weeks later where it is." },
      { layer: "L7", status: "after", text: "That outcome links back to the original decision. These delayed labels are the data that lets evaluation compound." }
    ]
  }
};
