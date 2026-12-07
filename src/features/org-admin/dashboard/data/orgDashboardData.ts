import type {
  DeptActivitySeries,
  DeptProjectProgress,
  OnboardingChecklistItem,
  OrgChartRange,
  OrgKpiItem,
  ProjectHandoffFlow,
} from '../types';

export const ORG_KPI_ITEMS: OrgKpiItem[] = [
  {
    id: 'departments',
    label: 'Departments',
    value: '6',
    iconName: 'departments',
    color: '#3f6b2a',
    iconBg: 'rgba(63, 107, 42, 0.12)',
  },
  {
    id: 'users',
    label: 'Users',
    value: '47 / 50',
    deltaHighlight: '+4',
    delta: 'this month',
    iconName: 'users',
    color: '#7c3aed',
    iconBg: 'rgba(124, 58, 237, 0.10)',
  },
  {
    id: 'projects',
    label: 'Active projects',
    value: '5',
    iconName: 'projects',
    color: '#6d28d9',
    iconBg: 'rgba(109, 40, 217, 0.10)',
  },
  {
    id: 'documents',
    label: 'Documents',
    value: '1,279',
    deltaHighlight: '+9%',
    delta: 'vs last month',
    iconName: 'documents',
    color: '#a15c07',
    iconBg: 'rgba(161, 92, 7, 0.10)',
  },
  {
    id: 'handoffs',
    label: 'Pending handoffs',
    value: '1',
    iconName: 'handoffs',
    color: '#b42318',
    iconBg: 'rgba(180, 35, 24, 0.10)',
  },
];

export const DEPT_ACTIVITY_DATA: Record<OrgChartRange, DeptActivitySeries> = {
  '14d': {
    labels: [
      '22 Nov', '23 Nov', '24 Nov', '25 Nov', '26 Nov', '27 Nov', '28 Nov',
      '29 Nov', '30 Nov', '1 Dec', '2 Dec', '3 Dec', '4 Dec', '5 Dec',
    ],
    prc: [4, 11, 7, 14, 10, 6, 13, 9, 5, 12, 8, 4, 11, 7],
    ein: [8, 10, 11, 8, 3, 10, 6, 13, 9, 5, 11, 9, 5, 11],
    aut: [11, 5, 4, 9, 8, 4, 10, 6, 3, 10, 5, 9, 8, 4],
    swd: [8, 4, 9, 7, 11, 8, 5, 12, 7, 4, 11, 9, 4, 10],
    qdc: [11, 4, 5, 11, 7, 3, 10, 6, 13, 8, 4, 12, 6, 4],
  },
  '30d': {
    labels: ['W1', 'W2', 'W3', 'W4', 'W5'],
    prc: [42, 48, 39, 51, 46],
    ein: [36, 41, 44, 38, 45],
    aut: [31, 35, 38, 42, 39],
    swd: [38, 33, 41, 46, 42],
    qdc: [34, 39, 43, 40, 44],
  },
  quarter: {
    labels: ['Oct', 'Nov', 'Dec'],
    prc: [165, 182, 194],
    ein: [148, 161, 174],
    aut: [132, 145, 158],
    swd: [154, 168, 181],
    qdc: [141, 159, 172],
  },
};

export const DEPT_PROJECTS_PROGRESS: DeptProjectProgress[] = [
  { name: 'Automation & Controls', projectsCount: 4, percent: 80, color: '#c84b31' },
  { name: 'Process Engineering', projectsCount: 3, percent: 60, color: '#3f6b2a' },
  { name: 'Quality & Document Control', projectsCount: 5, percent: 100, color: '#5b8c2a' },
  { name: 'Electrical & Instrumentation', projectsCount: 2, percent: 40, color: '#a15c07' },
  { name: 'Software Development', projectsCount: 2, percent: 40, color: '#7c3aed' },
  { name: 'Project Delivery', projectsCount: 2, percent: 40, color: '#475467' },
];

export const PROJECT_HANDOFF_FLOWS: ProjectHandoffFlow[] = [
  {
    id: '1',
    title: 'PRJ-2041 Kaveri WTP Phase 2',
    steps: [
      { code: 'PRC' },
      { code: 'EIN' },
      { code: 'AUT', active: true, color: '#b42318' },
      { code: 'CLIENT' },
    ],
  },
  {
    id: '2',
    title: 'PRJ-2038 Orion API Batch Automation',
    steps: [
      { code: 'PRC' },
      { code: 'AUT' },
      { code: 'SWD', active: true, color: '#7c3aed' },
      { code: 'CLIENT' },
    ],
  },
  {
    id: '3',
    title: 'PRJ-2050 Coastal Desalination HMI',
    steps: [
      { code: 'AUT' },
      { code: 'SWD' },
      { code: 'PMO', active: true, color: '#344054' },
      { code: 'CLIENT' },
    ],
  },
  {
    id: '4',
    title: 'PRJ-2045 Deccan 132kV SCADA',
    steps: [
      { code: 'EIN', active: true, color: '#a15c07' },
      { code: 'CLIENT' },
    ],
  },
];

export const ORG_ONBOARDING_CHECKLIST: OnboardingChecklistItem[] = [
  {
    id: '1',
    title: 'Create departments',
    subtitle: '6 departments',
    completed: true,
  },
  {
    id: '2',
    title: 'Define roles & permissions',
    subtitle: '5 roles',
    completed: true,
  },
  {
    id: '3',
    title: 'Invite users',
    subtitle: '47 of 50 seats used',
    completed: true,
  },
];
