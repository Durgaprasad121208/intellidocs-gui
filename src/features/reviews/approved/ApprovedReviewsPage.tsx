'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Card, Spin, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { BadgeCheck, ExternalLink, RefreshCw } from 'lucide-react';
import { CustomButton, EmptyState } from '@/components/ui';
import { projectDocumentService, type ProjectDocumentsResponse } from '@/lib/api';
import { notify } from '@/lib/utils/notification';

export default function ApprovedReviewsPage() {
  const [docs, setDocs] = useState<ProjectDocumentsResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const loadApproved = useCallback(async () => {
    setLoading(true);
    try {
      const res = await projectDocumentService.getReviews('APPROVED');
      setDocs(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load approved documents'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    projectDocumentService
      .getReviews('APPROVED')
      .then((res) => {
        if (!active) return;
        setDocs(Array.isArray(res?.data) ? res.data : []);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error
            ? err.message
            : 'Failed to load approved documents'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const columns: ColumnsType<ProjectDocumentsResponse> = [
    {
      title: 'Document',
      key: 'documentName',
      render: (_, r) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontWeight: 500,
          }}
        >
          <BadgeCheck size={15} color="var(--color-success)" />
          {r.documentName}
        </span>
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
      title: 'Revision',
      dataIndex: 'version',
      key: 'version',
      render: (rev?: string) => (
        <Tag color="success" style={{ borderRadius: 9999 }}>
          {rev || 'Rev A'}
        </Tag>
      ),
    },
    {
      title: 'Approved by',
      dataIndex: 'reviewedByName',
      key: 'reviewedByName',
      render: (val?: string) => val || '—',
    },
    {
      title: 'Approved on',
      dataIndex: 'reviewedAt',
      key: 'reviewedAt',
      render: (val?: string) =>
        val ? new Date(val).toLocaleDateString() : '—',
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, r) =>
        r.documentUrl ? (
          <CustomButton
            size="small"
            variant="ghost"
            icon={<ExternalLink size={14} />}
            onClick={() => window.open(r.documentUrl, '_blank')}
          />
        ) : null,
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
            Approved documents
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-md)',
              color: 'var(--text-secondary)',
              margin: '4px 0 0',
            }}
          >
            Signed-off engineering deliverables locked for audit and distribution.
          </p>
        </div>
        <CustomButton
          variant="default"
          icon={<RefreshCw size={14} />}
          loading={loading}
          onClick={() => void loadApproved()}
        >
          Refresh
        </CustomButton>
      </div>

      <Spin spinning={loading}>
        {docs.length === 0 && !loading ? (
          <Card style={{ borderRadius: 'var(--radius-sm)' }}>
            <EmptyState
              icon={<BadgeCheck size={20} strokeWidth={1.8} />}
              title="No approved documents yet"
              description="Approved documents from the Review Queue will appear here."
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
              dataSource={docs}
              size="small"
              scroll={{ x: 'max-content' }}
              pagination={false}
            />
          </div>
        )}
      </Spin>
    </div>
  );
}
