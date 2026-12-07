import type { OrgAuditRow } from '../types';

export const ORG_AUDIT_ROWS: OrgAuditRow[] = [
  {
    key: '1',
    timestamp: '07 Dec 2026, 15:10',
    actor: 'Rohan Das',
    department: 'EIN',
    action: 'Updated I/O schedule (v1.1)',
    target: 'PRJ-2041 · KWTP-P2-IO-List.xlsx',
    type: 'Document',
  },
  {
    key: '2',
    timestamp: '07 Dec 2026, 14:22',
    actor: 'Karthik Subramanian',
    department: 'AUT',
    action: 'Uploaded PLC backup (v0.2)',
    target: 'PRJ-2041 · KWTP_Filtration_PLC.zap18',
    type: 'Document',
  },
  {
    key: '3',
    timestamp: '07 Dec 2026, 10:05',
    actor: 'Rahul Verma',
    department: 'EIN',
    action: 'Initiated handoff to AUT',
    target: 'PRJ-2045 · Deccan 132kV SCADA',
    type: 'Handoff',
  },
  {
    key: '4',
    timestamp: '05 Dec 2026, 16:40',
    actor: 'Arjun Mehta',
    department: 'PMO',
    action: 'Updated Dept Manager permissions',
    target: 'Roles & permissions',
    type: 'Access',
  },
];
