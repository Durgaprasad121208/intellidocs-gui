'use client';

import React, { useEffect, useState } from 'react';
import { Progress, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import { companyService } from '@/lib/api/services/companyService';
import type { CompanyResponse } from '@/lib/api/types';
import type { TenantHealthRow } from '../types';
import styles from '../SuperAdminDashboard.module.css';

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'OR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function mapCompanyToHealthRow(company: CompanyResponse): TenantHealthRow {
  return {
    key: company.id,
    initials: getInitials(company.name),
    name: company.name,
    domain: company.portalURL || company.webSite || company.email || '—',
    plan: 'Enterprise',
    users: 0,
    storageUsedGb: 0,
    storageTotalGb: 100,
    lastActivity: company.updatedAt
      ? new Date(company.updatedAt).toLocaleDateString()
      : '—',
    status: 'Active',
  };
}

export const TenantHealthCard: React.FC = () => {
  const router = useRouter();
  const [rows, setRows] = useState<TenantHealthRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    companyService
      .getAll()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setRows(list.slice(0, 6).map(mapCompanyToHealthRow));
      })
      .catch(() => {
        if (active) setRows([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const columns: ColumnsType<TenantHealthRow> = [
    {
      title: 'Organisation',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => (
        <div className={styles.orgCell}>
          <span className={styles.orgAvatar}>{record.initials}</span>
          <div className={styles.orgMeta}>
            <div className={styles.orgName}>{record.name}</div>
            <div className={styles.orgDomain}>{record.domain}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Plan',
      dataIndex: 'plan',
      key: 'plan',
      render: (plan: TenantHealthRow['plan']) => (
        <Tag className={styles.planTag}>{plan}</Tag>
      ),
    },
    {
      title: 'Users',
      dataIndex: 'users',
      key: 'users',
      align: 'right',
    },
    {
      title: 'Storage',
      key: 'storage',
      render: (_, record) => {
        const percent = Math.min(
          100,
          Math.round((record.storageUsedGb / record.storageTotalGb) * 100)
        );
        return (
          <div className={styles.storageCell}>
            <span className={styles.storageText}>
              {record.storageUsedGb} GB of {record.storageTotalGb} GB
            </span>
            <Progress
              percent={percent}
              showInfo={false}
              size="small"
              strokeColor="var(--color-primary)"
              railColor="var(--border-color-light)"
            />
          </div>
        );
      },
    },
    {
      title: 'Last activity',
      dataIndex: 'lastActivity',
      key: 'lastActivity',
      responsive: ['sm'],
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: TenantHealthRow['status']) => (
        <Tag
          color={status === 'Active' ? 'success' : 'warning'}
          style={{ borderRadius: 9999 }}
        >
          {status}
        </Tag>
      ),
    },
  ];

  return (
    <section className={styles.tableSection}>
      <div className={styles.tableHeader}>
        <h2 className={styles.cardTitle}>Tenant health</h2>
        <button
          type="button"
          className={styles.cardLink}
          onClick={() => router.push('/super-admin/organisations')}
        >
          View all organisations
        </button>
      </div>

      <Table<TenantHealthRow>
        columns={columns}
        dataSource={rows}
        loading={loading}
        pagination={false}
        size="small"
        scroll={{ x: 'max-content' }}
        className={styles.tenantTable}
      />
    </section>
  );
};

export default TenantHealthCard;
