'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Pagination, Segmented, Select, Table, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Building2, Download, Eye, Filter } from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { auditLogService, type AuditLogResponse } from '@/lib/api';
import { notify } from '@/lib/utils/notification';
import type { AuditCategory, AuditLogItem, AuditSeverity } from './types';
import styles from './AuditPage.module.css';

type SeverityFilter = 'All' | AuditSeverity;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SY';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function mapAuditItem(item: AuditLogResponse): AuditLogItem {
  const actorName = item.actorName || item.actorEmail || 'System';
  const rawCategory = item.category || 'Access';
  const category = (
    ['Tenant', 'Security', 'Billing', 'Storage', 'Access'].includes(rawCategory)
      ? rawCategory
      : 'Access'
  ) as AuditCategory;
  const rawSeverity = item.severity || 'Info';
  const severity = (
    ['Info', 'Warning', 'Critical'].includes(rawSeverity) ? rawSeverity : 'Info'
  ) as AuditSeverity;

  return {
    key: item.id,
    eventId: item.eventId || item.id.slice(-6).toUpperCase(),
    timestamp: item.createdAt
      ? new Date(item.createdAt).toLocaleString()
      : '—',
    actorName,
    actorEmail: item.actorEmail || '—',
    actorInitials: getInitials(actorName),
    organisationName: item.organisationName || 'Platform',
    category,
    action: item.action,
    resource: item.target || '—',
    severity,
    ipAddress: item.ipAddress || '—',
    details: item.details || item.action,
  };
}

