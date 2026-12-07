'use client';

import React, { useState } from 'react';
import { Avatar, Card, Col, Progress, Row, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  FolderKanban,
  Inbox,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import {
  DEPT_HANDOFF_INBOX,
  DEPT_KPI_ITEMS,
  DEPT_PROJECTS_ROWS,
  DEPT_QUICK_ACTIONS,
} from './data/deptDashboardData';
import type {
  DeptJourneyStep,
  DeptKpiItem,
  DeptProjectRow,
  HandoffInboxCardItem,
  QuickActionItem,
} from './types';
import styles from './DeptManagerDashboard.module.css';

const ACTION_ICONS: Record<QuickActionItem['iconName'], React.ReactNode> = {
  folder: <FolderKanban size={16} strokeWidth={1.8} />,
  sparkles: <Sparkles size={16} strokeWidth={1.8} />,
  upload: <Upload size={16} strokeWidth={1.8} />,
  send: <Send size={16} strokeWidth={1.8} />,
};

const KPI_ICONS: Record<DeptKpiItem['iconName'], React.ReactNode> = {
  folder: <FolderKanban size={16} strokeWidth={1.8} />,
  inbox: <Inbox size={16} strokeWidth={1.8} />,
  send: <Send size={16} strokeWidth={1.8} />,
  sparkles: <Sparkles size={16} strokeWidth={1.8} />,
};

export const DeptManagerDashboard: React.FC = () => {
  const router = useRouter();
  const [handoffs, setHandoffs] =
    useState<HandoffInboxCardItem[]>(DEPT_HANDOFF_INBOX);

  const handleAcceptHandoff = (id: string, title: string) => {
    setHandoffs((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: 'Accepted' } : h))
    );
    notify.success(`Accepted handoff for ${title}.`);
  };

  const columns: ColumnsType<DeptProjectRow> = [
    {
      title: 'Project',
      key: 'project',
      render: (_, record) => (
        <div>
          <div className={styles.projectTitle}>{record.title}</div>
          <div className={styles.projectSub}>{record.subtitle}</div>
        </div>
      ),
    },
    {
      title: 'Department journey',
      dataIndex: 'journey',
      key: 'journey',
      render: (journey: DeptJourneyStep[]) => (
        <div className={styles.journeyWrap}>
          {journey.map((step, idx) => (
            <React.Fragment key={`${step.code}-${idx}`}>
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
              {idx < journey.length - 1 && (
                <ChevronRight size={12} color="var(--text-secondary)" />
              )}
            </React.Fragment>
          ))}
        </div>
      ),
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      render: (progress: number) => (
        <div className={styles.progressCell}>
          <Progress
            percent={progress}
            showInfo={false}
            size="small"
            strokeColor="var(--color-primary)"
            railColor="var(--border-color-light)"
          />
          <span className={styles.progressPct}>{progress}%</span>
        </div>
      ),
    },
    {
      title: 'Team',
      dataIndex: 'team',
      key: 'team',
      render: (team: DeptProjectRow['team']) => (
        <Avatar.Group
          size={24}
          max={{
            count: 4,
            style: {
              backgroundColor: 'var(--bg-tag)',
              color: 'var(--text-secondary)',
              fontSize: 10,
            },
          }}
        >
          {team.map((m, i) => (
            <Avatar
              key={`${m.initials}-${i}`}
              style={{ backgroundColor: m.color, fontSize: 10 }}
            >
              {m.initials}
            </Avatar>
          ))}
        </Avatar.Group>
      ),
    },
    {
      title: 'Due',
      dataIndex: 'dueDate',
      key: 'dueDate',
      responsive: ['sm'],
    },
  ];

  const pendingCount = handoffs.filter((h) => h.status === 'Pending').length;

  return (
    <div className={styles.dashboard}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Good evening, Sneha</h1>
          <p className={styles.pageSubtitle}>
            Automation &amp; Controls · 4 projects touch your department this week. Sample data.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<Inbox size={15} strokeWidth={1.8} />}
            onClick={() => router.push('/handoffs')}
          >
            Handoff inbox
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Plus size={15} strokeWidth={1.8} />}
            onClick={() => router.push('/projects')}
          >
            Onboard project
          </CustomButton>
        </div>
      </div>

      {/* Quick Actions Row */}
      <Row gutter={[14, 14]}>
        {DEPT_QUICK_ACTIONS.map((action) => (
          <Col key={action.id} xs={24} sm={12} xl={6}>
            <Card
              className={`${styles.card} ${styles.actionCard}`}
              styles={{ body: { padding: '12px 14px' } }}
              onClick={() => router.push(action.route)}
            >
              <div className={styles.actionInner}>
                <span
                  className={styles.iconBox}
                  style={{ backgroundColor: action.iconBg, color: action.color }}
                >
                  {ACTION_ICONS[action.iconName]}
                </span>
                <div>
                  <div className={styles.actionTitle}>{action.title}</div>
                  <div className={styles.actionSub}>{action.subtitle}</div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* KPI Row */}
      <Row gutter={[14, 14]}>
        {DEPT_KPI_ITEMS.map((item) => (
          <Col key={item.id} xs={24} sm={12} xl={6}>
            <Card
              className={styles.card}
              styles={{ body: { padding: '12px 14px' } }}
            >
              <div className={styles.kpiTop}>
                <div>
                  <div className={styles.kpiLabel}>{item.label}</div>
                  <div className={styles.kpiValue}>{item.value}</div>
                  {item.delta && (
                    <div className={styles.kpiDelta}>
                      <span
                        className={
                          item.deltaNegative
                            ? styles.kpiDeltaNegative
                            : styles.kpiDeltaPositive
                        }
                      >
                        {item.deltaHighlight}
                      </span>
                      {item.delta}
                    </div>
                  )}
                </div>
                <span
                  className={styles.iconBox}
                  style={{ backgroundColor: item.iconBg, color: item.color }}
                >
                  {KPI_ICONS[item.iconName]}
                </span>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Bottom Split: Projects Table + Handoff Inbox */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={15}>
          <section className={styles.tableSection}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                Projects my department touches
              </h2>
              <button
                type="button"
                className={styles.sectionLink}
                onClick={() => router.push('/projects')}
              >
                All projects
              </button>
            </div>

            <Table<DeptProjectRow>
              columns={columns}
              dataSource={DEPT_PROJECTS_ROWS}
              pagination={false}
              size="small"
              scroll={{ x: 'max-content' }}
              className={styles.projectsTable}
            />
          </section>
        </Col>

        <Col xs={24} lg={9}>
          <Card
            className={styles.card}
            styles={{ body: { padding: '16px 18px' } }}
          >
            <div className={styles.sectionHeader} style={{ marginBottom: 12 }}>
              <h2 className={styles.sectionTitle}>Handoff inbox</h2>
              <Tag
                color={pendingCount > 0 ? 'purple' : 'default'}
                style={{ borderRadius: 9999 }}
              >
                {pendingCount} new
              </Tag>
            </div>

            <div className={styles.inboxList}>
              {handoffs.map((item) => (
                <div
                  key={item.id}
                  className={`${styles.inboxBox} ${
                    item.status === 'Pending' ? styles.inboxBoxPending : ''
                  }`}
                >
                  <div className={styles.inboxTop}>
                    <span className={styles.inboxTitle}>{item.projectTitle}</span>
                    <Tag
                      color={item.status === 'Pending' ? 'warning' : 'success'}
                      style={{ borderRadius: 9999, margin: 0 }}
                    >
                      • {item.status}
                    </Tag>
                  </div>

                  <div className={styles.inboxMeta}>
                    <span className={styles.stepChip}>{item.fromCode}</span>
                    <ChevronRight size={12} />
                    <span className={styles.stepChip}>{item.toCode}</span>
                    <span>
                      from {item.fromPerson} · {item.timeAgo}
                    </span>
                  </div>

                  <p className={styles.inboxQuote}>&ldquo;{item.message}&rdquo;</p>

                  <div className={styles.inboxActions}>
                    {item.status === 'Pending' ? (
                      <>
                        <CustomButton
                          size="small"
                          variant="primary"
                          icon={<Check size={13} strokeWidth={2} />}
                          onClick={() =>
                            handleAcceptHandoff(item.id, item.projectTitle)
                          }
                        >
                          Accept &amp; assign team
                        </CustomButton>
                        <CustomButton
                          size="small"
                          variant="default"
                          icon={<MessageSquare size={13} strokeWidth={1.8} />}
                          onClick={() =>
                            notify.info(`Opened question thread for ${item.projectTitle}.`)
                          }
                        >
                          Ask a question
                        </CustomButton>
                      </>
                    ) : (
                      <CustomButton
                        size="small"
                        variant="default"
                        icon={<ArrowUpRight size={13} strokeWidth={1.8} />}
                        onClick={() => router.push('/projects')}
                      >
                        Open project
                      </CustomButton>
                    )}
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

export default DeptManagerDashboard;
