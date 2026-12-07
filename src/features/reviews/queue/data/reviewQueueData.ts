import type { ReviewItem } from '../types';

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    key: '1',
    document: 'KWTP-P2-FDS Functional Design Specification.docx',
    project: 'PRJ-2041',
    submittedBy: 'Sneha Kulkarni',
    version: 'v1.0',
    submittedAt: '2 h ago',
    status: 'Pending',
  },
  {
    key: '2',
    document: 'KWTP-P2-IO-List.xlsx',
    project: 'PRJ-2041',
    submittedBy: 'Rohan Das',
    version: 'v1.1',
    submittedAt: '4 h ago',
    status: 'Pending',
  },
  {
    key: '3',
    document: 'ORION-Batch-Control-Narrative.docx',
    project: 'PRJ-2038',
    submittedBy: 'Priya Nair',
    version: 'v2.0',
    submittedAt: '1 d ago',
    status: 'Approved',
  },
];
