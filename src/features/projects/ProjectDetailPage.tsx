'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  Col,
  Form,
  Input,
  Popconfirm,
  Row,
  Segmented,
  Select,
  Spin,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Upload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { UploadFile } from 'antd/es/upload/interface';
import {
  ArrowLeft,
  ArrowRightLeft,
  Building2,
  Calendar,
  ExternalLink,
  FileText,
  FolderKanban,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Upload as UploadIcon,
  UserPlus,
  Users,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton, EmptyState, FloatingDrawer } from '@/components/ui';
import {
  departmentService,
  projectDepartmentService,
  projectDocumentService,
  projectHandoverService,
  projectService,
  userService,
  type DepartmentResponse,
  type DocumentReviewStatus,
  type EmployeeInfoResponse,
  type ProjectDepartmentResponse,
  type ProjectDocumentsResponse,
  type ProjectHandoverResponse,
  type ProjectResponse,
  type UserResponse,
} from '@/lib/api';
import { ROUTES } from '@/constants/routes';
import { notify } from '@/lib/utils/notification';
import { VersionHistoryTab } from './components/VersionHistoryTab';
import {
  FileAiSplitDrawer,
  type SplitDrawerFileTarget,
} from './components/FileAiSplitDrawer';
import styles from './ProjectDetailPage.module.css';

