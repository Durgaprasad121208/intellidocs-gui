'use client';

import React, { useEffect, useState } from 'react';
import { Pagination, Segmented, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Download } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { auditLogService, type AuditLogResponse } from '@/lib/api';
import { notify } from '@/lib/utils/notification';
import type { OrgAuditRow } from './types';

function mapAuditRow(item: AuditLogResponse): OrgAuditRow {
  const cat = item.category || 'Document';
  const normalizedType: OrgAuditRow['type'] =
    cat === 'Access'
      ? 'Access'
      : cat === 'Handoff'
        ? 'Handoff'
        : cat === 'Security'
          ? 'Security'
          : 'Document';
  return {
    key: item.id,
    timestamp: item.createdAt
      ? new Date(item.createdAt).toLocaleString()
      : '—',
    actor: item.actorName || item.actorEmail || 'System',
    department: item.departmentName || 'General',
    action: item.action,
    target: item.target || '—',
    type: normalizedType,
  };
}

export default function OrgAuditPage() {
  const [typeFilter, setTypeFilter] = useState<'All' | OrgAuditRow['type']>('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [rows, setRows] = useState<OrgAuditRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    auditLogService
      .getAll({
        page: page - 1,
        size: pageSize,
        category: typeFilter === 'All' ? undefined : typeFilter,
      })
      .then((res) => {
        if (!active) return;
        const pageData = res?.data;
        const list = Array.isArray(pageData?.content) ? pageData.content : [];
        setRows(list.map(mapAuditRow));
        setTotal(pageData?.totalElements ?? list.length);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load audit logs'
        );
        setRows([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, pageSize, typeFilter]);

  const handleExportCsv = () => {
    const header = ['Timestamp', 'Actor', 'Department', 'Action'];
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [r.timestamp, r.actor, r.department, r.action]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify.success('Audit log exported.');
  };

  const columns: ColumnsType<OrgAuditRow> = [
    { title: 'Timestamp', dataIndex: 'timestamp', key: 'timestamp', width: 175 },
    { title: 'Actor', dataIndex: 'actor', key: 'actor' },
    {
      title: 'Dept',
      dataIndex: 'department',
      key: 'department',
      render: (d: string) => <Tag style={{ margin: 0 }}>{d}</Tag>,
    },
    { title: 'Action', dataIndex: 'action', key: 'action' },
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
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            Audit log
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-md)',
              color: 'var(--text-secondary)',
              margin: '4px 0 0',
            }}
          >
            Complete workspace activity trail across documents, handoffs, and permissions.
          </p>
        </div>
        <CustomButton
          variant="default"
          icon={<Download size={15} />}
          onClick={handleExportCsv}
        >
          Export CSV
        </CustomButton>
      </div>

      <Segmented
        size="middle"
        value={typeFilter}
        onChange={(v) => {
          setLoading(true);
          setTypeFilter(v as 'All' | OrgAuditRow['type']);
          setPage(1);
        }}
        options={['All', 'Document', 'Handoff', 'Access', 'Security']}
      />

      <div
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden',
        }}
      >
        <Table<OrgAuditRow>
          columns={columns}
          dataSource={rows}
          loading={loading}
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
          total={total}
          showSizeChanger
          responsive
          onChange={(p, s) => {
            setLoading(true);
            setPage(p);
            setPageSize(s);
          }}
        />
      </div>
    </div>
  );
}
