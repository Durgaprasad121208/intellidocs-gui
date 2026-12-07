export interface WorkTask {
  key: string;
  task: string;
  projectCode: string;
  projectTitle: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  dueDate: string;
  status: 'In progress' | 'Pending review' | 'Done';
}
