export type AuditSeverity = 'Info' | 'Warning' | 'Critical';
export type AuditCategory =
  | 'Tenant'
  | 'Security'
  | 'Billing'
  | 'Storage'
  | 'Access';

export interface AuditLogItem {
  key: string;
  eventId: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorInitials: string;
  organisationName: string;
  category: AuditCategory;
  action: string;
  resource: string;
  severity: AuditSeverity;
  ipAddress: string;
  details: string;
}
