import find from 'lodash-es/find';

import { LabelNames } from '@/constants/app';

export const targetObjectOptions = [
  { key: 'Contract', value: 'Contract' },
  { key: 'EQuote', value: 'EQuote' },
  { key: 'Quote', value: LabelNames.offer_quote },
  { key: 'Lineitem', value: 'LineItem' }
];
export const mapTargetObject = (obj: string) => find(targetObjectOptions, (each) => each.key === obj)?.value || '-';

export const approvalTypeOptions = [
  { key: 'sequential', value: 'Sequential' },
  { key: 'parallel', value: 'Parallel' }
];
export const mapApprovalType = (appType: string) =>
  find(approvalTypeOptions, (each) => each.key === appType)?.value || '-';

export const entryCriteriaOptions = [
  { key: '>', value: '>' },
  { key: '>=', value: '>=' },
  { key: '<', value: '<' },
  { key: '<=', value: '<=' },
  { key: '=', value: '=' }
];

export const approverRoleOptions = [
  { key: 'CEO', value: 'CEO' },
  { key: 'CFO', value: 'CFO' },
  { key: 'Manager', value: 'Manager' },
  { key: 'Lead', value: 'Lead' }
];

export const bagFinalizedDateOption = { key: 'bagFinalizedDate', value: 'Bag Finalized Date' };
export const sentForApprovalOption = { key: 'sentForApproval', value: 'Sent For Approval' };

export const dueDateOptions = [bagFinalizedDateOption, { key: 'Step1ApprovalDate', value: 'Step 1 Approval Date' }];
export const mapDueDate = (appType: string) => find(dueDateOptions, (each) => each.key === appType)?.value || '-';

export const typeOptions = [
  { key: 'amount', value: 'Amount' },
  { key: 'percentage', value: '%' }
];
export const mapType = (appType: string) => find(typeOptions, (each) => each.key === appType)?.value || '-';

export const defaultProcessStep = {
  approvers: null,
  dependentStepId: null,
  dueDate: '',
  isActive: true,
  operator: '>',
  type: '%'
};

export const filterStepField = (step: any) => ({
  approvers: step?.approvers || null,
  days: step?.days,
  dependentStepId: step?.dependentStepId,
  dueDate: step?.dueDate,
  dueDateCondition: step?.dueDateCondition,
  isActive: !!step?.isActive,
  name: step?.name,
  operator: step?.operator,
  roleId: step?.roleId,
  userId: step?.userId,
  value: step?.value
});
