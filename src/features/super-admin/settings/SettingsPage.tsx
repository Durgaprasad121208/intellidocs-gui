'use client';

import React from 'react';
import { Card, Col, Form, Input, InputNumber, Row, Select, Switch, Tabs } from 'antd';
import { RotateCcw, Save } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import type { PlatformSettingsValues } from './types';
import styles from './SettingsPage.module.css';

const DEFAULT_SETTINGS: PlatformSettingsValues = {
  platformName: 'IntelliDocs Platform',
  supportEmail: 'support@intellidocs.app',
  defaultRegion: 'India · Mumbai',
  defaultTrialDays: 14,
  enforceSsoForEnterprise: true,
  requireMfaForAdmins: true,
  sessionTimeoutMinutes: 60,
  defaultStorageLimitGb: 1000,
  auditRetentionDays: 365,
  autoArchiveInactiveDays: 90,
  defaultAiModel: 'gemini-3-flash-preview',
  monthlyAiDraftQuota: 2500,
  enableAiDocStudioByDefault: true,
};

export const SettingsPage: React.FC = () => {
  const [form] = Form.useForm<PlatformSettingsValues>();

  const handleSave = () => {
    notify.success('Platform settings saved.');
  };

  const handleReset = () => {
    form.setFieldsValue(DEFAULT_SETTINGS);
    notify.info('Settings restored to defaults.');
  };

  const tabItems = [
    {
      key: 'general',
      label: 'General',
      children: (
        <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
          <h2 className={styles.sectionTitle}>Platform defaults</h2>
          <p className={styles.sectionDesc}>
            Default configuration applied when onboarding new tenant organisations.
          </p>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Platform display name"
                name="platformName"
                rules={[{ required: true, message: 'Enter platform name' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Support email"
                name="supportEmail"
                rules={[
                  { required: true, message: 'Enter support email' },
                  { type: 'email', message: 'Enter a valid email' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Default region" name="defaultRegion">
                <Select
                  options={[
                    { label: 'India · Mumbai', value: 'India · Mumbai' },
                    { label: 'India · Pune', value: 'India · Pune' },
                    { label: 'India · Bengaluru', value: 'India · Bengaluru' },
                    { label: 'India · Hyderabad', value: 'India · Hyderabad' },
                    { label: 'India · Chennai', value: 'India · Chennai' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Default trial duration (days)" name="defaultTrialDays">
                <InputNumber min={7} max={90} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Card>
      ),
    },
    {
      key: 'security',
      label: 'Security & SSO',
      children: (
        <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
          <h2 className={styles.sectionTitle}>Authentication &amp; access policy</h2>
          <p className={styles.sectionDesc}>
            Enforce single sign-on, multi-factor authentication, and session lifetimes.
          </p>
          <div className={styles.switchStack}>
            <div className={styles.switchRow}>
              <div>
                <div className={styles.switchTitle}>Enforce SAML SSO for Enterprise</div>
                <div className={styles.switchDesc}>
                  Require identity provider authentication for all Enterprise tier tenants.
                </div>
              </div>
              <Form.Item name="enforceSsoForEnterprise" valuePropName="checked" noStyle>
                <Switch />
              </Form.Item>
            </div>

            <div className={styles.switchRow}>
              <div>
                <div className={styles.switchTitle}>Require MFA for platform admins</div>
                <div className={styles.switchDesc}>
                  Mandate authenticator or hardware key verification for Super &amp; Org Admins.
                </div>
              </div>
              <Form.Item name="requireMfaForAdmins" valuePropName="checked" noStyle>
                <Switch />
              </Form.Item>
            </div>

            <Row gutter={16} style={{ marginTop: 8 }}>
              <Col xs={24} md={12}>
                <Form.Item label="Idle session timeout (minutes)" name="sessionTimeoutMinutes">
                  <InputNumber min={15} max={480} step={15} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
          </div>
        </Card>
      ),
    },
    {
      key: 'storage',
      label: 'Storage & retention',
      children: (
        <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
          <h2 className={styles.sectionTitle}>Quotas &amp; retention policies</h2>
          <p className={styles.sectionDesc}>
            Control default tenant storage allocations and audit log retention windows.
          </p>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item label="Default storage quota (GB)" name="defaultStorageLimitGb">
                <InputNumber min={100} max={10000} step={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label="Audit log retention (days)" name="auditRetentionDays">
                <InputNumber min={30} max={3650} step={30} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label="Auto-archive inactive files (days)" name="autoArchiveInactiveDays">
                <InputNumber min={30} max={730} step={30} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Card>
      ),
    },
    {
      key: 'ai',
      label: 'AI defaults',
      children: (
        <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
          <h2 className={styles.sectionTitle}>AI Doc Studio configuration</h2>
          <p className={styles.sectionDesc}>
            Set default AI generation limits and model selection for new tenants.
          </p>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Default AI model" name="defaultAiModel">
                <Select
                  options={[
                    { label: 'Gemini 3 Flash (Latest)', value: 'gemini-3-flash-preview' },
                    { label: 'Gemini 3.1 Pro (High-End)', value: 'gemini-3.1-pro-preview' },
                    { label: 'Gemini 4 Helium (High-End)', value: 'gemini-4-helium' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Default monthly AI draft quota" name="monthlyAiDraftQuota">
                <InputNumber min={100} max={50000} step={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <div className={styles.switchRow}>
            <div>
              <div className={styles.switchTitle}>Enable AI Doc Studio by default</div>
              <div className={styles.switchDesc}>
                Automatically provision AI Doc Studio for newly onboarded organisations.
              </div>
            </div>
            <Form.Item name="enableAiDocStudioByDefault" valuePropName="checked" noStyle>
              <Switch />
            </Form.Item>
          </div>
        </Card>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Platform settings</h1>
          <p className={styles.pageSubtitle}>
            Configure global defaults, security policies, storage retention, and AI settings.
          </p>
        </div>

        <div className={styles.headerActions}>
          <CustomButton
            variant="default"
            icon={<RotateCcw size={15} strokeWidth={1.8} />}
            onClick={handleReset}
          >
            Reset defaults
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Save size={15} strokeWidth={1.8} />}
            onClick={() => form.submit()}
          >
            Save changes
          </CustomButton>
        </div>
      </div>

      <Form<PlatformSettingsValues>
        form={form}
        layout="vertical"
        initialValues={DEFAULT_SETTINGS}
        onFinish={handleSave}
      >
        <Tabs items={tabItems} />
      </Form>
    </div>
  );
};

export default SettingsPage;
