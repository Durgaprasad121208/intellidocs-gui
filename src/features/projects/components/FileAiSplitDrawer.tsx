'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Input, Modal, Segmented, Select, Spin, Tag } from 'antd';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  KeyRound,
  MessageSquareQuote,
  ScanText,
  Sparkles,
} from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { detectStyleChangeFromPrompt } from '@/lib/ai/localAssist';
import { ALL_AI_MODEL_OPTIONS } from '@/lib/ai/openai';
import {
  getAiHeaders,
  getSessionGeminiKey,
  setSessionGeminiKey,
} from '@/lib/ai/sessionKey';
import { apiClient } from '@/lib/api';
import { notify } from '@/lib/utils/notification';
import { WordDocumentViewer } from './WordDocumentViewer';
import styles from './FileAiSplitDrawer.module.css';

export interface SplitDrawerClientRemarks {
  clientName: string;
  clientOrganization?: string;
  clientEmail?: string;
  status?: string;
  remarks: string;
  respondedAt?: string;
}

export interface SplitDrawerFileTarget {
  fileKey: string;
  fileName: string;
  dept: string;
  version: string;
  documentUrl?: string;
  lines: string[];
  clientRemarks?: SplitDrawerClientRemarks;
}

export interface FileAiSplitDrawerProps {
  open: boolean;
  file: SplitDrawerFileTarget | null;
  onClose: () => void;
  onSaveNewVersion?: (
    file: SplitDrawerFileTarget,
    newVersion: string,
    summary: string,
    lines: string[]
  ) => void;
}

interface ExtractedMeta {
  documentType?: string;
  referenceCode?: string;
  detectedDate?: string;
  confidence?: string;
  provider?: string;
  model?: string;
  ocrUsed?: boolean;
}

const QUICK_PROMPTS = [
  'Summarize key objectives',
  'Improve formatting and clarity',
  'Extract action items and deliverables',
  'Change heading color to forest green',
];

interface SplitDrawerBodyProps {
  file: SplitDrawerFileTarget;
  content: string;
  setContent: React.Dispatch<React.SetStateAction<string>>;
  hasAiChanges: boolean;
  setHasAiChanges: React.Dispatch<React.SetStateAction<boolean>>;
}

