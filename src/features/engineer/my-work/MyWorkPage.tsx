'use client';

import React, { useState } from 'react';
import { Card, Col, Progress, Row, Segmented, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { ArrowUpRight, CheckCircle2, Clock, FileText, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_TASKS } from './data/myWorkData';
import type { WorkTask } from './types';

export default function MyWorkPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<WorkTask[]>(INITIAL_TASKS);
  const [filter, setFilter] = useState<'All' | WorkTask['status']>('All');

  const visibleTasks =
    filter === 'All' ? tasks : tasks.filter((t) => t.status === filter);

  const columns: ColumnsType<WorkTask> = [
    {
      title: 'Task',
      key: 'task',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{r.task}</div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
            {r.projectCode} · {r.projectTitle}
          </div>
        </div>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (p: WorkTask['priority']) => (
        <Tag
          color={p === 'Critical' ? 'error' : p === 'High' ? 'purple' : p === 'Medium' ? 'warning' : 'default'}
          style={{ borderRadius: 9999 }}
        >
          {p}
        </Tag>
      ),
    },
    { title: 'Due', dataIndex: 'dueDate', key: 'dueDate' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s: WorkTask['status']) => (
        <Tag
          color={s === 'Done' ? 'success' : s === 'Pending review' ? 'warning' : 'processing'}
          style={{ borderRadius: 9999 }}
        >
          {s}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, r) => (
        <div style={{ display: 'inline-flex', gap: 6 }}>
          {r.status !== 'Done' && (
            <CustomButton
              size="small"
              variant="primary"
              onClick={() => {
                setTasks((prev) =>
                  prev.map((t) => (t.key === r.key ? { ...t, status: 'Done' } : t))
                );
                notify.success('Task marked as done.');
              }}
            >
              Complete
            </CustomButton>
          )}
          <CustomButton
            size="small"
            variant="ghost"
            icon={<ArrowUpRight size={14} />}
            onClick={() => router.push(`/projects/${r.projectCode}`)}
          />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            My work
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Assigned deliverables, active revisions, and upcoming project deadlines.
          </p>
        </div>
        <CustomButton
          variant="ai"
          icon={<Sparkles size={15} />}
          onClick={() => router.push('/ai-studio')}
        >
          Open AI Doc Studio
        </CustomButton>
      </div>

      <Row gutter={[14, 14]}>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }} styles={{ body: { padding: '14px 16px' } }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Open tasks</div>
                <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700 }}>{tasks.filter((t) => t.status !== 'Done').length}</div>
              </div>
              <Clock size={18} color="var(--color-warning)" />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }} styles={{ body: { padding: '14px 16px' } }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Completed this week</div>
                <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700 }}>{tasks.filter((t) => t.status === 'Done').length}</div>
              </div>
              <CheckCircle2 size={18} color="var(--color-success)" />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }} styles={{ body: { padding: '14px 16px' } }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Sprint completion</span>
              <FileText size={16} color="var(--color-primary)" />
            </div>
            <Progress percent={68} size="small" strokeColor="var(--color-primary)" />
          </Card>
        </Col>
      </Row>

      <Segmented
        size="middle"
        value={filter}
        onChange={(v) => setFilter(v as 'All' | WorkTask['status'])}
        options={['All', 'In progress', 'Pending review', 'Done']}
      />

      <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }} styles={{ body: { padding: 0 } }}>
        <Table<WorkTask>
          columns={columns}
          dataSource={visibleTasks}
          size="small"
          pagination={false}
          scroll={{ x: 'max-content' }}
        />
      </Card>
    </div>
  );
}
