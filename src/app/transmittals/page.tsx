'use client';

import React, { useMemo, useState } from 'react';
import { Card, Col, Form, Input, Row, Select, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Plus,
  Search,
  Send,
} from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { notify } from '@/lib/utils/notification';

interface TransmittalRecord {
  key: string;
  transmittalNo: string;
  project: string;
  clientName: string;
  recipientEmail: string;
  documentCount: number;
  purpose: 'For Approval' | 'For Construction' | 'As-Built Issue' | 'For Information';
  status: 'Acknowledged' | 'Sent' | 'Pending Sign-off';
  sentDate: string;
  notes?: string;
}

const INITIAL_TRANSMITTALS: TransmittalRecord[] = [
  {
    key: 'tr-1',
    transmittalNo: 'TRN-ENGISS-001-04',
    project: 'ENGISS-001 · NEXSYS',
    clientName: 'MANTIX Industrial Systems',
    recipientEmail: 'projects@mantix.io',
    documentCount: 6,
    purpose: 'For Approval',
    status: 'Acknowledged',
    sentDate: '2026-12-16',
    notes: 'Includes signed P&ID package, S7-1500 I/O schedule, and FAT checklist.',
  },
  {
    key: 'tr-2',
    transmittalNo: 'TRN-ENGISS-001-03',
    project: 'ENGISS-001 · NEXSYS',
    clientName: 'MANTIX Industrial Systems',
    recipientEmail: 'qa-leads@mantix.io',
    documentCount: 4,
    purpose: 'For Information',
    status: 'Sent',
    sentDate: '2026-12-14',
    notes: 'Preliminary electrical load & panel layout drawings from Design department.',
  },
  {
    key: 'tr-3',
    transmittalNo: 'TRN-SCADA-012-02',
    project: 'SCADA-012 · Refinery Telemetry',
    clientName: 'Apex PetroChem Ltd.',
    recipientEmail: 'doccontrol@apexpetro.com',
    documentCount: 9,
    purpose: 'For Construction',
    status: 'Pending Sign-off',
    sentDate: '2026-12-18',
    notes: 'IFC control cabinet wiring diagrams after Design & QA approval.',
  },
];

const STATUS_COLORS: Record<TransmittalRecord['status'], string> = {
  Acknowledged: 'success',
  Sent: 'processing',
  'Pending Sign-off': 'warning',
};

