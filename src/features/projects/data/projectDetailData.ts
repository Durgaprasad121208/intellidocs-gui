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

export interface FileVersionEntry {
  version: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  date: string;
  summary: string;
  lines: string[];
}

export interface DocumentVersionHistory {
  fileKey: string;
  fileName: string;
  dept: string;
  versions: FileVersionEntry[];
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

export const DOCUMENT_VERSION_HISTORIES: DocumentVersionHistory[] = [
  {
    fileKey: '1',
    fileName: 'KWTP-P2-PID-001 Filtration P&ID.pdf',
    dept: 'PRC',
    versions: [
      {
        version: 'v3.0',
        author: 'Priya Nair',
        authorInitials: 'PN',
        authorColor: '#b42318',
        date: '2 d ago',
        summary: 'Added turbidity analyser AIT-104 and backwash interlock',
        lines: [
          'Sheet 1: Rapid Gravity Filter Inlet Header',
          '- Inlet Valve XV-101 (DN400 Butterfly, Fail-Close)',
          '- Differential Pressure Transmitter DPT-101 (0-2.5 bar)',
          '+ Turbidity Analyser AIT-104 (0-10 NTU, 4-20mA HART)',
          '+ Backwash Interlock: Trigger if AIT-104 > 2.0 NTU for 120s',
          'Sheet 2: Air Scour & Backwash Pumps P-101A/B',
          '- Backwash Flow Transmitter FT-103 (0-600 m3/h)',
        ],
      },
      {
        version: 'v2.0',
        author: 'Meera Joshi',
        authorInitials: 'MJ',
        authorColor: '#344054',
        date: '6 d ago',
        summary: 'Updated flow transmitter range for backwash header',
        lines: [
          'Sheet 1: Rapid Gravity Filter Inlet Header',
          '- Inlet Valve XV-101 (DN400 Butterfly, Fail-Close)',
          '- Differential Pressure Transmitter DPT-101 (0-2.5 bar)',
          'Sheet 2: Air Scour & Backwash Pumps P-101A/B',
          '- Backwash Flow Transmitter FT-103 (0-600 m3/h)',
          '- Drain Valve XV-105 (DN300 Pneumatic)',
        ],
      },
      {
        version: 'v1.0',
        author: 'Priya Nair',
        authorInitials: 'PN',
        authorColor: '#b42318',
        date: '14 d ago',
        summary: 'Initial baseline P&ID issued for internal review',
        lines: [
          'Sheet 1: Rapid Gravity Filter Inlet Header',
          '- Inlet Valve XV-101 (DN350 Butterfly, Fail-Close)',
          '- Differential Pressure Transmitter DPT-101 (0-2.0 bar)',
          'Sheet 2: Air Scour & Backwash Pumps P-101A/B',
          '- Backwash Flow Transmitter FT-103 (0-500 m3/h)',
        ],
      },
    ],
  },
  {
    fileKey: '2',
    fileName: 'KWTP-P2-FDS Functional Design Specification.docx',
    dept: 'AUT',
    versions: [
      {
        version: 'v1.0',
        author: 'Sneha Kulkarni',
        authorInitials: 'SK',
        authorColor: '#3f6b2a',
        date: '6 d ago',
        summary: 'Completed Section 3 Backwash Sequence & PLC alarm matrix',
        lines: [
          '1. System Architecture: Siemens S7-1500 + WinCC Unified',
          '2. Operating Modes: Auto / Semi-Auto / Manual / Maintenance',
          '3. Filtration Backwash Sequence:',
          '   - Step 1: Close XV-101, wait for ZSC-101',
          '   - Step 2: Air scour BL-101 for 180s',
          '   - Step 3: Backwash pump P-101A/B at 450 m3/h for 300s',
          '4. Alarm & Trip Matrix: High Turbidity > 2.0 NTU',
        ],
      },
      {
        version: 'v0.2',
        author: 'Karthik Subramanian',
        authorInitials: 'KS',
        authorColor: '#7c3aed',
        date: '10 d ago',
        summary: 'AI Doc Studio initial draft from P&ID and I/O list',
        lines: [
          '1. System Architecture: Siemens S7-1500 + WinCC Unified',
          '2. Operating Modes: Auto / Manual',
          '3. Filtration Backwash Sequence:',
          '   - Step 1: Close XV-101',
          '   - Step 2: Air scour BL-101 for 120s',
          '   - Step 3: Backwash pump P-101A at 400 m3/h',
        ],
      },
    ],
  },
  {
    fileKey: '3',
    fileName: 'KWTP-P2-IO-List.xlsx',
    dept: 'EIN',
    versions: [
      {
        version: 'v1.1',
        author: 'Rohan Das',
        authorInitials: 'RD',
        authorColor: '#a15c07',
        date: '2 h ago',
        summary: 'Added 20% spare DI/DO channels and AIT-104 AI tag',
        lines: [
          'Total I/O Count: 412 (344 active + 68 spare)',
          'AI-104: AIT-104 Filter Outlet Turbidity (4-20mA HART)',
          'DI-101: XV-101 Open Limit Switch (24VDC)',
          'DI-102: XV-101 Close Limit Switch (24VDC)',
          'DO-101: XV-101 Open Solenoid Command',
        ],
      },
      {
        version: 'v1.0',
        author: 'Rahul Verma',
        authorInitials: 'RV',
        authorColor: '#a15c07',
        date: '4 d ago',
        summary: 'Issued baseline I/O schedule for panel fabrication',
        lines: [
          'Total I/O Count: 342 (342 active + 0 spare)',
          'DI-101: XV-101 Open Limit Switch (24VDC)',
          'DI-102: XV-101 Close Limit Switch (24VDC)',
          'DO-101: XV-101 Open Solenoid Command',
        ],
      },
    ],
  },
];
