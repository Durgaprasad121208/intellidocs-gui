'use client';

import React, { useMemo, useState } from 'react';
import {
  Dropdown,
  Form,
  Input,
  Pagination,
  Segmented,
  Select,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Download,
  Eye,
  MoreHorizontal,
  Network,
  Power,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_ORG_USERS } from './data/usersData';
import type {
  InviteUserFormValues,
  OrgUserItem,
  UserStatus,
} from './types';
import styles from './UsersPage.module.css';

type StatusFilter = 'All' | UserStatus;

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<OrgUserItem[]>(INITIAL_ORG_USERS);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState<OrgUserItem | null>(null);
  const [form] = Form.useForm<InviteUserFormValues>();

  const statusCounts = useMemo(
    () => ({
      All: users.length,
      Active: users.filter((u) => u.status === 'Active').length,
      Invited: users.filter((u) => u.status === 'Invited').length,
      Suspended: users.filter((u) => u.status === 'Suspended').length,
    }),
    [users]
  );

  const departmentOptions = useMemo(
    () => Array.from(new Set(users.map((u) => u.department))),
    [users]
  );

  const roleOptions = useMemo(
    () => Array.from(new Set(users.map((u) => u.role))),
    [users]
  );

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      if (deptFilter !== 'All' && u.department !== deptFilter) return false;
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      return true;
    });
  }, [users, statusFilter, deptFilter, roleFilter]);

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  const handleToggleStatus = (record: OrgUserItem) => {
    const nextStatus: UserStatus =
      record.status === 'Suspended' ? 'Active' : 'Suspended';
    setUsers((prev) =>
      prev.map((u) => (u.key === record.key ? { ...u, status: nextStatus } : u))
    );
    notify.success(`${record.name} is now ${nextStatus}.`);
  };

  const handleInviteUser = (values: InviteUserFormValues) => {
    const initials = values.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    const newUser: OrgUserItem = {
      key: String(Date.now()),
      initials: initials || 'US',
      avatarColor: '#3f6b2a',
      name: values.name.trim(),
      email: values.email.trim(),
      department: values.department,
      role: values.role,
      company: values.company,
      lastActive: 'Invite sent just now',
      status: 'Invited',
    };

    setUsers((prev) => [newUser, ...prev]);
    setCurrentPage(1);
    form.resetFields();
    setInviteOpen(false);
    notify.success(`Invitation sent to ${newUser.email}.`);
  };

  const columns: ColumnsType<OrgUserItem> = [
    {
      title: 'User',
      key: 'user',
      render: (_, record) => (
        <div className={styles.userCell}>
          <span
            className={styles.userAvatar}
            style={{ backgroundColor: record.avatarColor }}
          >
            {record.initials}
          </span>
          <div>
            <div className={styles.userName}>{record.name}</div>
            <div className={styles.userEmail}>{record.email}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => <Tag className={styles.roleTag}>{role}</Tag>,
    },
    {
      title: 'Company',
      dataIndex: 'company',
      key: 'company',
      responsive: ['md'],
    },
    {
      title: 'Last active',
      dataIndex: 'lastActive',
      key: 'lastActive',
      responsive: ['sm'],
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: UserStatus) => (
        <Tag
          color={
            status === 'Active'
              ? 'success'
              : status === 'Invited'
                ? 'warning'
                : 'error'
          }
          style={{ borderRadius: 9999 }}
        >
          {status}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 100,
      render: (_, record) => {
        const menuItems: MenuProps['items'] = [
          {
            key: 'view',
            icon: <Eye size={14} strokeWidth={1.8} />,
            label: 'View details',
            onClick: () => setViewingUser(record),
          },
          {
            key: 'toggle-status',
            icon: <Power size={14} strokeWidth={1.8} />,
            label:
              record.status === 'Suspended'
                ? 'Activate user'
                : 'Suspend user',
            danger: record.status !== 'Suspended',
            onClick: () => handleToggleStatus(record),
          },
        ];

        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Tooltip title="View details">
              <CustomButton
                size="small"
                variant="ghost"
                aria-label={`View ${record.name}`}
                icon={<Eye size={15} strokeWidth={1.8} />}
                onClick={() => setViewingUser(record)}
              />
            </Tooltip>
            <Dropdown
              menu={{ items: menuItems }}
              trigger={['click']}
              placement="bottomRight"
            >
              <CustomButton
                size="small"
                variant="ghost"
                aria-label={`More actions for ${record.name}`}
                icon={<MoreHorizontal size={15} strokeWidth={1.8} />}
              />
            </Dropdown>
          </div>
        );
      },
    },
  ];

  const statusOptions: StatusFilter[] = ['All', 'Active', 'Invited', 'Suspended'];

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
            icon={<Download size={15} strokeWidth={1.8} />}
            onClick={() => notify.success('Users list exported.')}
          >
            Export
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<UserPlus size={15} strokeWidth={1.8} />}
            onClick={() => setInviteOpen(true)}
          >
            Invite user
          </CustomButton>
        </div>
      </div>

      {/* Filters above the table */}
      <div className={styles.toolbar}>
        <div className={styles.segmentedScroll}>
          <Segmented<StatusFilter>
            size="middle"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setCurrentPage(1);
            }}
            options={statusOptions.map((st) => ({
              label: `${st} · ${statusCounts[st]}`,
              value: st,
            }))}
          />
        </div>

        <div className={styles.toolbarRight}>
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
              ...departmentOptions.map((d) => ({ label: d, value: d })),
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
              ...roleOptions.map((r) => ({ label: r, value: r })),
            ]}
          />
        </div>
      </div>

      {/* Users Table */}
      <div className={styles.tableCard}>
        <Table<OrgUserItem>
          columns={columns}
          dataSource={paginatedUsers}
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
            `Showing ${range[0]}-${range[1]} of ${total} users`
          }
          onChange={(page, nextSize) => {
            setCurrentPage(page);
            setPageSize(nextSize);
          }}
        />
      </div>

      {/* Floating Invite User Drawer */}
      <FloatingDrawer
        title="Invite user"
        open={inviteOpen}
        onClose={() => {
          form.resetFields();
          setInviteOpen(false);
        }}
        size={440}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => {
                form.resetFields();
                setInviteOpen(false);
              }}
            >
              Cancel
            </CustomButton>
            <CustomButton variant="primary" onClick={() => form.submit()}>
              Send invite
            </CustomButton>
          </div>
        }
      >
        <Form<InviteUserFormValues>
          form={form}
          layout="vertical"
          onFinish={handleInviteUser}
          initialValues={{
            department: 'Process Engineering',
            role: 'Engineer',
            company: 'Enggis Group',
          }}
        >
          <Form.Item
            label="Full name"
            name="name"
            rules={[{ required: true, message: 'Enter user name' }]}
          >
            <Input placeholder="e.g. Meera Krishnan" />
          </Form.Item>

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

          <Form.Item label="Department" name="department">
            <Select
              options={departmentOptions.map((d) => ({ label: d, value: d }))}
            />
          </Form.Item>

          <Form.Item label="Role" name="role">
            <Select
              options={[
                { label: 'Org Admin', value: 'Org Admin' },
                { label: 'Dept Manager', value: 'Dept Manager' },
                { label: 'Engineer', value: 'Engineer' },
                { label: 'Reviewer', value: 'Reviewer' },
                { label: 'Client Viewer', value: 'Client Viewer' },
              ]}
            />
          </Form.Item>

          <Form.Item label="Company" name="company">
            <Select
              options={[
                { label: 'Enggis Group', value: 'Enggis Group' },
                { label: 'Mantix Digital', value: 'Mantix Digital' },
                { label: 'Nexsys Automations', value: 'Nexsys Automations' },
                { label: 'Stability', value: 'Stability' },
              ]}
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* Floating User Details Drawer */}
      <FloatingDrawer
        title="User details"
        open={Boolean(viewingUser)}
        onClose={() => setViewingUser(null)}
        size={400}
      >
        {viewingUser && (
          <div className={styles.infoBox}>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Name</span>
              <span className={styles.infoValue}>{viewingUser.name}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Email</span>
              <span className={styles.infoValue}>{viewingUser.email}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Department</span>
              <span className={styles.infoValue}>{viewingUser.department}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Role</span>
              <span className={styles.infoValue}>{viewingUser.role}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Company</span>
              <span className={styles.infoValue}>{viewingUser.company}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Last active</span>
              <span className={styles.infoValue}>{viewingUser.lastActive}</span>
            </div>
          </div>
        )}
      </FloatingDrawer>
    </div>
  );
};

export default UsersPage;
