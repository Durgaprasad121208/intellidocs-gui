'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Card, Col, Progress, Row } from 'antd';
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronRight,
  FileText,
  FolderKanban,
  Network,
  Plus,
  UserPlus,
  Users,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton } from '@/components/ui';
import { departmentService, projectService, userService } from '@/lib/api';
import { useAppSelector } from '@/redux/hooks';
import { ROUTES } from '@/constants/routes';
import {
  DEPT_PROJECTS_PROGRESS,
  ORG_KPI_ITEMS,
  ORG_ONBOARDING_CHECKLIST,
  PROJECT_HANDOFF_FLOWS,
} from './data/orgDashboardData';
import type { OrgKpiItem } from './types';
import { DeptActivityChartCard } from './components/DeptActivityChartCard';
import styles from './OrgAdminDashboard.module.css';

const KPI_ICONS: Record<OrgKpiItem['iconName'], React.ReactNode> = {
  departments: <Network size={16} strokeWidth={1.8} />,
  users: <Users size={16} strokeWidth={1.8} />,
  projects: <FolderKanban size={16} strokeWidth={1.8} />,
  documents: <FileText size={16} strokeWidth={1.8} />,
  handoffs: <ArrowLeftRight size={16} strokeWidth={1.8} />,
};

export const OrgAdminDashboard: React.FC = () => {
  const router = useRouter();
  const authName = useAppSelector((s) => s.auth.name || s.auth.username);
  const [counts, setCounts] = useState<{
    departments?: number;
    users?: number;
    projects?: number;
  }>({});

  useEffect(() => {
    let active = true;
    Promise.all([
      departmentService.getAll().catch(() => null),
      userService.getAll().catch(() => null),
      projectService.getAll({ page: 0, size: 1 }).catch(() => null),
    ]).then(([deptRes, userRes, projRes]) => {
      if (!active) return;
      setCounts({
        departments: Array.isArray(deptRes?.data)
          ? deptRes.data.length
          : undefined,
        users: Array.isArray(userRes?.data) ? userRes.data.length : undefined,
        projects: projRes?.data?.totalElements,
      });
    });

    return () => {
      active = false;
    };
  }, []);

  const kpiItems = useMemo(
    () =>
      ORG_KPI_ITEMS.map((item, idx) => {
        if (idx === 0 && counts.departments !== undefined) {
          return { ...item, value: String(counts.departments) };
        }
        if (idx === 1 && counts.users !== undefined) {
          return { ...item, value: String(counts.users) };
        }
        if (idx === 2 && counts.projects !== undefined) {
          return { ...item, value: String(counts.projects) };
        }
        return item;
      }),
    [counts]
  );

  return (
    <div className={styles.dashboard}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>
            {authName ? `Welcome back, ${authName}` : 'Organisation overview'}
          </h1>
          <p className={styles.pageSubtitle}>
            Live counts synced with IntelliDocs alongside department activity.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<UserPlus size={15} strokeWidth={1.8} />}
            onClick={() => router.push(ROUTES.ORG_ADMIN.USERS)}
          >
            Invite users
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Plus size={15} strokeWidth={1.8} />}
            onClick={() => router.push('/org-admin/departments')}
          >
            New department
          </CustomButton>
        </div>
      </div>

      {/* 5-Column KPI Row */}
      <div className={styles.kpiGrid}>
        {kpiItems.map((item) => (
          <Card
            key={item.id}
            className={styles.card}
            styles={{ body: { padding: '12px 14px' } }}
          >
            <div className={styles.kpiTop}>
              <div>
                <div className={styles.kpiLabel}>{item.label}</div>
                <div className={styles.kpiValue}>{item.value}</div>
                {item.delta && (
                  <div className={styles.kpiDelta}>
                    <span className={styles.kpiDeltaHighlight}>
                      {item.deltaHighlight}
                    </span>
                    {item.delta}
                  </div>
                )}
              </div>
              <span
                className={styles.kpiIconBox}
                style={{ backgroundColor: item.iconBg, color: item.color }}
              >
                {KPI_ICONS[item.iconName]}
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* Middle Row: Stacked Bar Chart + Projects per Department */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <DeptActivityChartCard />
        </Col>
        <Col xs={24} lg={8}>
          <Card
            className={styles.card}
            styles={{ body: { padding: '16px 18px' } }}
          >
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Projects per department</h2>
            </div>

            <div className={styles.deptList}>
              {DEPT_PROJECTS_PROGRESS.map((dept) => (
                <div key={dept.name} className={styles.deptRow}>
                  <div className={styles.deptTop}>
                    <span className={styles.deptName}>{dept.name}</span>
                    <span className={styles.deptCount}>
                      {dept.projectsCount} projects
                    </span>
                  </div>
                  <Progress
                    percent={dept.percent}
                    showInfo={false}
                    size="small"
                    strokeColor={dept.color}
                    railColor="var(--border-color-light)"
                  />
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Bottom Row: Project Handoffs + Getting Started */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            className={styles.card}
            styles={{ body: { padding: '16px 18px' } }}
          >
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>
                How projects are moving between departments
              </h2>
            </div>

            <div className={styles.flowList}>
              {PROJECT_HANDOFF_FLOWS.map((flow) => (
                <div key={flow.id} className={styles.flowRow}>
                  <span className={styles.flowTitle}>{flow.title}</span>
                  <div className={styles.flowSteps}>
                    {flow.steps.map((step, idx) => (
                      <React.Fragment key={`${flow.id}-${step.code}`}>
                        <span
                          className={`${styles.stepChip} ${
                            step.active ? styles.stepChipActive : ''
                          }`}
                          style={
                            step.active && step.color
                              ? { backgroundColor: step.color }
                              : undefined
                          }
                        >
                          {step.code}
                        </span>
                        {idx < flow.steps.length - 1 && (
                          <ChevronRight size={13} className={styles.stepArrow} />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            className={styles.card}
            styles={{ body: { padding: '16px 18px' } }}
          >
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Getting started</h2>
            </div>

            <div className={styles.setupRow}>
              <span className={styles.setupLabel}>Workspace setup</span>
              <span className={styles.setupPercent}>60%</span>
            </div>
            <Progress
              percent={60}
              showInfo={false}
              size="small"
              strokeColor="var(--color-primary)"
              railColor="var(--border-color-light)"
            />

            <div className={styles.checklist}>
              {ORG_ONBOARDING_CHECKLIST.map((item) => (
                <div key={item.id} className={styles.checkItem}>
                  <CheckCircle2
                    size={16}
                    strokeWidth={2}
                    color="var(--color-success)"
                    style={{ marginTop: 2, flexShrink: 0 }}
                  />
                  <div>
                    <div className={styles.checkTitle}>{item.title}</div>
                    <div className={styles.checkSub}>{item.subtitle}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default OrgAdminDashboard;
