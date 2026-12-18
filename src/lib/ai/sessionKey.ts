const SESSION_GEMINI_KEY = 'intellidocs_session_gemini_key';
const SESSION_AI_STUDIO_DRAFT = 'intellidocs_ai_studio_import_draft';

export function getSessionGeminiKey(): string {
  if (typeof window === 'undefined') return '';
  return sessionStorage.getItem(SESSION_GEMINI_KEY) || '';
}

export function setSessionGeminiKey(key: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = key.trim();
  if (trimmed) {
    sessionStorage.setItem(SESSION_GEMINI_KEY, trimmed);
  } else {
    sessionStorage.removeItem(SESSION_GEMINI_KEY);
  }
}

export function getAiHeaders(): Record<string, string> {
  const key = getSessionGeminiKey();
  return key ? { 'x-gemini-api-key': key } : {};
}

export interface ImportedAiStudioDraft {
  title: string;
  draft: string;
  prompt?: string;
}

export function saveAiStudioImportDraft(payload: ImportedAiStudioDraft): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(SESSION_AI_STUDIO_DRAFT, JSON.stringify(payload));
}

export function consumeAiStudioImportDraft(): ImportedAiStudioDraft | null {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem(SESSION_AI_STUDIO_DRAFT);
  if (!raw) return null;
  sessionStorage.removeItem(SESSION_AI_STUDIO_DRAFT);
  try {
    return JSON.parse(raw) as ImportedAiStudioDraft;
  } catch {
    return null;
  }
}
