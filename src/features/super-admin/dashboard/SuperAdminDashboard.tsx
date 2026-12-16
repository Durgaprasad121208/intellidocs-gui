'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Col, Row } from 'antd';
import { Download, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton } from '@/components/ui';
import {
  companyService,
  departmentService,
  roleService,
  userService,
} from '@/lib/api';
import { ROUTES } from '@/constants/routes';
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
  const [liveCounts, setLiveCounts] = useState<{
    companies?: number;
    users?: number;
    departments?: number;
    roles?: number;
  }>({});

  useEffect(() => {
    let active = true;
    Promise.all([
      companyService.getAll().catch(() => null),
      userService.getAll().catch(() => null),
      departmentService.getAll().catch(() => null),
      roleService.getAll({ page: 0, size: 1 }).catch(() => null),
    ]).then(([compRes, userRes, deptRes, roleRes]) => {
      if (!active) return;
      setLiveCounts({
        companies: Array.isArray(compRes?.data)
          ? compRes.data.length
          : undefined,
        users: Array.isArray(userRes?.data) ? userRes.data.length : undefined,
        departments: Array.isArray(deptRes?.data)
          ? deptRes.data.length
          : undefined,
        roles: roleRes?.data?.totalElements,
      });
    });

    return () => {
      active = false;
    };
  }, []);

  const kpis = useMemo(
    () =>
      KPI_METRICS.map((metric, idx) => {
        if (idx === 0 && liveCounts.companies !== undefined) {
          return {
            ...metric,
            label: 'Companies',
            value: String(liveCounts.companies),
          };
        }
        if (idx === 1 && liveCounts.users !== undefined) {
          return {
            ...metric,
            label: 'Users',
            value: String(liveCounts.users),
          };
        }
        if (idx === 2 && liveCounts.departments !== undefined) {
          return {
            ...metric,
            label: 'Departments',
            value: String(liveCounts.departments),
          };
        }
        if (idx === 3 && liveCounts.roles !== undefined) {
          return {
            ...metric,
            label: 'Roles',
            value: String(liveCounts.roles),
          };
        }
        return metric;
      }),
    [liveCounts]
  );

  return (
    <div className={styles.dashboard}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Platform overview</h1>
          <p className={styles.pageSubtitle}>
            Live counts synced with IntelliDocs services alongside platform metrics.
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
            onClick={() => router.push(ROUTES.SUPER_ADMIN.COMPANIES)}
          >
            New company
          </CustomButton>
        </div>
      </div>

      {/* KPI Row */}
      <Row gutter={[16, 16]}>
        {kpis.map((metric) => (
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
