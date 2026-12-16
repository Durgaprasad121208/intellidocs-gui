'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import type { UploadFile } from 'antd/es/upload/interface';
import {
  ArrowLeftRight,
  ExternalLink,
  FileText,
  GitCompare,
  Sparkles,
  Upload as UploadIcon,
} from 'lucide-react';
import { CustomButton, EmptyState, FloatingDrawer } from '@/components/ui';
import {
  documentVersionService,
  type DocumentVersionResponse,
  type ProjectDocumentsResponse,
} from '@/lib/api';
import { notify } from '@/lib/utils/notification';
import {
  FileAiSplitDrawer,
  type SplitDrawerFileTarget,
} from './FileAiSplitDrawer';
import styles from './VersionHistoryTab.module.css';

type DiffViewMode = 'side-by-side' | 'unified';

interface FlatFileOption {
  id: string;
  documentId: string;
  fileName: string;
  dept: string;
  version: string;
  author: string;
  date: string;
  summary: string;
  documentUrl?: string;
  lines: string[];
}

interface DiffRow {
  type: 'added' | 'removed' | 'unchanged';
  text: string;
}

export interface VersionHistoryTabProps {
  projectId?: string;
  documents: ProjectDocumentsResponse[];
  projectDepartmentId?: string | null;
  onUploaded?: () => Promise<void> | void;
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

function buildVersionLines(item: {
  documentName: string;
  departmentName?: string;
  version?: string;
  reviewStatus?: string;
  uploadedByName?: string;
  summary?: string;
}): string[] {
  const lines = [
    `Document: ${item.documentName}`,
    `Department: ${item.departmentName || 'Unassigned'}`,
    `Version: ${item.version || 'Rev A'}`,
    `Status: ${item.reviewStatus || 'DRAFT'}`,
    `Uploaded by: ${item.uploadedByName || 'Team'}`,
  ];
  if (item.summary) {
    item.summary
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .forEach((l) => lines.push(l));
  }
  return lines;
}

export const VersionHistoryTab: React.FC<VersionHistoryTabProps> = ({
  projectId,
  documents,
  onUploaded,
}) => {
  const [versions, setVersions] = useState<DocumentVersionResponse[]>([]);
  const [loadingVersions, setLoadingVersions] = useState(false);

  const loadVersions = useCallback(async () => {
    if (!projectId) return;
    setLoadingVersions(true);
    try {
      const res = await documentVersionService.getByProject(projectId);
      setVersions(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setVersions([]);
    } finally {
      setLoadingVersions(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (!projectId) return;
    let active = true;
    documentVersionService
      .getByProject(projectId)
      .then((res) => {
        if (!active) return;
        setVersions(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setVersions([]);
      });
    return () => {
      active = false;
    };
  }, [projectId]);

  const allFileOptions: FlatFileOption[] = useMemo(() => {
    if (versions.length > 0) {
      return versions.map((v) => ({
        id: v.id,
        documentId: v.documentId,
        fileName: v.documentName,
        dept: v.departmentName || 'Dept',
        version: v.version || 'Rev A',
        author: v.uploadedByName || 'Team',
        date: v.createdAt
          ? new Date(v.createdAt).toLocaleDateString()
          : 'Recent',
        summary: v.summary || 'Uploaded project document',
        documentUrl: v.documentUrl,
        lines: buildVersionLines({
          documentName: v.documentName,
          departmentName: v.departmentName,
          version: v.version,
          reviewStatus: v.reviewStatus,
          uploadedByName: v.uploadedByName,
          summary: v.summary,
        }),
      }));
    }

    return documents.map((doc) => ({
      id: doc.id,
      documentId: doc.id,
      fileName: doc.documentName,
      dept: doc.departmentName || 'Dept',
      version: doc.version || 'Rev A',
      author: doc.uploadedByName || 'Team',
      date: doc.createdAt
        ? new Date(doc.createdAt).toLocaleDateString()
        : 'Recent',
      summary: doc.description || 'Uploaded project document',
      documentUrl: doc.documentUrl,
      lines: buildVersionLines({
        documentName: doc.documentName,
        departmentName: doc.departmentName,
        version: doc.version,
        reviewStatus: doc.reviewStatus,
        uploadedByName: doc.uploadedByName,
        summary: doc.description,
      }),
    }));
  }, [documents, versions]);

  const [leftFileId, setLeftFileId] = useState<string>('');
  const [rightFileId, setRightFileId] = useState<string>('');
  const [viewMode, setViewMode] = useState<DiffViewMode>('side-by-side');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [splitTarget, setSplitTarget] = useState<SplitDrawerFileTarget | null>(
    null
  );
  const [uploadForm] = Form.useForm<{
    documentId: string;
    versionLabel?: string;
    summary?: string;
  }>();

  const leftFile = useMemo(
    () =>
      allFileOptions.find((f) => f.id === leftFileId) ??
      allFileOptions[1] ??
      allFileOptions[0],
    [allFileOptions, leftFileId]
  );

  const rightFile = useMemo(
    () => allFileOptions.find((f) => f.id === rightFileId) ?? allFileOptions[0],
    [allFileOptions, rightFileId]
  );

  const diffRows = useMemo(
    () =>
      leftFile && rightFile
        ? computeLineDiff(leftFile.lines, rightFile.lines)
        : [],
    [leftFile, rightFile]
  );

  const addedCount = diffRows.filter((r) => r.type === 'added').length;
  const removedCount = diffRows.filter((r) => r.type === 'removed').length;

  const handleSwapFiles = () => {
    if (!leftFile || !rightFile) return;
    setLeftFileId(rightFile.id);
    setRightFileId(leftFile.id);
  };

  const handleOpenUpload = () => {
    const defaultDocId = rightFile?.documentId || documents[0]?.id;
    uploadForm.setFieldsValue({
      documentId: defaultDocId,
      versionLabel: undefined,
      summary: undefined,
    });
    setFileList([]);
    setUploadOpen(true);
  };

  const handleUploadVersion = async (values: {
    documentId: string;
    versionLabel?: string;
    summary?: string;
  }) => {
    const rawFile = fileList[0]?.originFileObj;
    if (!rawFile) {
      notify.warning('Please select a file.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await documentVersionService.uploadNewVersion({
        documentId: values.documentId,
        file: rawFile,
        versionLabel: values.versionLabel?.trim() || undefined,
        summary: values.summary?.trim() || undefined,
      });
      if (res?.data?.id) {
        setRightFileId(res.data.id);
      }
      notify.success('New version uploaded.');
      setUploadOpen(false);
      uploadForm.resetFields();
      setFileList([]);
      await loadVersions();
      await onUploaded?.();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to upload new version'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const versionColumns: ColumnsType<FlatFileOption> = [
    {
      title: 'File',
      key: 'fileName',
      render: (_, r) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 500,
          }}
        >
          <FileText size={14} color="var(--color-primary)" />
          {r.fileName}
        </span>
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
      title: 'Compare',
      key: 'compare',
      align: 'right',
      render: (_, r) => (
        <div style={{ display: 'inline-flex', gap: 4 }}>
          <CustomButton
            size="small"
            variant={leftFile?.id === r.id ? 'primary' : 'default'}
            onClick={() => setLeftFileId(r.id)}
          >
            File A
          </CustomButton>
          <CustomButton
            size="small"
            variant={rightFile?.id === r.id ? 'primary' : 'default'}
            onClick={() => setRightFileId(r.id)}
          >
            File B
          </CustomButton>
          {r.documentUrl && (
            <Tooltip title="Open file">
              <CustomButton
                size="small"
                variant="ghost"
                icon={<ExternalLink size={13} />}
                onClick={() => window.open(r.documentUrl, '_blank')}
              />
            </Tooltip>
          )}
          <Tooltip title="Inspect with AI">
            <CustomButton
              size="small"
              variant="ghost"
              icon={<Sparkles size={13} />}
              onClick={() =>
                setSplitTarget({
                  fileKey: r.id,
                  fileName: r.fileName,
                  dept: r.dept,
                  version: r.version,
                  documentUrl: r.documentUrl,
                  lines: r.lines,
                })
              }
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  if (allFileOptions.length === 0) {
    return (
      <Card className={styles.card}>
        <EmptyState
          icon={<GitCompare size={20} strokeWidth={1.8} />}
          title="No documents to compare yet"
          description="Upload at least one project document to view versions and compare revisions."
        />
      </Card>
    );
  }

  return (
    <div className={styles.wrapper}>
      <Card className={styles.card} styles={{ body: { padding: '16px 18px' } }}>
        <div className={styles.controlsBar}>
          <div className={styles.selectorsGroup}>
            <Select
              size="middle"
              className={styles.fileSelect}
              value={leftFile?.id}
              onChange={setLeftFileId}
              options={allFileOptions.map((o) => ({
                label: `${o.fileName} · ${o.version}`,
                value: o.id,
              }))}
            />
            <Tooltip title="Swap versions">
              <button
                type="button"
                className={styles.swapButton}
                onClick={handleSwapFiles}
                aria-label="Swap compared versions"
              >
                <ArrowLeftRight size={14} />
              </button>
            </Tooltip>
            <Select
              size="middle"
              className={styles.fileSelect}
              value={rightFile?.id}
              onChange={setRightFileId}
              options={allFileOptions.map((o) => ({
                label: `${o.fileName} · ${o.version}`,
                value: o.id,
              }))}
            />
          </div>

          <div className={styles.toolbarRight}>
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
              size="middle"
              disabled={documents.length === 0}
              icon={<UploadIcon size={14} />}
              onClick={handleOpenUpload}
            >
              Upload new version
            </CustomButton>
          </div>
        </div>

        <div className={styles.compareMeta}>
          <span className={styles.metaPair}>
            <GitCompare size={14} color="var(--color-primary)" />
            <span>
              Comparing <strong>{leftFile?.fileName}</strong> (
              {leftFile?.version}) vs <strong>{rightFile?.fileName}</strong> (
              {rightFile?.version})
            </span>
          </span>
          <div className={styles.statPills}>
            <Tag color="success" style={{ borderRadius: 9999, margin: 0 }}>
              +{addedCount} added
            </Tag>
            <Tag color="error" style={{ borderRadius: 9999, margin: 0 }}>
              -{removedCount} removed
            </Tag>
          </div>
        </div>

        {viewMode === 'side-by-side' ? (
          <div className={styles.sideBySideGrid}>
            <div className={styles.diffPane}>
              <div className={styles.diffPaneHeader}>
                <span className={styles.paneTitle}>
                  <span>{leftFile?.fileName}</span>
                  <Tag style={{ borderRadius: 9999, margin: 0 }}>
                    {leftFile?.version}
                  </Tag>
                </span>
                <span className={styles.paneMeta}>
                  {leftFile?.author} · {leftFile?.date}
                </span>
              </div>
              <div className={styles.diffBody}>
                {diffRows
                  .filter((r) => r.type !== 'added')
                  .map((row, idx) => (
                    <div
                      key={idx}
                      className={`${styles.diffLine} ${row.type === 'removed'
                        ? styles.diffLineRemoved
                        : styles.diffLineNeutral
                        }`}
                    >
                      <span className={styles.diffGutter}>
                        {row.type === 'removed' ? '-' : ' '}
                      </span>
                      <span>{row.text}</span>
                    </div>
                  ))}
              </div>
            </div>

            <div className={styles.diffPane}>
              <div className={styles.diffPaneHeader}>
                <span className={styles.paneTitle}>
                  <span>{rightFile?.fileName}</span>
                  <Tag style={{ borderRadius: 9999, margin: 0 }}>
                    {rightFile?.version}
                  </Tag>
                </span>
                <span className={styles.paneMeta}>
                  {rightFile?.author} · {rightFile?.date}
                </span>
              </div>
              <div className={styles.diffBody}>
                {diffRows
                  .filter((r) => r.type !== 'removed')
                  .map((row, idx) => (
                    <div
                      key={idx}
                      className={`${styles.diffLine} ${row.type === 'added'
                        ? styles.diffLineAdded
                        : styles.diffLineNeutral
                        }`}
                    >
                      <span className={styles.diffGutter}>
                        {row.type === 'added' ? '+' : ' '}
                      </span>
                      <span>{row.text}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.diffPane}>
            <div className={styles.diffBody}>
              {diffRows.map((row, idx) => (
                <div
                  key={idx}
                  className={`${styles.diffLine} ${row.type === 'added'
                    ? styles.diffLineAdded
                    : row.type === 'removed'
                      ? styles.diffLineRemoved
                      : styles.diffLineNeutral
                    }`}
                >
                  <span className={styles.diffGutter}>
                    {row.type === 'added'
                      ? '+'
                      : row.type === 'removed'
                        ? '-'
                        : ' '}
                  </span>
                  <span>{row.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card className={styles.card} styles={{ body: { padding: 0 } }}>
        <Table<FlatFileOption>
          rowKey="id"
          className={styles.historyTable}
          columns={versionColumns}
          dataSource={allFileOptions}
          loading={loadingVersions}
          size="small"
          scroll={{ x: 'max-content' }}
          pagination={false}
        />
      </Card>

      <FloatingDrawer
        title="Upload new document version"
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        size={440}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setUploadOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => uploadForm.submit()}
            >
              Upload
            </CustomButton>
          </div>
        }
      >
        <Form
          form={uploadForm}
          layout="vertical"
          onFinish={(v) => void handleUploadVersion(v)}
        >
          <Form.Item
            label="Document"
            name="documentId"
            rules={[{ required: true, message: 'Select a document' }]}
          >
            <Select
              placeholder="Select document to version"
              options={documents.map((doc) => ({
                label: `${doc.documentName} (${doc.version || 'Rev A'})`,
                value: doc.id,
              }))}
            />
          </Form.Item>
          <Form.Item
            label="Version label (optional)"
            name="versionLabel"
            extra="Leave blank to auto-increment (e.g. Rev B, Rev C)."
          >
            <Input placeholder="e.g. Rev B" />
          </Form.Item>
          <Form.Item label="Version summary / notes" name="summary">
            <Input.TextArea
              rows={3}
              placeholder="Summarize what changed in this version..."
            />
          </Form.Item>
          <Form.Item label="File" required>
            <Upload
              maxCount={1}
              fileList={fileList}
              beforeUpload={() => false}
              onChange={({ fileList: next }) => setFileList(next)}
            >
              <CustomButton icon={<UploadIcon size={14} />}>
                Select file
              </CustomButton>
            </Upload>
          </Form.Item>
        </Form>
      </FloatingDrawer>

      <FileAiSplitDrawer
        open={Boolean(splitTarget)}
        file={splitTarget}
        onClose={() => setSplitTarget(null)}
      />
    </div>
  );
};

export default VersionHistoryTab;
