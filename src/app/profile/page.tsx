'use client';

import React from 'react';
import { Avatar, Card, Col, Row, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Check, ShieldCheck, User } from 'lucide-react';
import { useAppSelector } from '@/redux/hooks';
import type { RoleModulePermission } from '@/lib/api';

export default function ProfilePage() {
  const auth = useAppSelector((state) => state.auth);
  const displayName = auth.name || auth.username || 'IntelliDocs User';

  const permColumns: ColumnsType<RoleModulePermission> = [
    {
      title: 'Module',
      dataIndex: 'module',
      key: 'module',
      render: (m: string) => <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{m}</span>,
    },
    {
      title: 'View',
      dataIndex: 'view',
      key: 'view',
      align: 'center',
      render: (v: boolean) => (v ? <Check size={15} color="#16a34a" /> : '—'),
    },
    {
      title: 'Create',
      dataIndex: 'create',
      key: 'create',
      align: 'center',
      render: (v: boolean) => (v ? <Check size={15} color="#16a34a" /> : '—'),
    },
    {
      title: 'Edit',
      dataIndex: 'edit',
      key: 'edit',
      align: 'center',
      render: (v: boolean) => (v ? <Check size={15} color="#16a34a" /> : '—'),
    },
    {
      title: 'Delete',
      dataIndex: 'delete',
      key: 'delete',
      align: 'center',
      render: (v: boolean) => (v ? <Check size={15} color="#16a34a" /> : '—'),
    },
    {
      title: 'Approve',
      dataIndex: 'approve',
      key: 'approve',
      align: 'center',
      render: (v: boolean) => (v ? <Check size={15} color="#16a34a" /> : '—'),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
          My Profile &amp; Permissions
        </h1>
        <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
          Active workspace identity, assigned department role, and module access matrix.
        </p>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
              <Avatar size={54} style={{ backgroundColor: 'var(--color-primary)', fontWeight: 700 }}>
                {displayName.slice(0, 2).toUpperCase()}
              </Avatar>
              <div>
                <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 600 }}>{displayName}</div>
                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                  {auth.username || '—'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 'var(--font-size-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Role</span>
                <Tag color="success" style={{ margin: 0 }}>{auth.role || 'Member'}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Department</span>
                <span>{auth.departmentName || 'All / Platform'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Department Head</span>
                <span>
                  {auth.headDepartmentIds && auth.headDepartmentIds.length > 0 ? (
                    <Tag color="purple" style={{ margin: 0 }}>
                      Yes ({auth.headDepartmentIds.length})
                    </Tag>
                  ) : (
                    'Standard Member'
                  )}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>User ID</span>
                <span style={{ fontFamily: 'var(--font-family-code)', fontSize: 11 }}>
                  <User size={11} style={{ marginRight: 4 }} />
                  {auth.userId || '—'}
                </span>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card
            style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}
            title={
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={16} color="var(--color-primary)" />
                Effective Module Permissions
              </span>
            }
          >
            <Table<RoleModulePermission>
              rowKey="key"
              columns={permColumns}
              dataSource={auth.permissions ?? []}
              size="small"
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
