'use client';

import React, { useMemo, useState } from 'react';
import {
  Avatar,
  Card,
  Input,
  Pagination,
  Progress,
  Segmented,
  Select,
  Table,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Calendar,
  ChevronRight,
  Eye,
  Factory,
  FileText,
  Filter,
  Plus,
  Search,
  Upload,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_PROJECTS, PROJECT_STAGES } from './data/projectsData';
import type {
  NewProjectFormValues,
  ProjectItem,
  ProjectPriority,
  ProjectStage,
  ProjectViewMode,
} from './types';
import { NewProjectDrawer } from './components/NewProjectDrawer';
import styles from './ProjectsPage.module.css';

const PRIORITY_COLOR: Record<ProjectPriority, string> = {
  Low: 'default',
  Medium: 'warning',
  High: 'purple',
  Critical: 'error',
};

export const ProjectsPage: React.FC = () => {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [viewMode, setViewMode] = useState<ProjectViewMode>('board');
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<ProjectPriority | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const companyOptions = useMemo(
    () => Array.from(new Set(projects.map((p) => p.company))),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (companyFilter !== 'All' && p.company !== companyFilter) return false;
      if (priorityFilter !== 'All' && p.priority !== priorityFilter) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.client.toLowerCase().includes(q) &&
        !p.code.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [projects, companyFilter, priorityFilter, searchQuery]);

  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProjects.slice(start, start + pageSize);
  }, [filteredProjects, currentPage, pageSize]);

  const handleCreateProject = (values: NewProjectFormValues) => {
    const newProject: ProjectItem = {
      key: String(Date.now()),
      code: values.code.trim().toUpperCase(),
      title: values.title.trim(),
      client: values.client.trim(),
      company: values.company,
      stage: values.stage,
      priority: values.priority,
      journey: [{ code: 'AUT', active: true, color: '#b42318' }],
      progress: 5,
      team: [{ initials: 'SK', color: '#3f6b2a' }],
      filesCount: 0,
      dueDate: values.dueDate.trim(),
    };

    setProjects((prev) => [newProject, ...prev]);
    notify.success(`Project ${newProject.code} onboarded.`);
  };

  const listColumns: ColumnsType<ProjectItem> = [
    {
      title: 'Project',
      key: 'project',
      render: (_, record) => (
        <div>
          <div className={styles.projectTitle}>
            {record.code} · {record.title}
          </div>
          <div className={styles.projectClient} style={{ margin: 0 }}>
            {record.client}
          </div>
        </div>
      ),
    },
    {
      title: 'Stage',
      dataIndex: 'stage',
      key: 'stage',
      render: (stage: ProjectStage) => (
        <Tag style={{ borderRadius: 9999 }}>{stage}</Tag>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: ProjectPriority) => (
        <Tag color={PRIORITY_COLOR[priority]} style={{ borderRadius: 9999 }}>
          {priority}
        </Tag>
      ),
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      width: 150,
      render: (progress: number) => (
        <div className={styles.progressRow} style={{ margin: 0 }}>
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
      title: 'Due',
      dataIndex: 'dueDate',
      key: 'dueDate',
      responsive: ['sm'],
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 80,
      render: (_, record) => (
        <CustomButton
          size="small"
          variant="ghost"
          icon={<Eye size={15} strokeWidth={1.8} />}
          onClick={() => router.push(`/projects/${record.code}`)}
        />
      ),
    },
  ];

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Projects</h1>
          <p className={styles.pageSubtitle}>
            Projects move across departments and keep every file and revision.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<Upload size={15} strokeWidth={1.8} />}
            onClick={() => notify.info('Import projects dialog ready.')}
          >
            Import
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Plus size={15} strokeWidth={1.8} />}
            onClick={() => setDrawerOpen(true)}
          >
            Onboard project
          </CustomButton>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <Segmented<ProjectViewMode>
            size="middle"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { label: 'Board', value: 'board' },
              { label: 'List', value: 'list' },
              { label: 'Timeline', value: 'timeline' },
            ]}
          />

          <Select
            size="middle"
            value={companyFilter}
            onChange={(val) => {
              setCompanyFilter(val);
              setCurrentPage(1);
            }}
            prefix={<Factory size={14} strokeWidth={1.8} />}
            style={{ width: 165 }}
            options={[
              { label: 'All companies', value: 'All' },
              ...companyOptions.map((c) => ({ label: c, value: c })),
            ]}
          />

          <Select
            size="middle"
            value={priorityFilter}
            onChange={(val) => {
              setPriorityFilter(val);
              setCurrentPage(1);
            }}
            prefix={<Filter size={14} strokeWidth={1.8} />}
            style={{ width: 130 }}
            options={[
              { label: 'Priority', value: 'All' },
              { label: 'Low', value: 'Low' },
              { label: 'Medium', value: 'Medium' },
              { label: 'High', value: 'High' },
              { label: 'Critical', value: 'Critical' },
            ]}
          />
        </div>

        <Input
          allowClear
          size="middle"
          placeholder="Search projects or clients"
          prefix={<Search size={14} strokeWidth={1.8} color="var(--text-secondary)" />}
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className={styles.searchInput}
        />
      </div>

      {/* Board View */}
      {viewMode === 'board' && (
        <div className={styles.boardGrid}>
          {PROJECT_STAGES.map((stage) => {
            const stageProjects = filteredProjects.filter(
              (p) => p.stage === stage
            );
            return (
              <div key={stage} className={styles.boardColumn}>
                <div className={styles.columnHeader}>
                  <span className={styles.columnTitle}>{stage}</span>
                  <span className={styles.columnCount}>{stageProjects.length}</span>
                </div>

                {stageProjects.length > 0 ? (
                  <div className={styles.cardList}>
                    {stageProjects.map((project) => (
                      <Card
                        key={project.key}
                        className={styles.projectCard}
                        styles={{ body: { padding: '12px 14px' } }}
                        onClick={() => router.push(`/projects/${project.code}`)}
                      >
                        <div className={styles.cardTop}>
                          <span className={styles.projectCode}>{project.code}</span>
                          <Tag
                            color={PRIORITY_COLOR[project.priority]}
                            style={{ borderRadius: 9999, margin: 0 }}
                          >
                            {project.priority}
                          </Tag>
                        </div>

                        <div className={styles.projectTitle}>{project.title}</div>
                        <div className={styles.projectClient}>{project.client}</div>

                        <div className={styles.journeyRow}>
                          {project.journey.map((step, idx) => (
                            <React.Fragment key={`${project.key}-${step.code}`}>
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
                              {idx < project.journey.length - 1 && (
                                <ChevronRight size={11} color="var(--text-secondary)" />
                              )}
                            </React.Fragment>
                          ))}
                        </div>

                        <div className={styles.progressRow}>
                          <Progress
                            percent={project.progress}
                            showInfo={false}
                            size="small"
                            strokeColor="var(--color-primary)"
                            railColor="var(--border-color-light)"
                          />
                          <span className={styles.progressPct}>{project.progress}%</span>
                        </div>

                        <div className={styles.cardFooter}>
                          <Avatar.Group
                            size={22}
                            max={{
                              count: 4,
                              style: {
                                backgroundColor: 'var(--bg-tag)',
                                color: 'var(--text-secondary)',
                                fontSize: 10,
                              },
                            }}
                          >
                            {project.team.map((m, i) => (
                              <Avatar
                                key={`${project.key}-m-${i}`}
                                style={{ backgroundColor: m.color, fontSize: 10 }}
                              >
                                {m.initials}
                              </Avatar>
                            ))}
                          </Avatar.Group>

                          <div className={styles.metaRight}>
                            <span className={styles.metaItem}>
                              <FileText size={12} />
                              {project.filesCount}
                            </span>
                            <span className={styles.metaItem}>
                              <Calendar size={12} />
                              {project.dueDate}
                            </span>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className={styles.emptyColumn}>
                    Closed projects move here with every file and revision kept for audit.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <>
          <div className={styles.tableCard}>
            <Table<ProjectItem>
              columns={listColumns}
              dataSource={paginatedProjects}
              size="small"
              scroll={{ x: 'max-content' }}
              className={styles.projectsTable}
              pagination={false}
            />
          </div>

          <div className={styles.paginationWrap}>
            <Pagination
              size="middle"
              current={currentPage}
              pageSize={pageSize}
              total={filteredProjects.length}
              showSizeChanger
              responsive
              showTotal={(total, range) =>
                `Showing ${range[0]}-${range[1]} of ${total} projects`
              }
              onChange={(page, nextSize) => {
                setCurrentPage(page);
                setPageSize(nextSize);
              }}
            />
          </div>
        </>
      )}

      {/* Timeline View */}
      {viewMode === 'timeline' && (
        <Card className={styles.timelineCard} styles={{ body: { padding: '16px 18px' } }}>
          {filteredProjects.map((project) => (
            <div
              key={project.key}
              className={styles.timelineRow}
              style={{ cursor: 'pointer' }}
              onClick={() => router.push(`/projects/${project.code}`)}
            >
              <div>
                <div className={styles.projectTitle}>
                  {project.code} · {project.title}
                </div>
                <div className={styles.projectClient} style={{ margin: 0 }}>
                  {project.client} · {project.stage}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 160 }}>
                  <Progress
                    percent={project.progress}
                    size="small"
                    strokeColor="var(--color-primary)"
                    railColor="var(--border-color-light)"
                  />
                </div>
                <span className={styles.metaItem} style={{ fontSize: 'var(--font-size-sm)' }}>
                  <Calendar size={13} />
                  {project.dueDate}
                </span>
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* Floating Onboard Project Drawer */}
      <NewProjectDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCreate={handleCreateProject}
      />
    </div>
  );
};

export default ProjectsPage;
