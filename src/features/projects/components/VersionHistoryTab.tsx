'use client';

import React, { useMemo, useState } from 'react';
import {
  Card,
  Form,
  Input,
  Segmented,
  Select,
  Table,
  Tag,
  Tooltip,
  Upload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ArrowLeftRight,
  Download,
  FileText,
  GitCompare,
  Pencil,
  Sparkles,
  Upload as UploadIcon,
} from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import {
  DOCUMENT_VERSION_HISTORIES,
  DocumentVersionHistory,
} from '../data/projectDetailData';
import {
  FileAiSplitDrawer,
  SplitDrawerFileTarget,
} from './FileAiSplitDrawer';
import styles from './VersionHistoryTab.module.css';

type DiffViewMode = 'side-by-side' | 'unified';

interface FlatFileOption {
  id: string;
  fileKey: string;
  fileName: string;
  dept: string;
  version: string;
  author: string;
  date: string;
  summary: string;
  lines: string[];
}

interface DiffRow {
  type: 'added' | 'removed' | 'unchanged';
  text: string;
}

interface UploadVersionFormValues {
  fileKey: string;
  version: string;
  summary: string;
  content: string;
}

interface EditFileFormValues {
  version: string;
  summary: string;
  content: string;
}

const computeLineDiff = (leftLines: string[], rightLines: string[]): DiffRow[] => {
  const rightSet = new Set(rightLines);
  const leftSet = new Set(leftLines);
  const rows: DiffRow[] = [];

  for (const line of leftLines) {
    if (!rightSet.has(line)) {
      rows.push({ type: 'removed', text: line });
    } else {
      rows.push({ type: 'unchanged', text: line });
    }
  }

  for (const line of rightLines) {
    if (!leftSet.has(line)) {
      rows.push({ type: 'added', text: line });
    }
  }

  return rows;
};

