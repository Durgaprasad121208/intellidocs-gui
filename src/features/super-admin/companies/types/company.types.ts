export type CompanyStatus = 'Active' | 'Onboarding' | 'Suspended';

export interface CompanyModules {
  aiDocStudio: boolean;
  clientTransmittals: boolean;
  technicalVault: boolean;
}

export interface CompanyItem {
  key: string;
  initials: string;
  name: string;
  code: string;
  organisationName: string;
  industry: string;
  region: string;
  status: CompanyStatus;
  adminName: string;
  adminEmail: string;
  departmentsCount: number;
  usersCount: number;
  projectsCount: number;
  storageUsedGb: number;
  storageLimitGb: number;
  modules: CompanyModules;
}

export interface NewCompanyFormValues {
  name: string;
  code: string;
  organisationName: string;
  industry: string;
  region: string;
  adminName: string;
  adminEmail: string;
  storageLimitGb: number;
  aiDocStudio: boolean;
  clientTransmittals: boolean;
  technicalVault: boolean;
}
