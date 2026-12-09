'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Dropdown,
  Input,
  Pagination,
  Popconfirm,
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
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { companyService } from '@/lib/api';
import { notify } from '@/lib/utils/notification';
import type { CompanyFormValues, CompanyItem } from './types';
import { NewCompanyDrawer } from './components/NewCompanyDrawer';
import styles from './CompaniesPage.module.css';

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CO';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export const CompaniesPage: React.FC = () => {
  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<CompanyItem | null>(null);

  const [viewingCompany, setViewingCompany] = useState<CompanyItem | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const response = await companyService.getAll();
      setCompanies(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load companies'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    companyService
      .getAll()
      .then((response) => {
        if (!active) return;
        setCompanies(Array.isArray(response?.data) ? response.data : []);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load companies'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const industryOptions = useMemo(
    () =>
      Array.from(
        new Set(
          companies
            .map((c) => c.industry)
            .filter((ind): ind is string => Boolean(ind && ind.trim()))
        )
      ),
    [companies]
  );

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companies.filter((company) => {
      if (industryFilter !== 'All' && company.industry !== industryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        company.name.toLowerCase().includes(q) ||
        company.email.toLowerCase().includes(q) ||
        (company.registrationNumber ?? '').toLowerCase().includes(q) ||
        (company.city ?? '').toLowerCase().includes(q)
      );
    });
  }, [companies, industryFilter, searchQuery]);

  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCompanies.slice(start, start + pageSize);
  }, [filteredCompanies, currentPage, pageSize]);

  const handleOpenCreate = () => {
    setEditingCompany(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (record: CompanyItem) => {
    setEditingCompany(record);
    setDrawerOpen(true);
  };

  const handleViewDetails = async (record: CompanyItem) => {
    setViewingCompany(record);
    setDetailsOpen(true);
    setDetailsLoading(true);
    try {
      const response = await companyService.getById(record.id);
      if (response?.data) {
        setViewingCompany(response.data);
      }
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load company details'
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSubmitDrawer = async (values: CompanyFormValues) => {
    setSubmitting(true);
    try {
      if (editingCompany) {
        const response = await companyService.update(editingCompany.id, values);
        const updated = response?.data;
        if (updated) {
          setCompanies((prev) =>
            prev.map((c) => (c.id === editingCompany.id ? updated : c))
          );
          if (viewingCompany?.id === editingCompany.id) {
            setViewingCompany(updated);
          }
        } else {
          await fetchCompanies();
        }
        notify.success(`${values.name} updated successfully.`);
      } else {
        const response = await companyService.create(values);
        const created = response?.data;
        if (created) {
          setCompanies((prev) => [created, ...prev]);
        } else {
          await fetchCompanies();
        }
        setCurrentPage(1);
        notify.success(`${values.name} onboarded successfully.`);
      }
      setDrawerOpen(false);
      setEditingCompany(null);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to save company'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCompany = async (record: CompanyItem) => {
    try {
      await companyService.remove(record.id);
      setCompanies((prev) => prev.filter((c) => c.id !== record.id));
      if (viewingCompany?.id === record.id) {
        setDetailsOpen(false);
        setViewingCompany(null);
      }
      notify.success(`${record.name} deleted.`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete company'
      );
    }
  };

  const columns: ColumnsType<CompanyItem> = [
    {
      title: 'Company',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => (
        <div className={styles.companyCell}>
          <span className={styles.companyAvatar}>
            {getInitials(record.name)}
          </span>
          <div>
            <div className={styles.companyName}>{record.name}</div>
            <div className={styles.companySub}>
              {record.registrationNumber || record.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Industry',
      dataIndex: 'industry',
      key: 'industry',
      render: (industry?: string) =>
        industry ? <Tag className={styles.industryTag}>{industry}</Tag> : '—',
    },
    {
      title: 'Location',
      key: 'location',
      render: (_, record) => {
        const parts = [record.city, record.state, record.homeCountry].filter(
          Boolean
        );
        return parts.length > 0 ? parts.join(', ') : record.countryOrRegion || '—';
      },
    },
    {
      title: 'Telephone',
      dataIndex: 'telephone',
      key: 'telephone',
      render: (tel?: string) => tel || '—',
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 110,
      render: (_, record) => {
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
            label: 'Edit company',
            onClick: () => handleOpenEdit(record),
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
                onClick={() => void handleViewDetails(record)}
              />
            </Tooltip>
            <Popconfirm
              title="Delete company"
              description={`Delete ${record.name}?`}
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
              onConfirm={() => void handleDeleteCompany(record)}
            >
              <Tooltip title="Delete company">
                <CustomButton
                  size="small"
                  variant="ghost"
                  aria-label={`Delete ${record.name}`}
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
                aria-label={`More actions for ${record.name}`}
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
          <h1 className={styles.pageTitle}>Companies</h1>
          <p className={styles.pageSubtitle}>
            Onboard and manage operating companies across IntelliDocs.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<RefreshCw size={15} strokeWidth={1.8} />}
            loading={loading}
            onClick={() => void fetchCompanies()}
          >
            Refresh
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Plus size={15} strokeWidth={1.8} />}
            onClick={handleOpenCreate}
          >
            Onboard company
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
          placeholder="Search by name, email, registration no, or city..."
          style={{ maxWidth: 340 }}
        />

        <div className={styles.toolbarRight}>
          <Select
            size="middle"
            value={industryFilter}
            onChange={(value) => {
              setIndustryFilter(value);
              setCurrentPage(1);
            }}
            prefix={<Building2 size={14} strokeWidth={1.8} />}
            className={styles.filterSelect}
            options={[
              { label: 'All industries', value: 'All' },
              ...industryOptions.map((ind) => ({ label: ind, value: ind })),
            ]}
          />
        </div>
      </div>

      {/* Companies Table */}
      <div className={styles.tableCard}>
        <Table<CompanyItem>
          rowKey="id"
          columns={columns}
          dataSource={paginatedCompanies}
          loading={loading}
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
            total > 0
              ? `Showing ${range[0]}-${range[1]} of ${total} companies`
              : 'No companies'
          }
          onChange={(page, nextSize) => {
            setCurrentPage(page);
            setPageSize(nextSize);
          }}
        />
      </div>

      {/* Floating Onboard / Edit Company Drawer */}
      <NewCompanyDrawer
        open={drawerOpen}
        editingCompany={editingCompany}
        submitting={submitting}
        onClose={() => {
          setDrawerOpen(false);
          setEditingCompany(null);
        }}
        onSubmit={handleSubmitDrawer}
      />

      {/* Floating Company Details Drawer */}
      <FloatingDrawer
        title="Company details"
        open={detailsOpen}
        onClose={() => {
          setDetailsOpen(false);
          setViewingCompany(null);
        }}
        size={460}
      >
        <Spin spinning={detailsLoading}>
          {viewingCompany && (
            <div>
              <div className={styles.detailsIdentity}>
                <span className={styles.detailsAvatar}>
                  {getInitials(viewingCompany.name)}
                </span>
                <div>
                  <div className={styles.companyName}>{viewingCompany.name}</div>
                  <div className={styles.companySub}>
                    {viewingCompany.registrationNumber || viewingCompany.email}
                  </div>
                </div>
              </div>

              <h3 className={styles.sectionHeading}>Company info</h3>
              <div className={styles.infoBox}>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Email</span>
                  <span className={styles.infoValue}>{viewingCompany.email}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Registration no.</span>
                  <span className={styles.infoValue}>
                    {viewingCompany.registrationNumber || '—'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Industry</span>
                  <span className={styles.infoValue}>
                    {viewingCompany.industry || '—'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Telephone</span>
                  <span className={styles.infoValue}>
                    {viewingCompany.telephone || '—'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Fax</span>
                  <span className={styles.infoValue}>
                    {viewingCompany.fax || '—'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Website</span>
                  <span className={styles.infoValue}>
                    {viewingCompany.webSite || '—'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Portal URL</span>
                  <span className={styles.infoValue}>
                    {viewingCompany.portalURL || '—'}
                  </span>
                </div>
              </div>

              <h3 className={styles.sectionHeading}>Address & Region</h3>
              <div className={styles.infoBox}>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Home country</span>
                  <span className={styles.infoValue}>
                    {viewingCompany.homeCountry || '—'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Country / Region</span>
                  <span className={styles.infoValue}>
                    {viewingCompany.countryOrRegion || '—'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>City / State / Post</span>
                  <span className={styles.infoValue}>
                    {[
                      viewingCompany.city,
                      viewingCompany.state,
                      viewingCompany.postCode,
                    ]
                      .filter(Boolean)
                      .join(', ') || '—'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Work address</span>
                  <span className={styles.infoValue}>
                    {viewingCompany.workAddress || '—'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Office address</span>
                  <span className={styles.infoValue}>
                    {viewingCompany.officeAddress || '—'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </Spin>
      </FloatingDrawer>
    </div>
  );
};

export default CompaniesPage;
