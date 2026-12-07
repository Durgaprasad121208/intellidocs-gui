'use client';

import React from 'react';
import { Card, Col, Form, Input, InputNumber, Row, Select, Switch, Tabs } from 'antd';
import { Save } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { DEFAULT_ORG_SETTINGS } from './data/orgSettingsData';
import type { OrgSettingsValues } from './types';

export default function OrgSettingsPage() {
  const [form] = Form.useForm<OrgSettingsValues>();

  const tabItems = [
    {
      key: 'general',
      label: 'General',
      children: (
        <Card
          style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}
          styles={{ body: { padding: '18px 20px' } }}
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Organisation name" name="orgName">
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Primary domain" name="domain">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Default timezone" name="timezone">
                <Select
                  options={[
                    { label: 'Asia/Kolkata (IST)', value: 'Asia/Kolkata' },
                    { label: 'UTC', value: 'UTC' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>
      ),
    },
    {
      key: 'sso',
      label: 'SSO & Security',
      children: (
        <Card
          style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}
          styles={{ body: { padding: '18px 20px' } }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--font-size-md)' }}>Enforce SAML 2.0 SSO</div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                Require all workspace users to sign in via corporate identity provider.
              </div>
            </div>
            <Form.Item name="enforceSso" valuePropName="checked" noStyle>
              <Switch />
            </Form.Item>
          </div>
          <Form.Item label="Identity Provider Metadata URL" name="idpUrl">
            <Input placeholder="https://sso.enggis.com/saml/metadata" />
          </Form.Item>
        </Card>
      ),
    },
    {
      key: 'retention',
      label: 'Storage & Retention',
      children: (
        <Card
          style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}
          styles={{ body: { padding: '18px 20px' } }}
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Document version retention (days)" name="retentionDays">
                <InputNumber min={30} max={3650} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Storage alert threshold (%)" name="storageAlertPct">
                <InputNumber min={50} max={95} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Card>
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
            Organisation settings
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Configure SSO, retention policies, and workspace storage thresholds.
          </p>
        </div>
        <CustomButton
          variant="primary"
          icon={<Save size={15} strokeWidth={1.8} />}
          onClick={() => form.submit()}
        >
          Save settings
        </CustomButton>
      </div>

      <Form<OrgSettingsValues>
        form={form}
        layout="vertical"
        initialValues={DEFAULT_ORG_SETTINGS}
        onFinish={() => notify.success('Organisation settings updated.')}
      >
        <Tabs items={tabItems} />
      </Form>
    </div>
  );
}
