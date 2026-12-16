'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  Checkbox,
  Form,
  Input,
  Pagination,
  Popconfirm,
  Select,
  Spin,
  Table,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ArrowLeftRight,
  Building2,
  Check,
  FileText,
  FolderKanban,
  GitCompare,
  History,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { CustomButton, EmptyState, FloatingDrawer } from '@/components/ui';
import { companyService, roleService, type CompanyResponse } from '@/lib/api';
import { notify } from '@/lib/utils/notification';
import type {
  ModulePermissionRow,
  PermissionAction,
  RoleFormValues,
  RoleItem,
} from './types';
import styles from './RolesPage.module.css';

const MODULE_ICONS: Record<ModulePermissionRow['iconName'], React.ReactNode> = {
  projects: (
    <FolderKanban size={15} strokeWidth={1.8} color="var(--text-secondary)" />
  ),
  documents: (
    <FileText size={15} strokeWidth={1.8} color="var(--text-secondary)" />
  ),
  ai: <Sparkles size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
  handoffs: (
    <ArrowLeftRight size={15} strokeWidth={1.8} color="var(--text-secondary)" />
  ),
  users: <Users size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
  audit: <History size={15} strokeWidth={1.8} color="var(--text-secondary)" />,
};

const DEFAULT_MODULE_PERMISSIONS: ModulePermissionRow[] = [
  {
    key: 'projects',
    module: 'Projects',
    iconName: 'projects',
    view: true,
    create: true,
    edit: true,
    delete: false,
    approve: true,
  },
  {
    key: 'documents',
    module: 'Documents',
    iconName: 'documents',
    view: true,
    create: true,
    edit: true,
    delete: false,
    approve: true,
  },
  {
    key: 'ai',
    module: 'AI Doc Studio',
    iconName: 'ai',
    view: true,
    create: true,
    edit: true,
    delete: false,
    approve: false,
  },
  {
    key: 'handoffs',
    module: 'Handoffs',
    iconName: 'handoffs',
    view: true,
    create: true,
    edit: false,
    delete: false,
    approve: true,
  },
  {
    key: 'users',
    module: 'Users & Roles',
    iconName: 'users',
    view: true,
    create: false,
    edit: false,
    delete: false,
    approve: false,
  },
  {
    key: 'audit',
    module: 'Audit Log',
    iconName: 'audit',
    view: true,
    create: false,
    edit: false,
    delete: false,
    approve: false,
  },
];

function cloneDefaultPermissions(): ModulePermissionRow[] {
  return DEFAULT_MODULE_PERMISSIONS.map((row) => ({ ...row }));
}

