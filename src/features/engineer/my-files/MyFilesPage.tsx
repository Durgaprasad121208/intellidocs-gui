'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  Col,
  Form,
  Input,
  Pagination,
  Popconfirm,
  Row,
  Select,
  Spin,
  Table,
  Tag,
  Tooltip,
  Upload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { UploadFile } from 'antd/es/upload/interface';
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderKanban,
  Search,
  Send,
  Trash2,
  Upload as UploadIcon,
} from 'lucide-react';
import { CustomButton, EmptyState, FloatingDrawer } from '@/components/ui';
import {
  companyService,
  projectDepartmentService,
  projectDocumentService,
  projectService,
  type CompanyResponse,
  type DocumentReviewStatus,
  type ProjectDepartmentResponse,
  type ProjectDocumentsResponse,
  type ProjectResponse,
} from '@/lib/api';
import { notify } from '@/lib/utils/notification';

const STATUS_META: Record<
  DocumentReviewStatus,
  { label: string; color: string }
> = {
  DRAFT: { label: 'Draft', color: 'default' },
  PENDING: { label: 'Pending review', color: 'warning' },
  APPROVED: { label: 'Approved', color: 'success' },
  CHANGES_REQUESTED: { label: 'Changes requested', color: 'error' },
};

export default function MyFilesPage() {
  const [companies, setCompanies] = useState<CompanyResponse[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [selectedProject, setSelectedProject] =
    useState<ProjectResponse | null>(null);
  const [projectDept, setProjectDept] =
    useState<ProjectDepartmentResponse | null>(null);
  const [files, setFiles] = useState<ProjectDocumentsResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [form] = Form.useForm<{ documentName: string; description?: string }>();

  useEffect(() => {
    let active = true;
    companyService
      .getAll()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setCompanies(list);
        if (list.length > 0) {
          setSelectedCompanyId(list[0].id);
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedCompanyId) return;
    let active = true;
    projectService
      .getByCompany(selectedCompanyId, { page: 0, size: 50 })
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data?.content) ? res.data.content : [];
        setProjects(list);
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
  }, [selectedCompanyId]);

  const loadProjectFiles = useCallback(async (project: ProjectResponse) => {
    setLoading(true);
    let loadedPd: ProjectDepartmentResponse | null = null;
    try {
      const pdRes = await projectDepartmentService.getByProject(project.id);
      loadedPd = Array.isArray(pdRes?.data)
        ? (pdRes.data[0] ?? null)
        : (pdRes?.data ?? null);
      setProjectDept(loadedPd);
    } catch {
      setProjectDept(null);
    }

    try {
      const docsRes = await projectDocumentService.getByProject(project.id);
      setFiles(Array.isArray(docsRes?.data) ? docsRes.data : []);
    } catch {
      if (loadedPd?.departmentInfoResponse?.id) {
        try {
          const deptDocsRes = await projectDocumentService.getByDepartment(
            loadedPd.departmentInfoResponse.id
          );
          setFiles(Array.isArray(deptDocsRes?.data) ? deptDocsRes.data : []);
        } catch {
          setFiles([]);
        }
      } else {
        setFiles([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q)
    );
  }, [projects, search]);

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return files;
    return files.filter(
      (f) =>
        f.documentName.toLowerCase().includes(q) ||
        (f.description ?? '').toLowerCase().includes(q)
    );
  }, [files, search]);

  const handleUpload = async (values: {
    documentName: string;
    description?: string;
  }) => {
    if (!projectDept) {
      notify.warning('This project has no department assigned yet.');
      return;
    }
    const rawFile = fileList[0]?.originFileObj;
    if (!rawFile) {
      notify.warning('Please select a file.');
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
        setFiles((prev) => [uploadRes.data, ...prev]);
      }
      notify.success('File uploaded.');
      setUploadOpen(false);
      form.resetFields();
      setFileList([]);
      if (selectedProject) {
        await loadProjectFiles(selectedProject);
      }
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to upload file'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReview = async (doc: ProjectDocumentsResponse) => {
    try {
      const res = await projectDocumentService.submitForReview(doc.id);
      if (res?.data) {
        setFiles((prev) =>
          prev.map((item) => (item.id === doc.id ? res.data : item))
        );
      }
      notify.success(`${doc.documentName} submitted for manager review.`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to submit for review'
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await projectDocumentService.remove(id);
      setFiles((prev) => prev.filter((f) => f.id !== id));
      notify.success('File deleted.');
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete file'
      );
    }
  };

  const columns: ColumnsType<ProjectDocumentsResponse> = [
    {
      title: 'File name',
      key: 'documentName',
      render: (_, r) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 500,
          }}
        >
          <FileText size={15} color="var(--color-primary)" />
          {r.documentName}
        </span>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (d?: string) => d || '—',
    },
    {
      title: 'Department',
      dataIndex: 'departmentName',
      key: 'departmentName',
      render: (dept?: string) =>
        dept ? <Tag style={{ margin: 0 }}>{dept}</Tag> : '—',
    },
    {
      title: 'Approval status',
      key: 'reviewStatus',
      render: (_, r) => {
        const status = r.reviewStatus ?? 'DRAFT';
        const meta = STATUS_META[status] ?? STATUS_META.DRAFT;
        return (
          <div>
            <Tag color={meta.color} style={{ borderRadius: 9999, margin: 0 }}>
              {meta.label}
            </Tag>
            {r.reviewComments && (
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--text-secondary)',
                  marginTop: 2,
                }}
              >
                {r.reviewedByName ? `${r.reviewedByName}: ` : ''}
                {r.reviewComments}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 170,
      render: (_, r) => {
        const status = r.reviewStatus ?? 'DRAFT';
        return (
          <div style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
            {(status === 'DRAFT' || status === 'CHANGES_REQUESTED') && (
              <CustomButton
                size="small"
                variant="primary"
                icon={<Send size={12} />}
                onClick={() => void handleSubmitReview(r)}
              >
                Submit
              </CustomButton>
            )}
            {r.documentUrl && (
              <Tooltip title="Open file">
                <CustomButton
                  size="small"
                  variant="ghost"
                  icon={<ExternalLink size={14} />}
                  onClick={() => window.open(r.documentUrl, '_blank')}
                />
              </Tooltip>
            )}
            <Popconfirm
              title="Delete file?"
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
              onConfirm={() => void handleDelete(r.id)}
            >
              <CustomButton
                size="small"
                variant="ghost"
                icon={<Trash2 size={14} />}
              />
            </Popconfirm>
          </div>
        );
      },
    },
  ];

  const paginatedFiles = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredFiles.slice(start, start + pageSize);
  }, [filteredFiles, page, pageSize]);

  if (!selectedProject) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h1
              style={{
                fontSize: 'var(--font-size-2xl)',
                fontWeight: 600,
                margin: 0,
              }}
            >
              My files
            </h1>
            <p
              style={{
                fontSize: 'var(--font-size-md)',
                color: 'var(--text-secondary)',
                margin: '4px 0 0',
              }}
            >
              Select a project to view, upload, and submit documents for approval.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Select
            size="middle"
            value={selectedCompanyId || undefined}
            onChange={(val) => {
              setSelectedCompanyId(val);
              setSearch('');
            }}
            placeholder="Select company"
            style={{ minWidth: 220 }}
            options={companies.map((c) => ({ label: c.name, value: c.id }))}
          />
          <Input
            allowClear
            size="middle"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            prefix={<Search size={14} />}
            placeholder="Search projects..."
            style={{ maxWidth: 320 }}
          />
        </div>

        <Spin spinning={loading}>
          {filteredProjects.length === 0 && !loading ? (
            <Card style={{ borderRadius: 'var(--radius-sm)' }}>
              <EmptyState
                icon={<FolderKanban size={20} strokeWidth={1.8} />}
                title="No projects found"
                description="Select another company or clear your search filter."
              />
            </Card>
          ) : (
            <Row gutter={[16, 16]}>
              {filteredProjects.map((project) => (
                <Col key={project.id} xs={24} sm={12} xl={8}>
                  <Card
                    hoverable
                    style={{
                      borderRadius: 'var(--radius-sm)',
                      borderColor: 'var(--border-color)',
                      height: '100%',
                    }}
                    styles={{ body: { padding: '16px 18px' } }}
                    onClick={() => {
                      setSelectedProject(project);
                      setSearch('');
                      setPage(1);
                      void loadProjectFiles(project);
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <Tag
                        icon={<FolderKanban size={12} />}
                        style={{ borderRadius: 9999, margin: 0 }}
                      >
                        {project.code || 'Project'}
                      </Tag>
                      <ChevronRight size={15} color="var(--text-secondary)" />
                    </div>
                    <div
                      style={{
                        fontSize: 'var(--font-size-base)',
                        fontWeight: 600,
                        color: 'var(--text-heading)',
                        marginBottom: 4,
                      }}
                    >
                      {project.name}
                    </div>
                    <div
                      style={{
                        fontSize: 'var(--font-size-xs)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {project.description || 'Click to open project files'}
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Spin>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <CustomButton
            size="small"
            variant="ghost"
            icon={<ArrowLeft size={14} />}
            onClick={() => {
              setSelectedProject(null);
              setSearch('');
            }}
            style={{ marginBottom: 6 }}
          >
            All projects
          </CustomButton>
          <h1
            style={{
              fontSize: 'var(--font-size-2xl)',
              fontWeight: 600,
              margin: 0,
            }}
          >
            {selectedProject.name}
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-md)',
              color: 'var(--text-secondary)',
              margin: '4px 0 0',
            }}
          >
            {projectDept?.departmentInfoResponse?.name
              ? `Department: ${projectDept.departmentInfoResponse.name}`
              : 'No department assigned to this project'}
          </p>
        </div>

        <CustomButton
          variant="primary"
          icon={<UploadIcon size={15} />}
          disabled={!projectDept}
          onClick={() => setUploadOpen(true)}
        >
          Upload file
        </CustomButton>
      </div>

      <Input
        allowClear
        size="middle"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        prefix={<Search size={14} />}
        placeholder="Search files..."
        style={{ maxWidth: 320 }}
      />

      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden',
        }}
      >
        <Table<ProjectDocumentsResponse>
          rowKey="id"
          columns={columns}
          dataSource={paginatedFiles}
          loading={loading}
          size="small"
          scroll={{ x: 'max-content' }}
          pagination={false}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Pagination
          size="middle"
          current={page}
          pageSize={pageSize}
          total={filteredFiles.length}
          showSizeChanger
          responsive
          onChange={(p, s) => {
            setPage(p);
            setPageSize(s);
          }}
        />
      </div>

      <FloatingDrawer
        title="Upload file"
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        size={420}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setUploadOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => form.submit()}
            >
              Upload
            </CustomButton>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(v) => void handleUpload(v)}
        >
          <Form.Item
            label="Document name"
            name="documentName"
            rules={[{ required: true, message: 'Enter document name' }]}
          >
            <Input placeholder="e.g. FAT Checklist Rev 1" />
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
    </div>
  );
}
