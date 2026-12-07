'use client';

import React, { useMemo, useState } from 'react';
import { Card, Col, Input, Pagination, Row, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ArrowLeft,
  ChevronRight,
  Download,
  FileText,
  FolderKanban,
  Search,
  Upload,
} from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { MY_FILES, MY_FILE_PROJECTS } from './data/myFilesData';
import type { MyFileProject, MyFileRow } from './types';

export default function MyFilesPage() {
  const [selectedProject, setSelectedProject] = useState<MyFileProject | null>(
    null
  );
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const projectFileCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const file of MY_FILES) {
      counts[file.projectCode] = (counts[file.projectCode] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return MY_FILE_PROJECTS;
    return MY_FILE_PROJECTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q)
    );
  }, [search]);

  const projectFiles = useMemo(() => {
    if (!selectedProject) return [];
    const q = search.trim().toLowerCase();
    return MY_FILES.filter((f) => {
      if (f.projectCode !== selectedProject.code) return false;
      if (q && !f.name.toLowerCase().includes(q) && !f.type.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [selectedProject, search]);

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

  if (!selectedProject) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
              My files
            </h1>
            <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
              Select a project to view and manage the files you uploaded.
            </p>
          </div>
          <Input
            allowClear
            placeholder="Search projects..."
            prefix={<Search size={14} color="var(--text-secondary)" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 260 }}
          />
        </div>

        <Row gutter={[16, 16]}>
          {filteredProjects.map((project) => (
            <Col key={project.code} xs={24} md={12} xl={8}>
              <Card
                hoverable
                onClick={() => {
                  setSelectedProject(project);
                  setSearch('');
                  setPage(1);
                }}
                style={{
                  borderRadius: 'var(--radius-sm)',
                  borderColor: 'var(--border-color)',
                  height: '100%',
                }}
                styles={{ body: { padding: '16px 18px' } }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'rgba(63, 107, 42, 0.12)',
                      color: 'var(--color-primary)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FolderKanban size={17} strokeWidth={1.8} />
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Tag style={{ margin: 0 }}>{project.department}</Tag>
                    <Tag color="success" style={{ borderRadius: 9999, margin: 0 }}>
                      {projectFileCounts[project.code] ?? 0} files
                    </Tag>
                  </div>
                </div>

                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {project.code}
                </div>
                <div style={{ fontSize: 'var(--font-size-base)', fontWeight: 600, color: 'var(--text-heading)', marginTop: 2 }}>
                  {project.title}
                </div>
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
                  {project.client}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 10, borderTop: '1px solid var(--border-color-light)', fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                  <span>Last uploaded {project.lastUploadedAt}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--color-primary)', fontWeight: 500 }}>
                    View files <ChevronRight size={13} />
                  </span>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <button
        type="button"
        onClick={() => {
          setSelectedProject(null);
          setSearch('');
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          color: 'var(--text-secondary)',
          fontSize: 'var(--font-size-sm)',
          fontWeight: 500,
          width: 'fit-content',
        }}
      >
        <ArrowLeft size={14} />
        Back to my projects
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            {selectedProject.code} · {selectedProject.title}
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Files uploaded by you in this project.
          </p>
        </div>
        <CustomButton
          variant="primary"
          icon={<Upload size={15} />}
          onClick={() => notify.info(`Upload file to ${selectedProject.code} ready.`)}
        >
          Upload file
        </CustomButton>
      </div>

      <Input
        allowClear
        placeholder="Search uploaded files..."
        prefix={<Search size={14} color="var(--text-secondary)" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ maxWidth: 300 }}
      />

      <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
        <Table<MyFileRow>
          columns={columns}
          dataSource={projectFiles.slice((page - 1) * pageSize, page * pageSize)}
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
          total={projectFiles.length}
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
