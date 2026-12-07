'use client';

import React, { useMemo, useState } from 'react';
import { Pagination, Segmented, Select, Table, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Building2, Download, Eye, Filter } from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { AUDIT_LOGS } from './data/auditData';
import type { AuditCategory, AuditLogItem, AuditSeverity } from './types';
import styles from './AuditPage.module.css';

type SeverityFilter = 'All' | AuditSeverity;

export const AuditPage: React.FC = () => {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('All');
  const [orgFilter, setOrgFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<AuditCategory | 'All'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewingEvent, setViewingEvent] = useState<AuditLogItem | null>(null);

  const severityCounts = useMemo(
    () => ({
      All: AUDIT_LOGS.length,
      Info: AUDIT_LOGS.filter((e) => e.severity === 'Info').length,
      Warning: AUDIT_LOGS.filter((e) => e.severity === 'Warning').length,
      Critical: AUDIT_LOGS.filter((e) => e.severity === 'Critical').length,
    }),
    []
  );

  const organisationOptions = useMemo(
    () => Array.from(new Set(AUDIT_LOGS.map((e) => e.organisationName))),
    []
  );

  const filteredLogs = useMemo(() => {
    return AUDIT_LOGS.filter((item) => {
      if (severityFilter !== 'All' && item.severity !== severityFilter) {
        return false;
      }
      if (orgFilter !== 'All' && item.organisationName !== orgFilter) {
        return false;
      }
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [severityFilter, orgFilter, categoryFilter]);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, currentPage, pageSize]);

  const columns: ColumnsType<AuditLogItem> = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 155,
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
      {/* Page Header */}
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
          onClick={() => notify.success('Platform audit log exported.')}
        >
          Export audit log
        </CustomButton>
      </div>

      {/* Filters above the table */}
      <div className={styles.toolbar}>
        <div className={styles.segmentedScroll}>
          <Segmented<SeverityFilter>
            size="middle"
            value={severityFilter}
            onChange={(val) => {
              setSeverityFilter(val);
              setCurrentPage(1);
            }}
            options={severityOptions.map((sev) => ({
              label: `${sev} · ${severityCounts[sev]}`,
              value: sev,
            }))}
          />
        </div>

        <div className={styles.toolbarRight}>
          <Select
            size="middle"
            value={orgFilter}
            onChange={(val) => {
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

      {/* Audit Table */}
      <div className={styles.tableCard}>
        <Table<AuditLogItem>
          columns={columns}
          dataSource={paginatedLogs}
          size="small"
          scroll={{ x: 'max-content' }}
          className={styles.auditTable}
          pagination={false}
        />
      </div>

      {/* Pagination below the table */}
      <div className={styles.paginationWrap}>
        <Pagination
          size="middle"
          current={currentPage}
          pageSize={pageSize}
          total={filteredLogs.length}
          showSizeChanger
          responsive
          showTotal={(total, range) =>
            `Showing ${range[0]}-${range[1]} of ${total} events`
          }
          onChange={(page, nextSize) => {
            setCurrentPage(page);
            setPageSize(nextSize);
          }}
        />
      </div>

      {/* Floating Event Details Drawer */}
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
