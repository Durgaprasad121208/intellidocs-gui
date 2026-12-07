export interface HandoffItem {
  id: string;
  projectCode: string;
  projectTitle: string;
  fromDept: string;
  toDept: string;
  fromUser: string;
  timeAgo: string;
  note: string;
  filesCount: number;
  status: 'Pending' | 'Accepted';
}
