import type { ProjectRequest, ProjectResponse } from '@/lib/api';

export type ProjectStage =
  | 'Onboarding'
  | 'In progress'
  | 'Client review'
  | 'Closed';

export type ProjectPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type ProjectViewMode = 'board' | 'list' | 'timeline';

export type ProjectItem = ProjectResponse;

export interface ProjectFormValues extends ProjectRequest {
  companyId: string;
}
