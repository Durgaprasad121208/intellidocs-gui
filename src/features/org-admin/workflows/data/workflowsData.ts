import type { WorkflowRule } from '../types';

export const INITIAL_WORKFLOWS: WorkflowRule[] = [
  {
    key: '1',
    name: 'Process to Electrical handoff',
    fromDept: 'PRC',
    toDept: 'EIN',
    requireApproval: true,
    autoNotify: true,
    active: true,
  },
  {
    key: '2',
    name: 'Electrical to Automation handoff',
    fromDept: 'EIN',
    toDept: 'AUT',
    requireApproval: true,
    autoNotify: true,
    active: true,
  },
  {
    key: '3',
    name: 'Automation to Software & SCADA',
    fromDept: 'AUT',
    toDept: 'SWD',
    requireApproval: false,
    autoNotify: true,
    active: true,
  },
  {
    key: '4',
    name: 'Quality Gate before Release',
    fromDept: 'SWD',
    toDept: 'QDC',
    requireApproval: true,
    autoNotify: true,
    active: true,
  },
];
