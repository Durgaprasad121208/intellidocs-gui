export type ProjectStage =
  | 'Onboarding'
  | 'In progress'
  | 'Client review'
  | 'Closed';

export type ProjectPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type ProjectViewMode = 'board' | 'list' | 'timeline';

export interface ProjectJourneyStep {
  code: string;
  active?: boolean;
  color?: string;
}

export interface ProjectItem {
  key: string;
  code: string;
  title: string;
  client: string;
  company: string;
  stage: ProjectStage;
  priority: ProjectPriority;
  journey: ProjectJourneyStep[];
  progress: number;
  team: { initials: string; color: string }[];
  filesCount: number;
  dueDate: string;
}

export interface NewProjectFormValues {
  code: string;
  title: string;
  client: string;
  company: string;
  priority: ProjectPriority;
  stage: ProjectStage;
  dueDate: string;
}
