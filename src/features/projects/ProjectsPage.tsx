'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  Input,
  Pagination,
  Popconfirm,
  Progress,
  Segmented,
  Select,
  Spin,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Building2,
  Calendar,
  Eye,
  Factory,
  Filter,
  FolderKanban,
  GripVertical,
  Layers,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton, EmptyState } from '@/components/ui';
import { companyService, projectService, type CompanyResponse } from '@/lib/api';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { ROUTES } from '@/constants/routes';
import { notify } from '@/lib/utils/notification';
import type {
  ProjectFormValues,
  ProjectItem,
  ProjectPriority,
  ProjectStage,
  ProjectViewMode,
} from './types';
import { NewProjectDrawer } from './components/NewProjectDrawer';
import styles from './ProjectsPage.module.css';

const PROJECT_STAGES: ProjectStage[] = [
  'Onboarding',
  'In progress',
  'Client review',
  'Closed',
];

const PRIORITY_COLOR: Record<ProjectPriority, string> = {
  Low: 'default',
  Medium: 'warning',
  High: 'purple',
  Critical: 'error',
};

export const ProjectsPage: React.FC = () => {
  const router = useRouter();
  const { can } = usePermissions();
  const canCreateProject = can('projects', 'create');
  const canEditProject = can('projects', 'edit');
  const canDeleteProject = can('projects', 'delete');

  const [companies, setCompanies] = useState<CompanyResponse[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [viewMode, setViewMode] = useState<ProjectViewMode>('board');
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<ProjectPriority | 'All'>(
    'All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [draggedProjectId, setDraggedProjectId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<ProjectStage | null>(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await projectService.getAll({
        page: viewMode === 'list' ? currentPage - 1 : 0,
        size: viewMode === 'list' ? pageSize : 100,
        companyId: companyFilter !== 'All' ? companyFilter : undefined,
        priority: priorityFilter !== 'All' ? priorityFilter : undefined,
        search: searchQuery.trim() || undefined,
      });
      const pageData = res?.data;
      setProjects(Array.isArray(pageData?.content) ? pageData.content : []);
      setTotalElements(pageData?.totalElements ?? 0);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load projects'
      );
    } finally {
      setLoading(false);
    }
  }, [companyFilter, currentPage, pageSize, priorityFilter, searchQuery, viewMode]);

  useEffect(() => {
    let active = true;
    companyService
      .getAll()
      .then((res) => {
        if (!active) return;
        setCompanies(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        // Non-blocking
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    projectService
      .getAll({
        page: viewMode === 'list' ? currentPage - 1 : 0,
        size: viewMode === 'list' ? pageSize : 100,
        companyId: companyFilter !== 'All' ? companyFilter : undefined,
        priority: priorityFilter !== 'All' ? priorityFilter : undefined,
        search: searchQuery.trim() || undefined,
      })
      .then((res) => {
        if (!active) return;
        const pageData = res?.data;
        setProjects(Array.isArray(pageData?.content) ? pageData.content : []);
        setTotalElements(pageData?.totalElements ?? 0);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load projects'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [companyFilter, currentPage, pageSize, priorityFilter, searchQuery, viewMode]);

  const handleSaveProject = async (values: ProjectFormValues) => {
    setSubmitting(true);
    try {
      const payload = {
        code: values.code,
        name: values.name,
        client: values.client,
        description: values.description,
        stage: values.stage,
        priority: values.priority,
        progress: values.progress,
        startDate: values.startDate,
        endDate: values.endDate,
      };
      if (editingProject) {
        await projectService.update(editingProject.id, payload);
        notify.success(`Project "${values.name}" updated.`);
      } else {
        await projectService.create(values.companyId, payload);
        notify.success(`Project "${values.name}" onboarded.`);
      }
      setDrawerOpen(false);
      setEditingProject(null);
      await fetchProjects();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to save project'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProject = async (project: ProjectItem) => {
    try {
      await projectService.remove(project.id);
      notify.success(`Project "${project.name}" deleted.`);
      await fetchProjects();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete project'
      );
    }
  };

  const handleStageDrop = async (targetStage: ProjectStage) => {
    setDragOverStage(null);
    if (!draggedProjectId || !canEditProject) {
      setDraggedProjectId(null);
      return;
    }
    const dragged = projects.find((p) => p.id === draggedProjectId);
    setDraggedProjectId(null);
    if (!dragged) return;
    const currentStage = (dragged.stage || 'Onboarding') as ProjectStage;
    if (currentStage === targetStage) return;

    setProjects((prev) =>
      prev.map((p) => (p.id === dragged.id ? { ...p, stage: targetStage } : p))
    );
    try {
      await projectService.update(dragged.id, {
        code: dragged.code,
        name: dragged.name,
        client: dragged.client,
        description: dragged.description,
        stage: targetStage,
        priority: dragged.priority,
        progress: dragged.progress,
        startDate: dragged.startDate,
        endDate: dragged.endDate,
      });
      notify.success(`Moved "${dragged.name}" to ${targetStage}.`);
    } catch (err) {
      setProjects((prev) =>
        prev.map((p) => (p.id === dragged.id ? { ...p, stage: currentStage } : p))
      );
      notify.error(
        err instanceof Error ? err.message : 'Failed to update project status'
      );
    }
  };

  const companyNameById = useMemo(() => {
    const map = new Map<string, string>();
    companies.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [companies]);

  const listColumns: ColumnsType<ProjectItem> = [
    {
      title: 'Project',
      key: 'project',
      render: (_, record) => (
        <div
          style={{ cursor: 'pointer' }}
          onClick={() => router.push(ROUTES.PROJECTS.DETAIL(record.id))}
        >
          <div className={styles.projectTitle}>
            {record.code ? `${record.code} · ` : ''}
            {record.name}
          </div>
          <div className={styles.projectClient} style={{ margin: 0 }}>
            {record.client || record.description || '—'}
          </div>
        </div>
      ),
    },
    {
      title: 'Company',
      key: 'companyName',
      render: (_, r) =>
        r.companyName || (r.companyId ? companyNameById.get(r.companyId) : '') || '—',
      responsive: ['md'],
    },
    {
      title: 'Stage',
      dataIndex: 'stage',
      key: 'stage',
      render: (stage?: string) => (
        <Tag style={{ borderRadius: 9999 }}>{stage || 'Onboarding'}</Tag>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (p?: string) => {
        const key = (p as ProjectPriority) || 'Medium';
        return (
          <Tag
            color={PRIORITY_COLOR[key] ?? 'default'}
            style={{ borderRadius: 9999 }}
          >
            {key}
          </Tag>
        );
      },
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      width: 140,
      render: (val?: number) => (
        <Progress
          percent={val ?? 0}
          size="small"
          strokeColor="var(--color-primary)"
        />
      ),
      responsive: ['sm'],
    },
    {
      title: 'Due',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (date?: string) => date || '—',
      responsive: ['lg'],
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 120,
      render: (_, record) => (
        <div style={{ display: 'inline-flex', gap: 4 }}>
          <Tooltip title="Open project">
            <CustomButton
              size="small"
              variant="ghost"
              icon={<Eye size={14} />}
              onClick={() => router.push(ROUTES.PROJECTS.DETAIL(record.id))}
            />
          </Tooltip>
          {canEditProject && (
            <Tooltip title="Edit project">
              <CustomButton
                size="small"
                variant="ghost"
                icon={<Pencil size={14} />}
                onClick={() => {
                  setEditingProject(record);
                  setDrawerOpen(true);
                }}
              />
            </Tooltip>
          )}
          {canDeleteProject && (
            <Popconfirm
              title="Delete project?"
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
              onConfirm={() => void handleDeleteProject(record)}
            >
              <CustomButton size="small" variant="ghost" icon={<Trash2 size={14} />} />
            </Popconfirm>
          )}
        </div>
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

        {canCreateProject && (
          <div className={styles.headerActions}>
            <CustomButton
              variant="default"
              icon={<Upload size={15} strokeWidth={1.8} />}
              onClick={() => notify.info('Bulk project import coming soon.')}
            >
              Import
            </CustomButton>
            <CustomButton
              variant="primary"
              icon={<Plus size={15} strokeWidth={1.8} />}
              onClick={() => {
                setEditingProject(null);
                setDrawerOpen(true);
              }}
            >
              Onboard project
            </CustomButton>
          </div>
        )}
      </div>

      {/* Filter & View Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <Segmented<ProjectViewMode>
            size="middle"
            value={viewMode}
            onChange={(val) => {
              setViewMode(val);
              setCurrentPage(1);
            }}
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
            className={styles.filterSelect}
            options={[
              { label: 'All companies', value: 'All' },
              ...companies.map((c) => ({ label: c.name, value: c.id })),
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
            className={styles.filterSelectSmall}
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
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          prefix={<Search size={14} strokeWidth={1.8} />}
          placeholder="Search projects or clients"
          className={styles.searchInput}
        />
      </div>

      <Spin spinning={loading}>
        {/* Board View (4 Stage Columns) */}
        {viewMode === 'board' && projects.length === 0 && !loading ? (
          <Card className={styles.card}>
            <EmptyState
              icon={<FolderKanban size={20} strokeWidth={1.8} />}
              title="No projects found"
              description={
                canCreateProject
                  ? 'Onboard a project or adjust your company, priority, or search filters.'
                  : 'No projects are currently assigned to you.'
              }
              action={
                canCreateProject ? (
                  <CustomButton
                    size="small"
                    variant="primary"
                    icon={<Plus size={14} />}
                    onClick={() => {
                      setEditingProject(null);
                      setDrawerOpen(true);
                    }}
                  >
                    Onboard project
                  </CustomButton>
                ) : undefined
              }
            />
          </Card>
        ) : viewMode === 'board' && (
          <div className={styles.boardGrid}>
            {PROJECT_STAGES.map((stage) => {
              const stageItems = projects.filter(
                (p) => (p.stage || 'Onboarding') === stage
              );
              const isDropTarget = dragOverStage === stage && canEditProject;
              return (
                <div
                  key={stage}
                  className={`${styles.boardColumn} ${
                    isDropTarget ? styles.boardColumnDragOver : ''
                  }`}
                  onDragOver={(e) => {
                    if (!canEditProject) return;
                    e.preventDefault();
                    if (dragOverStage !== stage) {
                      setDragOverStage(stage);
                    }
                  }}
                  onDragLeave={(e) => {
                    if (
                      e.currentTarget.contains(e.relatedTarget as Node | null)
                    ) {
                      return;
                    }
                    if (dragOverStage === stage) {
                      setDragOverStage(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    void handleStageDrop(stage);
                  }}
                >
                  <div className={styles.columnHeader}>
                    <span className={styles.columnTitle}>{stage}</span>
                    <span className={styles.columnCount}>
                      {stageItems.length}
                    </span>
                  </div>

                  {stageItems.length === 0 ? (
                    <div className={styles.emptyColumn}>
                      {stage === 'Closed'
                        ? 'Closed projects move here with every file and revision kept for audit.'
                        : canEditProject
                          ? `Drag a project here or onboard to ${stage.toLowerCase()}.`
                          : `No projects in ${stage.toLowerCase()}.`}
                    </div>
                  ) : (
                    stageItems.map((project) => {
                      const priority =
                        (project.priority as ProjectPriority) || 'Medium';
                      const companyLabel =
                        project.companyName ||
                        (project.companyId
                          ? companyNameById.get(project.companyId)
                          : '');
                      const subtitleText =
                        project.client?.trim() ||
                        project.description?.trim() ||
                        '';
                      const isDragging = draggedProjectId === project.id;

                      return (
                        <div
                          key={project.id}
                          draggable={canEditProject}
                          onDragStart={(e) => {
                            if (!canEditProject) return;
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', project.id);
                            setDraggedProjectId(project.id);
                          }}
                          onDragEnd={() => {
                            setDraggedProjectId(null);
                            setDragOverStage(null);
                          }}
                          className={`${styles.draggableCardWrap} ${
                            isDragging ? styles.projectCardDragging : ''
                          }`}
                        >
                          <Card
                            className={styles.projectCard}
                            styles={{ body: { padding: '14px 16px' } }}
                            onClick={() =>
                              router.push(ROUTES.PROJECTS.DETAIL(project.id))
                            }
                          >
                            <div className={styles.cardTopRow}>
                              <div className={styles.cardCodeGroup}>
                                {canEditProject && (
                                  <Tooltip title="Drag to change status">
                                    <span
                                      className={styles.dragHandle}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <GripVertical size={14} />
                                    </span>
                                  </Tooltip>
                                )}
                                <span className={styles.projectCode}>
                                  {project.code || 'PRJ'}
                                </span>
                              </div>

                              <Tag
                                color={PRIORITY_COLOR[priority] ?? 'default'}
                                className={styles.priorityTag}
                              >
                                {priority}
                              </Tag>
                            </div>

                            <div className={styles.projectTitle}>
                              {project.name}
                            </div>

                            {subtitleText ? (
                              <div className={styles.projectClient}>
                                {subtitleText}
                              </div>
                            ) : (
                              <div className={styles.projectClientMuted}>
                                No client or summary added
                              </div>
                            )}

                            {(companyLabel || project.activeDepartmentName) && (
                              <div className={styles.badgeRow}>
                                {companyLabel && (
                                  <Tag
                                    icon={<Building2 size={11} style={{ marginRight: 4 }} />}
                                    className={styles.metaChip}
                                  >
                                    {companyLabel}
                                  </Tag>
                                )}
                                {project.activeDepartmentName && (
                                  <Tag
                                    color="success"
                                    icon={<Layers size={11} style={{ marginRight: 4 }} />}
                                    className={styles.metaChip}
                                  >
                                    {project.activeDepartmentName}
                                  </Tag>
                                )}
                              </div>
                            )}

                            <div className={styles.progressSection}>
                              <div className={styles.progressLabelRow}>
                                <span>Completion</span>
                                <span className={styles.progressPct}>
                                  {project.progress ?? 0}%
                                </span>
                              </div>
                              <Progress
                                percent={project.progress ?? 0}
                                showInfo={false}
                                size="small"
                                strokeColor="var(--color-primary)"
                                railColor="var(--border-color-light)"
                              />
                            </div>

                            <div className={styles.dateRow}>
                              <Calendar size={12} strokeWidth={1.8} />
                              <span>
                                {project.startDate || '—'} → {project.endDate || 'No due date'}
                              </span>
                            </div>

                            <div className={styles.cardFooter}>
                              <div
                                className={styles.cardActions}
                                onClick={(e) => e.stopPropagation()}
                              >
                                {canEditProject && (
                                  <Tooltip title="Edit project">
                                    <CustomButton
                                      size="small"
                                      variant="ghost"
                                      icon={<Pencil size={13} />}
                                      onClick={() => {
                                        setEditingProject(project);
                                        setDrawerOpen(true);
                                      }}
                                    />
                                  </Tooltip>
                                )}
                                {canDeleteProject && (
                                  <Popconfirm
                                    title="Delete project?"
                                    okText="Delete"
                                    cancelText="Cancel"
                                    okButtonProps={{ danger: true }}
                                    onConfirm={() =>
                                      void handleDeleteProject(project)
                                    }
                                  >
                                    <CustomButton
                                      size="small"
                                      variant="ghost"
                                      icon={<Trash2 size={13} />}
                                    />
                                  </Popconfirm>
                                )}
                              </div>
                              <span className={styles.openCue}>Open →</span>
                            </div>
                          </Card>
                        </div>
                      );
                    })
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
                rowKey="id"
                columns={listColumns}
                dataSource={projects}
                size="small"
                scroll={{ x: 'max-content' }}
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
                  total > 0
                    ? `Showing ${range[0]}-${range[1]} of ${total} projects`
                    : 'No projects'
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
            {projects.map((project) => (
              <div
                key={project.id}
                className={styles.timelineRow}
                onClick={() => router.push(ROUTES.PROJECTS.DETAIL(project.id))}
                style={{ cursor: 'pointer' }}
              >
                <div>
                  <div className={styles.projectTitle}>
                    {project.code ? `${project.code} · ` : ''}
                    {project.name}
                  </div>
                  <div className={styles.projectClient} style={{ margin: 0 }}>
                    {project.client || '—'} · {project.stage || 'Onboarding'}
                  </div>
                </div>

                <Progress
                  percent={project.progress ?? 0}
                  size="small"
                  strokeColor="var(--color-primary)"
                />

                <div className={styles.metaItem} style={{ justifyContent: 'flex-end' }}>
                  <Calendar size={13} strokeWidth={1.8} />
                  {project.endDate || '—'}
                </div>
              </div>
            ))}
          </Card>
        )}
      </Spin>

      {/* Floating Onboard / Edit Project Drawer */}
      <NewProjectDrawer
        open={drawerOpen}
        companies={companies}
        defaultCompanyId={companyFilter}
        editingProject={editingProject}
        submitting={submitting}
        onClose={() => {
          setDrawerOpen(false);
          setEditingProject(null);
        }}
        onSubmit={handleSaveProject}
      />
    </div>
  );
};

export default ProjectsPage;
