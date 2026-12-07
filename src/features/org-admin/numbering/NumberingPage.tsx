'use client';

import React, { useState } from 'react';
import { Card, Col, Form, Input, Row, Select, Switch, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Save } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_SCHEMES } from './data/numberingData';
import type { NumberingScheme } from './types';

export default function NumberingPage() {
  const [schemes, setSchemes] = useState<NumberingScheme[]>(INITIAL_SCHEMES);
  const [form] = Form.useForm();

  const columns: ColumnsType<NumberingScheme> = [
    { title: 'Document type', dataIndex: 'docType', key: 'docType' },
    {
      title: 'Pattern',
      dataIndex: 'pattern',
      key: 'pattern',
      render: (p: string) => <code>{p}</code>,
    },
    {
      title: 'Example',
      dataIndex: 'example',
      key: 'example',
      render: (ex: string) => <Tag style={{ borderRadius: 9999 }}>{ex}</Tag>,
    },
    { title: 'Revision style', dataIndex: 'revisionStyle', key: 'revisionStyle' },
    {
      title: 'Enabled',
      dataIndex: 'active',
      key: 'active',
      align: 'right',
      render: (active: boolean, row) => (
        <Switch
          size="small"
          checked={active}
          onChange={(checked) =>
            setSchemes((prev) =>
              prev.map((s) => (s.key === row.key ? { ...s, active: checked } : s))
            )
          }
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
            Document numbering
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Enforce consistent document codes and revision formats across projects.
          </p>
        </div>
        <CustomButton
          variant="primary"
          icon={<Save size={15} strokeWidth={1.8} />}
          onClick={() => form.submit()}
        >
          Save numbering rules
        </CustomButton>
      </div>

      <Card
        style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}
        styles={{ body: { padding: '16px 18px' } }}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ separator: '-', seqDigits: '3', revisionStart: 'Rev A' }}
          onFinish={() => notify.success('Document numbering configuration saved.')}
        >
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item label="Segment separator" name="separator">
                <Select options={[{ label: 'Hyphen (-)', value: '-' }, { label: 'Underscore (_)', value: '_' }]} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label="Sequence padding" name="seqDigits">
                <Input suffix="digits" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label="Initial revision" name="revisionStart">
                <Select options={[{ label: 'Rev A', value: 'Rev A' }, { label: 'v0.1', value: 'v0.1' }, { label: 'v1.0', value: 'v1.0' }]} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>

      <Card
        style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}
        styles={{ body: { padding: 0 } }}
      >
        <Table<NumberingScheme>
          columns={columns}
          dataSource={schemes}
          size="small"
          pagination={false}
          scroll={{ x: 'max-content' }}
        />
      </Card>
    </div>
  );
}
