import type { OrgReportMetric } from '../types';

export const ORG_REPORT_METRICS: OrgReportMetric[] = [
  { label: 'Total documents', value: '1,279' },
  { label: 'Avg handoff cycle', value: '1.8 days' },
  { label: 'AI-assisted drafts', value: '34%' },
];

export const ORG_DEPT_DOC_COUNTS = {
  labels: ['PRC', 'EIN', 'AUT', 'SWD', 'QDC', 'PMO'],
  values: [412, 356, 298, 164, 38, 11],
};
