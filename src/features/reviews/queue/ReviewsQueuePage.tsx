'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  Input,
  Modal,
  Segmented,
  Spin,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Check,
  ClipboardCheck,
  ExternalLink,
  Mail,
  RefreshCw,
  X,
} from 'lucide-react';
import { CustomButton, EmptyState } from '@/components/ui';
import { SendToClientDrawer } from '@/features/projects/components/SendToClientDrawer';
import {
  projectDocumentService,
  type DocumentReviewStatus,
  type ProjectDocumentsResponse,
} from '@/lib/api';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { notify } from '@/lib/utils/notification';

type FilterTab = 'All' | 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED';

const STATUS_META: Record<
  DocumentReviewStatus,
  { label: string; color: string }
> = {
  DRAFT: { label: 'Draft', color: 'default' },
  PENDING: { label: 'Pending review', color: 'warning' },
  APPROVED: { label: 'Approved', color: 'success' },
  CHANGES_REQUESTED: { label: 'Changes requested', color: 'error' },
};

export default function ReviewsQueuePage() {
  const { isAdmin, isDepartmentHead } = usePermissions();
  const [reviews, setReviews] = useState<ProjectDocumentsResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterTab>('All');
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const [rejectTarget, setRejectTarget] =
    useState<ProjectDocumentsResponse | null>(null);
  const [rejectComments, setRejectComments] = useState('');
  const [sendClientTarget, setSendClientTarget] =
    useState<ProjectDocumentsResponse | null>(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await projectDocumentService.getReviews();
      setReviews(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load review queue'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    projectDocumentService
      .getReviews()
      .then((res) => {
        if (!active) return;
        setReviews(Array.isArray(res?.data) ? res.data : []);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load review queue'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visible = useMemo(() => {
    if (filter === 'All') return reviews;
    return reviews.filter((r) => (r.reviewStatus ?? 'PENDING') === filter);
  }, [reviews, filter]);

  const handleApprove = async (doc: ProjectDocumentsResponse) => {
    setSubmittingId(doc.id);
    try {
      const res = await projectDocumentService.approve(doc.id, 'Approved');
      if (res?.data) {
        setReviews((prev) =>
          prev.map((item) => (item.id === doc.id ? res.data : item))
        );
      } else {
        await loadReviews();
      }
      notify.success(`${doc.documentName} approved.`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to approve document'
      );
    } finally {
      setSubmittingId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    if (!rejectComments.trim()) {
      notify.warning('Please enter a reason or requested changes.');
      return;
    }
    setSubmittingId(rejectTarget.id);
    try {
      const res = await projectDocumentService.reject(
        rejectTarget.id,
        rejectComments.trim()
      );
      if (res?.data) {
        setReviews((prev) =>
          prev.map((item) => (item.id === rejectTarget.id ? res.data : item))
        );
      } else {
        await loadReviews();
      }
      notify.info(`Changes requested for ${rejectTarget.documentName}.`);
      setRejectTarget(null);
      setRejectComments('');
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to reject document'
      );
    } finally {
      setSubmittingId(null);
    }
  };

  const columns: ColumnsType<ProjectDocumentsResponse> = [
    {
      title: 'Document',
      key: 'documentName',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 500, color: 'var(--text-heading)' }}>
            {r.documentName}
          </div>
          {r.reviewComments && (
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
              Note: {r.reviewComments}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Project',
      key: 'projectName',
      render: (_, r) =>
        r.projectName ? (
          <Tag style={{ margin: 0 }}>{r.projectName}</Tag>
        ) : (
          '—'
        ),
    },
    {
      title: 'Department',
      dataIndex: 'departmentName',
      key: 'departmentName',
      render: (val?: string) => (val ? <Tag style={{ margin: 0 }}>{val}</Tag> : '—'),
    },
    {
      title: 'Submitted by',
      dataIndex: 'uploadedByName',
      key: 'uploadedByName',
      render: (val?: string) => val || '—',
    },
    {
      title: 'Version',
      dataIndex: 'version',
      key: 'version',
      render: (val?: string) => val || 'Rev A',
    },
    {
      title: 'Status',
      key: 'reviewStatus',
      render: (_, r) => {
        const status = r.reviewStatus ?? 'PENDING';
        const meta = STATUS_META[status] ?? STATUS_META.PENDING;
        return (
          <Tag color={meta.color} style={{ borderRadius: 9999 }}>
            {meta.label}
          </Tag>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, r) => {
        const status = r.reviewStatus ?? 'PENDING';
        const busy = submittingId === r.id;
        return (
          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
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
            {(isAdmin || isDepartmentHead(r.departmentId)) && (
              <Tooltip title="Send document to client">
                <CustomButton
                  size="small"
                  variant="default"
                  icon={<Mail size={13} />}
                  onClick={() => setSendClientTarget(r)}
                >
                  Send to client
                </CustomButton>
              </Tooltip>
            )}
            {status === 'PENDING' && (isAdmin || isDepartmentHead(r.departmentId)) && (
              <>
                <CustomButton
                  size="small"
                  variant="primary"
                  loading={busy}
                  icon={<Check size={13} />}
                  onClick={() => void handleApprove(r)}
                >
                  Approve
                </CustomButton>
                <CustomButton
                  size="small"
                  variant="default"
                  disabled={busy}
                  icon={<X size={13} />}
                  onClick={() => {
                    setRejectTarget(r);
                    setRejectComments('');
                  }}
                >
                  Reject
                </CustomButton>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 'var(--font-size-2xl)',
              fontWeight: 600,
              margin: 0,
            }}
          >
            Review queue
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-md)',
              color: 'var(--text-secondary)',
              margin: '4px 0 0',
            }}
          >
            Review submitted engineering documents and approve or request changes.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <CustomButton
            variant="default"
            icon={<RefreshCw size={14} />}
            loading={loading}
            onClick={() => void loadReviews()}
          >
            Refresh
          </CustomButton>
          <Segmented<FilterTab>
            size="middle"
            value={filter}
            onChange={setFilter}
            options={[
              { label: 'All', value: 'All' },
              { label: 'Pending', value: 'PENDING' },
              { label: 'Approved', value: 'APPROVED' },
              { label: 'Changes requested', value: 'CHANGES_REQUESTED' },
            ]}
          />
        </div>
      </div>

      <Spin spinning={loading}>
        {visible.length === 0 && !loading ? (
          <Card style={{ borderRadius: 'var(--radius-sm)' }}>
            <EmptyState
              icon={<ClipboardCheck size={20} strokeWidth={1.8} />}
              title="No documents in review queue"
              description="When team members submit uploaded files for review, they appear here for approval."
            />
          </Card>
        ) : (
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
            }}
          >
            <Table<ProjectDocumentsResponse>
              rowKey="id"
              columns={columns}
              dataSource={visible}
              size="small"
              scroll={{ x: 'max-content' }}
              pagination={false}
            />
          </div>
        )}
      </Spin>

      <Modal
        title={`Request changes · ${rejectTarget?.documentName ?? ''}`}
        open={Boolean(rejectTarget)}
        onCancel={() => {
          setRejectTarget(null);
          setRejectComments('');
        }}
        onOk={() => void handleConfirmReject()}
        okText="Send feedback"
        confirmLoading={Boolean(submittingId)}
      >
        <Input.TextArea
          rows={4}
          value={rejectComments}
          onChange={(e) => setRejectComments(e.target.value)}
          placeholder="Explain what needs to be updated before approval..."
        />
      </Modal>

      <SendToClientDrawer
        open={Boolean(sendClientTarget)}
        document={sendClientTarget}
        onClose={() => setSendClientTarget(null)}
        onSent={() => {
          void loadReviews();
        }}
      />
    </div>
  );
}
