'use client';

import React, { useState } from 'react';
import { Card, Switch, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { ArrowRight, Plus } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_WORKFLOWS } from './data/workflowsData';
import type { NewWorkflowFormValues, WorkflowRule } from './types';
import { NewWorkflowDrawer } from './components/NewWorkflowDrawer';

export default function WorkflowsPage() {
  const [rules, setRules] = useState<WorkflowRule[]>(INITIAL_WORKFLOWS);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleToggleActive = (key: string, active: boolean) => {
    setRules((prev) => prev.map((r) => (r.key === key ? { ...r, active } : r)));
  };

  const handleCreate = (values: NewWorkflowFormValues) => {
    setRules((prev) => [
      ...prev,
      {
        key: String(Date.now()),
        name: values.name,
        fromDept: values.fromDept,
        toDept: values.toDept,
        requireApproval: values.requireApproval ?? true,
        autoNotify: true,
        active: true,
      },
    ]);
    notify.success(`Workflow rule "${values.name}" created.`);
  };

  const columns: ColumnsType<WorkflowRule> = [
    { title: 'Workflow rule', dataIndex: 'name', key: 'name' },
    {
      title: 'Route',
      key: 'route',
      render: (_, r) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Tag style={{ margin: 0 }}>{r.fromDept}</Tag>
          <ArrowRight size={13} color="var(--text-secondary)" />
          <Tag style={{ margin: 0 }}>{r.toDept}</Tag>
        </span>
      ),
    },
    {
      title: 'Manager approval',
      dataIndex: 'requireApproval',
      key: 'requireApproval',
      render: (req: boolean) => (
        <Tag color={req ? 'success' : 'default'} style={{ borderRadius: 9999 }}>
          {req ? 'Required' : 'Optional'}
        </Tag>
      ),
    },
    {
      title: 'Enabled',
      dataIndex: 'active',
      key: 'active',
      align: 'right',
      render: (active: boolean, r) => (
        <Switch
          size="small"
          checked={active}
          onChange={(checked) => handleToggleActive(r.key, checked)}
        />
      ),
    },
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
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            Handoff workflows
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Configure cross-department project promotion rules and approval gates.
          </p>
        </div>
        <CustomButton
          variant="primary"
          icon={<Plus size={15} strokeWidth={1.8} />}
          onClick={() => setDrawerOpen(true)}
        >
          New workflow rule
        </CustomButton>
      </div>

      <Card
        style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}
        styles={{ body: { padding: 0 } }}
      >
        <Table<WorkflowRule>
          columns={columns}
          dataSource={rules}
          size="small"
          pagination={false}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      <NewWorkflowDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
