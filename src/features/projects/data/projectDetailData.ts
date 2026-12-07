export interface ProjectFileRow {
  key: string;
  name: string;
  meta: string;
  fileType: 'pdf' | 'doc' | 'sheet' | 'plc' | 'cad';
  dept: string;
  version: string;
  authorInitials: string;
  authorColor: string;
  lastChange: string;
  clientStatus: string;
}

export interface ProjectActivityItem {
  id: string;
  text: string;
  subtext: string;
  iconName: 'upload' | 'users' | 'check' | 'code' | 'edit' | 'send';
}

export interface ProjectTeamMember {
  id: string;
  initials: string;
  color: string;
  name: string;
  role: string;
  dept: string;
}

export interface ProjectDetailStage {
  name: string;
  subtitle: string;
  status: 'done' | 'active' | 'pending';
  badge?: string;
  color: string;
}

export const PROJECT_DETAIL_STAGES: ProjectDetailStage[] = [
  {
    name: 'Process Engineering',
    subtitle: 'Handed over 3 d ago',
    status: 'done',
    color: '#3f6b2a',
  },
  {
    name: 'Electrical & Instrumentation',
    subtitle: 'Rahul Verma · 2 users',
    status: 'active',
    badge: 'Now',
    color: '#a15c07',
  },
  {
    name: 'Automation & Controls',
    subtitle: 'Sneha Kulkarni · 2 users',
    status: 'active',
    badge: 'Now',
    color: '#b42318',
  },
  {
    name: 'Client',
    subtitle: 'Rev C approved for P&IDs',
    status: 'pending',
    color: '#475467',
  },
];

export const PROJECT_FILES_DATA: ProjectFileRow[] = [
  {
    key: '1',
    name: 'KWTP-P2-PID-001 Filtration P&ID.pdf',
    meta: 'Drawing · 4.2 MB',
    fileType: 'pdf',
    dept: 'PRC',
    version: 'v3.0',
    authorInitials: 'PN',
    authorColor: '#b42318',
    lastChange: '2 d ago',
    clientStatus: 'Rev C',
  },
  {
    key: '2',
    name: 'KWTP-P2-FDS Functional Design Specification.docx',
    meta: 'Specification · AI draft',
    fileType: 'doc',
    dept: 'AUT',
    version: 'v1.0',
    authorInitials: 'SK',
    authorColor: '#3f6b2a',
    lastChange: '6 d ago',
    clientStatus: 'Rev A',
  },
  {
    key: '3',
    name: 'KWTP-P2-IO-List.xlsx',
    meta: 'Schedule · 412 I/O',
    fileType: 'sheet',
    dept: 'EIN',
    version: 'v1.1',
    authorInitials: 'RD',
    authorColor: '#a15c07',
    lastChange: '2 h ago',
    clientStatus: '—',
  },
  {
    key: '4',
    name: 'KWTP_Filtration_PLC.zap18',
    meta: 'PLC program · TIA Portal V18',
    fileType: 'plc',
    dept: 'AUT',
    version: 'v0.2',
    authorInitials: 'KS',
    authorColor: '#b42318',
    lastChange: '3 h ago',
    clientStatus: '—',
  },
  {
    key: '5',
    name: 'KWTP-P2-Cable-Schedule.dwg',
    meta: 'Drawing · 2.1 MB',
    fileType: 'cad',
    dept: 'EIN',
    version: 'v0.3',
    authorInitials: 'RV',
    authorColor: '#a15c07',
    lastChange: '1 d ago',
    clientStatus: '—',
  },
  {
    key: '6',
    name: 'KWTP-P2-Control-Narrative.docx',
    meta: 'Specification · 860 KB',
    fileType: 'doc',
    dept: 'PRC',
    version: 'v2.0',
    authorInitials: 'MJ',
    authorColor: '#475467',
    lastChange: '9 d ago',
    clientStatus: 'Rev B',
  },
];

export const PROJECT_RECENT_ACTIVITY: ProjectActivityItem[] = [
  {
    id: '1',
    text: 'Priya Nair uploaded v3.0 of Filtration P&ID',
    subtext: 'Added turbidity analyser AIT-104 · 2 d ago',
    iconName: 'upload',
  },
  {
    id: '2',
    text: 'Sneha Kulkarni assigned Karthik, Divya to this project',
    subtext: '2 d ago',
    iconName: 'users',
  },
  {
    id: '3',
    text: 'Rahul Verma accepted the handoff from Process Engineering',
    subtext: '3 d ago',
    iconName: 'check',
  },
  {
    id: '4',
    text: 'Karthik Subramanian uploaded v0.2 of Filtration PLC',
    subtext: 'FB_Backwash sequence added · 3 h ago',
    iconName: 'code',
  },
  {
    id: '5',
    text: 'Rohan Das edited I/O list',
    subtext: 'Spare 20% per DI/DO card · 2 h ago',
    iconName: 'edit',
  },
  {
    id: '6',
    text: 'Nikhil Bansal sent Rev A of FDS',
    subtext: 'to Kaveri Municipal Water Board · 5 d ago',
    iconName: 'send',
  },
];

export const PROJECT_TEAM_MEMBERS: ProjectTeamMember[] = [
  {
    id: '1',
    initials: 'PN',
    color: '#b42318',
    name: 'Priya Nair',
    role: 'Manager',
    dept: 'PRC',
  },
  {
    id: '2',
    initials: 'MJ',
    color: '#344054',
    name: 'Meera Joshi',
    role: 'Engineer',
    dept: 'PRC',
  },
  {
    id: '3',
    initials: 'RV',
    color: '#a15c07',
    name: 'Rahul Verma',
    role: 'Manager',
    dept: 'EIN',
  },
  {
    id: '4',
    initials: 'SK',
    color: '#3f6b2a',
    name: 'Sneha Kulkarni',
    role: 'Manager',
    dept: 'AUT',
  },
  {
    id: '5',
    initials: 'KS',
    color: '#7c3aed',
    name: 'Karthik Subramanian',
    role: 'Engineer',
    dept: 'AUT',
  },
];
