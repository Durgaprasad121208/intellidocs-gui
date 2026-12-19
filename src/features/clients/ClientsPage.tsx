'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  Col,
  Form,
  Input,
  Popconfirm,
  Row,
  Segmented,
  Select,
  Spin,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Building2,
  Handshake,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import { CustomButton, EmptyState, FloatingDrawer } from '@/components/ui';
import {
  clientService,
  companyService,
  type ClientRequest,
  type ClientResponse,
  type ClientStatus,
  type CompanyResponse,
} from '@/lib/api';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { notify } from '@/lib/utils/notification';

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

interface ClientFormValues {
  name: string;
  organizationName?: string;
  email: string;
  phone?: string;
  address?: string;
  notes?: string;
  status: ClientStatus;
  companyId?: string;
}

export const ClientsPage: React.FC = () => {
  const { isSuperAdmin, isAdmin, normalizedRole, headDepartmentIds, can } =
    usePermissions();

  const canManageClients =
    isAdmin ||
    normalizedRole === 'MANAGER' ||
    normalizedRole === 'DEPT_MANAGER' ||
    headDepartmentIds.length > 0 ||
    can('documents', 'approve');

  const [clients, setClients] = useState<ClientResponse[]>([]);
  const [companies, setCompanies] = useState<CompanyResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientResponse | null>(
    null
  );
  const [form] = Form.useForm<ClientFormValues>();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [clientsRes, companiesRes] = await Promise.all([
        clientService.getAll(),
        isSuperAdmin
          ? companyService
              .getAll()
              .catch(() => ({ data: [] as CompanyResponse[] }))
          : Promise.resolve({ data: [] as CompanyResponse[] }),
      ]);
      setClients(Array.isArray(clientsRes?.data) ? clientsRes.data : []);
      setCompanies(Array.isArray(companiesRes?.data) ? companiesRes.data : []);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load clients'
      );
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    let active = true;
    Promise.all([
      clientService.getAll(),
      isSuperAdmin
        ? companyService
            .getAll()
            .catch(() => ({ data: [] as CompanyResponse[] }))
        : Promise.resolve({ data: [] as CompanyResponse[] }),
    ])
      .then(([clientsRes, companiesRes]) => {
        if (!active) return;
        setClients(Array.isArray(clientsRes?.data) ? clientsRes.data : []);
        setCompanies(Array.isArray(companiesRes?.data) ? companiesRes.data : []);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load clients'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isSuperAdmin]);

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (statusFilter !== 'ALL' && (c.status || 'ACTIVE') !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.name?.toLowerCase().includes(q) ||
        c.organizationName?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q) ||
        c.companyName?.toLowerCase().includes(q)
      );
    });
  }, [clients, search, statusFilter]);

  const openCreateDrawer = () => {
    setEditingClient(null);
    form.resetFields();
    form.setFieldsValue({
      status: 'ACTIVE',
      companyId: companies[0]?.id,
    });
    setDrawerOpen(true);
  };

  const openEditDrawer = (client: ClientResponse) => {
    setEditingClient(client);
    form.setFieldsValue({
      name: client.name,
      organizationName: client.organizationName ?? '',
      email: client.email,
      phone: client.phone ?? '',
      address: client.address ?? '',
      notes: client.notes ?? '',
      status: client.status || 'ACTIVE',
      companyId: client.companyId,
    });
    setDrawerOpen(true);
  };

  const handleSubmit = async (values: ClientFormValues) => {
    setSubmitting(true);
    try {
      const payload: ClientRequest = {
        name: values.name.trim(),
        organizationName: values.organizationName?.trim() || undefined,
        email: values.email.trim(),
        phone: values.phone?.trim() || undefined,
        address: values.address?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
        status: values.status || 'ACTIVE',
        companyId: isSuperAdmin ? values.companyId : undefined,
      };
      if (editingClient) {
        await clientService.update(editingClient.id, payload);
        notify.success(`Client "${payload.name}" updated.`);
      } else {
        await clientService.create(payload);
        notify.success(`Client "${payload.name}" onboarded successfully.`);
      }
      setDrawerOpen(false);
      setEditingClient(null);
      form.resetFields();
      await loadData();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to save client'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (client: ClientResponse) => {
    try {
      await clientService.remove(client.id);
      setClients((prev) => prev.filter((c) => c.id !== client.id));
      notify.success(`Client "${client.name}" removed.`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete client'
      );
    }
  };

  const activeCount = clients.filter(
    (c) => (c.status || 'ACTIVE') === 'ACTIVE'
  ).length;
  const inactiveCount = clients.length - activeCount;

  const columns: ColumnsType<ClientResponse> = [
    {
      title: 'Client & Organisation',
      key: 'name',
      render: (_, r) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontWeight: 600, color: 'var(--text-heading)' }}>
            {r.name}
          </span>
          {r.organizationName && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 'var(--font-size-xs)',
                color: 'var(--text-secondary)',
              }}
            >
              <Building2 size={11} />
              {r.organizationName}
            </span>
          )}
        </div>
      ),
    },
    {
      title: 'Contact Email',
      dataIndex: 'email',
      key: 'email',
      render: (email: string) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 'var(--font-size-sm)',
          }}
        >
          <Mail size={13} color="var(--color-primary)" />
          {email}
        </span>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone?: string) =>
        phone ? (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 'var(--font-size-sm)',
            }}
          >
            <Phone size={12} color="var(--text-secondary)" />
            {phone}
          </span>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>—</span>
        ),
    },
    ...(isSuperAdmin
      ? [
          {
            title: 'Company',
            dataIndex: 'companyName',
            key: 'companyName',
            render: (val?: string) =>
              val ? <Tag style={{ margin: 0 }}>{val}</Tag> : '—',
          },
        ]
      : []),
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      render: (val?: string) => val || '—',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: ClientStatus) => (
        <Tag
          color={(status || 'ACTIVE') === 'ACTIVE' ? 'success' : 'default'}
          style={{ borderRadius: 9999, margin: 0 }}
        >
          {(status || 'ACTIVE') === 'ACTIVE' ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Onboarded',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (val?: string) =>
        val ? new Date(val).toLocaleDateString() : '—',
    },
    ...(canManageClients
      ? [
          {
            title: 'Actions',
            key: 'actions',
            align: 'right' as const,
            width: 110,
            render: (_: unknown, record: ClientResponse) => (
              <div style={{ display: 'inline-flex', gap: 4 }}>
                <Tooltip title="Edit client">
                  <CustomButton
                    size="small"
                    variant="ghost"
                    icon={<Pencil size={14} />}
                    onClick={() => openEditDrawer(record)}
                  />
                </Tooltip>
                <Popconfirm
                  title="Remove client?"
                  description={`Delete "${record.name}" from onboarded clients?`}
                  okText="Delete"
                  cancelText="Cancel"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => void handleDelete(record)}
                >
                  <Tooltip title="Delete client">
                    <CustomButton
                      size="small"
                      variant="ghost"
                      icon={<Trash2 size={14} />}
                    />
                  </Tooltip>
                </Popconfirm>
              </div>
            ),
          },
        ]
      : []),
  ];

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
            Client Onboarding
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-md)',
              color: 'var(--text-secondary)',
              margin: '4px 0 0',
            }}
          >
            Onboard external clients so department heads can share project
            documents via secure public review links.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <CustomButton
            variant="default"
            icon={<RefreshCw size={14} />}
            loading={loading}
            onClick={() => void loadData()}
          >
            Refresh
          </CustomButton>
          {canManageClients && (
            <CustomButton
              variant="primary"
              icon={<Plus size={15} />}
              onClick={openCreateDrawer}
            >
              Onboard client
            </CustomButton>
          )}
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: 'var(--font-size-sm)',
                }}
              >
                Total Clients
              </span>
              <Handshake size={16} color="var(--color-primary)" />
            </div>
            <div
              style={{
                fontSize: 'var(--font-size-2xl)',
                fontWeight: 700,
                marginTop: 6,
              }}
            >
              {clients.length}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: 'var(--font-size-sm)',
                }}
              >
                Active Clients
              </span>
              <UserCheck size={16} color="#16a34a" />
            </div>
            <div
              style={{
                fontSize: 'var(--font-size-2xl)',
                fontWeight: 700,
                marginTop: 6,
              }}
            >
              {activeCount}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: 'var(--font-size-sm)',
                }}
              >
                Inactive
              </span>
              <UserX size={16} color="#6b7280" />
            </div>
            <div
              style={{
                fontSize: 'var(--font-size-2xl)',
                fontWeight: 700,
                marginTop: 6,
              }}
            >
              {inactiveCount}
            </div>
          </Card>
        </Col>
      </Row>

      <Card
        style={{
          borderRadius: 'var(--radius-sm)',
          borderColor: 'var(--border-color)',
        }}
        styles={{ body: { padding: 14 } }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <Input
            allowClear
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            prefix={<Search size={14} color="var(--text-secondary)" />}
            placeholder="Search client name, organisation, email..."
            style={{ maxWidth: 340 }}
          />
          <Segmented<StatusFilter>
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: `All (${clients.length})`, value: 'ALL' },
              { label: `Active (${activeCount})`, value: 'ACTIVE' },
              { label: `Inactive (${inactiveCount})`, value: 'INACTIVE' },
            ]}
          />
        </div>

        <Spin spinning={loading}>
          {filteredClients.length === 0 && !loading ? (
            <EmptyState
              icon={<Handshake size={20} strokeWidth={1.8} />}
              title="No clients onboarded yet"
              description="Click 'Onboard client' to add your first external client for document review links."
            />
          ) : (
            <Table<ClientResponse>
              rowKey="id"
              columns={columns}
              dataSource={filteredClients}
              scroll={{ x: 'max-content' }}
              pagination={{ pageSize: 10 }}
            />
          )}
        </Spin>
      </Card>

      <FloatingDrawer
        title={editingClient ? 'Edit Client' : 'Onboard New Client'}
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingClient(null);
        }}
        size={460}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => {
                setDrawerOpen(false);
                setEditingClient(null);
              }}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => form.submit()}
            >
              {editingClient ? 'Save changes' : 'Onboard client'}
            </CustomButton>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(v) => void handleSubmit(v)}
        >
          {isSuperAdmin && companies.length > 0 && (
            <Form.Item
              name="companyId"
              label="Company"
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
          )}
          <Form.Item
            name="name"
            label="Client contact name"
            rules={[{ required: true, message: 'Enter client contact name' }]}
          >
            <Input placeholder="e.g. Rajesh Sharma" />
          </Form.Item>
          <Form.Item
            name="organizationName"
            label="Client organisation / company"
          >
            <Input placeholder="e.g. MANTIX Industrial Systems" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Client email address"
            rules={[
              { required: true, message: 'Enter client email' },
              { type: 'email', message: 'Enter a valid email address' },
            ]}
            extra="Document review links will be emailed to this address."
          >
            <Input placeholder="client@organisation.com" />
          </Form.Item>
          <Form.Item name="phone" label="Phone number">
            <Input placeholder="+91 98765 43210" />
          </Form.Item>
          <Form.Item name="address" label="Address">
            <Input.TextArea rows={2} placeholder="Client office address..." />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select
              options={[
                { label: 'Active', value: 'ACTIVE' },
                { label: 'Inactive', value: 'INACTIVE' },
              ]}
            />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea
              rows={2}
              placeholder="Optional notes about this client..."
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>
    </div>
  );
};

export default ClientsPage;
