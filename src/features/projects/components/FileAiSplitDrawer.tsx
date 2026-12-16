'use client';

import React, { useEffect, useState } from 'react';
import { Input, Segmented, Spin, Tag } from 'antd';
import { Check, ExternalLink, FileText, Sparkles } from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { apiClient } from '@/lib/api';
import { notify } from '@/lib/utils/notification';
import { WordDocumentViewer } from './WordDocumentViewer';
import styles from './FileAiSplitDrawer.module.css';

export interface SplitDrawerFileTarget {
  fileKey: string;
  fileName: string;
  dept: string;
  version: string;
  documentUrl?: string;
  lines: string[];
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

const QUICK_PROMPTS = [
  'Summarize key objectives',
  'Improve formatting and clarity',
  'Extract action items and deliverables',
  'Tighten revision summary',
];

export const FileAiSplitDrawer: React.FC<FileAiSplitDrawerProps> = ({
  open,
  file,
  onClose,
  onSaveNewVersion,
}) => {
  const [content, setContent] = useState('');
  const [prompt, setPrompt] = useState('');
  const [viewMode, setViewMode] = useState<'docs' | 'edit' | 'preview'>('docs');
  const [extracting, setExtracting] = useState(false);
  const [applyingAi, setApplyingAi] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);
  const [hasAiChanges, setHasAiChanges] = useState(false);

  useEffect(() => {
    if (!open || !file) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setContent(file.lines.join('\n'));
    setPrompt('');
    setViewMode('docs');
    setHasAiChanges(false);
    setMessages([
      {
        role: 'ai',
        text: `Loaded ${file.fileName} (${file.version}). Ask me to modify sections, summarize content, or check details.`,
      },
    ]);

    if (file.documentUrl) {
      setExtracting(true);
      apiClient
        .post<{ data?: { text?: string } }>(
          '/documents/extract',
          { url: file.documentUrl, fileName: file.fileName },
          { timeout: 120000 }
        )
        .then((res) => {
          if (!active) return;
          const extracted = res.data?.data?.text?.trim();
          if (extracted) {
            setContent(extracted);
          }
        })
        .catch(() => {
          // Keep metadata fallback if extraction fails
        })
        .finally(() => {
          if (active) setExtracting(false);
        });
    } else {
      setExtracting(false);
    }

    return () => {
      active = false;
    };
  }, [open, file]);

  const handleApplyPrompt = async (customPrompt?: string) => {
    const activePrompt = (customPrompt ?? prompt).trim();
    if (!activePrompt || !file || applyingAi) return;

    setApplyingAi(true);
    setMessages((prev) => [...prev, { role: 'user', text: activePrompt }]);
    if (!customPrompt) setPrompt('');

    try {
      const res = await apiClient.post<{ data?: { draft?: string } }>(
        API_ENDPOINTS.AI.GENERATE,
        {
          title: file.fileName,
          prompt: activePrompt,
          currentDraft: content,
          mode: 'refine',
          model: 'gemini-3.8-flash',
        },
        { timeout: 120000 }
      );
      const nextDraft = res.data?.data?.draft?.trim();
      if (nextDraft) {
        setContent(nextDraft);
        setHasAiChanges(true);
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `Applied "${activePrompt}" to ${file.fileName}. Review the updated document on the left and save as a new version when ready.`,
        },
      ]);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to apply AI change'
      );
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `Could not apply "${activePrompt}". Please try again.`,
        },
      ]);
    } finally {
      setApplyingAi(false);
    }
  };

  const handleSave = () => {
    if (!file) return;
    const nextVersion = `${file.version}.1`;
    const lines = content
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.length > 0);
    onSaveNewVersion?.(
      file,
      nextVersion,
      hasAiChanges ? 'Updated via AI Doc Assistant' : 'Edited document content',
      lines
    );
    notify.success(`Saved ${file.fileName} as ${nextVersion}.`);
    onClose();
  };

  const isPdf = Boolean(
    file?.documentUrl?.toLowerCase().includes('.pdf') ||
      file?.fileName?.toLowerCase().endsWith('.pdf')
  );

  return (
    <FloatingDrawer
      title={file ? `${file.fileName} · ${file.version}` : 'Document & AI Assistant'}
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
            {hasAiChanges
              ? 'Unsaved AI changes in document preview'
              : 'Select a quick prompt or write instructions on the right'}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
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
      {file && (
        <div className={styles.splitContainer}>
          {/* Left Side: Document Preview / Editor */}
          <div className={styles.docPane}>
            <div className={styles.docHeader}>
              <span className={styles.docTitle}>
                <FileText size={15} color="var(--color-primary)" />
                Document
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <Segmented
                  size="small"
                  value={viewMode}
                  onChange={(v) => setViewMode(v as 'docs' | 'edit' | 'preview')}
                  options={[
                    { label: 'Docs View', value: 'docs' },
                    { label: 'Edit', value: 'edit' },
                    ...(isPdf && file.documentUrl
                      ? [{ label: 'PDF Preview', value: 'preview' }]
                      : []),
                  ]}
                />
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
                <span>Loading document content...</span>
              </div>
            ) : viewMode === 'docs' ? (
              <WordDocumentViewer
                fileName={file.fileName}
                dept={file.dept}
                version={file.version}
                content={content}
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
              <Tag color="purple" style={{ borderRadius: 9999, margin: 0 }}>
                Context: {file.version}
              </Tag>
            </div>

            <div className={styles.quickPrompts}>
              {QUICK_PROMPTS.map((qp) => (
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
                  {m.text}
                </div>
              ))}
            </div>

            <Input.TextArea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask AI to update or rewrite part of this file..."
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
        </div>
      )}
    </FloatingDrawer>
  );
};

export default FileAiSplitDrawer;
