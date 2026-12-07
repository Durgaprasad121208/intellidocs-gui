export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';

export interface PlanTier {
  id: string;
  name: 'Starter' | 'Business' | 'Enterprise';
  monthlyPrice: string;
  annualPrice: string;
  tenantsCount: number;
  storageLimit: string;
  aiDraftsLimit: string;
  usersLimit: string;
  features: string[];
  highlighted?: boolean;
}

export interface BillingInvoice {
  key: string;
  invoiceId: string;
  organisationName: string;
  plan: 'Starter' | 'Business' | 'Enterprise';
  amount: string;
  billingDate: string;
  dueDate: string;
  status: InvoiceStatus;
}
