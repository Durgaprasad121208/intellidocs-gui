'use client';

import React, { useMemo, useState } from 'react';
import { Input, Pagination, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Download, FileText, Search, Upload } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { MY_FILES } from './data/myFilesData';
import type { MyFileRow } from './types';

export default function MyFilesPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return MY_FILES;
    return MY_FILES.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.projectCode.toLowerCase().includes(q)
    );
  }, [search]);

  const columns: ColumnsType<MyFileRow> = [
    {
      title: 'File name',
      key: 'name',
      render: (_, r) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 500 }}>
          <FileText size={15} color="var(--color-primary)" />
          {r.name}
        </span>
      ),
    },
    {
      title: 'Project',
      dataIndex: 'projectCode',
      key: 'projectCode',
      render: (c: string) => <Tag style={{ margin: 0 }}>{c}</Tag>,
    },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    { title: 'Version', dataIndex: 'version', key: 'version' },
    { title: 'Size', dataIndex: 'size', key: 'size', responsive: ['sm'] },
    { title: 'Updated', dataIndex: 'updatedAt', key: 'updatedAt', responsive: ['md'] },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s: MyFileRow['status']) => (
        <Tag
          color={s === 'Approved' ? 'success' : s === 'In Review' ? 'warning' : 'default'}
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
      render: (_, r) => (
        <CustomButton
          size="small"
          variant="ghost"
          icon={<Download size={14} />}
          onClick={() => notify.info(`Downloading ${r.name}`)}
        />
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            My files
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Documents, drawings, and PLC backups uploaded or edited by you.
          </p>
        </div>
        <CustomButton
          variant="primary"
          icon={<Upload size={15} />}
          onClick={() => notify.info('Upload file dialog ready.')}
        >
          Upload file
        </CustomButton>
      </div>

      <Input
        allowClear
        placeholder="Search files or project code..."
        prefix={<Search size={14} color="var(--text-secondary)" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ maxWidth: 320 }}
      />

      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
        <Table<MyFileRow>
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
