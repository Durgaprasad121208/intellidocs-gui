export type OrgChartRange = '14d' | '30d' | 'quarter';

export interface OrgKpiItem {
  id: string;
  label: string;
  value: string;
  deltaHighlight?: string;
  delta?: string;
  iconName: 'departments' | 'users' | 'projects' | 'documents' | 'handoffs';
  color: string;
  iconBg: string;
}

export interface DeptActivitySeries {
  labels: string[];
  prc: number[];
  ein: number[];
  aut: number[];
  swd: number[];
  qdc: number[];
}

export interface DeptProjectProgress {
  name: string;
  projectsCount: number;
  percent: number;
  color: string;
}

export interface HandoffStep {
  code: string;
  active?: boolean;
  color?: string;
}

export interface ProjectHandoffFlow {
  id: string;
  title: string;
  steps: HandoffStep[];
}

export interface OnboardingChecklistItem {
  id: string;
  title: string;
  subtitle: string;
  completed: boolean;
}