export default function TransmittalsPage() {
  const [rows, setRows] = useState<TransmittalRecord[]>(INITIAL_TRANSMITTALS);
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<TransmittalRecord | null>(null);
  const [form] = Form.useForm<{
    project: string;
    clientName: string;
    recipientEmail: string;
    documentCount: number;
    purpose: TransmittalRecord['purpose'];
    notes?: string;
  }>();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.transmittalNo.toLowerCase().includes(q) ||
        r.project.toLowerCase().includes(q) ||
        r.clientName.toLowerCase().includes(q)
    );
  }, [rows, search]);

  const handleCreate = (values: {
    project: string;
    clientName: string;
    recipientEmail: string;
    documentCount: number;
    purpose: TransmittalRecord['purpose'];
    notes?: string;
  }) => {
    const nextNum = String(rows.length + 1).padStart(2, '0');
    const created: TransmittalRecord = {
      key: `tr-${Date.now()}`,
      transmittalNo: `TRN-ENGISS-001-${nextNum}`,
      project: values.project,
      clientName: values.clientName,
      recipientEmail: values.recipientEmail,
      documentCount: Number(values.documentCount) || 1,
      purpose: values.purpose,
      status: 'Sent',
      sentDate: new Date().toISOString().slice(0, 10),
      notes: values.notes,
    };
    setRows((prev) => [created, ...prev]);
    setDrawerOpen(false);
    form.resetFields();
    notify.success(`Transmittal ${created.transmittalNo} issued to ${created.clientName}.`);
  };

  const columns: ColumnsType<TransmittalRecord> = [
    {
      title: 'Transmittal #',
      dataIndex: 'transmittalNo',
      key: 'transmittalNo',
      render: (val: string) => <span style={{ fontWeight: 600 }}>{val}</span>,
    },
    {
      title: 'Project',
      dataIndex: 'project',
      key: 'project',
    },
    {
      title: 'Client & Recipient',
      key: 'client',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 500 }}>{r.clientName}</div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
            {r.recipientEmail}
          </div>
        </div>
      ),
    },
    {
      title: 'Purpose',
      dataIndex: 'purpose',
      key: 'purpose',
      render: (p: string) => <Tag style={{ margin: 0 }}>{p}</Tag>,
    },
    {
      title: 'Docs',
      dataIndex: 'documentCount',
      key: 'documentCount',
      render: (c: number) => `${c} files`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (st: TransmittalRecord['status']) => (
        <Tag color={STATUS_COLORS[st]} style={{ borderRadius: 9999, margin: 0 }}>
          {st}
        </Tag>
      ),
    },
    {
      title: 'Issued',
      dataIndex: 'sentDate',
      key: 'sentDate',
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, r) => (
        <div style={{ display: 'inline-flex', gap: 6 }}>
          <CustomButton
            size="small"
            variant="ghost"
            icon={<Eye size={13} />}
            onClick={() => setPreviewItem(r)}
          >
            Cover Sheet
          </CustomButton>
          {r.status !== 'Acknowledged' && (
            <CustomButton
              size="small"
              variant="default"
              icon={<CheckCircle2 size={13} />}
              onClick={() => {
                setRows((prev) =>
                  prev.map((row) =>
                    row.key === r.key ? { ...row, status: 'Acknowledged' } : row
                  )
                );
                notify.success(`Marked ${r.transmittalNo} as acknowledged by client.`);
              }}
            >
              Acknowledge
            </CustomButton>
          )}
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            Client Transmittals
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Issue approved deliverable packages to external clients with full transmittal cover sheets &amp; sign-off tracking.
          </p>
        </div>
        <CustomButton
          variant="primary"
          icon={<Plus size={15} />}
          onClick={() => setDrawerOpen(true)}
        >
          New transmittal
        </CustomButton>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>Total Transmittals</span>
              <Send size={16} color="var(--color-primary)" />
            </div>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginTop: 6 }}>{rows.length}</div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>Client Acknowledged</span>
              <FileCheck2 size={16} color="#16a34a" />
            </div>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginTop: 6 }}>
              {rows.filter((r) => r.status === 'Acknowledged').length}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>Awaiting Receipt</span>
              <Clock size={16} color="#d97706" />
            </div>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginTop: 6 }}>
              {rows.filter((r) => r.status !== 'Acknowledged').length}
            </div>
          </Card>
        </Col>
      </Row>

      <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }} styles={{ body: { padding: 14 } }}>
        <div style={{ marginBottom: 12, maxWidth: 320 }}>
          <Input
            allowClear
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            prefix={<Search size={14} color="var(--text-secondary)" />}
            placeholder="Search transmittal #, project, or client..."
          />
        </div>
        <Table<TransmittalRecord>
          rowKey="key"
          columns={columns}
          dataSource={filtered}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      <FloatingDrawer
        title="Create Client Transmittal"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton variant="default" onClick={() => setDrawerOpen(false)}>
              Cancel
            </CustomButton>
            <CustomButton variant="primary" onClick={() => form.submit()}>
              Issue Transmittal
            </CustomButton>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ documentCount: 4, purpose: 'For Approval' }}
          onFinish={handleCreate}
        >
          <Form.Item name="project" label="Project" rules={[{ required: true, message: 'Enter project name' }]}>
            <Input placeholder="e.g. ENGISS-001 · NEXSYS" />
          </Form.Item>
          <Form.Item name="clientName" label="Client organisation" rules={[{ required: true, message: 'Enter client name' }]}>
            <Input placeholder="e.g. MANTIX Industrial Systems" />
          </Form.Item>
          <Form.Item name="recipientEmail" label="Recipient email" rules={[{ required: true, type: 'email', message: 'Enter valid email' }]}>
            <Input placeholder="doccontrol@client.com" />
          </Form.Item>
          <Form.Item name="purpose" label="Issue purpose" rules={[{ required: true }]}>
            <Select
              options={[
                { label: 'For Approval', value: 'For Approval' },
                { label: 'For Construction', value: 'For Construction' },
                { label: 'As-Built Issue', value: 'As-Built Issue' },
                { label: 'For Information', value: 'For Information' },
              ]}
            />
          </Form.Item>
          <Form.Item name="documentCount" label="Included approved documents">
            <Input type="number" min={1} />
          </Form.Item>
          <Form.Item name="notes" label="Cover sheet notes">
            <Input.TextArea rows={3} placeholder="Transmittal remarks and revision summary..." />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      <FloatingDrawer
        title={previewItem ? `Transmittal Cover Sheet · ${previewItem.transmittalNo}` : 'Cover Sheet'}
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        size={560}
      >
        {previewItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Tag color={STATUS_COLORS[previewItem.status]} style={{ alignSelf: 'flex-start', borderRadius: 9999 }}>
              {previewItem.status}
            </Tag>
            <div><strong>Project:</strong> {previewItem.project}</div>
            <div><strong>Client:</strong> {previewItem.clientName} ({previewItem.recipientEmail})</div>
            <div><strong>Issue Purpose:</strong> {previewItem.purpose}</div>
            <div><strong>Package Size:</strong> {previewItem.documentCount} approved deliverables</div>
            <div><strong>Issued On:</strong> {previewItem.sentDate}</div>
            <Card size="small" title="Cover Sheet Notes">
              {previewItem.notes || 'Standard approved engineering transmittal package.'}
            </Card>
          </div>
        )}
      </FloatingDrawer>
    </div>
  );
}
