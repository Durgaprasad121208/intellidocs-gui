import type { AiTemplate } from '../types';

export const INITIAL_TEMPLATES: AiTemplate[] = [
  {
    key: '1',
    name: 'Functional Design Specification (FDS)',
    category: 'Specification',
    department: 'AUT',
    description: 'Generates structured PLC & SCADA control philosophy from P&ID and I/O lists.',
    usageCount: 42,
  },
  {
    key: '2',
    name: 'Factory Acceptance Test (FAT) Protocol',
    category: 'Testing',
    department: 'QDC',
    description: 'Creates step-by-step FAT test cases, I/O loop checks, and interlock matrices.',
    usageCount: 28,
  },
  {
    key: '3',
    name: 'Site Acceptance Test (SAT) Checklist',
    category: 'Commissioning',
    department: 'EIN',
    description: 'Produces field commissioning verification sheets and loop sign-off tables.',
    usageCount: 19,
  },
  {
    key: '4',
    name: 'User Requirements Specification (URS)',
    category: 'Requirements',
    department: 'PRC',
    description: 'Drafts process design basis, operating ranges, and safety interlocks.',
    usageCount: 31,
  },
];
