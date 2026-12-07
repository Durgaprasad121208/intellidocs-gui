'use client';

import React, { useMemo, useState } from 'react';
import { Pagination, Segmented, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Download } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { ORG_AUDIT_ROWS } from './data/orgAuditData';
import type { OrgAuditRow } from './types';

export default function OrgAuditPage() {
  const [typeFilter, setTypeFilter] = useState<'All' | OrgAuditRow['type']>('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    if (typeFilter === 'All') return ORG_AUDIT_ROWS;
    return ORG_AUDIT_ROWS.filter((r) => r.type === typeFilter);
  }, [typeFilter]);

  const columns: ColumnsType<OrgAuditRow> = [
    { title: 'Timestamp', dataIndex: 'timestamp', key: 'timestamp', width: 160 },
    { title: 'Actor', dataIndex: 'actor', key: 'actor' },
    { title: 'Dept', dataIndex: 'department', key: 'department', render: (d: string) => <Tag style={{ margin: 0 }}>{d}</Tag> },
    { title: 'Action', dataIndex: 'action', key: 'action' },
    { title: 'Target', dataIndex: 'target', key: 'target' },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (t: OrgAuditRow['type']) => (
        <Tag color={t === 'Access' ? 'warning' : t === 'Handoff' ? 'purple' : 'success'} style={{ borderRadius: 9999 }}>
          {t}
        </Tag>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            Audit log
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Complete workspace activity trail across documents, handoffs, and permissions.
          </p>
        </div>
        <CustomButton
          variant="default"
          icon={<Download size={15} />}
          onClick={() => notify.success('Audit log exported.')}
        >
          Export CSV
        </CustomButton>
      </div>

      <Segmented
        size="middle"
        value={typeFilter}
        onChange={(v) => {
          setTypeFilter(v as 'All' | OrgAuditRow['type']);
          setPage(1);
        }}
        options={['All', 'Document', 'Handoff', 'Access']}
      />

      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
        <Table<OrgAuditRow>
          columns={columns}
          dataSource={filtered.slice((page - 1) * pageSize, page * pageSize)}
          size="small"
          pagination={false}
          scroll={{ x: 'max-content' }}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Pagination
          size="middle"
          current={page}
          pageSize={pageSize}
          total={filtered.length}
          showSizeChanger
          responsive
          onChange={(p, s) => {
            setPage(p);
            setPageSize(s);
          }}
        />
      </div>
    </div>
  );
}
