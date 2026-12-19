export const HEADING_COLOR_PRESETS: Array<{ label: string; color: string }> = [
  { label: 'Charcoal', color: '#111827' },
  { label: 'Forest', color: '#3f6b2a' },
  { label: 'Royal Blue', color: '#1d4ed8' },
  { label: 'Purple', color: '#7c3aed' },
  { label: 'Teal', color: '#0f766e' },
  { label: 'Crimson', color: '#b91c1c' },
  { label: 'Amber', color: '#b45309' },
];

export const TEXT_COLOR_PRESETS: Array<{ label: string; color: string }> = [
  { label: 'Slate Ink', color: '#1f2937' },
  { label: 'Deep Navy', color: '#1e3a8a' },
  { label: 'Forest Ink', color: '#27451a' },
  { label: 'Plum', color: '#581c87' },
  { label: 'Warm Brown', color: '#7c2d12' },
  { label: 'Muted Gray', color: '#4b5563' },
  { label: 'Pure Black', color: '#000000' },
];

const COLOR_NAME_MAP: Record<string, string> = {
  green: '#3f6b2a',
  forest: '#3f6b2a',
  blue: '#1d4ed8',
  navy: '#1e3a8a',
  purple: '#7c3aed',
  violet: '#7c3aed',
  red: '#b91c1c',
  crimson: '#b91c1c',
  teal: '#0f766e',
  orange: '#c2410c',
  amber: '#b45309',
  gold: '#b45309',
  brown: '#7c2d12',
  black: '#111827',
  dark: '#111827',
  gray: '#4b5563',
  grey: '#4b5563',
};

