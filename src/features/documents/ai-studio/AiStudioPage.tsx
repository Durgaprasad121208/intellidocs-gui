'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Input, Modal, Popconfirm, Segmented, Select, Spin, Switch, Tag, Tooltip } from 'antd';
import {
  Bold,
  Code2,
  Copy,
  Eye,
  FileDown,
  FileText,
  Heading1,
  Heading2,
  Italic,
  KeyRound,
  List,
  ListOrdered,
  MessageSquare,
  Minus,
  Pencil,
  RotateCcw,
  ScanText,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton } from '@/components/ui';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { ROUTES } from '@/constants/routes';
import { ALL_AI_MODEL_OPTIONS } from '@/lib/ai/openai';
import { applyLocalDocumentAssist } from '@/lib/ai/localAssist';
import {
  consumeAiStudioImportDraft,
  getAiHeaders,
  getSessionGeminiKey,
  setSessionGeminiKey,
} from '@/lib/ai/sessionKey';
import {
  aiChatService,
  apiClient,
  projectService,
  type AiChatResponse,
} from '@/lib/api';
import { notify } from '@/lib/utils/notification';
import { AI_STUDIO_PRESET } from './data/aiStudioData';
import styles from './AiStudioPage.module.css';

const QUICK_CHIPS = [
  'Add safety interlocks',
  'Add FAT test matrix',
  'Clarify S7-1500 failover',
  'Tighten executive summary',
];

