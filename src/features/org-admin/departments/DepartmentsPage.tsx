'use client';

import React, { useState } from 'react';
import { Avatar, Card, Col, Dropdown, Row, Tag, Tooltip } from 'antd';
import type { MenuProps } from 'antd';
import {
  Briefcase,
  Code2,
  Cpu,
  FlaskConical,
  ListOrdered,
  MoreHorizontal,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Zap,
} from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_DEPARTMENTS } from './data/departmentsData';
import type { DepartmentItem, NewDepartmentFormValues } from './types';
import { NewDepartmentDrawer } from './components/NewDepartmentDrawer';
import styles from './DepartmentsPage.module.css';

const DEPT_ICONS: Record<DepartmentItem['iconName'], React.ReactNode> = {
  flask: <FlaskConical size={16} strokeWidth={1.8} />,
  zap: <Zap size={16} strokeWidth={1.8} />,
  cpu: <Cpu size={16} strokeWidth={1.8} />,
  code: <Code2 size={16} strokeWidth={1.8} />,
  shield: <ShieldCheck size={16} strokeWidth={1.8} />,
  briefcase: <Briefcase size={16} strokeWidth={1.8} />,
};

export const DepartmentsPage: React.FC = () => {
  const [departments, setDepartments] = useState<DepartmentItem[]>(
    INITIAL_DEPARTMENTS
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] =
    useState<DepartmentItem | null>(null);

  const handleSaveDepartment = (
    values: NewDepartmentFormValues,
    editingKey?: string
  ) => {
    const code = values.code.trim().toUpperCase();

    if (editingKey) {
      setDepartments((prev) =>
        prev.map((dept) =>
          dept.key === editingKey
            ? {
                ...dept,
                name: values.name.trim(),
                code,
                company: values.company,
                managerName: values.managerName,
                color: values.color,
                iconBg: `${values.color}1f`,
                canSendTo: values.canSendTo ?? [],
                useAiDocStudio: values.useAiDocStudio,
              }
            : dept
        )
      );
      notify.success(`Department "${values.name.trim()}" updated.`);
      return;
    }

    const managerInitials = values.managerName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    const newDept: DepartmentItem = {
      key: String(Date.now()),
      name: values.name.trim(),
      code,
      managerName: values.managerName,
      company: values.company,
      color: values.color,
      iconBg: `${values.color}1f`,
      iconName: 'cpu',
      membersCount: 1,
      projectsCount: 0,
      documentsCount: 0,
      storageGb: 0,
      memberAvatars: [{ initials: managerInitials || 'MG', color: values.color }],
      canSendTo: values.canSendTo ?? [],
      useAiDocStudio: values.useAiDocStudio,
    };

    setDepartments((prev) => [...prev, newDept]);
    notify.success(`Department "${newDept.name}" (${newDept.code}) created.`);
  };

  const handleDeleteDepartment = (dept: DepartmentItem) => {
    setDepartments((prev) => prev.filter((d) => d.key !== dept.key));
    notify.info(`Removed ${dept.name}.`);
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
            icon={<ListOrdered size={15} strokeWidth={1.8} />}
            onClick={() => notify.info('Reorder mode is ready.')}
          >
            Reorder
          </CustomButton>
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
        </div>
      </div>

      {/* Department Cards Grid */}
      <Row gutter={[16, 16]}>
        {departments.map((dept) => {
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
            {
              key: 'delete',
              icon: <Trash2 size={14} strokeWidth={1.8} />,
              label: 'Remove department',
              danger: true,
              onClick: () => handleDeleteDepartment(dept),
            },
          ];

          return (
            <Col key={dept.key} xs={24} md={12} xl={8}>
              <Card
                className={styles.card}
                style={{ borderTop: `3px solid ${dept.color}` }}
                styles={{ body: { padding: '16px 18px' } }}
              >
                <div className={styles.cardTop}>
                  <span
                    className={styles.iconBox}
                    style={{ backgroundColor: dept.iconBg, color: dept.color }}
                  >
                    {DEPT_ICONS[dept.iconName]}
                  </span>

                  <div className={styles.cardTopRight}>
                    <Tag className={styles.codeTag}>{dept.code}</Tag>
                    <Tooltip title="Edit department">
                      <CustomButton
                        size="small"
                        variant="ghost"
                        aria-label={`Edit ${dept.name}`}
                        icon={<Pencil size={14} strokeWidth={1.8} />}
                        onClick={() => {
                          setEditingDepartment(dept);
                          setDrawerOpen(true);
                        }}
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
                        aria-label={`Actions for ${dept.name}`}
                        icon={<MoreHorizontal size={15} strokeWidth={1.8} />}
                      />
                    </Dropdown>
                  </div>
                </div>

                <div className={styles.deptName}>{dept.name}</div>
                <div className={styles.deptManager}>
                  Manager · {dept.managerName}
                </div>

                <div className={styles.statsGrid}>
                  <div className={styles.statBox}>
                    <div className={styles.statLabel}>Members</div>
                    <div className={styles.statValue}>{dept.membersCount}</div>
                  </div>
                  <div className={styles.statBox}>
                    <div className={styles.statLabel}>Projects</div>
                    <div className={styles.statValue}>{dept.projectsCount}</div>
                  </div>
                  <div className={styles.statBox}>
                    <div className={styles.statLabel}>Documents</div>
                    <div className={styles.statValue}>{dept.documentsCount}</div>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <Avatar.Group
                    size={24}
                    max={{
                      count: 4,
                      style: {
                        backgroundColor: 'var(--bg-tag)',
                        color: 'var(--text-secondary)',
                        fontSize: 10,
                      },
                    }}
                  >
                    {dept.memberAvatars.map((m, idx) => (
                      <Avatar
                        key={`${dept.key}-${m.initials}-${idx}`}
                        style={{ backgroundColor: m.color, fontSize: 10 }}
                      >
                        {m.initials}
                      </Avatar>
                    ))}
                  </Avatar.Group>

                  <span className={styles.storageText}>
                    {dept.storageGb} GB stored
                  </span>
                </div>
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* Floating New / Edit Department Drawer */}
      <NewDepartmentDrawer
        open={drawerOpen}
        editingDepartment={editingDepartment}
        availableCodes={departments.map((d) => d.code)}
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
