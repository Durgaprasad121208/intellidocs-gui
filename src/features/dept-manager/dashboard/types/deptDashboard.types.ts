export interface QuickActionItem {
  id: string;
  title: string;
  subtitle: string;
  route: string;
  iconName: 'folder' | 'sparkles' | 'upload' | 'send';
  color: string;
  iconBg: string;
}

export interface DeptKpiItem {
  id: string;
  label: string;
  value: string;
  deltaHighlight?: string;
  delta?: string;
  deltaNegative?: boolean;
  iconName: 'folder' | 'inbox' | 'send' | 'sparkles';
  color: string;
  iconBg: string;
}

export interface DeptJourneyStep {
  code: string;
  active?: boolean;
  color?: string;
}

export interface DeptProjectRow {
  key: string;
  title: string;
  subtitle: string;
  journey: DeptJourneyStep[];
  progress: number;
  team: { initials: string; color: string }[];
  dueDate: string;
}

export interface HandoffInboxCardItem {
  id: string;
  projectTitle: string;
  status: 'Pending' | 'Accepted';
  fromCode: string;
  toCode: string;
  fromPerson: string;
  timeAgo: string;
  message: string;
}
