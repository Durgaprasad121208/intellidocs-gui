import type { NumberingScheme } from '../types';

export const INITIAL_SCHEMES: NumberingScheme[] = [
  {
    key: '1',
    docType: 'P&ID Drawing',
    pattern: '{PROJ}-{DEPT}-PID-{SEQ:3}',
    example: 'KWTP-P2-PID-001',
    revisionStyle: 'Alphabetic (Rev A, B, C)',
    active: true,
  },
  {
    key: '2',
    docType: 'Functional Design Spec (FDS)',
    pattern: '{PROJ}-{DEPT}-FDS-{SEQ:3}',
    example: 'KWTP-P2-FDS-001',
    revisionStyle: 'Numeric (v1.0, v1.1)',
    active: true,
  },
  {
    key: '3',
    docType: 'I/O Schedule',
    pattern: '{PROJ}-{DEPT}-IO-{SEQ:3}',
    example: 'KWTP-P2-IO-001',
    revisionStyle: 'Numeric (v1.0, v1.1)',
    active: true,
  },
  {
    key: '4',
    docType: 'Cable Schedule',
    pattern: '{PROJ}-{DEPT}-CBL-{SEQ:3}',
    example: 'KWTP-P2-CBL-001',
    revisionStyle: 'Alphabetic (Rev A, B, C)',
    active: true,
  },
];
