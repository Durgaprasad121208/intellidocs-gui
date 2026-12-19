'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Card, Col, Input, Row, Segmented, Spin, Table, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Folder,
  Handshake,
  MessageSquareQuote,
  RefreshCw,
  Search,
  Send,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton, EmptyState, FloatingDrawer } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import {
  clientShareService,
  type ClientDocumentShareResponse,
  type ClientShareStatus,
} from '@/lib/api';
import { notify } from '@/lib/utils/notification';

type FilterStatus = 'ALL' | ClientShareStatus;

const STATUS_META: Record<ClientShareStatus, { label: string; color: string }> = {
  SENT: { label: 'Awaiting Client', color: 'processing' },
  ACCEPTED: { label: 'Accepted', color: 'success' },
  REMARKS_ADDED: { label: 'Remarks Added', color: 'warning' },
};

export default function TransmittalsPage() {
  const router = useRouter();
  const [rows, setRows] = useState<ClientDocumentShareResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('ALL');
  const [previewItem, setPreviewItem] =
    useState<ClientDocumentShareResponse | null>(null);

  const loadShares = useCallback(async () => {
    setLoading(true);
    try {
      const res = await clientShareService.getAll();
      setRows(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load client transmittals'
      );
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    clientShareService
      .getAll()
      .then((res) => {
        if (!active) return;
        setRows(Array.isArray(res?.data) ? res.data : []);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error
            ? err.message
            : 'Failed to load client transmittals'
        );
        setRows([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.documentName?.toLowerCase().includes(q) ||
        r.folderName?.toLowerCase().includes(q) ||
        r.projectName?.toLowerCase().includes(q) ||
        r.projectCode?.toLowerCase().includes(q) ||
        r.clientName?.toLowerCase().includes(q) ||
        r.clientOrganization?.toLowerCase().includes(q) ||
        r.clientEmail?.toLowerCase().includes(q)
      );
    });
  }, [rows, search, statusFilter]);

  const acceptedCount = rows.filter((r) => r.status === 'ACCEPTED').length;
  const remarksCount = rows.filter((r) => r.status === 'REMARKS_ADDED').length;
  const waitingCount = rows.filter((r) => r.status === 'SENT').length;

  const columns: ColumnsType<ClientDocumentShareResponse> = [
    {
      title: 'Document / Folder',
      key: 'document',
      render: (_, r) => {
        const isFolder = r.shareType === 'FOLDER';
        return (
          <div>
            <div style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {isFolder ? (
                <Folder size={14} color="var(--color-primary)" />
              ) : (
                <FileText size={14} color="var(--color-primary)" />
              )}
              {isFolder ? r.folderName || r.documentName : r.documentName}
              {isFolder && (
                <Tag color="processing" style={{ margin: 0, borderRadius: 9999, fontSize: 11 }}>
                  Folder · {r.items?.length ?? 0} docs
                </Tag>
              )}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              {r.departmentName || 'Department'} ·{' '}
              {isFolder ? `${r.items?.length ?? 0} files` : r.documentVersion || 'Rev A'}
            </div>
          </div>
        );
      },
    },
    {
      title: 'Project',
      key: 'project',
      render: (_, r) => (
        <span>
          {r.projectCode ? `${r.projectCode} · ` : ''}
          {r.projectName || '—'}
        </span>
      ),
    },
    {
      title: 'Client & Email',
      key: 'client',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 500 }}>
            {r.clientName}
            {r.clientOrganization ? ` · ${r.clientOrganization}` : ''}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
            {r.clientEmail}
          </div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (st: ClientShareStatus) => {
        const meta = STATUS_META[st] ?? STATUS_META.SENT;
        return (
          <Tag color={meta.color} style={{ borderRadius: 9999, margin: 0 }}>
            {meta.label}
          </Tag>
        );
      },
    },
    {
      title: 'Remarks',
      dataIndex: 'clientRemarks',
      key: 'clientRemarks',
      render: (val?: string) =>
        val ? (
          <Tooltip title={val}>
            <span
              style={{
                display: 'inline-block',
                maxWidth: 220,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {val}
            </span>
          </Tooltip>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>—</span>
        ),
    },
    {
      title: 'Sent On',
      dataIndex: 'sentAt',
      key: 'sentAt',
      render: (val?: string) =>
        val ? new Date(val).toLocaleDateString() : '—',
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, r) => (
        <div style={{ display: 'inline-flex', gap: 4 }}>
          <Tooltip title="Copy public client link">
            <CustomButton
              size="small"
              variant="ghost"
              icon={<Copy size={13} />}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(r.shareUrl);
                  notify.success('Public link copied.');
                } catch {
                  notify.warning('Could not copy link.');
                }
              }}
            />
          </Tooltip>
          <Tooltip title="Open public review screen">
            <CustomButton
              size="small"
              variant="ghost"
              icon={<ExternalLink size={13} />}
              onClick={() => window.open(r.shareUrl, '_blank')}
            />
          </Tooltip>
          <CustomButton
            size="small"
            variant="default"
            onClick={() => setPreviewItem(r)}
          >
            Details
          </CustomButton>
        </div>
      ),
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
            Client Transmittals
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-md)',
              color: 'var(--text-secondary)',
              margin: '4px 0 0',
            }}
          >
            Track documents shared via public client links, acceptances, and
            client remarks across projects.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <CustomButton
            variant="default"
            icon={<RefreshCw size={14} />}
            loading={loading}
            onClick={() => void loadShares()}
          >
            Refresh
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Handshake size={15} />}
            onClick={() => router.push(ROUTES.CLIENTS)}
          >
            Manage Clients
          </CustomButton>
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={6}>
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                Total Shared
              </span>
              <Send size={15} color="var(--color-primary)" />
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>
              {rows.length}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                Accepted
              </span>
              <CheckCircle2 size={15} color="#16a34a" />
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>
              {acceptedCount}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                With Remarks
              </span>
              <MessageSquareQuote size={15} color="#d97706" />
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>
              {remarksCount}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                Awaiting Reply
              </span>
              <Clock size={15} color="#2563eb" />
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>
              {waitingCount}
            </div>
          </Card>
        </Col>
      </Row>

      <Card
        style={{
          borderRadius: 'var(--radius-sm)',
          borderColor: 'var(--border-color)',
        }}
        styles={{ body: { padding: 14 } }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 12,
          }}
        >
          <Input
            allowClear
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            prefix={<Search size={14} color="var(--text-secondary)" />}
            placeholder="Search document, project, or client..."
            style={{ maxWidth: 320 }}
          />
          <Segmented<FilterStatus>
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: 'All', value: 'ALL' },
              { label: 'Awaiting', value: 'SENT' },
              { label: 'Accepted', value: 'ACCEPTED' },
              { label: 'Remarks', value: 'REMARKS_ADDED' },
            ]}
          />
        </div>

        <Spin spinning={loading}>
          {filtered.length === 0 && !loading ? (
            <EmptyState
              icon={<Send size={20} strokeWidth={1.8} />}
              title="No client shares found"
              description="Open a project or review queue and click 'Send to client' on a document or folder to generate a public review link."
            />
          ) : (
            <Table<ClientDocumentShareResponse>
              rowKey="id"
              columns={columns}
              dataSource={filtered}
              pagination={{ pageSize: 10 }}
              scroll={{ x: 'max-content' }}
            />
          )}
        </Spin>
      </Card>

      <FloatingDrawer
        title={previewItem ? `Client Share · ${previewItem.documentName}` : 'Share Details'}
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        size={520}
      >
        {previewItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Tag
              color={(STATUS_META[previewItem.status] ?? STATUS_META.SENT).color}
              style={{ alignSelf: 'flex-start', borderRadius: 9999 }}
            >
              {(STATUS_META[previewItem.status] ?? STATUS_META.SENT).label}
            </Tag>
            <div>
              <strong>Project:</strong>{' '}
              {previewItem.projectCode ? `${previewItem.projectCode} · ` : ''}
              {previewItem.projectName || '—'}
            </div>
            <div>
              <strong>Document:</strong> {previewItem.documentName} (
              {previewItem.documentVersion || 'Rev A'})
            </div>
            <div>
              <strong>Client:</strong> {previewItem.clientName}
              {previewItem.clientOrganization
                ? ` · ${previewItem.clientOrganization}`
                : ''}{' '}
              ({previewItem.clientEmail})
            </div>
            <div>
              <strong>Sent By:</strong> {previewItem.sentByName || '—'} on{' '}
              {previewItem.sentAt
                ? new Date(previewItem.sentAt).toLocaleString()
                : '—'}
            </div>
            {previewItem.sentMessage && (
              <Card size="small" title="Cover Message">
                {previewItem.sentMessage}
              </Card>
            )}
            {previewItem.shareType === 'FOLDER' &&
              Array.isArray(previewItem.items) &&
              previewItem.items.length > 0 ? (
              <Card
                size="small"
                title={`Documents in Folder (${previewItem.items.length})`}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {previewItem.items.map((item) => (
                    <div
                      key={item.documentId}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 6,
                        border: '1px solid var(--border-color-light)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <span style={{ fontWeight: 600, fontSize: 13 }}>
                          {item.documentName}
                        </span>
                        <Tag
                          color={(STATUS_META[item.status] ?? STATUS_META.SENT).color}
                          style={{ margin: 0, borderRadius: 9999, fontSize: 11 }}
                        >
                          {(STATUS_META[item.status] ?? STATUS_META.SENT).label}
                        </Tag>
                      </div>
                      {item.clientRemarks && (
                        <div
                          style={{
                            marginTop: 4,
                            fontSize: 12,
                            color: 'var(--text-secondary)',
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          {item.clientRemarks}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            ) : (
              <Card size="small" title="Client Remarks">
                {previewItem.clientRemarks || 'No remarks submitted yet.'}
              </Card>
            )}
            <Card size="small" title="Public Review Link">
              <Input.TextArea
                readOnly
                autoSize={{ minRows: 2, maxRows: 4 }}
                value={previewItem.shareUrl}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <CustomButton
                  size="small"
                  variant="primary"
                  icon={<Copy size={13} />}
                  onClick={async () => {
                    await navigator.clipboard.writeText(previewItem.shareUrl);
                    notify.success('Public link copied.');
                  }}
                >
                  Copy Link
                </CustomButton>
                <CustomButton
                  size="small"
                  variant="default"
                  icon={<ExternalLink size={13} />}
                  onClick={() => window.open(previewItem.shareUrl, '_blank')}
                >
                  Open Page
                </CustomButton>
              </div>
            </Card>
            {previewItem.projectId && (
              <CustomButton
                variant="default"
                onClick={() =>
                  router.push(ROUTES.PROJECTS.DETAIL(previewItem.projectId!))
                }
              >
                Open Project
              </CustomButton>
            )}
          </div>
        )}
      </FloatingDrawer>
    </div>
  );
}
