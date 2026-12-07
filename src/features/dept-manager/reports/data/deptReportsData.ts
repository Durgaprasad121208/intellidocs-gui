import type { DeptReportMetric } from '../types';

export const DEPT_REPORT_METRICS: DeptReportMetric[] = [
  { label: 'Active projects', value: '4' },
  { label: 'On-time handoffs', value: '92%' },
  { label: 'AI drafts this month', value: '11' },
];

export const DEPT_VELOCITY_SERIES = {
  labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
  values: [14, 19, 24, 29],
};
