'use client';

import React from 'react';
import { Col, Row } from 'antd';
import { Download, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton } from '@/components/ui';
import { KPI_METRICS } from './data/dashboardData';
import { KpiCard } from './components/KpiCard';
import { DocumentsChartCard } from './components/DocumentsChartCard';
import { TenantsByPlanCard } from './components/TenantsByPlanCard';
import { TenantHealthCard } from './components/TenantHealthCard';
import { PlatformEventsCard } from './components/PlatformEventsCard';
import { OnboardingCard } from './components/OnboardingCard';
import styles from './SuperAdminDashboard.module.css';

export const SuperAdminDashboard: React.FC = () => {
  const router = useRouter();

  return (
    <div className={styles.dashboard}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Platform overview</h1>
          <p className={styles.pageSubtitle}>
            Every tenant on IntelliDocs at a glance. Figures are sample data.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<Download size={15} strokeWidth={1.8} />}
          >
            Export report
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Plus size={15} strokeWidth={1.8} />}
            onClick={() => router.push('/super-admin/organisations/new')}
          >
            New organisation
          </CustomButton>
        </div>
      </div>

      {/* KPI Row */}
      <Row gutter={[16, 16]}>
        {KPI_METRICS.map((metric) => (
          <Col key={metric.id} xs={24} sm={12} xl={6}>
            <KpiCard metric={metric} />
          </Col>
        ))}
      </Row>

      {/* Charts Row */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <DocumentsChartCard />
        </Col>
        <Col xs={24} lg={8}>
          <TenantsByPlanCard />
        </Col>
      </Row>

      {/* Bottom Row: Tenant Health Table & Events/Onboarding */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <TenantHealthCard />
        </Col>
        <Col xs={24} lg={8}>
          <div className={styles.rightStack}>
            <PlatformEventsCard />
            <OnboardingCard />
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default SuperAdminDashboard;
