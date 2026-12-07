'use client';

import React, { useMemo, useState } from 'react';
import {
  Dropdown,
  Pagination,
  Progress,
  Segmented,
  Select,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Building2,
  Eye,
  MoreHorizontal,
  Plus,
  Power,
  Upload,
} from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_COMPANIES } from './data/companiesData';
import type {
  CompanyItem,
  CompanyModules,
  CompanyStatus,
  NewCompanyFormValues,
} from './types';
import { NewCompanyDrawer } from './components/NewCompanyDrawer';
import styles from './CompaniesPage.module.css';

type StatusFilter = 'All' | CompanyStatus;

export const CompaniesPage: React.FC = () => {
  const [companies, setCompanies] = useState<CompanyItem[]>(INITIAL_COMPANIES);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [orgFilter, setOrgFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [viewingKey, setViewingKey] = useState<string | null>(null);

  const statusCounts = useMemo(() => {
    return {
      All: companies.length,
      Active: companies.filter((c) => c.status === 'Active').length,
      Onboarding: companies.filter((c) => c.status === 'Onboarding').length,
      Suspended: companies.filter((c) => c.status === 'Suspended').length,
    };
  }, [companies]);

  const organisationOptions = useMemo(
    () => Array.from(new Set(companies.map((c) => c.organisationName))),
    [companies]
  );

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      if (statusFilter !== 'All' && company.status !== statusFilter) {
        return false;
      }
      if (orgFilter !== 'All' && company.organisationName !== orgFilter) {
        return false;
      }
      return true;
    });
  }, [companies, statusFilter, orgFilter]);

  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCompanies.slice(start, start + pageSize);
  }, [filteredCompanies, currentPage, pageSize]);

  const viewingCompany = useMemo(
    () => companies.find((c) => c.key === viewingKey) ?? null,
    [companies, viewingKey]
  );

  const handleToggleModule = (
    companyKey: string,
    moduleKey: keyof CompanyModules,
    enabled: boolean
  ) => {
    setCompanies((prev) =>
      prev.map((company) =>
        company.key === companyKey
          ? {
              ...company,
              modules: { ...company.modules, [moduleKey]: enabled },
            }
          : company
      )
    );
  };

  const handleToggleStatus = (record: CompanyItem) => {
    const nextStatus: CompanyStatus =
      record.status === 'Suspended' ? 'Active' : 'Suspended';
    setCompanies((prev) =>
      prev.map((company) =>
        company.key === record.key
          ? { ...company, status: nextStatus }
          : company
      )
    );
    notify.success(`${record.name} is now ${nextStatus}.`);
  };

  const handleCreateCompany = (values: NewCompanyFormValues) => {
    const words = values.name.trim().split(/\s+/);
    const initials = words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    const newCompany: CompanyItem = {
      key: String(Date.now()),
      initials: initials || 'CO',
      name: values.name.trim(),
      code: values.code.trim().toUpperCase(),
      organisationName: values.organisationName,
      industry: values.industry,
      region: values.region,
      status: 'Onboarding',
      adminName: values.adminName.trim(),
      adminEmail: values.adminEmail.trim(),
      departmentsCount: 0,
      usersCount: 1,
      projectsCount: 0,
      storageUsedGb: 0,
      storageLimitGb: values.storageLimitGb,
      modules: {
        aiDocStudio: values.aiDocStudio,
        clientTransmittals: values.clientTransmittals,
        technicalVault: values.technicalVault,
      },
    };

    setCompanies((prev) => [newCompany, ...prev]);
    setCurrentPage(1);
    notify.success(
      `${newCompany.name} onboarded under ${newCompany.organisationName}.`
    );
  };

  const columns: ColumnsType<CompanyItem> = [
    {
      title: 'Company',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => (
        <div className={styles.companyCell}>
          <span className={styles.companyAvatar}>{record.initials}</span>
          <div>
            <div className={styles.companyName}>{record.name}</div>
            <div className={styles.companySub}>
              {record.code} · {record.region}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Organisation',
      dataIndex: 'organisationName',
      key: 'organisationName',
    },
    {
      title: 'Industry',
      dataIndex: 'industry',
      key: 'industry',
      render: (industry: string) => (
        <Tag className={styles.industryTag}>{industry}</Tag>
      ),
    },
    {
      title: 'Users',
      dataIndex: 'usersCount',
      key: 'usersCount',
      align: 'right',
    },
    {
      title: 'Projects',
      dataIndex: 'projectsCount',
      key: 'projectsCount',
      align: 'right',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: CompanyStatus) => (
        <Tag
          color={
            status === 'Active'
              ? 'success'
              : status === 'Onboarding'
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
            onClick: () => setViewingKey(record.key),
          },
          {
            key: 'toggle-status',
            icon: <Power size={14} strokeWidth={1.8} />,
            label:
              record.status === 'Suspended'
                ? 'Activate company'
                : 'Suspend company',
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
                aria-label={`View ${record.name} details`}
                icon={<Eye size={15} strokeWidth={1.8} />}
                onClick={() => setViewingKey(record.key)}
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

  const filterOptions: StatusFilter[] = [
    'All',
    'Active',
    'Onboarding',
    'Suspended',
  ];

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Companies</h1>
          <p className={styles.pageSubtitle}>
            Onboard and manage operating companies across tenant organisations.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<Upload size={15} strokeWidth={1.8} />}
          >
            Import
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Plus size={15} strokeWidth={1.8} />}
            onClick={() => setDrawerOpen(true)}
          >
            Onboard company
          </CustomButton>
        </div>
      </div>

      {/* Filters above the table */}
      <div className={styles.toolbar}>
        <div className={styles.segmentedScroll}>
          <Segmented<StatusFilter>
            size="middle"
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              setCurrentPage(1);
            }}
            options={filterOptions.map((status) => ({
              label: `${status} · ${statusCounts[status]}`,
              value: status,
            }))}
          />
        </div>

        <div className={styles.toolbarRight}>
          <Select
            size="middle"
            value={orgFilter}
            onChange={(value) => {
              setOrgFilter(value);
              setCurrentPage(1);
            }}
            prefix={<Building2 size={14} strokeWidth={1.8} />}
            className={styles.filterSelect}
            options={[
              { label: 'All organisations', value: 'All' },
              ...organisationOptions.map((org) => ({ label: org, value: org })),
            ]}
          />
        </div>
      </div>

      {/* Companies Table */}
      <div className={styles.tableCard}>
        <Table<CompanyItem>
          columns={columns}
          dataSource={paginatedCompanies}
          size="small"
          scroll={{ x: 'max-content' }}
          className={styles.companyTable}
          pagination={false}
        />
      </div>

      {/* Pagination below the table */}
      <div className={styles.paginationWrap}>
        <Pagination
          size="middle"
          current={currentPage}
          pageSize={pageSize}
          total={filteredCompanies.length}
          showSizeChanger
          responsive
          showTotal={(total, range) =>
            `Showing ${range[0]}-${range[1]} of ${total} companies`
          }
          onChange={(page, nextSize) => {
            setCurrentPage(page);
            setPageSize(nextSize);
          }}
        />
      </div>

      {/* Floating Onboard Company Drawer */}
      <NewCompanyDrawer
        open={drawerOpen}
        organisationOptions={organisationOptions}
        onClose={() => setDrawerOpen(false)}
        onCreate={handleCreateCompany}
      />

      {/* Floating Company Details Drawer */}
      <FloatingDrawer
        title="Company details"
        open={Boolean(viewingCompany)}
        onClose={() => setViewingKey(null)}
        size={420}
      >
        {viewingCompany && (
          <div>
            <div className={styles.detailsIdentity}>
              <span className={styles.detailsAvatar}>
                {viewingCompany.initials}
              </span>
              <div>
                <div className={styles.companyName}>{viewingCompany.name}</div>
                <div className={styles.companySub}>
                  {viewingCompany.code} · {viewingCompany.organisationName}
                </div>
              </div>
            </div>

            <div className={styles.statsGrid}>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Departments</div>
                <div className={styles.statValue}>
                  {viewingCompany.departmentsCount}
                </div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Users</div>
                <div className={styles.statValue}>
                  {viewingCompany.usersCount}
                </div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Projects</div>
                <div className={styles.statValue}>
                  {viewingCompany.projectsCount}
                </div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Storage</div>
                <div className={styles.statValue}>
                  {viewingCompany.storageUsedGb} GB
                </div>
                <Progress
                  percent={Math.min(
                    100,
                    Math.round(
                      (viewingCompany.storageUsedGb /
                        viewingCompany.storageLimitGb) *
                        100
                    )
                  )}
                  showInfo={false}
                  size="small"
                  strokeColor="var(--color-primary)"
                  railColor="var(--border-color-light)"
                />
              </div>
            </div>

            <h3 className={styles.sectionHeading}>Company info</h3>
            <div className={styles.infoBox}>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Industry</span>
                <span className={styles.infoValue}>
                  {viewingCompany.industry}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Region</span>
                <span className={styles.infoValue}>
                  {viewingCompany.region}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Admin</span>
                <span className={styles.infoValue}>
                  {viewingCompany.adminName}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Admin email</span>
                <span className={styles.infoValue}>
                  {viewingCompany.adminEmail}
                </span>
              </div>
            </div>

            <h3 className={styles.sectionHeading}>Modules</h3>
            <div className={styles.modulesList}>
              <div className={styles.moduleRow}>
                <span>AI Doc Studio</span>
                <Switch
                  size="small"
                  checked={viewingCompany.modules.aiDocStudio}
                  onChange={(checked) =>
                    handleToggleModule(
                      viewingCompany.key,
                      'aiDocStudio',
                      checked
                    )
                  }
                />
              </div>
              <div className={styles.moduleRow}>
                <span>Client transmittals</span>
                <Switch
                  size="small"
                  checked={viewingCompany.modules.clientTransmittals}
                  onChange={(checked) =>
                    handleToggleModule(
                      viewingCompany.key,
                      'clientTransmittals',
                      checked
                    )
                  }
                />
              </div>
              <div className={styles.moduleRow}>
                <span>Technical vault</span>
                <Switch
                  size="small"
                  checked={viewingCompany.modules.technicalVault}
                  onChange={(checked) =>
                    handleToggleModule(
                      viewingCompany.key,
                      'technicalVault',
                      checked
                    )
                  }
                />
              </div>
            </div>
          </div>
        )}
      </FloatingDrawer>
    </div>
  );
};

export default CompaniesPage;
