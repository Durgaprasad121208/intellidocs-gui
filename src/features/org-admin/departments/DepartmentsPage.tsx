'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  Col,
  Dropdown,
  Input,
  Popconfirm,
  Row,
  Select,
  Spin,
  Tag,
  Tooltip,
} from 'antd';
import type { MenuProps } from 'antd';
import {
  Building2,
  Cpu,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { CustomButton, EmptyState } from '@/components/ui';
import {
  companyService,
  departmentService,
  userService,
  type CompanyResponse,
  type UserResponse,
} from '@/lib/api';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { notify } from '@/lib/utils/notification';
import type { DepartmentFormValues, DepartmentItem } from './types';
import { NewDepartmentDrawer } from './components/NewDepartmentDrawer';
import styles from './DepartmentsPage.module.css';

const ACCENT_PALETTE = [
  '#3f6b2a',
  '#b45309',
  '#7c3aed',
  '#0f766e',
  '#1d4ed8',
  '#b91c1c',
];

export const DepartmentsPage: React.FC = () => {
  const { isAdmin, can } = usePermissions();
  const canCreateDept = isAdmin || can('users', 'create');
  const canEditDept = isAdmin || can('users', 'edit');
  const canDeleteDept = isAdmin || can('users', 'delete');

  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [companies, setCompanies] = useState<CompanyResponse[]>([]);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] =
    useState<DepartmentItem | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [deptRes, compRes, usersRes] = await Promise.all([
        departmentService.getAll(),
        companyService.getAll(),
        userService.getAll().catch(() => ({ data: [] as UserResponse[] })),
      ]);
      setDepartments(Array.isArray(deptRes?.data) ? deptRes.data : []);
      setCompanies(Array.isArray(compRes?.data) ? compRes.data : []);
      setUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load departments'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      departmentService.getAll(),
      companyService.getAll(),
      userService.getAll().catch(() => ({ data: [] as UserResponse[] })),
    ])
      .then(([deptRes, compRes, usersRes]) => {
        if (!active) return;
        setDepartments(Array.isArray(deptRes?.data) ? deptRes.data : []);
        setCompanies(Array.isArray(compRes?.data) ? compRes.data : []);
        setUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load departments'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return departments.filter((dept) => {
      if (
        companyFilter !== 'All' &&
        dept.companyResponse?.id !== companyFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        dept.departmentName.toLowerCase().includes(q) ||
        dept.code.toLowerCase().includes(q) ||
        (dept.description ?? '').toLowerCase().includes(q) ||
        (dept.companyResponse?.name ?? '').toLowerCase().includes(q)
      );
    });
  }, [departments, companyFilter, searchQuery]);

  const handleSaveDepartment = async (
    values: DepartmentFormValues,
    editingId?: string
  ) => {
    setSubmitting(true);
    try {
      if (editingId) {
        const res = await departmentService.update(editingId, values);
        if (res?.data) {
          setDepartments((prev) =>
            prev.map((d) => (d.id === editingId ? res.data : d))
          );
        } else {
          await loadData();
        }
        notify.success(`Department "${values.departmentName}" updated.`);
      } else {
        const res = await departmentService.create(values);
        if (res?.data) {
          setDepartments((prev) => [res.data, ...prev]);
        } else {
          await loadData();
        }
        notify.success(
          `Department "${values.departmentName}" (${values.code}) created.`
        );
      }
      setDrawerOpen(false);
      setEditingDepartment(null);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to save department'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDepartment = async (dept: DepartmentItem) => {
    try {
      await departmentService.remove(dept.id);
      setDepartments((prev) => prev.filter((d) => d.id !== dept.id));
      notify.success(`Removed ${dept.departmentName}.`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to remove department'
      );
    }
  };

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Departments</h1>
          <p className={styles.pageSubtitle}>
            Departments own projects, onboard documents and hand work to each other.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<RefreshCw size={15} strokeWidth={1.8} />}
            loading={loading}
            onClick={() => void loadData()}
          >
            Refresh
          </CustomButton>
          {canCreateDept && (
            <CustomButton
              variant="primary"
              icon={<Plus size={15} strokeWidth={1.8} />}
              onClick={() => {
                setEditingDepartment(null);
                setDrawerOpen(true);
              }}
            >
              New department
            </CustomButton>
          )}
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
          onChange={(e) => setSearchQuery(e.target.value)}
          prefix={<Search size={14} strokeWidth={1.8} />}
          placeholder="Search by department name, code, or company..."
          style={{ maxWidth: 340 }}
        />

        <Select
          size="middle"
          value={companyFilter}
          onChange={setCompanyFilter}
          prefix={<Building2 size={14} strokeWidth={1.8} />}
          style={{ minWidth: 220 }}
          options={[
            { label: 'All companies', value: 'All' },
            ...companies.map((c) => ({ label: c.name, value: c.id })),
          ]}
        />
      </div>

      {/* Department Cards Grid */}
      <Spin spinning={loading}>
        {filteredDepartments.length === 0 && !loading ? (
          <Card className={styles.card}>
            <EmptyState
              icon={<Building2 size={20} strokeWidth={1.8} />}
              title="No departments found"
              description="Create a department to organize projects, documents, and handovers."
              action={
                <CustomButton
                  size="small"
                  variant="primary"
                  icon={<Plus size={14} />}
                  onClick={() => {
                    setEditingDepartment(null);
                    setDrawerOpen(true);
                  }}
                >
                  New department
                </CustomButton>
              }
            />
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {filteredDepartments.map((dept, index) => {
              const accentColor =
                ACCENT_PALETTE[index % ACCENT_PALETTE.length];
              const menuItems: MenuProps['items'] = [
                {
                  key: 'edit',
                  icon: <Pencil size={14} strokeWidth={1.8} />,
                  label: 'Edit department',
                  onClick: () => {
                    setEditingDepartment(dept);
                    setDrawerOpen(true);
                  },
                },
              ];

              return (
                <Col key={dept.id} xs={24} md={12} xl={8}>
                  <Card
                    className={styles.card}
                    style={{ borderTop: `3px solid ${accentColor}` }}
                    styles={{ body: { padding: '16px 18px' } }}
                  >
                    <div className={styles.cardTop}>
                      <span
                        className={styles.iconBox}
                        style={{
                          backgroundColor: `${accentColor}1f`,
                          color: accentColor,
                        }}
                      >
                        <Cpu size={16} strokeWidth={1.8} />
                      </span>

                      <div className={styles.cardTopRight}>
                        <Tag className={styles.codeTag}>{dept.code}</Tag>
                        {canEditDept && (
                          <Tooltip title="Edit department">
                            <CustomButton
                              size="small"
                              variant="ghost"
                              aria-label={`Edit ${dept.departmentName}`}
                              icon={<Pencil size={14} strokeWidth={1.8} />}
                              onClick={() => {
                                setEditingDepartment(dept);
                                setDrawerOpen(true);
                              }}
                            />
                          </Tooltip>
                        )}
                        {canDeleteDept && (
                          <Popconfirm
                            title="Remove department"
                            description={`Delete ${dept.departmentName}?`}
                            okText="Delete"
                            cancelText="Cancel"
                            okButtonProps={{ danger: true }}
                            onConfirm={() => void handleDeleteDepartment(dept)}
                          >
                            <Tooltip title="Remove department">
                              <CustomButton
                                size="small"
                                variant="ghost"
                                aria-label={`Delete ${dept.departmentName}`}
                                icon={<Trash2 size={14} strokeWidth={1.8} />}
                              />
                            </Tooltip>
                          </Popconfirm>
                        )}
                        {canEditDept && (
                          <Dropdown
                            menu={{ items: menuItems }}
                            trigger={['click']}
                            placement="bottomRight"
                          >
                            <CustomButton
                              size="small"
                              variant="ghost"
                              aria-label={`Actions for ${dept.departmentName}`}
                              icon={<MoreHorizontal size={15} strokeWidth={1.8} />}
                            />
                          </Dropdown>
                        )}
                      </div>
                    </div>

                    <div className={styles.deptName}>{dept.departmentName}</div>
                    <div className={styles.deptManager}>
                      {dept.companyResponse?.name
                        ? `Company · ${dept.companyResponse.name}`
                        : 'No company assigned'}
                    </div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        marginTop: 6,
                        fontSize: 'var(--font-size-xs)',
                        color: dept.departmentHeadName
                          ? 'var(--color-primary)'
                          : 'var(--text-muted)',
                        fontWeight: dept.departmentHeadName ? 500 : 400,
                      }}
                    >
                      <UserCheck size={13} strokeWidth={1.8} />
                      <span>
                        {dept.departmentHeadName
                          ? `Department Head: ${dept.departmentHeadName}`
                          : 'No department head assigned'}
                      </span>
                    </div>

                    <div
                      style={{
                        fontSize: 'var(--font-size-sm)',
                        color: 'var(--text-secondary)',
                        marginTop: 8,
                        minHeight: 36,
                      }}
                    >
                      {dept.description || 'No description provided.'}
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </Spin>

      {/* Floating New / Edit Department Drawer */}
      <NewDepartmentDrawer
        open={drawerOpen}
        editingDepartment={editingDepartment}
        companies={companies}
        users={users}
        submitting={submitting}
        onClose={() => {
          setDrawerOpen(false);
          setEditingDepartment(null);
        }}
        onSave={handleSaveDepartment}
      />
    </div>
  );
};

export default DepartmentsPage;