export interface ProjectDetailPageProps {
  projectCode: string;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  projectCode,
}) => {
  const router = useRouter();
  const [project, setProject] = useState<ProjectResponse | null>(null);
  const [projectDept, setProjectDept] =
    useState<ProjectDepartmentResponse | null>(null);
  const [documents, setDocuments] = useState<ProjectDocumentsResponse[]>([]);
  const [handovers, setHandovers] = useState<ProjectHandoverResponse[]>([]);
  const [departments, setDepartments] = useState<DepartmentResponse[]>([]);
  const [allUsers, setAllUsers] = useState<UserResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [deptDrawerOpen, setDeptDrawerOpen] = useState(false);
  const [empDrawerOpen, setEmpDrawerOpen] = useState(false);
  const [uploadDrawerOpen, setUploadDrawerOpen] = useState(false);
  const [handoverDrawerOpen, setHandoverDrawerOpen] = useState(false);
  const [selectedFileForAi, setSelectedFileForAi] =
    useState<SplitDrawerFileTarget | null>(null);
  const [docDeptFilter, setDocDeptFilter] = useState<string>('All');

  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [deptForm] = Form.useForm<{
    departmentId: string;
    employeeIds?: string[];
  }>();
  const [empForm] = Form.useForm<{ employeeIds: string[] }>();
  const [uploadForm] = Form.useForm<{
    documentName: string;
    description?: string;
  }>();
  const [handoverForm] = Form.useForm<{
    fromProjectDepartmentId: string;
    toProjectDepartmentId: string;
    remarks?: string;
  }>();

  const loadProjectBundle = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, deptsRes, usersRes, handoversRes] = await Promise.all([
        projectService.getById(projectCode),
        departmentService.getAll(),
        userService.getAll(),
        projectHandoverService
          .getByProject(projectCode)
          .catch(() => ({ data: [] as ProjectHandoverResponse[] })),
      ]);

      setProject(projRes?.data ?? null);
      setDepartments(Array.isArray(deptsRes?.data) ? deptsRes.data : []);
      setAllUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
      setHandovers(Array.isArray(handoversRes?.data) ? handoversRes.data : []);

      let loadedPd: ProjectDepartmentResponse | null = null;
      try {
        const pdRes = await projectDepartmentService.getByProject(projectCode);
        loadedPd = Array.isArray(pdRes?.data)
          ? (pdRes.data[0] ?? null)
          : (pdRes?.data ?? null);
        setProjectDept(loadedPd);
      } catch {
        setProjectDept(null);
      }

      try {
        const docsRes = await projectDocumentService.getByProject(projectCode);
        setDocuments(Array.isArray(docsRes?.data) ? docsRes.data : []);
      } catch {
        if (loadedPd?.departmentInfoResponse?.id) {
          try {
            const deptDocsRes = await projectDocumentService.getByDepartment(
              loadedPd.departmentInfoResponse.id
            );
            setDocuments(
              Array.isArray(deptDocsRes?.data) ? deptDocsRes.data : []
            );
          } catch {
            setDocuments([]);
          }
        } else {
          setDocuments([]);
        }
      }
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load project details'
      );
    } finally {
      setLoading(false);
    }
  }, [projectCode]);

  useEffect(() => {
    let active = true;
    Promise.all([
      projectService.getById(projectCode),
      departmentService.getAll(),
      userService.getAll(),
      projectHandoverService
        .getByProject(projectCode)
        .catch(() => ({ data: [] as ProjectHandoverResponse[] })),
    ])
      .then(async ([projRes, deptsRes, usersRes, handoversRes]) => {
        if (!active) return;
        setProject(projRes?.data ?? null);
        setDepartments(Array.isArray(deptsRes?.data) ? deptsRes.data : []);
        setAllUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
        setHandovers(
          Array.isArray(handoversRes?.data) ? handoversRes.data : []
        );

        let loadedPd: ProjectDepartmentResponse | null = null;
        try {
          const pdRes =
            await projectDepartmentService.getByProject(projectCode);
          if (!active) return;
          loadedPd = Array.isArray(pdRes?.data)
            ? (pdRes.data[0] ?? null)
            : (pdRes?.data ?? null);
          setProjectDept(loadedPd);
        } catch {
          if (active) setProjectDept(null);
        }

        try {
          const docsRes = await projectDocumentService.getByProject(projectCode);
          if (!active) return;
          setDocuments(Array.isArray(docsRes?.data) ? docsRes.data : []);
        } catch {
          if (loadedPd?.departmentInfoResponse?.id) {
            try {
              const deptDocsRes = await projectDocumentService.getByDepartment(
                loadedPd.departmentInfoResponse.id
              );
              if (!active) return;
              setDocuments(
                Array.isArray(deptDocsRes?.data) ? deptDocsRes.data : []
              );
            } catch {
              if (active) setDocuments([]);
            }
          } else if (active) {
            setDocuments([]);
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load project details'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectCode]);

  const handleAssignDepartment = async (values: {
    departmentId: string;
    employeeIds?: string[];
  }) => {
    setSubmitting(true);
    try {
      await projectDepartmentService.create({
        projectId: projectCode,
        departmentId: values.departmentId,
        employeeIds: values.employeeIds,
      });
      notify.success('Department assigned to project.');
      setDeptDrawerOpen(false);
      deptForm.resetFields();
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to assign department'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddEmployees = async (values: { employeeIds: string[] }) => {
    if (!projectDept) return;
    setSubmitting(true);
    try {
      await projectDepartmentService.addEmployees(projectDept.id, {
        employeeIds: values.employeeIds,
      });
      notify.success('Employees assigned to project department.');
      setEmpDrawerOpen(false);
      empForm.resetFields();
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to assign employees'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveEmployee = async (employeeId: string) => {
    if (!projectDept) return;
    try {
      await projectDepartmentService.removeEmployees(projectDept.id, {
        employeeIds: [employeeId],
      });
      notify.success('Employee removed from project department.');
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to remove employee'
      );
    }
  };

  const handleUploadDocument = async (values: {
    documentName: string;
    description?: string;
  }) => {
    if (!projectDept) {
      notify.warning('Assign a department to this project first.');
      return;
    }
    const rawFile = fileList[0]?.originFileObj;
    if (!rawFile) {
      notify.warning('Please select a file to upload.');
      return;
    }
    setSubmitting(true);
    try {
      const uploadRes = await projectDocumentService.upload({
        projectDepartmentId: projectDept.id,
        documentName: values.documentName.trim(),
        documentUrl: rawFile,
        description: values.description?.trim() || undefined,
      });
      if (uploadRes?.data) {
        setDocuments((prev) => [uploadRes.data, ...prev]);
      }
      notify.success('Document uploaded.');
      setUploadDrawerOpen(false);
      uploadForm.resetFields();
      setFileList([]);
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to upload document'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    try {
      await projectDocumentService.remove(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      notify.success('Document deleted.');
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete document'
      );
    }
  };

  const handleCreateHandover = async (values: {
    fromProjectDepartmentId: string;
    toProjectDepartmentId: string;
    remarks?: string;
  }) => {
    setSubmitting(true);
    try {
      await projectHandoverService.create({
        projectId: projectCode,
        fromProjectDepartmentId: values.fromProjectDepartmentId,
        toProjectDepartmentId: values.toProjectDepartmentId,
        remarks: values.remarks?.trim() || undefined,
      });
      notify.success('Project handover recorded.');
      setHandoverDrawerOpen(false);
      handoverForm.resetFields();
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to create handover'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteHandover = async (id: string) => {
    try {
      await projectHandoverService.remove(id);
      setHandovers((prev) => prev.filter((h) => h.id !== id));
      notify.success('Handover deleted.');
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete handover'
      );
    }
  };

  const handleSubmitDocumentReview = async (doc: ProjectDocumentsResponse) => {
    try {
      const res = await projectDocumentService.submitForReview(doc.id);
      if (res?.data) {
        setDocuments((prev) =>
          prev.map((d) => (d.id === doc.id ? res.data : d))
        );
      }
      notify.success(`${doc.documentName} submitted for review.`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to submit for review'
      );
    }
  };

  const docStatusMeta: Record<
    DocumentReviewStatus,
    { label: string; color: string }
  > = {
    DRAFT: { label: 'Draft', color: 'default' },
    PENDING: { label: 'Pending', color: 'warning' },
    APPROVED: { label: 'Approved', color: 'success' },
    CHANGES_REQUESTED: { label: 'Changes requested', color: 'error' },
  };

  const documentColumns: ColumnsType<ProjectDocumentsResponse> = [
    {
      title: 'Document',
      key: 'documentName',
      render: (_, record) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 500,
          }}
        >
          <FileText size={15} color="var(--color-primary)" />
          {record.documentName}
        </span>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (desc?: string) => desc || '—',
    },
    {
      title: 'Department',
      dataIndex: 'departmentName',
      key: 'departmentName',
      render: (dept?: string) =>
        dept ? <Tag style={{ margin: 0 }}>{dept}</Tag> : '—',
    },
    {
      title: 'Status',
      key: 'reviewStatus',
      render: (_, record) => {
        const status = record.reviewStatus ?? 'DRAFT';
        const meta = docStatusMeta[status] ?? docStatusMeta.DRAFT;
        return (
          <Tooltip title={record.reviewComments || undefined}>
            <Tag color={meta.color} style={{ borderRadius: 9999, margin: 0 }}>
              {meta.label}
            </Tag>
          </Tooltip>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 210,
      render: (_, record) => {
        const status = record.reviewStatus ?? 'DRAFT';
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {(status === 'DRAFT' || status === 'CHANGES_REQUESTED') && (
              <CustomButton
                size="small"
                variant="primary"
                icon={<Send size={12} />}
                onClick={() => void handleSubmitDocumentReview(record)}
              >
                Submit
              </CustomButton>
            )}
            {record.documentUrl && (
              <Tooltip title="Open file">
                <CustomButton
                  size="small"
                  variant="ghost"
                  icon={<ExternalLink size={14} />}
                  onClick={() => window.open(record.documentUrl, '_blank')}
                />
              </Tooltip>
            )}
          <Tooltip title="Inspect with AI">
            <CustomButton
              size="small"
              variant="ghost"
              icon={<Sparkles size={14} />}
              onClick={() =>
                setSelectedFileForAi({
                  fileKey: record.id,
                  fileName: record.documentName,
                  dept:
                    projectDept?.departmentInfoResponse?.name ?? 'Department',
                  version: 'Live',
                  lines: [
                    `Document: ${record.documentName}`,
                    record.description
                      ? `Description: ${record.description}`
                      : 'No description provided.',
                  ],
                })
              }
            />
          </Tooltip>
          <Popconfirm
            title="Delete document"
            description={`Delete ${record.documentName}?`}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
            onConfirm={() => void handleDeleteDocument(record.id)}
          >
            <Tooltip title="Delete">
              <CustomButton
                size="small"
                variant="ghost"
                icon={<Trash2 size={14} />}
              />
            </Tooltip>
          </Popconfirm>
        </div>
        );
      },
    },
  ];

  const handoverColumns: ColumnsType<ProjectHandoverResponse> = [
    {
      title: 'From department',
      dataIndex: 'fromDepartmentName',
      key: 'fromDepartmentName',
      render: (val?: string) => <Tag>{val || '—'}</Tag>,
    },
    {
      title: 'To department',
      dataIndex: 'toDepartmentName',
      key: 'toDepartmentName',
      render: (val?: string) => <Tag color="success">{val || '—'}</Tag>,
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      key: 'remarks',
      render: (val?: string) => val || '—',
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 80,
      render: (_, record) => (
        <Popconfirm
          title="Delete handover"
          okText="Delete"
          cancelText="Cancel"
          okButtonProps={{ danger: true }}
          onConfirm={() => void handleDeleteHandover(record.id)}
        >
          <CustomButton size="small" variant="ghost" icon={<Trash2 size={14} />} />
        </Popconfirm>
      ),
    },
  ];

  const assignedEmployees: EmployeeInfoResponse[] = useMemo(
    () => projectDept?.employeeInfoResponse ?? [],
    [projectDept]
  );

  const docDepartmentNames = useMemo(
    () =>
      Array.from(
        new Set(documents.map((d) => d.departmentName || 'Unassigned'))
      ),
    [documents]
  );

  const groupedDocuments = useMemo(() => {
    const groups = new Map<string, ProjectDocumentsResponse[]>();
    for (const doc of documents) {
      const dept = doc.departmentName || 'Unassigned';
      if (docDeptFilter !== 'All' && dept !== docDeptFilter) continue;
      const list = groups.get(dept) ?? [];
      list.push(doc);
      groups.set(dept, list);
    }
    return Array.from(groups.entries());
  }, [documents, docDeptFilter]);

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <CustomButton
          variant="ghost"
          icon={<ArrowLeft size={15} />}
          onClick={() => router.push(ROUTES.PROJECTS.LIST)}
        >
          Back to projects
        </CustomButton>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <CustomButton
            variant="default"
            icon={<RefreshCw size={15} />}
            loading={loading}
            onClick={() => void loadProjectBundle()}
          >
            Refresh
          </CustomButton>
          <CustomButton
            variant="default"
            icon={<UploadIcon size={15} />}
            disabled={!projectDept}
            onClick={() => setUploadDrawerOpen(true)}
          >
            Upload document
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Send size={15} />}
            onClick={() => {
              if (projectDept) {
                handoverForm.setFieldValue(
                  'fromProjectDepartmentId',
                  projectDept.id
                );
              }
              setHandoverDrawerOpen(true);
            }}
          >
            New handover
          </CustomButton>
        </div>
      </div>

      <Spin spinning={loading}>
        {project ? (
          <>
            <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <Tag icon={<FolderKanban size={12} />} style={{ borderRadius: 9999 }}>
                    {projectDept?.departmentInfoResponse?.name ??
                      'No department assigned'}
                  </Tag>
                  <h1 className={styles.projectTitle} style={{ marginTop: 8 }}>
                    {project.code ? `${project.code} · ` : ''}
                    {project.name}
                  </h1>
                  <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                    {project.client ? `${project.client} · ` : ''}
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    color: 'var(--text-secondary)',
                    fontSize: 'var(--font-size-sm)',
                  }}
                >
                  <Calendar size={15} />
                  <span>
                    {project.startDate || '—'} → {project.endDate || '—'}
                  </span>
                </div>
              </div>
            </Card>

            <Tabs
              defaultActiveKey="overview"
              items={[
                {
                  key: 'overview',
                  label: 'Overview & Department',
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24} lg={12}>
                        <Card
                          className={styles.card}
                          styles={{ body: { padding: '16px 18px' } }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: 12,
                            }}
                          >
                            <h3 style={{ margin: 0, fontWeight: 600 }}>
                              Assigned Department
                            </h3>
                            <CustomButton
                              size="middle"
                              variant="default"
                              onClick={() => setDeptDrawerOpen(true)}
                            >
                              {projectDept ? 'Change' : 'Assign department'}
                            </CustomButton>
                          </div>

                          {projectDept?.departmentInfoResponse ? (
                            <div>
                              <Tag color="success">
                                {projectDept.departmentInfoResponse.name}
                              </Tag>
                              <div style={{ fontWeight: 600, marginTop: 8 }}>
                                {projectDept.departmentInfoResponse.name}
                              </div>
                            </div>
                          ) : (
                            <EmptyState
                              compact
                              icon={<Building2 size={18} strokeWidth={1.8} />}
                              title="No department assigned yet"
                              description="Assign a department to organize files, assign team members, and manage handovers."
                            />
                          )}
                        </Card>
                      </Col>

                      <Col xs={24} lg={12}>
                        <Card
                          className={styles.card}
                          styles={{ body: { padding: '16px 18px' } }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: 12,
                            }}
                          >
                            <h3 style={{ margin: 0, fontWeight: 600 }}>
                              <Users size={15} style={{ marginRight: 6 }} />
                              Assigned Employees ({assignedEmployees.length})
                            </h3>
                            <CustomButton
                              size="middle"
                              variant="primary"
                              icon={<UserPlus size={14} />}
                              disabled={!projectDept}
                              onClick={() => setEmpDrawerOpen(true)}
                            >
                              Add employees
                            </CustomButton>
                          </div>

                          {assignedEmployees.length === 0 ? (
                            <EmptyState
                              compact
                              icon={<Users size={18} strokeWidth={1.8} />}
                              title="No employees assigned"
                              description={
                                projectDept
                                  ? 'Add engineers or reviewers to collaborate on this project.'
                                  : 'Assign a department first, then add team members.'
                              }
                            />
                          ) : (
                            <div
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 8,
                              }}
                            >
                              {assignedEmployees.map((emp) => (
                                <div
                                  key={emp.id}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '8px 10px',
                                    borderRadius: 'var(--radius-sm)',
                                    border: '1px solid var(--border-color-light)',
                                  }}
                                >
                                  <span>
                                    {emp.firstName} {emp.lastName}
                                  </span>
                                  <Popconfirm
                                    title="Remove employee?"
                                    onConfirm={() =>
                                      void handleRemoveEmployee(emp.id)
                                    }
                                  >
                                    <CustomButton
                                      size="small"
                                      variant="ghost"
                                      icon={<Trash2 size={13} />}
                                    />
                                  </Popconfirm>
                                </div>
                              ))}
                            </div>
                          )}
                        </Card>
                      </Col>
                    </Row>
                  ),
                },
                {
                  key: 'documents',
                  label: `Documents (${documents.length})`,
                  children: (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {docDepartmentNames.length > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                          <Segmented
                            size="middle"
                            value={docDeptFilter}
                            onChange={(val) => setDocDeptFilter(String(val))}
                            options={[
                              {
                                label: `All departments (${documents.length})`,
                                value: 'All',
                              },
                              ...docDepartmentNames.map((dept) => ({
                                label: `${dept} (${
                                  documents.filter(
                                    (d) =>
                                      (d.departmentName || 'Unassigned') === dept
                                  ).length
                                })`,
                                value: dept,
                              })),
                            ]}
                          />
                        </div>
                      )}

                      {groupedDocuments.length === 0 ? (
                        <Card className={styles.card}>
                          <EmptyState
                            icon={<FileText size={20} strokeWidth={1.8} />}
                            title="No documents uploaded yet"
                            description="Upload project files to organize them by department and submit for approval."
                          />
                        </Card>
                      ) : (
                        groupedDocuments.map(([deptName, deptDocs]) => (
                          <Card
                            key={deptName}
                            className={styles.card}
                            styles={{ body: { padding: 0 } }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '12px 16px',
                                borderBottom: '1px solid var(--border-color-light)',
                              }}
                            >
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 8,
                                  fontWeight: 600,
                                  color: 'var(--text-heading)',
                                }}
                              >
                                <Building2 size={15} color="var(--color-primary)" />
                                {deptName}
                              </span>
                              <Tag style={{ borderRadius: 9999, margin: 0 }}>
                                {deptDocs.length}{' '}
                                {deptDocs.length === 1 ? 'file' : 'files'}
                              </Tag>
                            </div>
                            <Table<ProjectDocumentsResponse>
                              rowKey="id"
                              columns={documentColumns}
                              dataSource={deptDocs}
                              size="small"
                              scroll={{ x: 'max-content' }}
                              pagination={false}
                            />
                          </Card>
                        ))
                      )}
                    </div>
                  ),
                },
                {
                  key: 'handovers',
                  label: `Handovers (${handovers.length})`,
                  children: (
                    <Card className={styles.card} styles={{ body: { padding: 0 } }}>
                      <Table<ProjectHandoverResponse>
                        rowKey="id"
                        columns={handoverColumns}
                        dataSource={handovers}
                        size="small"
                        pagination={false}
                      />
                    </Card>
                  ),
                },
                {
                  key: 'versions',
                  label: 'Version History',
                  children: (
                    <VersionHistoryTab
                      projectId={project?.id}
                      documents={documents}
                      projectDepartmentId={projectDept?.id}
                      onUploaded={loadProjectBundle}
                    />
                  ),
                },
              ]}
            />
          </>
        ) : (
          !loading && (
            <Card className={styles.card}>
              <EmptyState
                icon={<FolderKanban size={20} strokeWidth={1.8} />}
                title="Project not found"
                description="This project may have been deleted or moved."
              />
            </Card>
          )
        )}
      </Spin>

      {/* Assign Department Drawer */}
      <FloatingDrawer
        title="Assign department"
        open={deptDrawerOpen}
        onClose={() => setDeptDrawerOpen(false)}
        size={420}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setDeptDrawerOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => deptForm.submit()}
            >
              Assign
            </CustomButton>
          </div>
        }
      >
        <Form
          form={deptForm}
          layout="vertical"
          onFinish={(v) => void handleAssignDepartment(v)}
        >
          <Form.Item
            label="Department"
            name="departmentId"
            rules={[{ required: true, message: 'Select department' }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              options={departments.map((d) => ({
                label: `${d.code} · ${d.departmentName}`,
                value: d.id,
              }))}
            />
          </Form.Item>
          <Form.Item label="Initial employees" name="employeeIds">
            <Select
              mode="multiple"
              optionFilterProp="label"
              options={allUsers.map((u) => ({
                label: `${u.firstName} ${u.lastName}`,
                value: u.id,
              }))}
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* Add Employees Drawer */}
      <FloatingDrawer
        title="Assign employees"
        open={empDrawerOpen}
        onClose={() => setEmpDrawerOpen(false)}
        size={400}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setEmpDrawerOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => empForm.submit()}
            >
              Assign
            </CustomButton>
          </div>
        }
      >
        <Form
          form={empForm}
          layout="vertical"
          onFinish={(v) => void handleAddEmployees(v)}
        >
          <Form.Item
            label="Employees"
            name="employeeIds"
            rules={[{ required: true, message: 'Select at least one employee' }]}
          >
            <Select
              mode="multiple"
              optionFilterProp="label"
              options={allUsers.map((u) => ({
                label: `${u.firstName} ${u.lastName} (${u.email})`,
                value: u.id,
              }))}
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* Upload Document Drawer */}
      <FloatingDrawer
        title="Upload project document"
        open={uploadDrawerOpen}
        onClose={() => setUploadDrawerOpen(false)}
        size={440}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setUploadDrawerOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => uploadForm.submit()}
            >
              Upload
            </CustomButton>
          </div>
        }
      >
        <Form
          form={uploadForm}
          layout="vertical"
          onFinish={(v) => void handleUploadDocument(v)}
        >
          <Form.Item
            label="Document name"
            name="documentName"
            rules={[{ required: true, message: 'Enter document name' }]}
          >
            <Input placeholder="e.g. P&ID Main Line Rev A" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input.TextArea rows={2} placeholder="Optional notes..." />
          </Form.Item>
          <Form.Item label="File" required>
            <Upload
              maxCount={1}
              fileList={fileList}
              beforeUpload={() => false}
              onChange={({ fileList: next }) => setFileList(next)}
            >
              <CustomButton icon={<UploadIcon size={14} />}>
                Select file
              </CustomButton>
            </Upload>
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* New Handover Drawer */}
      <FloatingDrawer
        title="Create project handover"
        open={handoverDrawerOpen}
        onClose={() => setHandoverDrawerOpen(false)}
        size={440}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setHandoverDrawerOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              icon={<ArrowRightLeft size={14} />}
              loading={submitting}
              onClick={() => handoverForm.submit()}
            >
              Submit handover
            </CustomButton>
          </div>
        }
      >
        <Form
          form={handoverForm}
          layout="vertical"
          onFinish={(v) => void handleCreateHandover(v)}
        >
          <Form.Item
            label="From project department ID"
            name="fromProjectDepartmentId"
            rules={[{ required: true, message: 'Required' }]}
          >
            <Input placeholder="Source projectDepartmentId" />
          </Form.Item>
          <Form.Item
            label="To department"
            name="toProjectDepartmentId"
            rules={[{ required: true, message: 'Select target department' }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              options={departments.map((d) => ({
                label: `${d.code} · ${d.departmentName}`,
                value: d.id,
              }))}
            />
          </Form.Item>
          <Form.Item label="Remarks" name="remarks">
            <Input.TextArea rows={3} placeholder="Handover notes..." />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* AI Split Drawer */}
      <FileAiSplitDrawer
        open={Boolean(selectedFileForAi)}
        file={selectedFileForAi}
        onClose={() => setSelectedFileForAi(null)}
      />
    </div>
  );
};

export default ProjectDetailPage;
