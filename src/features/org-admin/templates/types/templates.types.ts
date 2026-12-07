export interface AiTemplate {
  key: string;
  name: string;
  category: string;
  department: string;
  description: string;
  usageCount: number;
}

export interface NewTemplateFormValues {
  name: string;
  category: string;
  department: string;
  description: string;
}
