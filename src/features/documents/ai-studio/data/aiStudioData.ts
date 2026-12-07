import type { AiStudioPreset } from '../types';

export const AI_STUDIO_PRESET: AiStudioPreset = {
  projects: [
    'PRJ-2041 · Kaveri WTP Phase 2',
    'PRJ-2038 · Orion API Block',
    'PRJ-2050 · Coastal Desalination HMI',
  ],
  templates: [
    'Functional Design Specification (FDS)',
    'Factory Acceptance Test (FAT)',
    'Site Acceptance Test (SAT)',
    'User Requirements Specification (URS)',
  ],
  defaultPrompt:
    'Draft Section 3 (Filtration Backwash Sequence) referencing turbidity analyser AIT-104 and Siemens S7-1500 interlocking.',
  defaultDraft: `3.1 Filtration Backwash Sequence

Trigger Conditions:
- Differential pressure across filter bed > 1.2 bar, OR
- Outlet turbidity (AIT-104) > 2.0 NTU for 120 seconds, OR
- Maximum filter run timer (24 hours) elapsed.

Step 1: Close Inlet Valve XV-101 and verify closed limit switch.
Step 2: Drain down to backwash level (LT-102 < 0.8 m).
Step 3: Start Air Scour Blower BL-101 for 180 seconds.
Step 4: Start Backwash Pump P-101A/B at 450 m3/h for 300 seconds.`,
};
