export type UserStatus = 'Active' | 'Invited' | 'Suspended';

export interface OrgUserItem {
  key: string;
  initials: string;
  avatarColor: string;
  name: string;
  email: string;
  department: string;
  role: string;
  company: string;
  lastActive: string;
  status: UserStatus;
}

export interface InviteUserFormValues {
  name: string;
  email: string;
  department: string;
  role: string;
  company: string;
}
