import type { WorkTask } from '../types';

export const INITIAL_TASKS: WorkTask[] = [
  {
    key: '1',
    task: 'Complete FB_Backwash PLC sequence block',
    projectCode: 'PRJ-2041',
    projectTitle: 'Kaveri WTP Phase 2',
    priority: 'High',
    dueDate: 'Today',
    status: 'In progress',
  },
  {
    key: '2',
    task: 'Update I/O list with 20% spare DI/DO channels',
    projectCode: 'PRJ-2041',
    projectTitle: 'Kaveri WTP Phase 2',
    priority: 'Medium',
    dueDate: 'Tomorrow',
    status: 'Pending review',
  },
  {
    key: '3',
    task: 'Draft Batch Reactor FDS section 4 (Interlocks)',
    projectCode: 'PRJ-2038',
    projectTitle: 'Orion API Block',
    priority: 'Critical',
    dueDate: '12 Dec',
    status: 'In progress',
  },
  {
    key: '4',
    task: 'Verify WinCC Unified alarm banner layout',
    projectCode: 'PRJ-2050',
    projectTitle: 'Coastal Desalination HMI',
    priority: 'Low',
    dueDate: '10 Dec',
    status: 'Done',
  },
];