const SplitDrawerBody: React.FC<SplitDrawerBodyProps> = ({
  file,
  content,
  setContent,
  hasAiChanges,
  setHasAiChanges,
}) => {
  const lowerUrl = (file.documentUrl || '').toLowerCase();
  const lowerName = (file.fileName || '').toLowerCase();
  const isPdf = Boolean(
    lowerUrl.includes('.pdf') || lowerName.endsWith('.pdf')
  );
  const isImage = Boolean(
    /\.(png|jpe?g|webp|gif|bmp|tiff?)(?:$|\?)/i.test(lowerUrl) ||
      /\.(png|jpe?g|webp|gif|bmp|tiff?)$/i.test(lowerName)
  );

  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-3-flash-preview');
  const [viewMode, setViewMode] = useState<'docs' | 'edit' | 'preview'>(() =>
    isImage ? 'preview' : 'docs'
  );
  const [extracting, setExtracting] = useState(() => Boolean(file.documentUrl));
  const [ocrMeta, setOcrMeta] = useState<ExtractedMeta | null>(null);
  const [enhanceContrast, setEnhanceContrast] = useState(false);
  const [headingColor, setHeadingColor] = useState('#111827');
  const [textColor, setTextColor] = useState('#1f2937');
  const [applyingAi, setApplyingAi] = useState(false);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [sessionKeyInput, setSessionKeyInput] = useState(() =>
    getSessionGeminiKey()
  );
  const [messages, setMessages] = useState<
    { role: 'user' | 'ai'; text: string; retryPrompt?: string }[]
  >(() => [
    {
      role: 'ai',
      text: file.clientRemarks?.remarks
        ? `Loaded ${file.fileName} (${file.version}) along with client remarks from ${file.clientRemarks.clientName}. Click "Address Client Remarks with AI" below to analyze and apply their feedback directly.`
        : `Loaded ${file.fileName} (${file.version}). Run OCR for scanned documents or ask AI to refine sections, summarize, or style headings & content color.`,
    },
  ]);

  const runExtraction = useCallback(
    async (modelOverride?: string, notifyUser = false) => {
      if (!file.documentUrl) return;
      setExtracting(true);
      try {
        const res = await apiClient.post<{
          data?: ExtractedMeta & { text?: string };
        }>(
          API_ENDPOINTS.DOCUMENTS_OCR.EXTRACT,
          {
            url: file.documentUrl,
            fileName: file.fileName,
            model: modelOverride || selectedModel,
          },
          { timeout: 120000, headers: getAiHeaders() }
        );
        const extracted = res.data?.data?.text?.trim();
        if (extracted) {
          setContent(extracted);
          setOcrMeta(res.data?.data || null);
          if (notifyUser) {
            notify.success(`OCR extracted text from ${file.fileName}.`);
          }
        } else if (notifyUser) {
          notify.warning('No readable text detected in this file.');
        }
      } catch (err) {
        if (notifyUser) {
          notify.error(
            err instanceof Error ? err.message : 'OCR extraction failed'
          );
        }
      } finally {
        setExtracting(false);
      }
    },
    [file.documentUrl, file.fileName, selectedModel, setContent]
  );

  useEffect(() => {
    if (!file.documentUrl) return;
    let active = true;
    apiClient
      .post<{ data?: ExtractedMeta & { text?: string } }>(
        API_ENDPOINTS.DOCUMENTS_OCR.EXTRACT,
        {
          url: file.documentUrl,
          fileName: file.fileName,
          model: 'gemini-3-flash-preview',
        },
        { timeout: 120000, headers: getAiHeaders() }
      )
      .then((res) => {
        if (!active) return;
        const extracted = res.data?.data?.text?.trim();
        if (extracted) {
          setContent(extracted);
          setOcrMeta(res.data?.data || null);
        }
      })
      .catch(() => {
        // Keep metadata fallback until user clicks Run OCR explicitly
      })
      .finally(() => {
        if (active) setExtracting(false);
      });

    return () => {
      active = false;
    };
  }, [file.documentUrl, file.fileName, setContent]);

  const handleApplyPrompt = async (customPrompt?: string) => {
    const activePrompt = (customPrompt ?? prompt).trim();
    if (!activePrompt || applyingAi) return;

    setMessages((prev) => [...prev, { role: 'user', text: activePrompt }]);
    if (!customPrompt) setPrompt('');

    // Handle visual heading or content color styling directly in Docs View
    const styleChange = detectStyleChangeFromPrompt(
      activePrompt,
      headingColor,
      textColor
    );
    if (styleChange) {
      if (styleChange.target === 'heading') {
        setHeadingColor(styleChange.color);
      } else {
        setTextColor(styleChange.color);
      }
      setViewMode('docs');
      setHasAiChanges(true);
      notify.success(
        `${styleChange.target === 'heading' ? 'Heading' : 'Content'} color updated to ${styleChange.color}.`
      );
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `Updated document ${styleChange.target === 'heading' ? 'heading' : 'content'} color to ${styleChange.color} in Docs View.`,
        },
      ]);
      return;
    }

    setApplyingAi(true);
    try {
      const res = await apiClient.post<{
        data?: { draft?: string; model?: string };
      }>(
        API_ENDPOINTS.AI.GENERATE,
        {
          title: file.fileName,
          prompt: activePrompt,
          currentDraft: content,
          clientRemarks: file.clientRemarks?.remarks,
          mode: 'refine',
          model: selectedModel,
        },
        { timeout: 30000, headers: getAiHeaders() }
      );
      const nextDraft = res.data?.data?.draft?.trim();
      if (nextDraft) {
        setContent(nextDraft);
        setHasAiChanges(true);
        setViewMode('docs');
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `Applied "${activePrompt}" to ${file.fileName}${res.data?.data?.model ? ` (${res.data.data.model})` : ''}. Review the updated document on the left and save as a new version when ready.`,
        },
      ]);
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : 'Failed to apply AI change';
      const isBillingOrKeyOrTimeout =
        /credit|quota|billing|key|timeout|exceeded|401|402|429/i.test(errMsg);
      notify.error(
        isBillingOrKeyOrTimeout
          ? 'Gemini API failed/timed out or key is missing. Add or update your Gemini Key.'
          : errMsg
      );
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `Live AI unavailable: ${errMsg}`,
          retryPrompt: activePrompt,
        },
      ]);
    } finally {
      setApplyingAi(false);
    }
  };

  return (
    <div className={styles.splitContainer}>
      {/* Left Side: Document Preview / OCR / Editor */}
      <div className={styles.docPane}>
        <div className={styles.docHeader}>
          <span className={styles.docTitle}>
            <FileText size={15} color="var(--color-primary)" />
            Document &amp; OCR Viewer
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Segmented
              size="small"
              value={viewMode}
              onChange={(v) => setViewMode(v as 'docs' | 'edit' | 'preview')}
              options={[
                { label: 'Docs View', value: 'docs' },
                { label: 'Edit', value: 'edit' },
                ...((isPdf || isImage) && file.documentUrl
                  ? [{ label: 'Original Scan', value: 'preview' }]
                  : []),
              ]}
            />
            {file.documentUrl && (
              <CustomButton
                size="small"
                variant="default"
                icon={<ScanText size={13} />}
                loading={extracting}
                onClick={() => void runExtraction(selectedModel, true)}
              >
                Run OCR
              </CustomButton>
            )}
            {file.documentUrl && (
              <CustomButton
                size="small"
                variant="ghost"
                icon={<ExternalLink size={13} />}
                onClick={() => window.open(file.documentUrl, '_blank')}
              />
            )}
            <Tag style={{ margin: 0 }}>{file.dept}</Tag>
            <Tag color={hasAiChanges ? 'purple' : 'success'} style={{ borderRadius: 9999, margin: 0 }}>
              {hasAiChanges ? `${file.version} (Modified)` : file.version}
            </Tag>
          </div>
        </div>

        {ocrMeta && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              flexWrap: 'wrap',
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-soft)',
              border: '1px solid var(--border-color-light)',
              fontSize: 'var(--font-size-xs)',
            }}
          >
            {ocrMeta.ocrUsed && (
              <Tag color="processing" style={{ margin: 0, borderRadius: 9999 }}>
                OCR Digitized
              </Tag>
            )}
            {ocrMeta.documentType && (
              <Tag style={{ margin: 0 }}>{ocrMeta.documentType}</Tag>
            )}
            {ocrMeta.referenceCode && (
              <Tag color="purple" style={{ margin: 0 }}>
                Ref: {ocrMeta.referenceCode}
              </Tag>
            )}
            {ocrMeta.detectedDate && (
              <span style={{ color: 'var(--text-secondary)' }}>
                Date: {ocrMeta.detectedDate}
              </span>
            )}
            {ocrMeta.confidence && (
              <Tag
                color={ocrMeta.confidence === 'High' ? 'success' : 'warning'}
                style={{ margin: 0, marginLeft: 'auto' }}
              >
                Confidence: {ocrMeta.confidence}
              </Tag>
            )}
          </div>
        )}

        {viewMode === 'preview' && isPdf && file.documentUrl ? (
          <iframe
            src={file.documentUrl}
            title={file.fileName}
            style={{
              width: '100%',
              height: 460,
              border: '1px solid var(--border-color-light)',
              borderRadius: 'var(--radius-sm)',
            }}
          />
        ) : viewMode === 'preview' && isImage && file.documentUrl ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              height: 460,
              border: '1px solid var(--border-color-light)',
              borderRadius: 'var(--radius-sm)',
              padding: 12,
              backgroundColor: '#1e1f1c',
              overflow: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#e5e7eb', fontSize: 12 }}>
                Scanned Original Preview
              </span>
              <CustomButton
                size="small"
                variant={enhanceContrast ? 'primary' : 'default'}
                onClick={() => setEnhanceContrast((v) => !v)}
              >
                {enhanceContrast ? 'High Contrast: On' : 'Enhance Faded Scan'}
              </CustomButton>
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={file.documentUrl}
                alt={file.fileName}
                style={{
                  maxWidth: '100%',
                  maxHeight: 390,
                  objectFit: 'contain',
                  filter: enhanceContrast
                    ? 'grayscale(1) contrast(1.45) brightness(1.08)'
                    : undefined,
                }}
              />
            </div>
          </div>
        ) : extracting ? (
          <div
            style={{
              flex: 1,
              minHeight: 400,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              color: 'var(--text-secondary)',
            }}
          >
            <Spin />
            <span>Running OCR &amp; loading document content...</span>
          </div>
        ) : viewMode === 'docs' ? (
          <WordDocumentViewer
            fileName={file.fileName}
            dept={file.dept}
            version={file.version}
            content={content}
            headingColor={headingColor}
            onHeadingColorChange={setHeadingColor}
            textColor={textColor}
            onTextColorChange={setTextColor}
          />
        ) : (
          <Input.TextArea
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setHasAiChanges(true);
            }}
            rows={18}
            className={styles.docEditor}
          />
        )}
      </div>

      {/* Right Side: Floating AI Prompt Assistant */}
      <div className={styles.aiPane}>
        <div className={styles.aiHeader}>
          <span className={styles.aiTitle}>
            <Sparkles size={15} />
            Ask AI
          </span>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <CustomButton
              size="small"
              variant="default"
              icon={<KeyRound size={12} />}
              onClick={() => setKeyModalOpen(true)}
            >
              Gemini Key
            </CustomButton>
            <Tag color="purple" style={{ borderRadius: 9999, margin: 0 }}>
              {file.version}
            </Tag>
          </div>
        </div>

        <Select
          size="small"
          value={selectedModel}
          onChange={setSelectedModel}
          options={[...ALL_AI_MODEL_OPTIONS]}
          style={{ width: '100%' }}
        />

        {file.clientRemarks?.remarks && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid #f59e0b',
              backgroundColor: '#fffbeb',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#92400e',
                }}
              >
                <MessageSquareQuote size={14} />
                Client Remarks · {file.clientRemarks.clientName}
              </span>
              <Tag color="warning" style={{ margin: 0, borderRadius: 9999 }}>
                {file.clientRemarks.status === 'ACCEPTED'
                  ? 'Accepted'
                  : 'Remarks Added'}
              </Tag>
            </div>
            <div
              style={{
                fontSize: 12,
                color: '#78350f',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.5,
              }}
            >
              {file.clientRemarks.remarks}
            </div>
            <CustomButton
              size="small"
              variant="ai"
              icon={<Sparkles size={13} />}
              disabled={applyingAi}
              onClick={() =>
                void handleApplyPrompt(
                  'Address all client remarks in this document, update the relevant sections clearly, and append a concise Client Remarks Resolution summary.'
                )
              }
            >
              Address Client Remarks with AI
            </CustomButton>
          </div>
        )}

        <div className={styles.quickPrompts}>
          {(file.clientRemarks?.remarks
            ? [
                'Address all client remarks in this document',
                'Summarize client remarks as action items',
                'Draft a polite client response addressing these remarks',
                'Improve formatting and clarity',
              ]
            : QUICK_PROMPTS
          ).map((qp) => (
            <button
              key={qp}
              type="button"
              className={styles.promptChip}
              disabled={applyingAi}
              onClick={() => void handleApplyPrompt(qp)}
            >
              {qp}
            </button>
          ))}
        </div>

        <div className={styles.aiHistory}>
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`${styles.aiMessage} ${
                m.role === 'user' ? styles.aiMessageUser : ''
              }`}
            >
              <div>{m.text}</div>
              {m.retryPrompt && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  <CustomButton
                    size="small"
                    variant="default"
                    onClick={() => setKeyModalOpen(true)}
                  >
                    Add Gemini Key
                  </CustomButton>
                </div>
              )}
            </div>
          ))}
        </div>

        <Input.TextArea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask AI to update content or change heading color..."
          onPressEnter={(e) => {
            if (!e.shiftKey) {
              e.preventDefault();
              void handleApplyPrompt();
            }
          }}
        />

        <CustomButton
          variant="ai"
          fullWidth
          loading={applyingAi}
          icon={<Sparkles size={14} />}
          onClick={() => void handleApplyPrompt()}
        >
          Apply AI change
        </CustomButton>
      </div>

      <Modal
        title="Connect Google Gemini API Key"
        open={keyModalOpen}
        onCancel={() => setKeyModalOpen(false)}
        onOk={() => {
          setSessionGeminiKey(sessionKeyInput);
          setKeyModalOpen(false);
          if (sessionKeyInput.trim()) {
            setSelectedModel('gemini-3-flash-preview');
            notify.success('Gemini API key connected for this browser session.');
          } else {
            notify.info('Session Gemini API key cleared.');
          }
        }}
        okText="Save key"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
            Paste your Google Gemini API key to run{' '}
            <strong>Gemini 3 Flash</strong> &amp; high-end Gemini models directly without needing OpenAI credits.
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
            Create a Gemini API key at Google AI Studio &rarr;
          </a>
        </div>
      </Modal>
    </div>
  );
};

