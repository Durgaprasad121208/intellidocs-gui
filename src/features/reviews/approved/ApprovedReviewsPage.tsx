'use client';

import React from 'react';
import { Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { BadgeCheck, Download } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { APPROVED_DOCS } from './data/approvedReviewsData';
import type { ApprovedDocRow } from './types';

export default function ApprovedReviewsPage() {
  const columns: ColumnsType<ApprovedDocRow> = [
    {
      title: 'Document',
      dataIndex: 'document',
      key: 'document',
      render: (d: string) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
          <BadgeCheck size={15} color="var(--color-success)" />
          {d}
        </span>
      ),
    },
    { title: 'Project', dataIndex: 'project', key: 'project', render: (p: string) => <Tag style={{ margin: 0 }}>{p}</Tag> },
    { title: 'Revision', dataIndex: 'revision', key: 'revision', render: (r: string) => <Tag color="success" style={{ borderRadius: 9999 }}>{r}</Tag> },
    { title: 'Approved by', dataIndex: 'approvedBy', key: 'approvedBy' },
    { title: 'Approved on', dataIndex: 'approvedDate', key: 'approvedDate' },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, r) => (
        <CustomButton
          size="small"
          variant="ghost"
          icon={<Download size={14} />}
          onClick={() => notify.info(`Downloading ${r.document}`)}
        />
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
          Approved documents
        </h1>
        <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
          Signed-off engineering deliverables locked for audit and distribution.
        </p>
      </div>

      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
        <Table<ApprovedDocRow>
          columns={columns}
          dataSource={APPROVED_DOCS}
          size="small"
          pagination={false}
          scroll={{ x: 'max-content' }}
        />
      </div>
    </div>
  );
}
