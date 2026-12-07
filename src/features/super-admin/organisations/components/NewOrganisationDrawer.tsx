'use client';

import React from 'react';
import { Col, Form, Input, InputNumber, Row, Select, Space, Switch } from 'antd';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import type { NewOrganisationFormValues } from '../types';

export interface NewOrganisationDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreate: (values: NewOrganisationFormValues) => void;
}

export const NewOrganisationDrawer: React.FC<NewOrganisationDrawerProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [form] = Form.useForm<NewOrganisationFormValues>();

  const handleFinish = (values: NewOrganisationFormValues) => {
    onCreate(values);
    form.resetFields();
    onClose();
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <FloatingDrawer
      title="New organisation"
      open={open}
      onClose={handleCancel}
      size={480}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <CustomButton variant="default" onClick={handleCancel}>
            Cancel
          </CustomButton>
          <CustomButton variant="primary" onClick={() => form.submit()}>
            Create organisation
          </CustomButton>
        </div>
      }
    >
      <Form<NewOrganisationFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{
          plan: 'Business',
          region: 'India · Mumbai',
          storageLimitGb: 1000,
          aiDocStudio: true,
          clientTransmittals: true,
          technicalVault: true,
        }}
      >
        <Form.Item
          label="Organisation name"
          name="name"
          rules={[{ required: true, message: 'Please enter organisation name' }]}
        >
          <Input placeholder="e.g. Apex Engineering Group" />
        </Form.Item>

        <Form.Item label="Subdomain" required>
          <Space.Compact style={{ width: '100%' }}>
            <Form.Item
              name="domain"
              noStyle
              rules={[{ required: true, message: 'Please enter a subdomain' }]}
            >
              <Input placeholder="apex" />
            </Form.Item>
            <Space.Addon>.intellidocs.app</Space.Addon>
          </Space.Compact>
        </Form.Item>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Plan"
              name="plan"
              rules={[{ required: true, message: 'Select a plan' }]}
            >
              <Select
                options={[
                  { label: 'Enterprise', value: 'Enterprise' },
                  { label: 'Business', value: 'Business' },
                  { label: 'Starter', value: 'Starter' },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Region"
              name="region"
              rules={[{ required: true, message: 'Select a region' }]}
            >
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
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Org Admin name"
              name="adminName"
              rules={[{ required: true, message: 'Enter Org Admin name' }]}
            >
              <Input placeholder="e.g. Vikram Rao" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Org Admin email"
              name="adminEmail"
              rules={[
                { required: true, message: 'Enter Org Admin email' },
                { type: 'email', message: 'Enter a valid email' },
              ]}
            >
              <Input placeholder="admin@company.com" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Storage quota (GB)" name="storageLimitGb">
          <InputNumber min={100} max={10000} step={100} style={{ width: '100%' }} />
        </Form.Item>

        <div
          style={{
            backgroundColor: 'var(--bg-soft)',
            border: '1px solid var(--border-color-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '12px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div
            style={{
              fontSize: 'var(--font-size-sm)',
              fontWeight: 'var(--font-weight-semibold)',
              color: 'var(--text-heading)',
            }}
          >
            Enabled modules
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--font-size-md)' }}>AI Doc Studio</span>
            <Form.Item name="aiDocStudio" valuePropName="checked" noStyle>
              <Switch size="small" />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--font-size-md)' }}>Client transmittals</span>
            <Form.Item name="clientTransmittals" valuePropName="checked" noStyle>
              <Switch size="small" />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--font-size-md)' }}>Technical vault</span>
            <Form.Item name="technicalVault" valuePropName="checked" noStyle>
              <Switch size="small" />
            </Form.Item>
          </div>
        </div>
      </Form>
    </FloatingDrawer>
  );
};

export default NewOrganisationDrawer;
