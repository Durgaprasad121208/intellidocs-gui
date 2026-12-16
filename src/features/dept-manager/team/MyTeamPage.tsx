'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Card,
  Col,
  Form,
  Input,
  Row,
  Select,
  Spin,
  Tag,
} from 'antd';
import {
  Building2,
  Mail,
  Network,
  Phone,
  RefreshCw,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import { CustomButton, EmptyState, FloatingDrawer } from '@/components/ui';
import {
  companyService,
  departmentService,
  projectDepartmentService,
  projectService,
  userService,
  type CompanyResponse,
  type DepartmentResponse,
  type ProjectResponse,
  type UserResponse,
} from '@/lib/api';
import { notify } from '@/lib/utils/notification';

const AVATAR_PALETTE = [
  '#3f6b2a',
  '#b45309',
  '#7c3aed',
  '#0f766e',
  '#1d4ed8',
];

function getInitials(firstName?: string, lastName?: string): string {
  const f = firstName?.trim()[0]?.toUpperCase() ?? '';
  const l = lastName?.trim()[0]?.toUpperCase() ?? '';
  return `${f}${l}` || 'TM';
}

export default function MyTeamPage() {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [companies, setCompanies] = useState<CompanyResponse[]>([]);
  const [departments, setDepartments] = useState<DepartmentResponse[]>([]);
  const [projects, setProjects] = useState<ProjectResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');

  const [assignOpen, setAssignOpen] = useState(false);
  const [form] = Form.useForm<{
    projectId: string;
    employeeIds: string[];
  }>();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, compRes, deptRes, projRes] = await Promise.all([
        userService.getAll(),
        companyService.getAll(),
        departmentService.getAll(),
        projectService.getAll({ page: 0, size: 100 }),
      ]);
      setUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
      setCompanies(Array.isArray(compRes?.data) ? compRes.data : []);
      setDepartments(Array.isArray(deptRes?.data) ? deptRes.data : []);
      setProjects(
        Array.isArray(projRes?.data?.content) ? projRes.data.content : []
      );
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load team members'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      userService.getAll(),
      companyService.getAll(),
      departmentService.getAll(),
      projectService.getAll({ page: 0, size: 100 }),
    ])
      .then(([usersRes, compRes, deptRes, projRes]) => {
        if (!active) return;
        setUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
        setCompanies(Array.isArray(compRes?.data) ? compRes.data : []);
        setDepartments(Array.isArray(deptRes?.data) ? deptRes.data : []);
        setProjects(
          Array.isArray(projRes?.data?.content) ? projRes.data.content : []
        );
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load team members'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (companyFilter !== 'All' && u.companyResponse?.id !== companyFilter) {
        return false;
      }
      if (deptFilter !== 'All' && u.departmentResponse?.id !== deptFilter) {
        return false;
      }
      if (!q) return true;
      const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
      return (
        fullName.includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.roleResponse?.name ?? '').toLowerCase().includes(q) ||
        (u.departmentResponse?.departmentName ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, companyFilter, deptFilter, searchQuery]);

  const handleAssignToProject = async (values: {
    projectId: string;
    employeeIds: string[];
  }) => {
    setSubmitting(true);
    try {
      const pdRes = await projectDepartmentService.getByProject(
        values.projectId
      );
      const pd = Array.isArray(pdRes?.data)
        ? (pdRes.data[0] ?? null)
        : (pdRes?.data ?? null);
      if (!pd?.id) {
        notify.warning(
          'No department is assigned to the selected project yet. Assign a department on the project page first.'
        );
        return;
      }
      await projectDepartmentService.addEmployees(pd.id, {
        employeeIds: values.employeeIds,
      });
      notify.success('Team members assigned to project.');
      setAssignOpen(false);
      form.resetFields();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to assign team members'
      );
    } finally {
      setSubmitting(false);
    }
  };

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
            My team
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-md)',
              color: 'var(--text-secondary)',
              margin: '4px 0 0',
            }}
          >
            Department members and project assignments synced with IntelliDocs.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <CustomButton
            variant="default"
            icon={<RefreshCw size={15} />}
            loading={loading}
            onClick={() => void loadData()}
          >
            Refresh
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<UserPlus size={15} />}
            onClick={() => setAssignOpen(true)}
          >
            Assign to project
          </CustomButton>
        </div>
      </div>

      {/* Filters */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Input
          allowClear
          size="middle"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          prefix={<Search size={14} />}
          placeholder="Search team members..."
          style={{ maxWidth: 300 }}
        />

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Select
            size="middle"
            value={companyFilter}
            onChange={setCompanyFilter}
            prefix={<Building2 size={14} />}
            style={{ minWidth: 190 }}
            options={[
              { label: 'All companies', value: 'All' },
              ...companies.map((c) => ({ label: c.name, value: c.id })),
            ]}
          />
          <Select
            size="middle"
            value={deptFilter}
            onChange={setDeptFilter}
            prefix={<Network size={14} />}
            style={{ minWidth: 190 }}
            options={[
              { label: 'All departments', value: 'All' },
              ...departments.map((d) => ({
                label: d.departmentName,
                value: d.id,
              })),
            ]}
          />
        </div>
      </div>

      <Spin spinning={loading}>
        {filteredMembers.length === 0 && !loading ? (
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
            }}
          >
            <EmptyState
              icon={<Users size={20} strokeWidth={1.8} />}
              title="No team members found"
              description="Try clearing your search or department filters, or add users from the Users module."
            />
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {filteredMembers.map((m, idx) => {
              const fullName = `${m.firstName} ${m.lastName}`.trim();
              return (
                <Col key={m.id} xs={24} sm={12} xl={6}>
                  <Card
                    style={{
                      borderRadius: 'var(--radius-sm)',
                      borderColor: 'var(--border-color)',
                      height: '100%',
                    }}
                    styles={{ body: { padding: '16px' } }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        marginBottom: 12,
                      }}
                    >
                      <Avatar
                        size={38}
                        style={{
                          backgroundColor:
                            AVATAR_PALETTE[idx % AVATAR_PALETTE.length],
                          fontWeight: 600,
                          flexShrink: 0,
                        }}
                      >
                        {getInitials(m.firstName, m.lastName)}
                      </Avatar>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 600,
                            color: 'var(--text-heading)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {fullName}
                        </div>
                        <div
                          style={{
                            fontSize: 'var(--font-size-xs)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {m.roleResponse?.name || 'Member'}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 6,
                        marginBottom: 10,
                      }}
                    >
                      {m.departmentResponse?.departmentName && (
                        <Tag style={{ borderRadius: 9999, margin: 0 }}>
                          {m.departmentResponse.departmentName}
                        </Tag>
                      )}
                      {m.companyResponse?.name && (
                        <Tag
                          color="success"
                          style={{ borderRadius: 9999, margin: 0 }}
                        >
                          {m.companyResponse.name}
                        </Tag>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        fontSize: 'var(--font-size-xs)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Mail size={12} />
                        {m.email}
                      </span>
                      {m.phoneNumber && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          <Phone size={12} />
                          {m.phoneNumber}
                        </span>
                      )}
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </Spin>

      <FloatingDrawer
        title="Assign members to project"
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        size={420}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setAssignOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => form.submit()}
            >
              Assign
            </CustomButton>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(v) => void handleAssignToProject(v)}
        >
          <Form.Item
            label="Project"
            name="projectId"
            rules={[{ required: true, message: 'Select a project' }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Select project"
              options={projects.map((p) => ({
                label: p.code ? `${p.code} · ${p.name}` : p.name,
                value: p.id,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="Team members"
            name="employeeIds"
            rules={[{ required: true, message: 'Select at least one member' }]}
          >
            <Select
              mode="multiple"
              optionFilterProp="label"
              placeholder="Select members"
              options={users.map((u) => ({
                label: `${u.firstName} ${u.lastName} (${u.email})`,
                value: u.id,
              }))}
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>
    </div>
  );
}