function markdownToHtml(title: string, markdown: string): string {
  const escape = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const lines = markdown.split('\n').map((raw) => {
    const line = raw.trim();
    if (!line) return '<p><br/></p>';
    if (line.startsWith('### ')) return `<h3>${escape(line.slice(4))}</h3>`;
    if (line.startsWith('## ')) return `<h2>${escape(line.slice(3))}</h2>`;
    if (line.startsWith('# ')) return `<h1>${escape(line.slice(2))}</h1>`;
    if (line.startsWith('- ') || line.startsWith('* ')) {
      return `<li>${escape(line.slice(2))}</li>`;
    }
    if (line === '---') return '<hr/>';
    const bolded = escape(line).replace(
      /\*\*(.+?)\*\*/g,
      '<strong>$1</strong>'
    );
    return `<p>${bolded}</p>`;
  });

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${escape(title)}</title>
<style>
  body { font-family: Arial, sans-serif; color: #1b2318; line-height: 1.6; max-width: 780px; margin: 32px auto; padding: 0 20px; }
  h1 { font-size: 22px; border-bottom: 1px solid #e5dfd0; padding-bottom: 8px; }
  h2 { font-size: 17px; margin-top: 18px; }
  h3 { font-size: 15px; margin-top: 14px; }
  p { margin: 6px 0; font-size: 13.5px; }
  li { margin: 4px 0 4px 18px; font-size: 13.5px; }
  hr { border: none; border-top: 1px solid #e5dfd0; margin: 16px 0; }
</style>
</head>
<body>
  <h1>${escape(title)}</h1>
  ${lines.join('\n')}
</body>
</html>`;
}

const AI_MODEL_OPTIONS = ALL_AI_MODEL_OPTIONS;

const DEMO_DRAFT_TEMPLATE = `# Functional Design Specification — PLC Hot-Standby Failover

## 1. Purpose & Scope
This specification defines the redundant Siemens S7-1500H controller architecture, bumpless failover behavior, and Factory Acceptance Test (FAT) acceptance criteria.

## 2. Failover Requirements
- Primary-to-standby switchover time shall not exceed **50 ms** under full PROFINET I/O load.
- Process setpoints and latched alarm states must remain synchronized across redundancy fiber links.
- Loss of sync link must raise an operator diagnostic alarm without tripping safety interlocks.

## 3. FAT Verification Matrix
- Verify automatic switchover on simulated CPU power loss.
- Confirm SCADA historian continuity across failover events.
- Record sign-off from Automation Lead and QA Reviewer.`;

export default function AiStudioPage() {
  const router = useRouter();
  const [importedInitial] = useState(() => consumeAiStudioImportDraft());
  const [projects, setProjects] = useState<string[]>([]);
  const [project, setProject] = useState('');
  const [template, setTemplate] = useState('General');
  const [model, setModel] = useState('gemini-3-flash-preview');
  const [docTitle, setDocTitle] = useState(
    () => importedInitial?.title || 'Untitled Document'
  );
  const [prompt, setPrompt] = useState(() => importedInitial?.prompt || '');
  const [draft, setDraft] = useState(() => importedInitial?.draft || '');
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>(() =>
    importedInitial ? 'preview' : 'edit'
  );
  const [mobilePane, setMobilePane] = useState<'doc' | 'chat'>('doc');

  const [chatHistory, setChatHistory] = useState<AiChatResponse[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [localAssistMode, setLocalAssistMode] = useState(false);

  const [aiStatus, setAiStatus] = useState<{
    hasGeminiKey: boolean;
    hasOpenAiKey: boolean;
    recommendedModel?: string;
  } | null>(null);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [sessionKeyInput, setSessionKeyInput] = useState(() =>
    getSessionGeminiKey()
  );

  const refreshAiStatus = useCallback(async () => {
    try {
      const { data } = await apiClient.get<{
        data?: {
          hasGeminiKey: boolean;
          hasOpenAiKey: boolean;
          recommendedModel?: string;
        };
      }>(API_ENDPOINTS.AI.STATUS, { headers: getAiHeaders() });
      if (data?.data) {
        setAiStatus(data.data);
        if (data.data.recommendedModel) {
          setModel((prev) => {
            if (prev === 'gemini-3-flash-preview' && !data.data!.hasGeminiKey && data.data!.hasOpenAiKey) {
              return data.data!.recommendedModel || 'gpt-4o-mini';
            }
            return prev;
          });
        }
      }
    } catch {
      // Non-blocking
    }
  }, []);

  useEffect(() => {
    if (importedInitial?.title) {
      notify.info(`Loaded "${importedInitial.title}" from OCR Archive into AI Doc Studio.`);
    }
    let active = true;
    apiClient
      .get<{
        data?: {
          hasGeminiKey: boolean;
          hasOpenAiKey: boolean;
          recommendedModel?: string;
        };
      }>(API_ENDPOINTS.AI.STATUS, { headers: getAiHeaders() })
      .then(({ data }) => {
        if (!active || !data?.data) return;
        setAiStatus(data.data);
        if (data.data.recommendedModel) {
          setModel((prev) => {
            if (
              prev === 'gemini-3-flash-preview' &&
              !data.data!.hasGeminiKey &&
              data.data!.hasOpenAiKey
            ) {
              return data.data!.recommendedModel || 'gpt-4o-mini';
            }
            return prev;
          });
        }
      })
      .catch(() => {
        // Non-blocking
      });
    return () => {
      active = false;
    };
  }, [importedInitial]);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const chatHistoryRef = useRef<HTMLDivElement | null>(null);

  const loadHistory = useCallback(async (projectKey: string) => {
    setHistoryLoading(true);
    try {
      const res = await aiChatService.getHistory(projectKey);
      setChatHistory(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setChatHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    projectService
      .getAll({ page: 0, size: 50 })
      .then((res) => {
        if (!active) return;
        const names = (res?.data?.content ?? [])
          .map((p) => (p.code ? `${p.code} · ${p.name}` : p.name))
          .filter(Boolean);
        if (names.length > 0) {
          setProjects(names);
        } else {
          setProjects([]);
          setProject('');
        }
      })
      .catch(() => {
        setProjects([]);
        setProject('');
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    aiChatService
      .getHistory(project || 'GENERAL')
      .then((res) => {
        if (!active) return;
        setChatHistory(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setChatHistory([]);
      });

    return () => {
      active = false;
    };
  }, [project]);

  useEffect(() => {
    const el = chatHistoryRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [chatHistory]);

  const wordCount = useMemo(() => {
    const trimmed = draft.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [draft]);

  const callAi = async (mode: 'generate' | 'refine', customPrompt?: string) => {
    const activePrompt = (customPrompt ?? prompt).trim();
    if (!activePrompt) {
      notify.warning('Enter instructions for AI first.');
      return;
    }
    setGenerating(true);
    try {
      const userSaved = await aiChatService
        .saveMessage({
          projectKey: project || 'GENERAL',
          template,
          role: 'user',
          message: activePrompt,
        })
        .catch(() => null);

      if (userSaved?.data) {
        setChatHistory((prev) => [...prev, userSaved.data]);
      }

      if (localAssistMode) {
        const localDraft = applyLocalDocumentAssist({
          prompt: activePrompt,
          title: docTitle,
          currentDraft: mode === 'refine' ? draft : '',
        });
        setDraft(localDraft);
        if (!customPrompt) setPrompt('');
        notify.success('[Local Demo] Updated document locally.');
        setGenerating(false);
        return;
      }

      const { data } = await apiClient.post<{
        data?: { draft?: string; model?: string; provider?: string; fallbackFrom?: string };
      }>(
        API_ENDPOINTS.AI.GENERATE,
        {
          title: docTitle,
          project: project === 'GENERAL' ? '' : project,
          template,
          model,
          prompt: activePrompt,
          currentDraft: mode === 'refine' ? draft : undefined,
          mode,
        },
        { timeout: 30000, headers: getAiHeaders() }
      );

      const generatedDraft = data?.data?.draft;
      if (generatedDraft) {
        setDraft(generatedDraft);
        if (data?.data?.fallbackFrom) {
          notify.info(
            `Switched to ${data.data.model} because ${data.data.fallbackFrom} was unavailable.`
          );
        }

        const assistantSaved = await aiChatService
          .saveMessage({
            projectKey: project || 'GENERAL',
            template,
            role: 'assistant',
            message:
              mode === 'refine'
                ? `Updated "${docTitle}" based on: ${activePrompt}`
                : `Generated ${template} draft for "${docTitle}".`,
            documentSnapshot: generatedDraft,
          })
          .catch(() => null);

        if (assistantSaved?.data) {
          setChatHistory((prev) => [...prev, assistantSaved.data]);
        }

        if (!customPrompt) setPrompt('');
        notify.success(
          mode === 'refine'
            ? 'Document refined with AI.'
            : 'AI draft generated.'
        );
      }
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : 'Failed to generate AI draft';
      const isBillingOrKeyError =
        /credit|quota|billing|key|timeout|exceeded|401|402|429/i.test(errMsg);
      notify.error(
        isBillingOrKeyError
          ? 'API quota exhausted, timed out, or Gemini key missing. Paste a Gemini Key or enable Local Assist.'
          : errMsg
      );
      if (isBillingOrKeyError) {
        setKeyModalOpen(true);
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleClearHistory = async () => {
    try {
      await aiChatService.clearHistory(project || 'GENERAL');
      setChatHistory([]);
      notify.success('Chat history cleared.');
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to clear chat history'
      );
    }
  };

  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el || viewMode !== 'edit') {
      setDraft((prev) => `${prev}\n${snippet}`);
      return;
    }
    const start = el.selectionStart ?? draft.length;
    const end = el.selectionEnd ?? draft.length;
    const next = `${draft.slice(0, start)}${snippet}${draft.slice(end)}`;
    setDraft(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleExportDoc = () => {
    const html = markdownToHtml(docTitle, draft);
    const blob = new Blob(['\ufeff', html], {
      type: 'application/msword',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${docTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    notify.success('Word document (.doc) downloaded.');
  };

  const handleExportPdf = () => {
    const html = markdownToHtml(docTitle, draft);
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      notify.warning('Allow popups to export as PDF.');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
    }, 250);
  };

  const previewLines = useMemo(() => draft.split('\n'), [draft]);

  return (
    <div className={styles.studio}>
      {/* Docs Top Bar */}
      <div className={styles.topToolbar}>
        <div className={styles.docIdentity}>
          <span className={styles.docIconBadge}>
            <FileText size={18} strokeWidth={1.8} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <Input
              variant="borderless"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className={styles.titleInput}
              placeholder="Untitled engineering document"
            />
            <div className={styles.docMetaRow}>
              <span>{project || 'General'}</span>
              <span>·</span>
              <span>{template}</span>
              <span>·</span>
              <span>{wordCount} words</span>
            </div>
          </div>
        </div>

        <div className={styles.toolbarActions}>
          <Segmented<'edit' | 'preview'>
            size="middle"
            value={viewMode}
            onChange={setViewMode}
            options={[
              {
                label: (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Pencil size={13} />
                    Edit
                  </span>
                ),
                value: 'edit',
              },
              {
                label: (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Eye size={13} />
                    Preview
                  </span>
                ),
                value: 'preview',
              },
            ]}
          />
              <CustomButton
                size="middle"
                variant="default"
                icon={<ScanText size={14} />}
                onClick={() => router.push(ROUTES.DOCUMENTS.OCR)}
              >
                OCR Scan
              </CustomButton>
              <CustomButton
                size="middle"
                variant="default"
                icon={<KeyRound size={14} />}
                onClick={() => setKeyModalOpen(true)}
              >
                AI Key
              </CustomButton>
              <CustomButton
                size="middle"
                variant="default"
                icon={<Copy size={14} />}
                onClick={() => {
                  navigator.clipboard?.writeText(draft);
                  notify.success('Document copied.');
                }}
              >
                Copy
              </CustomButton>
          <CustomButton
            size="middle"
            variant="default"
            icon={<FileDown size={14} />}
            onClick={handleExportDoc}
          >
            Export .doc
          </CustomButton>
          <CustomButton
            size="middle"
            variant="primary"
            icon={<FileDown size={14} />}
            onClick={handleExportPdf}
          >
            Export PDF
          </CustomButton>
        </div>
      </div>

      {/* Mobile / Tablet Pane Switch */}
      <div className={styles.mobileSwitchBar}>
        <Segmented<'doc' | 'chat'>
          block
          size="middle"
          value={mobilePane}
          onChange={setMobilePane}
          style={{ width: '100%' }}
          options={[
            {
              label: (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <FileText size={14} />
                  Document
                </span>
              ),
              value: 'doc',
            },
            {
              label: (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <MessageSquare size={14} />
                  AI Chat ({chatHistory.length})
                </span>
              ),
              value: 'chat',
            },
          ]}
        />
      </div>

      {/* Docs Formatting Strip */}
      <div
        className={`${styles.formatBar} ${
          mobilePane !== 'doc' ? styles.hiddenPane : ''
        }`}
      >
        <div className={styles.formatGroup}>
          <Tooltip title="Heading 1">
            <button
              type="button"
              className={styles.formatBtn}
              onClick={() => insertSnippet('\n# Heading 1\n')}
            >
              <Heading1 size={15} />
            </button>
          </Tooltip>
          <Tooltip title="Heading 2">
            <button
              type="button"
              className={styles.formatBtn}
              onClick={() => insertSnippet('\n## Section Heading\n')}
            >
              <Heading2 size={15} />
            </button>
          </Tooltip>
          <span className={styles.formatDivider} />
          <Tooltip title="Bold">
            <button
              type="button"
              className={styles.formatBtn}
              onClick={() => insertSnippet('**bold text**')}
            >
              <Bold size={14} />
            </button>
          </Tooltip>
          <Tooltip title="Italic">
            <button
              type="button"
              className={styles.formatBtn}
              onClick={() => insertSnippet('_italic text_')}
            >
              <Italic size={14} />
            </button>
          </Tooltip>
          <span className={styles.formatDivider} />
          <Tooltip title="Bullet list">
            <button
              type="button"
              className={styles.formatBtn}
              onClick={() => insertSnippet('\n- Item')}
            >
              <List size={15} />
            </button>
          </Tooltip>
          <Tooltip title="Numbered list">
            <button
              type="button"
              className={styles.formatBtn}
              onClick={() => insertSnippet('\n1. Step')}
            >
              <ListOrdered size={15} />
            </button>
          </Tooltip>
          <Tooltip title="Code block">
            <button
              type="button"
              className={styles.formatBtn}
              onClick={() => insertSnippet('\n```\n// PLC logic\n```\n')}
            >
              <Code2 size={15} />
            </button>
          </Tooltip>
          <Tooltip title="Section divider">
            <button
              type="button"
              className={styles.formatBtn}
              onClick={() => insertSnippet('\n---\n')}
            >
              <Minus size={15} />
            </button>
          </Tooltip>
        </div>

        <Tag color="purple" style={{ borderRadius: 9999, margin: 0 }}>
          PDF &amp; Word Ready
        </Tag>
      </div>

      {/* Main Docs Canvas + AI Chat Panel */}
      <div className={styles.workspaceGrid}>
        <div
          className={`${styles.paperDesk} ${
            mobilePane !== 'doc' ? styles.hiddenPane : ''
          }`}
        >
          <div className={styles.paperSheet}>
            <div className={styles.paperHeader}>
              <h1 className={styles.paperTitle}>
                {docTitle || 'Untitled Document'}
              </h1>
              <div className={styles.paperSubmeta}>
                <Tag style={{ margin: 0, borderRadius: 9999 }}>{project || 'General'}</Tag>
                <Tag color="success" style={{ margin: 0, borderRadius: 9999 }}>
                  {template}
                </Tag>
                <span>{wordCount} words</span>
              </div>
            </div>

            {viewMode === 'edit' ? (
              <textarea
                ref={textareaRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className={styles.paperTextarea}
                placeholder="Start writing or ask the AI Copilot to draft a section..."
              />
            ) : (
              <div className={styles.paperPreview}>
                {previewLines.map((line, idx) => {
                  const trimmed = line.trim();
                  if (!trimmed) return <div key={idx} style={{ height: 6 }} />;
                  if (trimmed.startsWith('## ')) {
                    return (
                      <h2 key={idx} className={styles.previewH2}>
                        {trimmed.slice(3)}
                      </h2>
                    );
                  }
                  if (trimmed.startsWith('# ')) {
                    return (
                      <h1 key={idx} className={styles.previewH1}>
                        {trimmed.slice(2)}
                      </h1>
                    );
                  }
                  if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                    return (
                      <div key={idx} className={styles.previewBullet}>
                        {trimmed.slice(2)}
                      </div>
                    );
                  }
                  return (
                    <p key={idx} style={{ margin: 0 }}>
                      {line}
                    </p>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* AI Chat Copilot Panel */}
        <aside
          className={`${styles.aiPanel} ${
            mobilePane !== 'chat' ? styles.hiddenPane : ''
          }`}
        >
          <div className={styles.aiPanelHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 className={styles.aiTitle}>
                <Sparkles size={16} color="var(--color-ai)" />
                AI Writing Chat
              </h2>
              {aiStatus && (
                <Tag
                  color={
                    aiStatus.hasGeminiKey
                      ? 'success'
                      : aiStatus.hasOpenAiKey
                        ? 'processing'
                        : 'warning'
                  }
                  style={{ borderRadius: 9999, margin: 0, fontSize: 11 }}
                >
                  {aiStatus.hasGeminiKey
                    ? 'Gemini Ready'
                    : aiStatus.hasOpenAiKey
                      ? 'OpenAI Ready'
                      : 'Add AI Key'}
                </Tag>
              )}
            </div>

            <Popconfirm
              title="Clear chat history?"
              okText="Clear"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
              onConfirm={() => void handleClearHistory()}
            >
              <Tooltip title="Clear chat history">
                <CustomButton
                  size="small"
                  variant="ghost"
                  disabled={chatHistory.length === 0}
                  icon={<Trash2 size={14} />}
                />
              </Tooltip>
            </Popconfirm>
          </div>

          <div className={styles.selectorsGrid}>
            <div>
              <div className={styles.fieldLabel}>Project</div>
              <Select
                size="small"
                style={{ width: '100%' }}
                value={project || 'GENERAL'}
                onChange={(val) => {
                  const next = val === 'GENERAL' ? '' : val;
                  setProject(next);
                  void loadHistory(next || 'GENERAL');
                }}
                options={[
                  { label: 'General (No project)', value: 'GENERAL' },
                  ...projects.map((p) => ({ label: p, value: p })),
                ]}
              />
            </div>
            <div>
              <div className={styles.fieldLabel}>Template</div>
              <Select
                size="small"
                style={{ width: '100%' }}
                value={template}
                onChange={setTemplate}
                options={[
                  { label: 'General', value: 'General' },
                  ...AI_STUDIO_PRESET.templates.map((t) => ({
                    label: t,
                    value: t,
                  })),
                ]}
              />
            </div>
            <div>
              <div className={styles.fieldLabel}>AI Model</div>
              <Select
                size="small"
                style={{ width: '100%' }}
                value={model}
                onChange={setModel}
                options={[...AI_MODEL_OPTIONS]}
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '4px 12px',
              fontSize: 12,
              color: 'var(--text-secondary)',
            }}
          >
            <span>Local Assist (Offline Demo Mode)</span>
            <Switch
              size="small"
              checked={localAssistMode}
              onChange={setLocalAssistMode}
            />
          </div>

          {/* Chat History Thread */}
          <div ref={chatHistoryRef} className={styles.chatHistory}>
            {historyLoading ? (
              <div className={styles.chatEmpty}>
                <Spin size="small" />
              </div>
            ) : chatHistory.length === 0 ? (
              <div className={styles.chatEmpty}>
                Ask AI to draft or refine your document. Conversation history is
                saved per project.
              </div>
            ) : (
              chatHistory.map((item) => (
                <div
                  key={item.id}
                  className={
                    item.role === 'user'
                      ? styles.chatBubbleUser
                      : styles.chatBubbleAssistant
                  }
                >
                  <div>{item.message}</div>
                  <div className={styles.chatBubbleMeta}>
                    <span>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                    {item.role === 'assistant' && item.documentSnapshot && (
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(item.documentSnapshot || '');
                          notify.info('Applied snapshot to document.');
                        }}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--color-primary)',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                          padding: 0,
                        }}
                      >
                        <RotateCcw size={11} />
                        Apply
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Quick Chips */}
          <div className={styles.chipsWrap}>
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className={styles.promptChip}
                disabled={generating}
                onClick={() => void callAi('refine', chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Chat Composer */}
          <div className={styles.chatComposer}>
            <Input.TextArea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask AI to draft or update this document..."
              onPressEnter={(e) => {
                if (!e.shiftKey) {
                  e.preventDefault();
                  void callAi(draft.trim() ? 'refine' : 'generate');
                }
              }}
            />
            <div className={styles.composerActions}>
              <CustomButton
                variant="default"
                disabled={generating}
                onClick={() => {
                  setDocTitle('PLC Hot-Standby Failover FDS');
                  setDraft(DEMO_DRAFT_TEMPLATE);
                  notify.info('Sample engineering spec loaded into editor.');
                }}
              >
                Sample
              </CustomButton>
              <CustomButton
                variant="ai"
                fullWidth
                loading={generating}
                icon={<Send size={14} />}
                onClick={() =>
                  void callAi(draft.trim() ? 'refine' : 'generate')
                }
              >
                Ask AI
              </CustomButton>
            </div>
          </div>
        </aside>
      </div>

      <Modal
        title="Configure Gemini API Key"
        open={keyModalOpen}
        onCancel={() => setKeyModalOpen(false)}
        onOk={() => {
          setSessionGeminiKey(sessionKeyInput);
          setKeyModalOpen(false);
          if (sessionKeyInput.trim()) {
            setModel('gemini-3-flash-preview');
            notify.success('Gemini API key connected for this browser session.');
          } else {
            notify.info('Session Gemini API key cleared.');
          }
          void refreshAiStatus();
        }}
        okText="Save key"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
            Paste your Google Gemini API key to run{' '}
            <strong>Gemini 3 Flash</strong>, <strong>Gemini 3.1 Pro</strong> &amp;{' '}
            <strong>Gemini 4 Helium</strong> immediately
            across AI Doc Studio and OCR scanning, or set <code>GEMINI_API_KEY</code> in{' '}
            <code>.env.local</code>.
          </p>
          <Input.Password
            value={sessionKeyInput}
            onChange={(e) => setSessionKeyInput(e.target.value)}
            placeholder="AIzaSy..."
          />
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)' }}
          >
            Get a free/tier Gemini API key in Google AI Studio &rarr;
          </a>
        </div>
      </Modal>
    </div>
  );
}
