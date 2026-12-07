export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaHighlight: string;
  iconName: 'building' | 'users' | 'storage' | 'ai';
  color: string;
  areaColor: string;
  iconBg: string;
  sparkline: number[];
}

export type ChartRange = '12m' | '90d' | '30d';

export interface DocumentsSeriesData {
  labels: string[];
  created: number[];
  aiGenerated: number[];
}

export interface PlanBreakdownItem {
  name: string;
  count: number;
  priceLabel: string;
  color: string;
}

export interface TenantHealthRow {
  key: string;
  initials: string;
  name: string;
  domain: string;
  plan: 'Enterprise' | 'Business' | 'Starter';
  users: number;
  storageUsedGb: number;
  storageTotalGb: number;
  lastActivity: string;
  status: 'Active' | 'Trial';
}

export interface PlatformEventItem {
  id: string;
  title: string;
  timeAgo: string;
  tone: 'success' | 'ai' | 'warning' | 'neutral';
  iconName: 'building' | 'user' | 'alert' | 'storage' | 'shield';
}

export interface OnboardingItem {
  id: string;
  name: string;
  status: string;
  completedSteps: number;
  totalSteps: number;
  note: string;
}
