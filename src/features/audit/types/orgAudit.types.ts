export interface OrgAuditRow {
  key: string;
  timestamp: string;
  actor: string;
  department: string;
  action: string;
  target: string;
  type: 'Document' | 'Handoff' | 'Access' | 'Security';
}
