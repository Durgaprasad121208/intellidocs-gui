'use client';

import React from 'react';
import { Progress, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/navigation';
import type { TenantHealthRow } from '../types';
import { TENANT_HEALTH_ROWS } from '../data/dashboardData';
import styles from '../SuperAdminDashboard.module.css';

export const TenantHealthCard: React.FC = () => {
  const router = useRouter();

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
        dataSource={TENANT_HEALTH_ROWS}
        pagination={false}
        size="small"
        scroll={{ x: 'max-content' }}
        className={styles.tenantTable}
      />
    </section>
  );
};

export default TenantHealthCard;
