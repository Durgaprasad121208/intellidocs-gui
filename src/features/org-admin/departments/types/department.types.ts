export interface DepartmentMemberAvatar {
  initials: string;
  color: string;
}

export interface DepartmentItem {
  key: string;
  name: string;
  code: string;
  managerName: string;
  company: string;
  color: string;
  iconBg: string;
  iconName: 'flask' | 'zap' | 'cpu' | 'code' | 'shield' | 'briefcase';
  membersCount: number;
  projectsCount: number;
  documentsCount: number;
  storageGb: number;
  memberAvatars: DepartmentMemberAvatar[];
  canSendTo: string[];
  useAiDocStudio: boolean;
}

export interface NewDepartmentFormValues {
  name: string;
  code: string;
  company: string;
  managerName: string;
  color: string;
  canSendTo: string[];
  useAiDocStudio: boolean;
}
