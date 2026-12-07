export interface MyFileRow {
  key: string;
  name: string;
  projectCode: string;
  type: string;
  version: string;
  size: string;
  updatedAt: string;
  status: 'Draft' | 'In Review' | 'Approved';
}

export interface MyFileProject {
  code: string;
  title: string;
  client: string;
  department: string;
  lastUploadedAt: string;
}