export const VersionHistoryTab: React.FC = () => {
  const [histories, setHistories] = useState<DocumentVersionHistory[]>(
    DOCUMENT_VERSION_HISTORIES
  );

  const allFileOptions: FlatFileOption[] = useMemo(() => {
    const items: FlatFileOption[] = [];
    for (const doc of histories) {
      for (const ver of doc.versions) {
        items.push({
          id: `${doc.fileKey}::${ver.version}`,
          fileKey: doc.fileKey,
          fileName: doc.fileName,
          dept: doc.dept,
          version: ver.version,
          author: ver.author,
          date: ver.date,
          summary: ver.summary,
          lines: ver.lines,
        });
      }
    }
    return items;
  }, [histories]);

  const [leftFileId, setLeftFileId] = useState(
    allFileOptions[1]?.id ?? allFileOptions[0].id
  );
  const [rightFileId, setRightFileId] = useState(allFileOptions[0].id);
  const [viewMode, setViewMode] = useState<DiffViewMode>('side-by-side');

  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<FlatFileOption | null>(null);
  const [aiFileTarget, setAiFileTarget] = useState<SplitDrawerFileTarget | null>(
    null
  );
  const [uploadForm] = Form.useForm<UploadVersionFormValues>();
  const [editForm] = Form.useForm<EditFileFormValues>();

  const leftFile =
    allFileOptions.find((f) => f.id === leftFileId) ?? allFileOptions[0];
  const rightFile =
    allFileOptions.find((f) => f.id === rightFileId) ?? allFileOptions[0];

  const diffRows = useMemo(
    () => computeLineDiff(leftFile.lines, rightFile.lines),
    [leftFile, rightFile]
  );

  const addedCount = diffRows.filter((r) => r.type === 'added').length;
  const removedCount = diffRows.filter((r) => r.type === 'removed').length;

  const leftSet = new Set(leftFile.lines);
  const rightSet = new Set(rightFile.lines);

  const addVersionToHistory = (
    fileKey: string,
    version: string,
    summary: string,
    lines: string[]
  ) => {
    const cleanVer = version.trim();
    setHistories((prev) =>
      prev.map((doc) =>
        doc.fileKey === fileKey
          ? {
              ...doc,
              versions: [
                {
                  version: cleanVer,
                  author: 'Sneha Kulkarni',
                  authorInitials: 'SK',
                  authorColor: '#3f6b2a',
                  date: 'Just now',
                  summary: summary.trim(),
                  lines,
                },
                ...doc.versions,
              ],
            }
          : doc
      )
    );
    setRightFileId(`${fileKey}::${cleanVer}`);
  };

  const handleUploadSubmit = (values: UploadVersionFormValues) => {
    const lines = values.content
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.length > 0);
    addVersionToHistory(values.fileKey, values.version, values.summary, lines);
    uploadForm.resetFields();
    setUploadOpen(false);
    notify.success(`Uploaded ${values.version} and selected it as File B.`);
  };

  const openEditDrawer = (row: FlatFileOption) => {
    setEditingFile(row);
    editForm.setFieldsValue({
      version: `${row.version}.1`,
      summary: `Re-edited from ${row.version}`,
      content: row.lines.join('\n'),
    });
  };

  const handleEditSubmit = (values: EditFileFormValues) => {
    if (!editingFile) return;
    const lines = values.content
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.length > 0);
    setLeftFileId(editingFile.id);
    addVersionToHistory(
      editingFile.fileKey,
      values.version,
      values.summary,
      lines
    );
    editForm.resetFields();
    setEditingFile(null);
    notify.success(`Saved ${values.version} and compared against ${editingFile.version}.`);
  };

  const fileColumns: ColumnsType<FlatFileOption> = [
    {
      title: 'File',
      key: 'file',
      render: (_, row) => (
        <button
          type="button"
          onClick={() => setAiFileTarget(row)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontWeight: 500,
            background: 'transparent',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            color: 'var(--text-heading)',
            textAlign: 'left',
          }}
        >
          <FileText size={14} color="var(--color-primary)" />
          {row.fileName}
        </button>
      ),
    },
    {
      title: 'Dept',
      dataIndex: 'dept',
      key: 'dept',
      render: (d: string) => <Tag style={{ margin: 0 }}>{d}</Tag>,
    },
    {
      title: 'Version',
      dataIndex: 'version',
      key: 'version',
      render: (v: string) => <Tag style={{ borderRadius: 9999 }}>{v}</Tag>,
    },
    { title: 'Author', dataIndex: 'author', key: 'author' },
    { title: 'Updated', dataIndex: 'date', key: 'date' },
    { title: 'Summary', dataIndex: 'summary', key: 'summary' },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, row) => (
        <div style={{ display: 'inline-flex', gap: 6 }}>
          <CustomButton
            size="small"
            variant={leftFileId === row.id ? 'primary' : 'default'}
            onClick={() => setLeftFileId(row.id)}
          >
            File A
          </CustomButton>
          <CustomButton
            size="small"
            variant={rightFileId === row.id ? 'primary' : 'default'}
            onClick={() => setRightFileId(row.id)}
          >
            File B
          </CustomButton>
          <Tooltip title="Open Document + AI">
            <CustomButton
              size="small"
              variant="ai-outline"
              aria-label={`Open AI assistant for ${row.fileName}`}
              icon={<Sparkles size={13} />}
              onClick={() => setAiFileTarget(row)}
            />
          </Tooltip>
          <Tooltip title="Re-edit as new version">
            <CustomButton
              size="small"
              variant="ghost"
              aria-label={`Re-edit ${row.fileName} ${row.version}`}
              icon={<Pencil size={14} />}
              onClick={() => openEditDrawer(row)}
            />
          </Tooltip>
          <Tooltip title="Download">
            <CustomButton
              size="small"
              variant="ghost"
              aria-label={`Download ${row.fileName} ${row.version}`}
              icon={<Download size={14} />}
              onClick={() =>
                notify.info(`Downloading ${row.fileName} (${row.version})`)
              }
            />
          </Tooltip>
          {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
      ),
    },
  ];

  const selectOptions = allFileOptions.map((f) => ({
    label: `${f.fileName} · ${f.version}`,
    value: f.id,
  }));

  return (
    <div className={styles.wrapper}>
      {/* Direct File-to-File Comparison Controls */}
      <Card className={styles.card} styles={{ body: { padding: '16px 18px' } }}>
        <div className={styles.controlsBar} style={{ marginBottom: 14 }}>
          <div className={styles.selectorsGroup}>
            <Select
              value={leftFile.id}
              onChange={setLeftFileId}
              className={styles.fileSelect}
              options={selectOptions}
            />

            <CustomButton
              size="small"
              variant="ghost"
              aria-label="Swap files"
              icon={<ArrowLeftRight size={14} />}
              onClick={() => {
                setLeftFileId(rightFile.id);
                setRightFileId(leftFile.id);
              }}
            />

            <Select
              value={rightFile.id}
              onChange={setRightFileId}
              className={styles.fileSelect}
              options={selectOptions}
            />
            {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Segmented<DiffViewMode>
              size="middle"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { label: 'Side-by-side', value: 'side-by-side' },
                { label: 'Unified', value: 'unified' },
              ]}
            />
            <CustomButton
              variant="primary"
              icon={<UploadIcon size={14} />}
              onClick={() => setUploadOpen(true)}
            >
              Upload new version
            </CustomButton>
            {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
          {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>

        {/* Comparison Summary Bar */}
        <div className={styles.compareMeta}>
          <div className={styles.metaPair}>
            <GitCompare size={15} color="var(--color-primary)" />
            <span>
              Comparing <strong>{leftFile.fileName}</strong> ({leftFile.version}) vs{' '}
              <strong>{rightFile.fileName}</strong> ({rightFile.version})
            </span>
            {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
          <div className={styles.statPills}>
            <Tag color="success" style={{ borderRadius: 9999, margin: 0 }}>
              +{addedCount} added
            </Tag>
            <Tag color="error" style={{ borderRadius: 9999, margin: 0 }}>
              -{removedCount} removed
            </Tag>
            {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
          {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>

        {/* Diff View */}
        {viewMode === 'side-by-side' ? (
          <div className={styles.sideBySideGrid}>
            <div className={styles.diffPane}>
              <div className={styles.diffPaneHeader}>
                <span>
                  {leftFile.fileName} · {leftFile.version}
                </span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>
                  {leftFile.author} · {leftFile.date}
                </span>
                {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
              <div className={styles.diffBody}>
                {leftFile.lines.map((line, i) => {
                  const removed = !rightSet.has(line);
                  return (
                    <div
                      key={`left-${i}`}
                      className={`${styles.diffLine} ${
                        removed ? styles.diffLineRemoved : styles.diffLineNeutral
                      }`}
                    >
                      <span className={styles.diffGutter}>
                        {removed ? '−' : ' '}
                      </span>
                      <span>{line}</span>
                      {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
                  );
                })}
                {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
              {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>

            <div className={styles.diffPane}>
              <div className={styles.diffPaneHeader}>
                <span>
                  {rightFile.fileName} · {rightFile.version}
                </span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>
                  {rightFile.author} · {rightFile.date}
                </span>
                {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
              <div className={styles.diffBody}>
                {rightFile.lines.map((line, i) => {
                  const added = !leftSet.has(line);
                  return (
                    <div
                      key={`right-${i}`}
                      className={`${styles.diffLine} ${
                        added ? styles.diffLineAdded : styles.diffLineNeutral
                      }`}
                    >
                      <span className={styles.diffGutter}>
                        {added ? '+' : ' '}
                      </span>
                      <span>{line}</span>
                      {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
                  );
                })}
                {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
              {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
            {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
        ) : (
          <div className={styles.diffPane}>
            <div className={styles.diffPaneHeader}>
              <span>
                {leftFile.fileName} ({leftFile.version}) vs {rightFile.fileName} (
                {rightFile.version})
              </span>
              {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
            <div className={styles.diffBody}>
              {diffRows.map((row, i) => (
                <div
                  key={`uni-${i}`}
                  className={`${styles.diffLine} ${
                    row.type === 'added'
                      ? styles.diffLineAdded
                      : row.type === 'removed'
                        ? styles.diffLineRemoved
                        : styles.diffLineNeutral
                  }`}
                >
                  <span className={styles.diffGutter}>
                    {row.type === 'added' ? '+' : row.type === 'removed' ? '−' : ' '}
                  </span>
                  <span>{row.text}</span>
                  {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
              ))}
              {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
            {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
        )}
      </Card>

      {/* All Project Files & Revisions Table */}
      <Table<FlatFileOption>
        rowKey="id"
        columns={fileColumns}
        dataSource={allFileOptions}
        size="small"
        pagination={false}
        scroll={{ x: 'max-content' }}
        className={styles.historyTable}
      />

      {/* Upload New Version Drawer */}
      <FloatingDrawer
        title="Upload new file version"
        open={uploadOpen}
        onClose={() => {
          uploadForm.resetFields();
          setUploadOpen(false);
        }}
        size={480}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => {
                uploadForm.resetFields();
                setUploadOpen(false);
              }}
            >
              Cancel
            </CustomButton>
            <CustomButton variant="primary" onClick={() => uploadForm.submit()}>
              Upload version
            </CustomButton>
            {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
        }
      >
        <Form<UploadVersionFormValues>
          form={uploadForm}
          layout="vertical"
          onFinish={handleUploadSubmit}
          initialValues={{
            fileKey: histories[0].fileKey,
            version: 'v3.1',
            content: histories[0].versions[0].lines.join('\n'),
          }}
        >
          <Form.Item label="Target file" name="fileKey" rules={[{ required: true }]}>
            <Select
              options={histories.map((d) => ({
                label: `${d.fileName} (${d.dept})`,
                value: d.fileKey,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="New version label"
            name="version"
            rules={[{ required: true, message: 'Enter version label' }]}
          >
            <Input placeholder="e.g. v3.1" />
          </Form.Item>

          <Form.Item
            label="Change summary"
            name="summary"
            rules={[{ required: true, message: 'Enter change summary' }]}
          >
            <Input placeholder="Describe what changed in this revision" />
          </Form.Item>

          <Form.Item label="Attach file (optional)">
            <Upload.Dragger
              multiple={false}
              beforeUpload={(file) => {
                uploadForm.setFieldValue('summary', `Uploaded ${file.name}`);
                return false;
              }}
            >
              <p style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--text-heading)' }}>
                Click or drag file here to attach
              </p>
              <p style={{ margin: '4px 0 0', fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                Supports PDF, DOCX, XLSX, DWG, and PLC archives
              </p>
            </Upload.Dragger>
          </Form.Item>

          <Form.Item
            label="File content / revision lines (for diff preview)"
            name="content"
            rules={[{ required: true, message: 'Enter revision lines' }]}
          >
            <Input.TextArea
              rows={6}
              style={{ fontFamily: 'var(--font-family-code)', fontSize: 'var(--font-size-xs)' }}
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* Re-edit File Drawer */}
      <FloatingDrawer
        title={
          editingFile
            ? `Re-edit ${editingFile.fileName} (${editingFile.version})`
            : 'Re-edit file'
        }
        open={Boolean(editingFile)}
        onClose={() => {
          editForm.resetFields();
          setEditingFile(null);
        }}
        size={500}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => {
                editForm.resetFields();
                setEditingFile(null);
              }}
            >
              Cancel
            </CustomButton>
            <CustomButton variant="primary" onClick={() => editForm.submit()}>
              Save as new version
            </CustomButton>
            {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
        }
      >
        <Form<EditFileFormValues>
          form={editForm}
          layout="vertical"
          onFinish={handleEditSubmit}
        >
          <Form.Item
            label="New version label"
            name="version"
            rules={[{ required: true, message: 'Enter version label' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Change summary"
            name="summary"
            rules={[{ required: true, message: 'Enter change summary' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Edit content"
            name="content"
            rules={[{ required: true, message: 'Content cannot be empty' }]}
          >
            <Input.TextArea
              rows={10}
              style={{ fontFamily: 'var(--font-family-code)', fontSize: 'var(--font-size-xs)' }}
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>
      {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(aiFileTarget)}
        file={aiFileTarget}
        onClose={() => setAiFileTarget(null)}
        onSaveNewVersion={(target, nextVersion, summary, lines) => {
          setLeftFileId(`${target.fileKey}::${target.version}`);
          addVersionToHistory(target.fileKey, nextVersion, summary, lines);
        }}
      />
    </div>
  );
};

export default VersionHistoryTab;
