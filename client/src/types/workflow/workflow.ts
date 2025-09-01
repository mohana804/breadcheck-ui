/* eslint-disable */
export enum WorkflowMode {
  Workflow = 'workflow',
  TriggerConfig = 'trigger_config',
  IfConfig = 'if_config',
  ActionConfig = 'action_config',
  LoopConfig = 'loop_config',
  ViewMode = 'view_mode',
  EditMode = 'edit_mode',
  HistoryMode = 'history_mode',
  EntryCriteria = 'entryCriteria',
  UserTask = 'userTask',
  ServiceTask = 'serviceTask',
  ConditionTask = 'conditionTask',
  StartEvent = 'startEvent',
  Reassign = 'reassign',
  Approve = 'approve',
  Reject = 'reject',
  ApprovalMatrix = 'approvalMatrix',
  ExecuteWorkflow = 'executeWorkflow',
  ListenerWorkflow = 'listenerWorkflow'
}

/* eslint-disable */
export enum WorkflowLayoutType {
  ListenerWorkflow = 'Listener Workflow',
  Workflow = 'Workflow',
  History = 'History',
  Approvals = 'Approvals',
  ApprovalMatrix = 'Approval Matrix'
}

/* eslint-disable */
export enum HistoryStatusType {
  CREATED = 'CREATED',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  ABORTED = 'ABORTED',
  CANCELED = 'CANCELED'
}

export enum RequiredApprovalStatus {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  TRUE = 'TRUE',
  FALSE = 'FALSE'
}