function resolveRequestedHex(
  prompt: string,
  presets: Array<{ label: string; color: string }>,
  currentColor?: string
): string {
  const hexMatch = prompt.match(/#[0-9a-fA-F]{6}\b/);
  if (hexMatch) return hexMatch[0];

  const lower = prompt.toLowerCase();
  for (const [name, hex] of Object.entries(COLOR_NAME_MAP)) {
    if (new RegExp(`\\b${name}\\b`, 'i').test(lower)) {
      return hex;
    }
  }

  const accents = presets.slice(1);
  const currentIdx = accents.findIndex((p) => p.color === currentColor);
  return accents[(currentIdx + 1) % accents.length].color;
}

export interface DetectedStyleChange {
  target: 'heading' | 'content';
  color: string;
}

/**
 * Extracts heading or content text color change from natural language instructions.
 */
export function detectStyleChangeFromPrompt(
  prompt: string,
  currentHeadingColor?: string,
  currentTextColor?: string
): DetectedStyleChange | null {
  const lower = prompt.toLowerCase();
  const mentionsHeading =
    /(heading|title|header).*(color|colour|theme|accent)|(color|colour).*(heading|title|header)/i.test(
      lower
    );
  if (mentionsHeading) {
    return {
      target: 'heading',
      color: resolveRequestedHex(
        prompt,
        HEADING_COLOR_PRESETS,
        currentHeadingColor
      ),
    };
  }

  const mentionsContent =
    /(content|body|text|paragraph|font|document).*(color|colour|theme|ink)|(color|colour).*(content|body|text|paragraph|font)/i.test(
      lower
    );
  if (mentionsContent) {
    return {
      target: 'content',
      color: resolveRequestedHex(
        prompt,
        TEXT_COLOR_PRESETS,
        currentTextColor
      ),
    };
  }

  return null;
}

/**
 * Backward-compatible heading color helper.
 */
export function detectHeadingColorFromPrompt(
  prompt: string,
  currentColor?: string
): string | null {
  const detected = detectStyleChangeFromPrompt(prompt, currentColor);
  return detected?.target === 'heading' ? detected.color : null;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Performs clean deterministic Markdown transformations when Offline Demo Assist is enabled.
 */
export function applyLocalDocumentAssist(options: {
  prompt: string;
  title: string;
  currentDraft?: string;
  clientRemarks?: string;
}): string {
  const rawPrompt = options.prompt.trim();
  const promptLower = rawPrompt.toLowerCase();
  const base = (options.currentDraft || '').trim();
  const lines = base
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (!base) {
    return `# ${options.title && options.title !== 'Untitled Document' ? options.title : rawPrompt}

## 1. Executive Summary
Structured engineering specification drafted locally for **${rawPrompt}**.

## 2. Key Technical Requirements
- Define scope, operating bounds, and safety interlock criteria.
- Validate primary and standby redundancy failover paths.
- Record all test measurements with department head sign-off.

## 3. Deliverables & Acceptance
- Draft specification uploaded for Department Head review.
- Final approved package archived with full audit history.`;
  }

  // Handle explicit targeted replacements: "replace X with Y" or "change X to Y"
  const replaceMatch =
    rawPrompt.match(/replace\s+["']?(.+?)["']?\s+with\s+["']?(.+?)["']?$/i) ||
    rawPrompt.match(/(?:change|update)\s+["']?(.+?)["']?\s+to\s+["']?(.+?)["']?$/i);
  if (replaceMatch && replaceMatch[1] && replaceMatch[2]) {
    const searchTerm = replaceMatch[1].trim();
    const replacementTerm = replaceMatch[2].trim();
    if (
      searchTerm.length > 1 &&
      !/^(the )?(content|text|heading|color|colour|this document)$/i.test(
        searchTerm
      )
    ) {
      const regex = new RegExp(escapeRegExp(searchTerm), 'gi');
      if (regex.test(base)) {
        return base.replace(regex, replacementTerm);
      }
    }
  }

  // Handle "add <section / point>" requests
  const addMatch = rawPrompt.match(/^(?:add|include|append|insert)\s+(.+)$/i);
  if (addMatch && addMatch[1] && !promptLower.includes('action')) {
    const addition = addMatch[1].trim();
    return `${base}\n\n## Additional Specification Note\n- ${addition.charAt(0).toUpperCase() + addition.slice(1)}`;
  }

  if (promptLower.includes('summar')) {
    const headings = lines
      .filter((l) => l.startsWith('#'))
      .map((l) => l.replace(/^#+\s*/, ''))
      .slice(0, 6);
    const keyPoints = lines
      .filter((l) => !l.startsWith('#'))
      .slice(0, 4);
    const summaryBlock = [
      '## Executive Summary',
      `- **Document:** ${options.title}`,
      ...(headings.length > 0
        ? [`- **Covered Sections:** ${headings.join(', ')}`]
        : []),
      ...keyPoints.map((p) => `- ${p.replace(/^[-•*]\s*/, '')}`),
      '',
    ].join('\n');
    return `${summaryBlock}\n${base}`;
  }

  if (promptLower.includes('action') || promptLower.includes('deliverable')) {
    return `${base}\n\n## Action Items & Deliverables\n- Review technical findings in **${options.title}** and assign responsible owners.\n- Verify compliance & QA checkpoints before submitting for Department Head approval.\n- Archive signed revision package for client transmittal.`;
  }

  if (promptLower.includes('format') || promptLower.includes('clarity')) {
    return lines
      .map((line) => {
        if (line.startsWith('#') || line.startsWith('-') || line.startsWith('•')) {
          return line;
        }
        if (/^\d+\.\s+/.test(line) && line.length < 80) {
          return `## ${line}`;
        }
        return line;
      })
      .join('\n\n');
  }

  if (options.clientRemarks?.trim() && /remark|client|feedback|address/i.test(promptLower)) {
    const remarkLines = options.clientRemarks
      .trim()
      .split(/\n|(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const checklist = remarkLines
      .map((line, i) => `- **[Remark ${i + 1}]** ${line}\n  - *AI Action:* Review and incorporate this adjustment directly in the relevant section of **${options.title}**.`)
      .join('\n');
    return `${base}\n\n## Client Remarks Resolution\n- **Requested Task:** ${rawPrompt}\n\n### Items to Address\n${checklist}\n\n### Next Step\n- Verify each addressed item in Docs View, save as a new revision, submit for department head approval, and re-send to the client.`;
  }

  // General content revision when user asks to change/update content in document
  const withoutOldRevision = base.replace(/\n*## Revision Summary[\s\S]*$/i, '').trim();
  return `${withoutOldRevision}\n\n## Revision Summary\n- **Requested Change:** ${rawPrompt}\n- **Status:** Updated in working draft — review content in Edit/Docs View and save as a new revision when ready.`;
}