export const FileAiSplitDrawer: React.FC<FileAiSplitDrawerProps> = ({
  open,
  file,
  onClose,
  onSaveNewVersion,
}) => {
  const [drawerState, setDrawerState] = useState<{
    key: string;
    content: string;
    hasAiChanges: boolean;
  }>({
    key: '',
    content: '',
    hasAiChanges: false,
  });

  const activeKey = file ? `${file.fileKey}:${file.version}:${open ? '1' : '0'}` : '';
  const currentContent =
    drawerState.key === activeKey
      ? drawerState.content
      : file?.lines.join('\n') || '';
  const currentHasChanges =
    drawerState.key === activeKey ? drawerState.hasAiChanges : false;

  const setContentForActive = useCallback(
    (updater: React.SetStateAction<string>) => {
      setDrawerState((prev) => {
        const base =
          prev.key === activeKey ? prev.content : file?.lines.join('\n') || '';
        const nextVal = typeof updater === 'function' ? updater(base) : updater;
        return {
          key: activeKey,
          content: nextVal,
          hasAiChanges: prev.key === activeKey ? prev.hasAiChanges : false,
        };
      });
    },
    [activeKey, file]
  );

  const setHasAiChangesForActive = useCallback(
    (updater: React.SetStateAction<boolean>) => {
      setDrawerState((prev) => {
        const base = prev.key === activeKey ? prev.hasAiChanges : false;
        const nextVal = typeof updater === 'function' ? updater(base) : updater;
        return {
          key: activeKey,
          content:
            prev.key === activeKey ? prev.content : file?.lines.join('\n') || '',
          hasAiChanges: nextVal,
        };
      });
    },
    [activeKey, file]
  );

  const handleSave = () => {
    if (!file) return;
    const nextVersion = `${file.version}.1`;
    const lines = currentContent
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.length > 0);
    onSaveNewVersion?.(
      file,
      nextVersion,
      currentHasChanges
        ? 'Updated via AI & OCR Doc Assistant'
        : 'Edited document content',
      lines
    );
    notify.success(`Saved ${file.fileName} as ${nextVersion}.`);
    onClose();
  };

  return (
    <FloatingDrawer
      title={file ? `${file.fileName} · ${file.version}` : 'Document, OCR & AI Assistant'}
      open={open}
      onClose={onClose}
      size={1240}
      destroyOnHidden
      styles={{
        body: {
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        },
      }}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
            {currentHasChanges
              ? 'Unsaved AI / OCR changes in document preview'
              : 'Use Run OCR to extract scanned text or ask AI on the right'}
          </span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <CustomButton
              variant="default"
              icon={<Copy size={14} />}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(currentContent);
                  notify.success('Updated content copied to clipboard.');
                } catch {
                  notify.warning('Could not copy content.');
                }
              }}
            >
              Copy draft
            </CustomButton>
            <CustomButton
              variant="default"
              icon={<Download size={14} />}
              onClick={() => {
                if (!file) return;
                const blob = new Blob([currentContent], {
                  type: 'text/markdown;charset=utf-8',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${file.fileName.replace(/[^a-z0-9._-]+/gi, '_')}-ai-updated.md`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Download .md
            </CustomButton>
            <CustomButton variant="default" onClick={onClose}>
              Close
            </CustomButton>
            <CustomButton
              variant="primary"
              icon={<Check size={14} />}
              onClick={handleSave}
            >
              Save as new version
            </CustomButton>
          </div>
        </div>
      }
    >
      {open && file && (
        <SplitDrawerBody
          key={activeKey}
          file={file}
          content={currentContent}
          setContent={setContentForActive}
          hasAiChanges={currentHasChanges}
          setHasAiChanges={setHasAiChangesForActive}
        />
      )}
    </FloatingDrawer>
  );
};

export default FileAiSplitDrawer;
