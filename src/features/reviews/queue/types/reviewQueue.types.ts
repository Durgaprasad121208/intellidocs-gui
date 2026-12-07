export interface ReviewItem {
  key: string;
  document: string;
  project: string;
  submittedBy: string;
  version: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Changes requested';
}
