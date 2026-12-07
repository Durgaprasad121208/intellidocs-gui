export interface WorkflowRule {
  key: string;
  name: string;
  fromDept: string;
  toDept: string;
  requireApproval: boolean;
  autoNotify: boolean;
  active: boolean;
}

export interface NewWorkflowFormValues {
  name: string;
  fromDept: string;
  toDept: string;
  requireApproval: boolean;
}
