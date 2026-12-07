'use client';

import React, { useMemo, useState } from 'react';
import { Card, Checkbox, Form, Input, Select, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Archive,
  ArrowLeftRight,
  Check,
  FileText,
  FolderKanban,
  GitCompare,
  History,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_ROLES } from './data/rolesData';
import type {
  ModulePermissionRow,
  NewRoleFormValues,
  PermissionAction,
  RoleDefinition,
} from './types';
import styles from './RolesPage.module.css';

const MODULE_ICONS: Record<ModulePermissionRow['iconName'], React.ReactNode> = {
  projects: <FolderKanban size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
  documents: <FileText size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
  ai: <Sparkles size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
  handoffs: <ArrowLeftRight size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
  transmittals: <Send size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
  vault: <Archive size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
  users: <Users size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
  audit: <History size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
};

export const RolesPage: React.FC = () => {
  const [roles, setRoles] = useState<RoleDefinition[]>(INITIAL_ROLES);
  const [savedRoles, setSavedRoles] = useState<RoleDefinition[]>(INITIAL_ROLES);
  const [selectedKey, setSelectedKey] = useState<string>('dept-manager');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form] = Form.useForm<NewRoleFormValues>();

  const activeRole = useMemo(
    () => roles.find((r) => r.key === selectedKey) ?? roles[0],
    [roles, selectedKey]
  );

  const handleTogglePermission = (
    moduleKey: string,
    action: PermissionAction,
    checked: boolean
  ) => {
    setRoles((prev) =>
      prev.map((role) =>
        role.key === activeRole.key
          ? {
              ...role,
              permissions: role.permissions.map((perm) =>
                perm.key === moduleKey ? { ...perm, [action]: checked } : perm
              ),
            }
          : role
      )
    );
  };

  const handleSaveChanges = () => {
    setSavedRoles(roles);
    notify.success(`Permissions saved for ${activeRole.name}.`);
  };

  const handleDiscard = () => {
    setRoles(savedRoles);
    notify.info('Reverted unsaved permission changes.');
  };

  const handleCreateRole = (values: NewRoleFormValues) => {
    const baseRole =
      roles.find((r) => r.key === values.cloneFromRoleKey) ?? roles[2];
    const newRole: RoleDefinition = {
      key: `custom-${Date.now()}`,
      name: values.name.trim(),
      description: values.description.trim(),
      isSystem: false,
      usersCount: 0,
      permissions: baseRole.permissions.map((p) => ({ ...p })),
    };

    setRoles((prev) => [...prev, newRole]);
    setSavedRoles((prev) => [...prev, newRole]);
    setSelectedKey(newRole.key);
    form.resetFields();
    setDrawerOpen(false);
    notify.success(`Custom role "${newRole.name}" created.`);
  };

  const columns: ColumnsType<ModulePermissionRow> = [
    {
      title: 'Module',
      dataIndex: 'module',
      key: 'module',
      render: (name: string, record) => (
        <div className={styles.moduleCell}>
          {MODULE_ICONS[record.iconName]}
          <span>{name}</span>
        </div>
      ),
    },
    ...(['view', 'create', 'edit', 'delete', 'approve'] as PermissionAction[]).map(
      (action) => ({
        title: action.charAt(0).toUpperCase() + action.slice(1),
        dataIndex: action,
        key: action,
        align: 'center' as const,
        width: 85,
        render: (checked: boolean, record: ModulePermissionRow) => (
          <Checkbox
            checked={checked}
            onChange={(e) =>
              handleTogglePermission(record.key, action, e.target.checked)
            }
          />
        ),
      })
    ),
  ];

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Roles &amp; permissions</h1>
          <p className={styles.pageSubtitle}>
            Fine-grained access by module. Every change is written to the audit log.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<GitCompare size={15} strokeWidth={1.8} />}
            onClick={() => notify.info('Role comparison view ready.')}
          >
            Compare roles
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Plus size={15} strokeWidth={1.8} />}
            onClick={() => setDrawerOpen(true)}
          >
            New role
          </CustomButton>
        </div>
      </div>

      {/* Split Layout */}
      <div className={styles.splitGrid}>
        {/* Left: Roles List */}
        <Card className={styles.card} styles={{ body: { padding: '16px' } }}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Roles</h2>
          </div>

          <div className={styles.roleList}>
            {roles.map((role) => {
              const active = role.key === activeRole.key;
              return (
                <button
                  key={role.key}
                  type="button"
                  onClick={() => setSelectedKey(role.key)}
                  className={`${styles.roleItem} ${
                    active ? styles.roleItemActive : ''
                  }`}
                >
                  <div className={styles.roleItemLeft}>
                    <span className={styles.roleIcon}>
                      <ShieldCheck size={16} strokeWidth={1.8} />
                    </span>
                    <div>
                      <div className={styles.roleNameRow}>
                        <span className={styles.roleName}>{role.name}</span>
                        {role.isSystem && (
                          <Tag className={styles.systemTag}>System</Tag>
                        )}
                      </div>
                      <div className={styles.roleDesc}>{role.description}</div>
                    </div>
                  </div>
                  <span className={styles.roleCount}>{role.usersCount}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={styles.createCustomBtn}
            onClick={() => setDrawerOpen(true)}
          >
            <Plus size={15} strokeWidth={1.8} />
            Create custom role
          </button>
        </Card>

        {/* Right: Permissions Matrix */}
        <Card className={styles.card} styles={{ body: { padding: '16px 18px' } }}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>
              {activeRole.name} · module permissions
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CustomButton variant="ghost" onClick={handleDiscard}>
                Discard
              </CustomButton>
              <CustomButton
                variant="primary"
                icon={<Check size={15} strokeWidth={2} />}
                onClick={handleSaveChanges}
              >
                Save changes
              </CustomButton>
            </div>
          </div>

          <Table<ModulePermissionRow>
            columns={columns}
            dataSource={activeRole.permissions}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
            className={styles.permTable}
          />
        </Card>
      </div>

      {/* Floating Create Role Drawer */}
      <FloatingDrawer
        title="New custom role"
        open={drawerOpen}
        onClose={() => {
          form.resetFields();
          setDrawerOpen(false);
        }}
        size={420}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => {
                form.resetFields();
                setDrawerOpen(false);
              }}
            >
              Cancel
            </CustomButton>
            <CustomButton variant="primary" onClick={() => form.submit()}>
              Create role
            </CustomButton>
          </div>
        }
      >
        <Form<NewRoleFormValues>
          form={form}
          layout="vertical"
          onFinish={handleCreateRole}
          initialValues={{ cloneFromRoleKey: 'engineer' }}
        >
          <Form.Item
            label="Role name"
            name="name"
            rules={[{ required: true, message: 'Enter role name' }]}
          >
            <Input placeholder="e.g. Lead QA Reviewer" />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[{ required: true, message: 'Enter short description' }]}
          >
            <Input.TextArea rows={3} placeholder="Describe what this role can do..." />
          </Form.Item>

          <Form.Item label="Copy initial permissions from" name="cloneFromRoleKey">
            <Select
              options={roles.map((r) => ({ label: r.name, value: r.key }))}
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>
    </div>
  );
};

export default RolesPage;
