'use client';

import React from 'react';
import { Avatar, Card, Col, Progress, Row, Tag } from 'antd';
import { UserPlus } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { TEAM_MEMBERS } from './data/teamData';

export default function MyTeamPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            My team
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Automation &amp; Controls department members and active project allocations.
          </p>
        </div>
        <CustomButton
          variant="primary"
          icon={<UserPlus size={15} />}
          onClick={() => notify.info('Assign member dialog ready.')}
        >
          Add member
        </CustomButton>
      </div>

      <Row gutter={[16, 16]}>
        {TEAM_MEMBERS.map((m) => (
          <Col key={m.id} xs={24} sm={12} xl={6}>
            <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }} styles={{ body: { padding: '16px' } }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Avatar size={36} style={{ backgroundColor: m.color, fontWeight: 600 }}>
                  {m.initials}
                </Avatar>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{m.name}</div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>{m.role}</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                <span>Workload</span>
                <Tag style={{ borderRadius: 9999, margin: 0 }}>{m.projects} projects</Tag>
              </div>
              <Progress percent={m.load} size="small" strokeColor="var(--color-primary)" />
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}