export const AuditPage: React.FC = () => {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('All');
  const [orgFilter, setOrgFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<AuditCategory | 'All'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewingEvent, setViewingEvent] = useState<AuditLogItem | null>(null);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    auditLogService
      .getAll({
        page: currentPage - 1,
        size: pageSize,
        severity: severityFilter === 'All' ? undefined : severityFilter,
        organisationName: orgFilter === 'All' ? undefined : orgFilter,
        category: categoryFilter === 'All' ? undefined : categoryFilter,
      })
      .then((res) => {
        if (!active) return;
        const pageData = res?.data;
        const list = Array.isArray(pageData?.content) ? pageData.content : [];
        setLogs(list.map(mapAuditItem));
        setTotalElements(pageData?.totalElements ?? list.length);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load audit logs'
        );
        setLogs([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [categoryFilter, currentPage, orgFilter, pageSize, severityFilter]);

  const organisationOptions = useMemo(
    () => Array.from(new Set(logs.map((e) => e.organisationName))),
    [logs]
  );

  const handleExportCsv = () => {
    const header = [
      'Event ID',
      'Timestamp',
      'Actor',
      'Organisation',
      'Category',
      'Action',
      'Resource',
      'Severity',
    ];
    const lines = [
      header.join(','),
      ...logs.map((r) =>
        [
          r.eventId,
          r.timestamp,
          r.actorName,
          r.organisationName,
          r.category,
          r.action,
          r.resource,
          r.severity,
        ]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `platform-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify.success('Platform audit log exported.');
  };

  const columns: ColumnsType<AuditLogItem> = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 175,
    },
    {
      title: 'Actor',
      key: 'actor',
      render: (_, record) => (
        <div className={styles.actorCell}>
          <span className={styles.actorAvatar}>{record.actorInitials}</span>
          <div>
            <div className={styles.actorName}>{record.actorName}</div>
            <div className={styles.actorEmail}>{record.actorEmail}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Organisation',
      dataIndex: 'organisationName',
      key: 'organisationName',
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (cat: AuditCategory) => (
        <Tag className={styles.categoryTag}>{cat}</Tag>
      ),
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
    },
    {
      title: 'Severity',
      dataIndex: 'severity',
      key: 'severity',
      render: (severity: AuditSeverity) => (
        <Tag
          color={
            severity === 'Info'
              ? 'success'
              : severity === 'Warning'
                ? 'warning'
                : 'error'
          }
          style={{ borderRadius: 9999 }}
        >
          {severity}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 80,
      render: (_, record) => (
        <Tooltip title="Inspect event">
          <CustomButton
            size="small"
            variant="ghost"
            aria-label={`Inspect ${record.eventId}`}
            icon={<Eye size={15} strokeWidth={1.8} />}
            onClick={() => setViewingEvent(record)}
          />
        </Tooltip>
      ),
    },
  ];

  const severityOptions: SeverityFilter[] = ['All', 'Info', 'Warning', 'Critical'];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Platform audit</h1>
          <p className={styles.pageSubtitle}>
            Immutable log of tenant onboarding, security, billing, and access events.
          </p>
        </div>

        <CustomButton
          variant="default"
          icon={<Download size={15} strokeWidth={1.8} />}
          onClick={handleExportCsv}
        >
          Export audit log
        </CustomButton>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.segmentedScroll}>
          <Segmented<SeverityFilter>
            size="middle"
            value={severityFilter}
            onChange={(val) => {
              setLoading(true);
              setSeverityFilter(val);
              setCurrentPage(1);
            }}
            options={severityOptions.map((sev) => ({
              label: sev,
              value: sev,
            }))}
          />
        </div>

        <div className={styles.toolbarRight}>
          <Select
            size="middle"
            value={orgFilter}
            onChange={(val) => {
              setLoading(true);
              setOrgFilter(val);
              setCurrentPage(1);
            }}
            prefix={<Building2 size={14} strokeWidth={1.8} />}
            className={styles.filterSelect}
            options={[
              { label: 'All organisations', value: 'All' },
              ...organisationOptions.map((org) => ({ label: org, value: org })),
            ]}
          />
          <Select
            size="middle"
            value={categoryFilter}
            onChange={(val) => {
              setLoading(true);
              setCategoryFilter(val);
              setCurrentPage(1);
            }}
            prefix={<Filter size={14} strokeWidth={1.8} />}
            className={styles.filterSelectCategory}
            options={[
              { label: 'All categories', value: 'All' },
              { label: 'Tenant', value: 'Tenant' },
              { label: 'Security', value: 'Security' },
              { label: 'Billing', value: 'Billing' },
              { label: 'Storage', value: 'Storage' },
              { label: 'Access', value: 'Access' },
            ]}
          />
        </div>
      </div>

      <div className={styles.tableCard}>
        <Table<AuditLogItem>
          columns={columns}
          dataSource={logs}
          loading={loading}
          size="small"
          scroll={{ x: 'max-content' }}
          className={styles.auditTable}
          pagination={false}
        />
      </div>

      <div className={styles.paginationWrap}>
        <Pagination
          size="middle"
          current={currentPage}
          pageSize={pageSize}
          total={totalElements}
          showSizeChanger
          responsive
          showTotal={(total, range) =>
            `Showing ${range[0]}-${range[1]} of ${total} events`
          }
          onChange={(page, nextSize) => {
            setLoading(true);
            setCurrentPage(page);
            setPageSize(nextSize);
          }}
        />
      </div>

      <FloatingDrawer
        title={viewingEvent ? `Event ${viewingEvent.eventId}` : 'Event details'}
        open={Boolean(viewingEvent)}
        onClose={() => setViewingEvent(null)}
        size={420}
      >
        {viewingEvent && (
          <div>
            <div className={styles.infoBox}>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Timestamp</span>
                <span className={styles.infoValue}>{viewingEvent.timestamp}</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Organisation</span>
                <span className={styles.infoValue}>
                  {viewingEvent.organisationName}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Actor</span>
                <span className={styles.infoValue}>
                  {viewingEvent.actorName} ({viewingEvent.actorEmail})
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Action</span>
                <span className={styles.infoValue}>{viewingEvent.action}</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Resource</span>
                <span className={styles.infoValue}>{viewingEvent.resource}</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>IP address</span>
                <span className={styles.infoValue}>{viewingEvent.ipAddress}</span>
              </div>
            </div>

            <div className={styles.detailBlock}>{viewingEvent.details}</div>
          </div>
        )}
      </FloatingDrawer>
    </div>
  );
};

export default AuditPage;
