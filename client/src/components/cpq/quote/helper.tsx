import startCase from 'lodash-es/startCase';

export const STATUS_DRAFT = 'draft';
// remove this status once backed is updated to return small-case Draft
export const STATUS_DRAFT_TEMP = 'Draft';
export const STATUS_SAVED = 'saved';
export const STATUS_SAVED_TEMP = 'Saved';
export const STATUS_APPRVL_EVAL = 'ApprovalEvaluation';
export const STATUS_AWAIT_APPRVL = 'awaitingApproval';
export const STATUS_RDY_FOR_FINALIZATION = 'readyForFinalization';
export const STATUS_FINALIZED = 'finalized';
export const STATUS_GENERATED = 'generated';
export const STATUS_PRESENTED = 'presented';
export const STATUS_ACCEPTED = 'accepted';
export const STATUS_CONTRACT_CREATED = 'contractCreated';
export const STATUS_VALIDATED = 'validated';
export const STATUS_APPROVED = 'approved';
export const STATUS_CLOSED = 'closed';

export const getQuoteStatuses = () => {
  return [
    { content: STATUS_DRAFT },
    { content: STATUS_SAVED },
    { content: STATUS_APPRVL_EVAL },
    { content: STATUS_AWAIT_APPRVL },
    { content: STATUS_RDY_FOR_FINALIZATION },
    { content: STATUS_FINALIZED },
    { content: STATUS_GENERATED },
    { content: STATUS_PRESENTED },
    { content: STATUS_ACCEPTED },
    { content: STATUS_CONTRACT_CREATED },
    { content: STATUS_VALIDATED },
    { content: STATUS_APPROVED },
    { content: STATUS_CLOSED }
  ];
};

export const hasPrimaryActionForQuote = (status: string) => {
  const statusesEligibleForActions = [
    STATUS_DRAFT,
    STATUS_DRAFT_TEMP,
    STATUS_SAVED,
    STATUS_SAVED_TEMP,
    STATUS_RDY_FOR_FINALIZATION,
    STATUS_APPROVED,
    STATUS_FINALIZED,
    STATUS_GENERATED,
    STATUS_PRESENTED,
    STATUS_ACCEPTED
  ];
  return statusesEligibleForActions.includes(status);
};

export const hasPrimaryActionForContract = (status: string) => {
  const statusesEligibleForActions = [
    STATUS_DRAFT,
    STATUS_DRAFT_TEMP,
    STATUS_SAVED,
    STATUS_RDY_FOR_FINALIZATION,
    STATUS_FINALIZED,
    STATUS_VALIDATED,
    STATUS_APPROVED,
    STATUS_GENERATED,
    STATUS_PRESENTED
  ];
  return statusesEligibleForActions.includes(status);
};

export const LBL_DRAFT = 'Draft';
export const LBL_SAVED = 'Saved';
export const LBL_EVAL_APPRVLS = 'Evaluating Approvals';
export const LBL_AWAITING_APPRVLS = 'Awaiting Approval';
export const LBL_SUBMIT_FOR_APPRVL = 'Submit for Approval';
export const LBL_FINALIZE = 'Finalize';
export const LBL_GENERATE = 'Generate';
export const LBL_PRESENT = 'Present';
export const LBL_ACCEPT = 'Accept';
export const LBL_GENERATE_CONTRACT = 'Generate Contract';
export const LBL_CLOSED = 'Closed';
export const LBL_VALIDATE = 'Validate';

const statusLabelActionKeyMap: Record<string, string> = {
  [LBL_ACCEPT]: 'accept',
  [LBL_FINALIZE]: 'finalize',
  [LBL_GENERATE]: 'generate',
  [LBL_GENERATE_CONTRACT]: 'generateContract',
  [LBL_PRESENT]: 'present',
  [LBL_SUBMIT_FOR_APPRVL]: 'submitForApproval',
  [LBL_VALIDATE]: 'validate'
};

export const getQuoteActionByStatus = (status: string) => {
  const statusMap = new Map();
  statusMap.set(STATUS_DRAFT, LBL_SUBMIT_FOR_APPRVL);
  statusMap.set(STATUS_DRAFT_TEMP, LBL_SUBMIT_FOR_APPRVL);
  statusMap.set(STATUS_SAVED, LBL_SUBMIT_FOR_APPRVL);
  statusMap.set(STATUS_SAVED_TEMP, LBL_SUBMIT_FOR_APPRVL);
  statusMap.set(STATUS_APPRVL_EVAL, LBL_EVAL_APPRVLS);
  statusMap.set(STATUS_AWAIT_APPRVL, LBL_AWAITING_APPRVLS);
  statusMap.set(STATUS_RDY_FOR_FINALIZATION, LBL_FINALIZE);
  statusMap.set(STATUS_FINALIZED, LBL_GENERATE);
  statusMap.set(STATUS_GENERATED, LBL_PRESENT);
  statusMap.set(STATUS_APPROVED, LBL_FINALIZE);
  statusMap.set(STATUS_PRESENTED, LBL_ACCEPT);
  statusMap.set(STATUS_ACCEPTED, LBL_GENERATE_CONTRACT);
  statusMap.set(STATUS_CONTRACT_CREATED, LBL_CLOSED);

  const hasPrimary = hasPrimaryActionForQuote(status);
  const label = statusMap.get(status) || startCase(status);
  // console.log({ hasPrimary, label });
  return { actionKey: statusLabelActionKeyMap?.[label], hasPrimary, label };
};

export const getContractActionByStatus = (status: string) => {
  const statusMap = new Map<string, string>();
  statusMap.set(STATUS_DRAFT_TEMP, LBL_SUBMIT_FOR_APPRVL);
  statusMap.set(STATUS_DRAFT, LBL_SUBMIT_FOR_APPRVL);
  statusMap.set(STATUS_SAVED, LBL_SUBMIT_FOR_APPRVL);
  statusMap.set(STATUS_APPRVL_EVAL, LBL_EVAL_APPRVLS);
  statusMap.set(STATUS_AWAIT_APPRVL, LBL_AWAITING_APPRVLS);
  statusMap.set(STATUS_RDY_FOR_FINALIZATION, LBL_FINALIZE);
  statusMap.set(STATUS_FINALIZED, LBL_VALIDATE);
  statusMap.set(STATUS_VALIDATED, LBL_SUBMIT_FOR_APPRVL);
  statusMap.set(STATUS_APPROVED, LBL_GENERATE);
  statusMap.set(STATUS_GENERATED, LBL_PRESENT);
  statusMap.set(STATUS_PRESENTED, LBL_ACCEPT);
  statusMap.set(STATUS_ACCEPTED, LBL_CLOSED);

  const hasPrimary = hasPrimaryActionForContract(status);
  const label = statusMap.get(status) || startCase(status);

  return { actionKey: statusLabelActionKeyMap?.[label], hasPrimary, label };
};