export const RolesPage: React.FC = () => {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [companies, setCompanies] = useState<CompanyResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [permissionsByRole, setPermissionsByRole] = useState<
    Record<string, ModulePermissionRow[]>
  >({});
  const [savedPermissionsByRole, setSavedPermissionsByRole] = useState<
    Record<string, ModulePermissionRow[]>
  >({});

  const [searchQuery, setSearchQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleItem | null>(null);
  const [form] = Form.useForm<RoleFormValues>();

  const activeRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? roles[0] ?? null,
    [roles, selectedRoleId]
  );

  const activePermissions = useMemo(() => {
    if (!activeRole) return DEFAULT_MODULE_PERMISSIONS;
    return permissionsByRole[activeRole.id] ?? DEFAULT_MODULE_PERMISSIONS;
  }, [activeRole, permissionsByRole]);

  const syncRolePermissions = useCallback((list: RoleItem[]) => {
    setPermissionsByRole((prev) => {
      const next = { ...prev };
      list.forEach((role) => {
        if (!next[role.id]) {
          next[role.id] =
            Array.isArray(role.permissions) && role.permissions.length > 0
              ? role.permissions.map((p) => ({ ...p }))
              : cloneDefaultPermissions();
        }
      });
      return next;
    });
    setSavedPermissionsByRole((prev) => {
      const next = { ...prev };
      list.forEach((role) => {
        if (!next[role.id]) {
          next[role.id] =
            Array.isArray(role.permissions) && role.permissions.length > 0
              ? role.permissions.map((p) => ({ ...p }))
              : cloneDefaultPermissions();
        }
      });
      return next;
    });
  }, []);

  const fetchRoles = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage - 1,
        size: pageSize,
        search: searchQuery.trim() || undefined,
      };
      const res =
        companyFilter !== 'All'
          ? await roleService.getByCompany(companyFilter, params)
          : await roleService.getAll(params);
      const pageData = res?.data;
      const list = Array.isArray(pageData?.content) ? pageData.content : [];
      setRoles(list);
      syncRolePermissions(list);
      setTotalElements(pageData?.totalElements ?? 0);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Failed to load roles');
    } finally {
      setLoading(false);
    }
  }, [companyFilter, currentPage, pageSize, searchQuery, syncRolePermissions]);

  useEffect(() => {
    let active = true;
    companyService
      .getAll()
      .then((res) => {
        if (!active) return;
        setCompanies(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        // Non-blocking for initial roles load
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const params = {
      page: currentPage - 1,
      size: pageSize,
      search: searchQuery.trim() || undefined,
    };

    const request =
      companyFilter !== 'All'
        ? roleService.getByCompany(companyFilter, params)
        : roleService.getAll(params);

    request
      .then((res) => {
        if (!active) return;
        const pageData = res?.data;
        const list = Array.isArray(pageData?.content) ? pageData.content : [];
        setRoles(list);
        syncRolePermissions(list);
        setTotalElements(pageData?.totalElements ?? 0);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(err instanceof Error ? err.message : 'Failed to load roles');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [companyFilter, currentPage, pageSize, searchQuery, syncRolePermissions]);

  const handleTogglePermission = (
    moduleKey: string,
    action: PermissionAction,
    checked: boolean
  ) => {
    if (!activeRole) return;
    setPermissionsByRole((prev) => {
      const current = prev[activeRole.id] ?? cloneDefaultPermissions();
      return {
        ...prev,
        [activeRole.id]: current.map((row) =>
          row.key === moduleKey ? { ...row, [action]: checked } : row
        ),
      };
    });
  };

  const handleSavePermissions = async () => {
    if (!activeRole) return;
    const toSave = (
      permissionsByRole[activeRole.id] ?? cloneDefaultPermissions()
    ).map((row) => ({ ...row }));
    setSubmitting(true);
    try {
      await roleService.updatePermissions(activeRole.id, toSave);
      setSavedPermissionsByRole((prev) => ({
        ...prev,
        [activeRole.id]: toSave,
      }));
      notify.success(`Permissions saved for ${activeRole.name}.`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to save permissions'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDiscardPermissions = () => {
    if (!activeRole) return;
    setPermissionsByRole((prev) => ({
      ...prev,
      [activeRole.id]: (
        savedPermissionsByRole[activeRole.id] ?? cloneDefaultPermissions()
      ).map((row) => ({ ...row })),
    }));
    notify.info('Reverted unsaved permission changes.');
  };

  const handleOpenCreate = () => {
    setEditingRole(null);
    form.resetFields();
    if (companies.length > 0) {
      form.setFieldValue('companyId', companies[0].id);
    }
    setDrawerOpen(true);
  };

  const handleOpenEdit = (role: RoleItem) => {
    setEditingRole(role);
    form.setFieldsValue({
      name: role.name,
      companyId: role.companyId,
    });
    setDrawerOpen(true);
  };

  const handleSaveRole = async (values: RoleFormValues) => {
    setSubmitting(true);
    try {
      const payload: RoleFormValues = {
        name: values.name.trim(),
        companyId: values.companyId,
      };
      if (editingRole) {
        await roleService.update(editingRole.id, payload);
        notify.success(`Role "${payload.name}" updated.`);
      } else {
        const res = await roleService.create(payload);
        if (res?.data?.id) {
          setSelectedRoleId(res.data.id);
        }
        notify.success(`Role "${payload.name}" created.`);
      }
      setDrawerOpen(false);
      setEditingRole(null);
      form.resetFields();
      await fetchRoles();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Failed to save role');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRole = async (role: RoleItem) => {
    try {
      await roleService.remove(role.id);
      if (selectedRoleId === role.id) {
        setSelectedRoleId(null);
      }
      notify.success(`Role "${role.name}" deleted.`);
      await fetchRoles();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Failed to delete role');
    }
  };

  const permissionColumns: ColumnsType<ModulePermissionRow> = [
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
    ...(
      ['view', 'create', 'edit', 'delete', 'approve'] as PermissionAction[]
    ).map((action) => ({
      title: action.charAt(0).toUpperCase() + action.slice(1),
      dataIndex: action,
      key: action,
      align: 'center' as const,
      width: 85,
      render: (checked: boolean, record: ModulePermissionRow) => (
        <Checkbox
          checked={checked}
          disabled={!activeRole}
          onChange={(e) =>
            handleTogglePermission(record.key, action, e.target.checked)
          }
        />
      ),
    })),
  ];

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Roles &amp; permissions</h1>
          <p className={styles.pageSubtitle}>
            Manage roles from the backend and configure module permissions.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<RefreshCw size={15} strokeWidth={1.8} />}
            loading={loading}
            onClick={() => void fetchRoles()}
          >
            Refresh
          </CustomButton>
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
            onClick={handleOpenCreate}
          >
            New role
          </CustomButton>
        </div>
      </div>

      {/* Filters */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Input
          allowClear
          size="middle"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          prefix={<Search size={14} strokeWidth={1.8} />}
          placeholder="Search roles..."
          style={{ maxWidth: 320 }}
        />

        <Select
          size="middle"
          value={companyFilter}
          onChange={(value) => {
            setCompanyFilter(value);
            setCurrentPage(1);
          }}
          prefix={<Building2 size={14} strokeWidth={1.8} />}
          style={{ minWidth: 220 }}
          options={[
            { label: 'All companies', value: 'All' },
            ...companies.map((c) => ({ label: c.name, value: c.id })),
          ]}
        />
      </div>

      {/* Split Layout */}
      <div className={styles.splitGrid}>
        {/* Left: Live Roles List */}
        <Card
          className={`${styles.card} ${styles.rolesCard}`}
          styles={{
            body: {
              padding: '16px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            },
          }}
        >
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Roles</h2>
          </div>

          <div className={styles.rolesListWrap}>
            <Spin spinning={loading}>
              {roles.length === 0 && !loading ? (
                <EmptyState
                  compact
                  icon={<ShieldCheck size={18} strokeWidth={1.8} />}
                  title="No roles found"
                  description="Create a role to configure permissions."
                />
              ) : (
                <div className={styles.roleList}>
                  {roles.map((role) => {
                    const active = activeRole?.id === role.id;

                    return (
                      <div
                        key={role.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedRoleId(role.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedRoleId(role.id);
                          }
                        }}
                        className={`${styles.roleItem} ${
                          active ? styles.roleItemActive : ''
                        }`}
                      >
                        <div className={styles.roleItemLeft}>
                          <span className={styles.roleIcon}>
                            <ShieldCheck size={16} strokeWidth={1.8} />
                          </span>
                          <span className={styles.roleName}>{role.name}</span>
                        </div>

                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 2,
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Tooltip title="Edit role">
                            <CustomButton
                              size="small"
                              variant="ghost"
                              aria-label={`Edit ${role.name}`}
                              icon={<Pencil size={13} strokeWidth={1.8} />}
                              onClick={() => handleOpenEdit(role)}
                            />
                          </Tooltip>
                          <Popconfirm
                            title="Delete role"
                            description={`Delete ${role.name}?`}
                            okText="Delete"
                            cancelText="Cancel"
                            okButtonProps={{ danger: true }}
                            onConfirm={() => void handleDeleteRole(role)}
                          >
                            <Tooltip title="Delete role">
                              <CustomButton
                                size="small"
                                variant="ghost"
                                aria-label={`Delete ${role.name}`}
                                icon={<Trash2 size={13} strokeWidth={1.8} />}
                              />
                            </Tooltip>
                          </Popconfirm>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Spin>
          </div>

          <div className={styles.rolesCardFooter}>
            <div className={styles.rolesPagination}>
              <Pagination
                size="small"
                simple
                current={currentPage}
                pageSize={pageSize}
                total={totalElements}
                onChange={(page, nextSize) => {
                  setCurrentPage(page);
                  setPageSize(nextSize);
                }}
              />
            </div>
          </div>
        </Card>

        {/* Right: Static Permissions Matrix */}
        <Card className={styles.card} styles={{ body: { padding: '16px 18px' } }}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>
              {activeRole
                ? `${activeRole.name} · module permissions`
                : 'Module permissions'}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CustomButton
                variant="ghost"
                disabled={!activeRole}
                onClick={handleDiscardPermissions}
              >
                Discard
              </CustomButton>
              <CustomButton
                variant="primary"
                icon={<Check size={15} strokeWidth={2} />}
                disabled={!activeRole}
                onClick={handleSavePermissions}
              >
                Save changes
              </CustomButton>
            </div>
          </div>

          <Table<ModulePermissionRow>
            columns={permissionColumns}
            dataSource={activePermissions}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
            className={styles.permTable}
          />
        </Card>
      </div>

      {/* Floating Create / Edit Role Drawer */}
      <FloatingDrawer
        title={editingRole ? 'Edit role' : 'New role'}
        open={drawerOpen}
        onClose={() => {
          form.resetFields();
          setEditingRole(null);
          setDrawerOpen(false);
        }}
        size={420}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              disabled={submitting}
              onClick={() => {
                form.resetFields();
                setEditingRole(null);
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
              {editingRole ? 'Save changes' : 'Create role'}
            </CustomButton>
          </div>
        }
      >
        <Form<RoleFormValues>
          form={form}
          layout="vertical"
          onFinish={(values) => void handleSaveRole(values)}
        >
          <Form.Item
            label="Role name"
            name="name"
            rules={[{ required: true, message: 'Enter role name' }]}
          >
            <Input placeholder="e.g. Lead QA Reviewer" />
          </Form.Item>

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
        </Form>
      </FloatingDrawer>
    </div>
  );
};

export default RolesPage;
