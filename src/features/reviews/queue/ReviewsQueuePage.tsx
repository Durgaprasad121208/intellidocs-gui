'use client';

import React, { useState } from 'react';
import { Segmented, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Check, X } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_REVIEWS } from './data/reviewQueueData';
import type { ReviewItem } from './types';

export default function ReviewsQueuePage() {
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [filter, setFilter] = useState<'All' | ReviewItem['status']>('All');

  const visible =
    filter === 'All' ? reviews : reviews.filter((r) => r.status === filter);

  const updateStatus = (key: string, status: ReviewItem['status'], doc: string) => {
    setReviews((prev) => prev.map((r) => (r.key === key ? { ...r, status } : r)));
    notify.success(`${doc} marked as ${status}.`);
  };

  const columns: ColumnsType<ReviewItem> = [
    { title: 'Document', dataIndex: 'document', key: 'document' },
    { title: 'Project', dataIndex: 'project', key: 'project', render: (p: string) => <Tag style={{ margin: 0 }}>{p}</Tag> },
    { title: 'Submitted by', dataIndex: 'submittedBy', key: 'submittedBy' },
    { title: 'Version', dataIndex: 'version', key: 'version' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s: ReviewItem['status']) => (
        <Tag
          color={s === 'Approved' ? 'success' : s === 'Pending' ? 'warning' : 'error'}
          style={{ borderRadius: 9999 }}
        >
          {s}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, r) =>
        r.status === 'Pending' ? (
          <div style={{ display: 'inline-flex', gap: 6 }}>
            <CustomButton
              size="small"
              variant="primary"
              icon={<Check size={13} />}
              onClick={() => updateStatus(r.key, 'Approved', r.document)}
            >
              Approve
            </CustomButton>
            <CustomButton
              size="small"
              variant="default"
              icon={<X size={13} />}
              onClick={() => updateStatus(r.key, 'Changes requested', r.document)}
            >
              Reject
            </CustomButton>
          </div>
        ) : null,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            Review queue
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Quality &amp; Document Control approvals before baseline release.
          </p>
        </div>
        <Segmented
          size="middle"
          value={filter}
          onChange={(v) => setFilter(v as 'All' | ReviewItem['status'])}
          options={['All', 'Pending', 'Approved', 'Changes requested']}
        />
      </div>

      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
        <Table<ReviewItem>
          columns={columns}
          dataSource={visible}
          size="small"
          pagination={false}
          scroll={{ x: 'max-content' }}
        />
      </div>
    </div>
  );
}
