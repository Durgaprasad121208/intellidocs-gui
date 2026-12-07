'use client';

import React, { useEffect, useState } from 'react';
import { Input, Tag } from 'antd';
import { Check, FileText, Sparkles } from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import styles from './FileAiSplitDrawer.module.css';

export interface SplitDrawerFileTarget {
  fileKey: string;
  fileName: string;
  dept: string;
  version: string;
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
  'Add safety interlock note',
  'Add 20% spare I/O margin',
  'Clarify Siemens S7-1500 failover',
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
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);
  const [hasAiChanges, setHasAiChanges] = useState(false);

  useEffect(() => {
    if (!open || !file) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setContent(file.lines.join('\n'));
    setPrompt('');
    setHasAiChanges(false);
    setMessages([
      {
        role: 'ai',
        text: `Loaded ${file.fileName} (${file.version}). Ask me to modify sections, add engineering notes, or check compliance.`,
      },
    ]);
  }, [open, file]);

  const handleApplyPrompt = (customPrompt?: string) => {
    const activePrompt = (customPrompt ?? prompt).trim();
    if (!activePrompt || !file) return;

    const updatedLine = `+ [AI Update] ${activePrompt}`;
    setContent((prev) => `${prev.trimEnd()}\n${updatedLine}`);
    setHasAiChanges(true);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: activePrompt },
      {
        role: 'ai',
        text: `Applied "${activePrompt}" to ${file.fileName}. Review the updated document on the left and save as a new version when ready.`,
      },
    ]);
    if (!customPrompt) setPrompt('');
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

  return (
    <FloatingDrawer
      title={file ? `${file.fileName} · ${file.version}` : 'Document & AI Assistant'}
      open={open}
      onClose={onClose}
      size={920}
      destroyOnHidden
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
              <div style={{ display: 'flex', gap: 6 }}>
                <Tag style={{ margin: 0 }}>{file.dept}</Tag>
                <Tag color={hasAiChanges ? 'purple' : 'success'} style={{ borderRadius: 9999, margin: 0 }}>
                  {hasAiChanges ? `${file.version} (Modified)` : file.version}
                </Tag>
              </div>
            </div>

            <Input.TextArea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setHasAiChanges(true);
              }}
              rows={18}
              className={styles.docEditor}
            />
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
                  onClick={() => handleApplyPrompt(qp)}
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
                  handleApplyPrompt();
                }
              }}
            />

            <CustomButton
              variant="ai"
              fullWidth
              icon={<Sparkles size={14} />}
              onClick={() => handleApplyPrompt()}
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
