export type OrganisationStatus = 'Active' | 'Onboarding' | 'Trial' | 'Suspended';
export type OrganisationPlan = 'Enterprise' | 'Business' | 'Starter';

export interface OrganisationCompany {
  id: string;
  name: string;
  industry: string;
  projectsCount: number;
}

export interface OrganisationModules {
  aiDocStudio: boolean;
  clientTransmittals: boolean;
  technicalVault: boolean;
}

export interface OrganisationItem {
  key: string;
  initials: string;
  name: string;
  domain: string;
  region: string;
  plan: OrganisationPlan;
  status: OrganisationStatus;
  orgAdmin: {
    name: string;
    initials: string;
    color: string;
    email: string;
  };
  companies: OrganisationCompany[];
  departmentsCount: number;
  usersCount: number;
  projectsCount: number;
  storageLimitGb: number;
  modules: OrganisationModules;
}

export interface NewOrganisationFormValues {
  name: string;
  domain: string;
  plan: OrganisationPlan;
  region: string;
  adminName: string;
  adminEmail: string;
  storageLimitGb: number;
  aiDocStudio: boolean;
  clientTransmittals: boolean;
  technicalVault: boolean;
}
