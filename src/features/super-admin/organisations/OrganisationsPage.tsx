'use client';

import React, { useMemo, useState } from 'react';
import {
  Dropdown,
  Pagination,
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
  Eye,
  Factory,
  Filter,
  Globe,
  MoreHorizontal,
  Plus,
  Power,
  Upload,
} from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_ORGANISATIONS } from './data/organisationsData';
import type {
  NewOrganisationFormValues,
  OrganisationItem,
  OrganisationModules,
  OrganisationPlan,
  OrganisationStatus,
} from './types';
import { NewOrganisationDrawer } from './components/NewOrganisationDrawer';
import styles from './OrganisationsPage.module.css';

type StatusFilter = 'All' | OrganisationStatus;

export const OrganisationsPage: React.FC = () => {
  const [organisations, setOrganisations] = useState<OrganisationItem[]>(
    INITIAL_ORGANISATIONS
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [planFilter, setPlanFilter] = useState<OrganisationPlan | 'All'>('All');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [viewingKey, setViewingKey] = useState<string | null>(null);

  const viewingOrganisation = useMemo(
    () => organisations.find((org) => org.key === viewingKey) ?? null,
    [organisations, viewingKey]
  );

  const handleToggleModule = (
    orgKey: string,
    moduleKey: keyof OrganisationModules,
    enabled: boolean
  ) => {
    setOrganisations((prev) =>
      prev.map((org) =>
        org.key === orgKey
          ? { ...org, modules: { ...org.modules, [moduleKey]: enabled } }
          : org
      )
    );
  };

  const handleToggleStatus = (record: OrganisationItem) => {
    const nextStatus: OrganisationStatus =
      record.status === 'Suspended' ? 'Active' : 'Suspended';
    setOrganisations((prev) =>
      prev.map((org) =>
        org.key === record.key ? { ...org, status: nextStatus } : org
      )
    );
    notify.success(`${record.name} is now ${nextStatus}.`);
  };

  const statusCounts = useMemo(() => {
    return {
      All: organisations.length,
      Active: organisations.filter((o) => o.status === 'Active').length,
      Onboarding: organisations.filter((o) => o.status === 'Onboarding').length,
      Trial: organisations.filter((o) => o.status === 'Trial').length,
      Suspended: organisations.filter((o) => o.status === 'Suspended').length,
    };
  }, [organisations]);

  const filteredOrganisations = useMemo(() => {
    return organisations.filter((org) => {
      if (statusFilter !== 'All' && org.status !== statusFilter) return false;
      if (planFilter !== 'All' && org.plan !== planFilter) return false;
      if (regionFilter !== 'All' && org.region !== regionFilter) return false;
      return true;
    });
  }, [organisations, statusFilter, planFilter, regionFilter]);

  const paginatedOrganisations = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredOrganisations.slice(start, start + pageSize);
  }, [filteredOrganisations, currentPage, pageSize]);

  const handleCreateOrganisation = (values: NewOrganisationFormValues) => {
    const words = values.name.trim().split(/\s+/);
    const initials = words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
    const adminWords = values.adminName.trim().split(/\s+/);
    const adminInitials = adminWords
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    const cleanSubdomain = values.domain
      .trim()
      .toLowerCase()
      .replace(/\.intellidocs\.app$/, '');

    const newOrg: OrganisationItem = {
      key: String(Date.now()),
      initials: initials || 'OR',
      name: values.name.trim(),
      domain: `${cleanSubdomain}.intellidocs.app`,
      region: values.region,
      plan: values.plan,
      status: 'Onboarding',
      orgAdmin: {
        name: values.adminName.trim(),
        initials: adminInitials || 'OA',
        color: '#3f6b2a',
        email: values.adminEmail.trim(),
      },
      companies: [],
      departmentsCount: 0,
      usersCount: 1,
      projectsCount: 0,
      storageLimitGb: values.storageLimitGb,
      modules: {
        aiDocStudio: values.aiDocStudio,
        clientTransmittals: values.clientTransmittals,
        technicalVault: values.technicalVault,
      },
    };

    setOrganisations((prev) => [newOrg, ...prev]);
    notify.success(
      `${newOrg.name} created and invite sent to ${newOrg.orgAdmin.email}.`
    );
  };

  const columns: ColumnsType<OrganisationItem> = [
    {
      title: 'Organisation',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => (
        <div className={styles.orgCell}>
          <span className={styles.orgAvatar}>{record.initials}</span>
          <div>
            <div className={styles.orgName}>{record.name}</div>
            <div className={styles.orgDomain}>{record.domain}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Companies',
      dataIndex: 'companies',
      key: 'companies',
      render: (companies: OrganisationItem['companies']) => (
        <div className={styles.companyTags}>
          {companies.length > 0 ? (
            companies.map((c) => (
              <Tag key={c.id} className={styles.companyTag}>
                {c.name}
              </Tag>
            ))
          ) : (
            <span className={styles.orgDomain}>No companies yet</span>
          )}
        </div>
      ),
    },
    {
      title: 'Org admin',
      dataIndex: 'orgAdmin',
      key: 'orgAdmin',
      render: (admin: OrganisationItem['orgAdmin']) => (
        <div className={styles.adminCell}>
          <span
            className={styles.adminAvatar}
            style={{ backgroundColor: admin.color }}
          >
            {admin.initials}
          </span>
          <span>{admin.name}</span>
        </div>
      ),
    },
    {
      title: 'Plan',
      dataIndex: 'plan',
      key: 'plan',
      render: (plan: OrganisationPlan) => (
        <Tag
          className={`${styles.planTag} ${
            plan === 'Business'
              ? styles.planTagBusiness
              : plan === 'Starter'
                ? styles.planTagStarter
                : ''
          }`}
        >
          {plan}
        </Tag>
      ),
    },
    {
      title: 'Users',
      dataIndex: 'usersCount',
      key: 'usersCount',
      align: 'right',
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
                ? 'Activate organisation'
                : 'Suspend organisation',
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
            <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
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
    'Trial',
    'Suspended',
  ];

  const uniqueRegions = Array.from(
    new Set(organisations.map((o) => o.region))
  );

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Organisations</h1>
          <p className={styles.pageSubtitle}>
            Each organisation is an isolated tenant with its own companies,
            departments, users and storage.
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
            New organisation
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
            value={planFilter}
            onChange={(value) => {
              setPlanFilter(value);
              setCurrentPage(1);
            }}
            prefix={<Filter size={14} strokeWidth={1.8} />}
            className={styles.filterSelect}
            options={[
              { label: 'All plans', value: 'All' },
              { label: 'Enterprise', value: 'Enterprise' },
              { label: 'Business', value: 'Business' },
              { label: 'Starter', value: 'Starter' },
            ]}
          />
          <Select
            size="middle"
            value={regionFilter}
            onChange={(value) => {
              setRegionFilter(value);
              setCurrentPage(1);
            }}
            prefix={<Globe size={14} strokeWidth={1.8} />}
            className={styles.filterSelectRegion}
            options={[
              { label: 'All regions', value: 'All' },
              ...uniqueRegions.map((r) => ({ label: r, value: r })),
            ]}
          />
        </div>
      </div>

      {/* Organisations Table */}
      <div className={styles.tableCard}>
        <Table<OrganisationItem>
          columns={columns}
          dataSource={paginatedOrganisations}
          size="small"
          scroll={{ x: 'max-content' }}
          className={styles.orgTable}
          pagination={false}
        />
      </div>

      {/* Pagination below the table */}
      <div className={styles.paginationWrap}>
        <Pagination
          size="middle"
          current={currentPage}
          pageSize={pageSize}
          total={filteredOrganisations.length}
          showSizeChanger
          responsive
          showTotal={(total, range) =>
            `Showing ${range[0]}-${range[1]} of ${total} organisations`
          }
          onChange={(page, nextSize) => {
            setCurrentPage(page);
            setPageSize(nextSize);
          }}
        />
      </div>

      {/* Floating Create Organisation Drawer */}
      <NewOrganisationDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCreate={handleCreateOrganisation}
      />

      {/* Floating Organisation Details Drawer */}
      <FloatingDrawer
        title="Organisation details"
        open={Boolean(viewingOrganisation)}
        onClose={() => setViewingKey(null)}
        size={420}
      >
        {viewingOrganisation && (
          <div>
            <div className={styles.detailsIdentity}>
              <span className={styles.detailsAvatar}>
                {viewingOrganisation.initials}
              </span>
              <div>
                <div className={styles.orgName}>{viewingOrganisation.name}</div>
                <div className={styles.orgDomain}>
                  {viewingOrganisation.domain} · {viewingOrganisation.region}
                </div>
              </div>
            </div>

            <div className={styles.statsGrid}>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Companies</div>
                <div className={styles.statValue}>
                  {viewingOrganisation.companies.length}
                </div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Departments</div>
                <div className={styles.statValue}>
                  {viewingOrganisation.departmentsCount}
                </div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Users</div>
                <div className={styles.statValue}>
                  {viewingOrganisation.usersCount}
                </div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Projects</div>
                <div className={styles.statValue}>
                  {viewingOrganisation.projectsCount}
                </div>
              </div>
            </div>

            <h3 className={styles.sectionHeading}>Companies</h3>
            <div className={styles.companyList}>
              {viewingOrganisation.companies.length > 0 ? (
                viewingOrganisation.companies.map((company) => (
                  <div key={company.id} className={styles.companyItem}>
                    <div className={styles.companyLeft}>
                      <Factory
                        size={15}
                        strokeWidth={1.8}
                        color="var(--text-secondary)"
                      />
                      <div>
                        <div className={styles.companyName}>{company.name}</div>
                        <div className={styles.companyIndustry}>
                          {company.industry}
                        </div>
                      </div>
                    </div>
                    <span className={styles.companyProjects}>
                      {company.projectsCount} projects
                    </span>
                  </div>
                ))
              ) : (
                <div className={styles.orgDomain}>No companies added yet.</div>
              )}
            </div>

            <h3 className={styles.sectionHeading}>Modules</h3>
            <div className={styles.modulesList}>
              <div className={styles.moduleRow}>
                <span>AI Doc Studio</span>
                <Switch
                  size="small"
                  checked={viewingOrganisation.modules.aiDocStudio}
                  onChange={(checked) =>
                    handleToggleModule(
                      viewingOrganisation.key,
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
                  checked={viewingOrganisation.modules.clientTransmittals}
                  onChange={(checked) =>
                    handleToggleModule(
                      viewingOrganisation.key,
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
                  checked={viewingOrganisation.modules.technicalVault}
                  onChange={(checked) =>
                    handleToggleModule(
                      viewingOrganisation.key,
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

export default OrganisationsPage;
