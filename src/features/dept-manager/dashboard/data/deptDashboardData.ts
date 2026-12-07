import type {
  DeptKpiItem,
  DeptProjectRow,
  HandoffInboxCardItem,
  QuickActionItem,
} from '../types';

export const DEPT_QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'onboard',
    title: 'Onboard project',
    subtitle: 'Start a new project',
    route: '/projects',
    iconName: 'folder',
    color: '#3f6b2a',
    iconBg: 'rgba(63, 107, 42, 0.12)',
  },
  {
    id: 'ai-draft',
    title: 'Draft with AI',
    subtitle: 'FDS, FAT, SAT, URS...',
    route: '/ai-studio',
    iconName: 'sparkles',
    color: '#7c3aed',
    iconBg: 'rgba(124, 58, 237, 0.10)',
  },
  {
    id: 'upload',
    title: 'Upload files',
    subtitle: 'Drawings, code, specs',
    route: '/vault',
    iconName: 'upload',
    color: '#6d28d9',
    iconBg: 'rgba(109, 40, 217, 0.10)',
  },
  {
    id: 'transmittal',
    title: 'Send to client',
    subtitle: 'Create a transmittal',
    route: '/transmittals',
    iconName: 'send',
    color: '#a15c07',
    iconBg: 'rgba(161, 92, 7, 0.10)',
  },
];

export const DEPT_KPI_ITEMS: DeptKpiItem[] = [
  {
    id: 'active',
    label: 'Active in my department',
    value: '4',
    deltaHighlight: '+1',
    delta: 'vs last month',
    iconName: 'folder',
    color: '#b42318',
    iconBg: 'rgba(180, 35, 24, 0.10)',
  },
  {
    id: 'handoffs',
    label: 'Incoming handoffs',
    value: '2',
    iconName: 'inbox',
    color: '#b42318',
    iconBg: 'rgba(180, 35, 24, 0.10)',
  },
  {
    id: 'revisions',
    label: 'Open client revisions',
    value: '3',
    deltaHighlight: '-2',
    delta: 'vs last month',
    deltaNegative: true,
    iconName: 'send',
    color: '#3f6b2a',
    iconBg: 'rgba(63, 107, 42, 0.12)',
  },
  {
    id: 'ai-drafts',
    label: 'AI drafts this month',
    value: '11',
    deltaHighlight: '+40%',
    delta: 'vs last month',
    iconName: 'sparkles',
    color: '#7c3aed',
    iconBg: 'rgba(124, 58, 237, 0.10)',
  },
];

export const DEPT_PROJECTS_ROWS: DeptProjectRow[] = [
  {
    key: '1',
    title: 'Kaveri WTP Phase 2 · Filtration & Dosing',
    subtitle: 'PRJ-2041 · Kaveri Municipal Water Board',
    journey: [
      { code: 'PRC' },
      { code: 'EIN', active: true, color: '#a15c07' },
      { code: 'AUT', active: true, color: '#b42318' },
    ],
    progress: 62,
    team: [
      { initials: 'PN', color: '#b42318' },
      { initials: 'MJ', color: '#344054' },
      { initials: 'RV', color: '#a15c07' },
      { initials: 'RS', color: '#3f6b2a' },
      { initials: 'SK', color: '#7c3aed' },
      { initials: 'AM', color: '#475467' },
    ],
    dueDate: '14 Dec',
  },
  {
    key: '2',
    title: 'Orion API Block · Batch Automation',
    subtitle: 'PRJ-2038 · Orion Pharma',
    journey: [
      { code: 'PRC' },
      { code: 'AUT' },
      { code: 'SWD', active: true, color: '#7c3aed' },
    ],
    progress: 78,
    team: [
      { initials: 'PN', color: '#b42318' },
      { initials: 'SK', color: '#3f6b2a' },
      { initials: 'DN', color: '#475467' },
      { initials: 'VR', color: '#7c3aed' },
      { initials: 'AK', color: '#a15c07' },
    ],
    dueDate: '21 Dec',
  },
  {
    key: '3',
    title: 'Coastal Desalination HMI Upgrade',
    subtitle: 'PRJ-2050 · Coastline Marine Controls',
    journey: [
      { code: 'AUT' },
      { code: 'SWD' },
      { code: 'PMO', active: true, color: '#344054' },
    ],
    progress: 91,
    team: [
      { initials: 'SK', color: '#3f6b2a' },
      { initials: 'KS', color: '#a15c07' },
      { initials: 'VR', color: '#7c3aed' },
      { initials: 'NB', color: '#b42318' },
      { initials: 'TJ', color: '#475467' },
    ],
    dueDate: '11 Dec',
  },
  {
    key: '4',
    title: 'Pump Station Telemetry Rollout',
    subtitle: 'PRJ-2052 · Kaveri Municipal Water Board',
    journey: [{ code: 'AUT', active: true, color: '#b42318' }],
    progress: 8,
    team: [{ initials: 'SK', color: '#3f6b2a' }],
    dueDate: '4 Jan',
  },
];

export const DEPT_HANDOFF_INBOX: HandoffInboxCardItem[] = [
  {
    id: '1',
    projectTitle: 'PRJ-2045 Deccan 132kV Substation SCADA',
    status: 'Pending',
    fromCode: 'EIN',
    toCode: 'AUT',
    fromPerson: 'Rahul Verma',
    timeAgo: '5 h ago',
    message:
      'SLD draft ready. Need RTU and gateway scoping from Automation.',
  },
  {
    id: '2',
    projectTitle: 'PRJ-2041 Kaveri WTP Phase 2',
    status: 'Accepted',
    fromCode: 'PRC',
    toCode: 'AUT',
    fromPerson: 'Priya Nair',
    timeAgo: '3 d ago',
    message:
      'P&IDs approved at client Rev C. Please start control philosophy.',
  },
];
