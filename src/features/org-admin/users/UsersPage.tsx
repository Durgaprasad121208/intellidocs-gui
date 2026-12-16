'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Col,
  Dropdown,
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
} from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Building2,
  Check,
  Eye,
  MoreHorizontal,
  Network,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import {
  companyService,
  departmentService,
  roleService,
  userService,
  type CompanyResponse,
  type DepartmentResponse,
  type RoleResponse,
} from '@/lib/api';
import { notify } from '@/lib/utils/notification';
import type { UserFormValues, UserItem } from './types';
import styles from './UsersPage.module.css';

const AVATAR_PALETTE = [
  '#3f6b2a',
  '#b45309',
  '#7c3aed',
  '#0f766e',
  '#1d4ed8',
];

function getUserInitials(firstName?: string, lastName?: string): string {
  const f = firstName?.trim()[0]?.toUpperCase() ?? '';
  const l = lastName?.trim()[0]?.toUpperCase() ?? '';
  return `${f}${l}` || 'US';
}

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [companies, setCompanies] = useState<CompanyResponse[]>([]);
  const [departments, setDepartments] = useState<DepartmentResponse[]>([]);
  const [roles, setRoles] = useState<RoleResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [viewingUser, setViewingUser] = useState<UserItem | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [form] = Form.useForm<UserFormValues>();

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, companiesRes, deptsRes, rolesRes] = await Promise.all([
        userService.getAll(),
        companyService.getAll(),
        departmentService.getAll(),
        roleService.getAll({ page: 0, size: 100 }),
      ]);
      setUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
      setCompanies(Array.isArray(companiesRes?.data) ? companiesRes.data : []);
      setDepartments(Array.isArray(deptsRes?.data) ? deptsRes.data : []);
      setRoles(
        Array.isArray(rolesRes?.data?.content) ? rolesRes.data.content : []
      );
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Failed to load users');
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
      roleService.getAll({ page: 0, size: 100 }),
    ])
      .then(([usersRes, companiesRes, deptsRes, rolesRes]) => {
        if (!active) return;
        setUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
        setCompanies(
          Array.isArray(companiesRes?.data) ? companiesRes.data : []
        );
        setDepartments(Array.isArray(deptsRes?.data) ? deptsRes.data : []);
        setRoles(
          Array.isArray(rolesRes?.data?.content) ? rolesRes.data.content : []
        );
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load users'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (deptFilter !== 'All' && u.departmentResponse?.id !== deptFilter) {
        return false;
      }
      if (roleFilter !== 'All' && u.roleResponse?.id !== roleFilter) {
        return false;
      }
      if (companyFilter !== 'All' && u.companyResponse?.id !== companyFilter) {
        return false;
      }
      if (!q) return true;
      const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
      return (
        fullName.includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phoneNumber ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, deptFilter, roleFilter, companyFilter, searchQuery]);

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  const handleOpenCreate = () => {
    setEditingUser(null);
    form.resetFields();
    if (companies.length > 0) form.setFieldValue('companyId', companies[0].id);
    if (departments.length > 0)
      form.setFieldValue('departmentId', departments[0].id);
    if (roles.length > 0) form.setFieldValue('roleId', roles[0].id);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (record: UserItem) => {
    setEditingUser(record);
    form.setFieldsValue({
      firstName: record.firstName,
      lastName: record.lastName,
      email: record.email,
      phoneNumber: record.phoneNumber,
      companyId: record.companyResponse?.id,
      departmentId: record.departmentResponse?.id,
      roleId: record.roleResponse?.id,
    });
    setDrawerOpen(true);
  };

  const handleViewDetails = async (record: UserItem) => {
    setViewingUser(record);
    setDetailsOpen(true);
    setDetailsLoading(true);
    try {
      const res = await userService.getById(record.id);
      if (res?.data) {
        setViewingUser(res.data);
      }
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load user details'
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSaveUser = async (values: UserFormValues) => {
    setSubmitting(true);
    try {
      const payload: UserFormValues = {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phoneNumber: values.phoneNumber?.trim() || undefined,
        companyId: values.companyId,
        departmentId: values.departmentId,
        roleId: values.roleId,
      };
      if (editingUser) {
        const res = await userService.update(editingUser.id, payload);
        if (res?.data) {
          setUsers((prev) =>
            prev.map((u) => (u.id === editingUser.id ? res.data : u))
          );
          if (viewingUser?.id === editingUser.id) {
            setViewingUser(res.data);
          }
        } else {
          await loadAll();
        }
        notify.success(
          `${payload.firstName} ${payload.lastName} updated successfully.`
        );
      } else {
        const res = await userService.create(payload);
        if (res?.data) {
          setUsers((prev) => [res.data, ...prev]);
        } else {
          await loadAll();
        }
        setCurrentPage(1);
        const pwdNote = res?.data?.generatedPassword
          ? ` Password: ${res.data.generatedPassword}`
          : '';
        notify.success(
          `${payload.firstName} ${payload.lastName} added.${pwdNote}`
        );
      }
      setDrawerOpen(false);
      setEditingUser(null);
      form.resetFields();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Failed to save user');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async (record: UserItem) => {
    try {
      await userService.remove(record.id);
      setUsers((prev) => prev.filter((u) => u.id !== record.id));
      if (viewingUser?.id === record.id) {
        setDetailsOpen(false);
        setViewingUser(null);
      }
      notify.success(`${record.firstName} ${record.lastName} deleted.`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete user'
      );
    }
  };

  const columns: ColumnsType<UserItem> = [
    {
      title: 'User',
      key: 'user',
      render: (_, record, index) => {
        const fullName = `${record.firstName} ${record.lastName}`.trim();
        return (
          <div className={styles.userCell}>
            <span
              className={styles.userAvatar}
              style={{
                backgroundColor: AVATAR_PALETTE[index % AVATAR_PALETTE.length],
              }}
            >
              {getUserInitials(record.firstName, record.lastName)}
            </span>
            <div>
              <div className={styles.userName}>{fullName}</div>
              <div className={styles.userEmail}>{record.email}</div>
            </div>
          </div>
        );
      },
    },
    {
      title: 'Phone',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      render: (phone?: string) => phone || '—',
      responsive: ['sm'],
    },
    {
      title: 'Department',
      key: 'department',
      render: (_, record) => record.departmentResponse?.departmentName || '—',
    },
    {
      title: 'Role',
      key: 'role',
      render: (_, record) => (
        <Tag className={styles.roleTag}>
          {record.roleResponse?.name || '—'}
        </Tag>
      ),
    },
    {
      title: 'Company',
      key: 'company',
      render: (_, record) => record.companyResponse?.name || '—',
      responsive: ['md'],
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 110,
      render: (_, record) => {
        const fullName = `${record.firstName} ${record.lastName}`.trim();
        const menuItems: MenuProps['items'] = [
          {
            key: 'view',
            icon: <Eye size={14} strokeWidth={1.8} />,
            label: 'View details',
            onClick: () => void handleViewDetails(record),
          },
          {
            key: 'edit',
            icon: <Pencil size={14} strokeWidth={1.8} />,
            label: 'Edit user',
            onClick: () => handleOpenEdit(record),
          },
        ];

        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Tooltip title="View details">
              <CustomButton
                size="small"
                variant="ghost"
                aria-label={`View ${fullName}`}
                icon={<Eye size={15} strokeWidth={1.8} />}
                onClick={() => void handleViewDetails(record)}
              />
            </Tooltip>
            <Popconfirm
              title="Delete user"
              description={`Delete ${fullName}?`}
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
              onConfirm={() => void handleDeleteUser(record)}
            >
              <Tooltip title="Delete user">
                <CustomButton
                  size="small"
                  variant="ghost"
                  aria-label={`Delete ${fullName}`}
                  icon={<Trash2 size={15} strokeWidth={1.8} />}
                />
              </Tooltip>
            </Popconfirm>
            <Dropdown
              menu={{ items: menuItems }}
              trigger={['click']}
              placement="bottomRight"
            >
              <CustomButton
                size="small"
                variant="ghost"
                aria-label={`More actions for ${fullName}`}
                icon={<MoreHorizontal size={15} strokeWidth={1.8} />}
              />
            </Dropdown>
          </div>
        );
      },
    },
  ];

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Users</h1>
          <p className={styles.pageSubtitle}>
            Manage workspace members, department assignments, and role access.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<RefreshCw size={15} strokeWidth={1.8} />}
            loading={loading}
            onClick={() => void loadAll()}
          >
            Refresh
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<UserPlus size={15} strokeWidth={1.8} />}
            onClick={handleOpenCreate}
          >
            Add user
          </CustomButton>
        </div>
      </div>

      {/* Filters above the table */}
      <div className={styles.toolbar}>
        <Input
          allowClear
          size="middle"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          prefix={<Search size={14} strokeWidth={1.8} />}
          placeholder="Search by name, email, or phone..."
          style={{ maxWidth: 300 }}
        />

        <div className={styles.toolbarRight}>
          <Select
            size="middle"
            value={companyFilter}
            onChange={(val) => {
              setCompanyFilter(val);
              setCurrentPage(1);
            }}
            prefix={<Building2 size={14} strokeWidth={1.8} />}
            className={styles.filterSelect}
            options={[
              { label: 'All companies', value: 'All' },
              ...companies.map((c) => ({ label: c.name, value: c.id })),
            ]}
          />
          <Select
            size="middle"
            value={deptFilter}
            onChange={(val) => {
              setDeptFilter(val);
              setCurrentPage(1);
            }}
            prefix={<Network size={14} strokeWidth={1.8} />}
            className={styles.filterSelect}
            options={[
              { label: 'All departments', value: 'All' },
              ...departments.map((d) => ({
                label: d.departmentName,
                value: d.id,
              })),
            ]}
          />
          <Select
            size="middle"
            value={roleFilter}
            onChange={(val) => {
              setRoleFilter(val);
              setCurrentPage(1);
            }}
            prefix={<ShieldCheck size={14} strokeWidth={1.8} />}
            className={styles.filterSelectRole}
            options={[
              { label: 'All roles', value: 'All' },
              ...roles.map((r) => ({ label: r.name, value: r.id })),
            ]}
          />
        </div>
      </div>

      {/* Users Table */}
      <div className={styles.tableCard}>
        <Table<UserItem>
          rowKey="id"
          columns={columns}
          dataSource={paginatedUsers}
          loading={loading}
          size="small"
          scroll={{ x: 'max-content' }}
          className={styles.usersTable}
          pagination={false}
        />
      </div>

      {/* Pagination below the table */}
      <div className={styles.paginationWrap}>
        <Pagination
          size="middle"
          current={currentPage}
          pageSize={pageSize}
          total={filteredUsers.length}
          showSizeChanger
          responsive
          showTotal={(total, range) =>
            total > 0
              ? `Showing ${range[0]}-${range[1]} of ${total} users`
              : 'No users'
          }
          onChange={(page, nextSize) => {
            setCurrentPage(page);
            setPageSize(nextSize);
          }}
        />
      </div>

      {/* Floating Create / Edit User Drawer */}
      <FloatingDrawer
        title={editingUser ? 'Edit user' : 'Add user'}
        open={drawerOpen}
        onClose={() => {
          form.resetFields();
          setEditingUser(null);
          setDrawerOpen(false);
        }}
        size={460}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              disabled={submitting}
              onClick={() => {
                form.resetFields();
                setEditingUser(null);
                setDrawerOpen(false);
              }}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              icon={<Check size={15} strokeWidth={2} />}
              loading={submitting}
              onClick={() => form.submit()}
            >
              {editingUser ? 'Save changes' : 'Create user'}
            </CustomButton>
          </div>
        }
      >
        <Form<UserFormValues>
          form={form}
          layout="vertical"
          onFinish={(values) => void handleSaveUser(values)}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="First name"
                name="firstName"
                rules={[{ required: true, message: 'Enter first name' }]}
              >
                <Input placeholder="e.g. Meera" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Last name"
                name="lastName"
                rules={[{ required: true, message: 'Enter last name' }]}
              >
                <Input placeholder="e.g. Krishnan" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={14}>
              <Form.Item
                label="Work email"
                name="email"
                rules={[
                  { required: true, message: 'Enter email address' },
                  { type: 'email', message: 'Enter a valid email' },
                ]}
              >
                <Input placeholder="meera@enggis.com" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={10}>
              <Form.Item label="Phone number" name="phoneNumber">
                <Input placeholder="+91 9876543210" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Company"
            name="companyId"
            rules={[{ required: true, message: 'Select a company' }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Select company"
              options={companies.map((c) => ({
                label: c.name,
                value: c.id,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="Department"
            name="departmentId"
            rules={[{ required: true, message: 'Select a department' }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Select department"
              options={departments.map((d) => ({
                label: d.departmentName,
                value: d.id,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="Role"
            name="roleId"
            rules={[{ required: true, message: 'Select a role' }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Select role"
              options={roles.map((r) => ({
                label: r.name,
                value: r.id,
              }))}
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* Floating User Details Drawer */}
      <FloatingDrawer
        title="User details"
        open={detailsOpen}
        onClose={() => {
          setDetailsOpen(false);
          setViewingUser(null);
        }}
        size={420}
      >
        <Spin spinning={detailsLoading}>
          {viewingUser && (
            <div className={styles.infoBox}>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>First name</span>
                <span className={styles.infoValue}>
                  {viewingUser.firstName}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Last name</span>
                <span className={styles.infoValue}>{viewingUser.lastName}</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Email</span>
                <span className={styles.infoValue}>{viewingUser.email}</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Phone</span>
                <span className={styles.infoValue}>
                  {viewingUser.phoneNumber || '—'}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Company</span>
                <span className={styles.infoValue}>
                  {viewingUser.companyResponse?.name || '—'}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Department</span>
                <span className={styles.infoValue}>
                  {viewingUser.departmentResponse?.departmentName || '—'}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Role</span>
                <span className={styles.infoValue}>
                  {viewingUser.roleResponse?.name || '—'}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Created</span>
                <span className={styles.infoValue}>
                  {viewingUser.createdAt
                    ? new Date(viewingUser.createdAt).toLocaleString()
                    : '—'}
                </span>
              </div>
            </div>
          )}
        </Spin>
      </FloatingDrawer>
    </div>
  );
};

export default UsersPage;
