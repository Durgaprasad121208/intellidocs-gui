'use client';

import React, { useMemo, useState } from 'react';
import { Card, Col, Pagination, Row, Segmented, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Check, Download, Eye } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { BILLING_INVOICES, PLAN_TIERS } from './data/plansData';
import type { BillingInvoice, InvoiceStatus } from './types';
import styles from './PlansPage.module.css';

type BillingCycle = 'monthly' | 'annual';
type InvoiceFilter = 'All' | InvoiceStatus;

export const PlansPage: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [statusFilter, setStatusFilter] = useState<InvoiceFilter>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredInvoices = useMemo(() => {
    if (statusFilter === 'All') return BILLING_INVOICES;
    return BILLING_INVOICES.filter((inv) => inv.status === statusFilter);
  }, [statusFilter]);

  const paginatedInvoices = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInvoices.slice(start, start + pageSize);
  }, [filteredInvoices, currentPage, pageSize]);

  const columns: ColumnsType<BillingInvoice> = [
    {
      title: 'Invoice',
      dataIndex: 'invoiceId',
      key: 'invoiceId',
    },
    {
      title: 'Organisation',
      dataIndex: 'organisationName',
      key: 'organisationName',
    },
    {
      title: 'Plan',
      dataIndex: 'plan',
      key: 'plan',
      render: (plan: BillingInvoice['plan']) => (
        <Tag style={{ borderRadius: 9999 }}>{plan}</Tag>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
    },
    {
      title: 'Billing date',
      dataIndex: 'billingDate',
      key: 'billingDate',
      responsive: ['sm'],
    },
    {
      title: 'Due date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      responsive: ['md'],
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: InvoiceStatus) => (
        <Tag
          color={
            status === 'Paid'
              ? 'success'
              : status === 'Pending'
                ? 'warning'
                : 'error'
          }
          style={{ borderRadius: 9999 }}
        >
          {status}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 90,
      render: (_, record) => (
        <CustomButton
          size="small"
          variant="ghost"
          icon={<Eye size={14} strokeWidth={1.8} />}
          onClick={() =>
            notify.info(`Viewing invoice ${record.invoiceId} (${record.organisationName})`)
          }
        >
          View
        </CustomButton>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Plans &amp; billing</h1>
          <p className={styles.pageSubtitle}>
            Manage subscription tiers, tenant quotas, and platform invoices.
          </p>
        </div>

        <div className={styles.headerActions}>
          <Segmented<BillingCycle>
            size="middle"
            value={billingCycle}
            onChange={setBillingCycle}
            options={[
              { label: 'Monthly', value: 'monthly' },
              { label: 'Annual (Save 15%)', value: 'annual' },
            ]}
          />
          <CustomButton
            variant="default"
            icon={<Download size={15} strokeWidth={1.8} />}
            onClick={() => notify.success('Billing summary exported.')}
          >
            Export invoices
          </CustomButton>
        </div>
      </div>

      {/* Summary KPIs */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <Card className={styles.card} styles={{ body: { padding: '14px 16px' } }}>
            <div className={styles.kpiLabel}>Monthly recurring revenue</div>
            <div className={styles.kpiValue}>₹2,66,000</div>
            <div className={styles.kpiSub}>+14% vs last month</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className={styles.card} styles={{ body: { padding: '14px 16px' } }}>
            <div className={styles.kpiLabel}>Active subscriptions</div>
            <div className={styles.kpiValue}>4</div>
            <div className={styles.kpiSub}>2 Enterprise · 2 Business</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className={styles.card} styles={{ body: { padding: '14px 16px' } }}>
            <div className={styles.kpiLabel}>Active trials</div>
            <div className={styles.kpiValue}>1</div>
            <div className={styles.kpiSub}>14-day trial active</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className={styles.card} styles={{ body: { padding: '14px 16px' } }}>
            <div className={styles.kpiLabel}>Pending invoices</div>
            <div className={styles.kpiValue}>₹76,000</div>
            <div className={styles.kpiSub}>2 invoices due this month</div>
          </Card>
        </Col>
      </Row>

      {/* Plan Tiers */}
      <Row gutter={[16, 16]}>
        {PLAN_TIERS.map((tier) => (
          <Col key={tier.id} xs={24} md={8}>
            <Card
              className={`${styles.card} ${
                tier.highlighted ? styles.cardHighlighted : ''
              }`}
              styles={{ body: { padding: '16px 18px' } }}
            >
              <div className={styles.planTop}>
                <span className={styles.planName}>{tier.name}</span>
                <Tag style={{ borderRadius: 9999 }}>
                  {tier.tenantsCount}{' '}
                  {tier.tenantsCount === 1 ? 'tenant' : 'tenants'}
                </Tag>
              </div>

              <div className={styles.planPriceRow}>
                <span className={styles.planPrice}>
                  {billingCycle === 'monthly'
                    ? tier.monthlyPrice
                    : tier.annualPrice}
                </span>
                <span className={styles.planPeriod}>/ month</span>
              </div>

              <div className={styles.planMeta}>
                <span>{tier.usersLimit}</span>
                <span>{tier.storageLimit}</span>
                <span>{tier.aiDraftsLimit}</span>
              </div>

              <ul className={styles.featureList}>
                {tier.features.map((feat) => (
                  <li key={feat} className={styles.featureItem}>
                    <Check
                      size={14}
                      strokeWidth={2}
                      color="var(--color-success)"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Invoices Filter & Table */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Recent invoices</h2>
        <Segmented<InvoiceFilter>
          size="middle"
          value={statusFilter}
          onChange={(val) => {
            setStatusFilter(val);
            setCurrentPage(1);
          }}
          options={[
            { label: 'All', value: 'All' },
            { label: 'Paid', value: 'Paid' },
            { label: 'Pending', value: 'Pending' },
            { label: 'Overdue', value: 'Overdue' },
          ]}
        />
      </div>

      <div className={styles.tableCard}>
        <Table<BillingInvoice>
          columns={columns}
          dataSource={paginatedInvoices}
          size="small"
          scroll={{ x: 'max-content' }}
          className={styles.invoiceTable}
          pagination={false}
        />
      </div>

      <div className={styles.paginationWrap}>
        <Pagination
          size="middle"
          current={currentPage}
          pageSize={pageSize}
          total={filteredInvoices.length}
          showSizeChanger
          responsive
          showTotal={(total, range) =>
            `Showing ${range[0]}-${range[1]} of ${total} invoices`
          }
          onChange={(page, nextSize) => {
            setCurrentPage(page);
            setPageSize(nextSize);
          }}
        />
      </div>
    </div>
  );
};

export default PlansPage;
