'use client';

import React, { useMemo, useState } from 'react';
import { Input, Pagination, Segmented, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Archive, Download, Search } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { VAULT_DOCS } from './data/vaultData';
import type { VaultDocument } from './types';

export default function VaultPage() {
  const [dept, setDept] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VAULT_DOCS.filter((d) => {
      if (dept !== 'All' && d.department !== dept) return false;
      if (q && !d.title.toLowerCase().includes(q) && !d.docCode.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [dept, search]);

  const columns: ColumnsType<VaultDocument> = [
    {
      title: 'Document code',
      dataIndex: 'docCode',
      key: 'docCode',
      render: (c: string) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
          <Archive size={14} color="var(--color-primary)" />
          {c}
        </span>
      ),
    },
    { title: 'Title', dataIndex: 'title', key: 'title' },
    { title: 'Project', dataIndex: 'project', key: 'project', render: (p: string) => <Tag style={{ margin: 0 }}>{p}</Tag> },
    { title: 'Dept', dataIndex: 'department', key: 'department', render: (d: string) => <Tag style={{ margin: 0 }}>{d}</Tag> },
    { title: 'Revision', dataIndex: 'revision', key: 'revision', render: (r: string) => <Tag color="success" style={{ borderRadius: 9999 }}>{r}</Tag> },
    { title: 'Updated', dataIndex: 'updatedAt', key: 'updatedAt', responsive: ['sm'] },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, r) => (
        <CustomButton
          size="small"
          variant="ghost"
          icon={<Download size={14} />}
          onClick={() => notify.info(`Downloading ${r.docCode}`)}
        />
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
          Technical vault
        </h1>
        <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
          Controlled engineering drawings, specifications, and baseline revisions.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <Segmented
          size="middle"
          value={dept}
          onChange={(v) => {
            setDept(String(v));
            setPage(1);
          }}
          options={['All', 'PRC', 'EIN', 'AUT', 'SWD']}
        />
        <Input
          allowClear
          placeholder="Search document code or title..."
          prefix={<Search size={14} color="var(--text-secondary)" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 260 }}
        />
      </div>

      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
        <Table<VaultDocument>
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
