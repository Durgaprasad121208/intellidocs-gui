'use client';

import React from 'react';
import { Col, Form, Input, InputNumber, Row, Select, Switch } from 'antd';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import type { NewCompanyFormValues } from '../types';

export interface NewCompanyDrawerProps {
  open: boolean;
  organisationOptions: string[];
  onClose: () => void;
  onCreate: (values: NewCompanyFormValues) => void;
}

export const NewCompanyDrawer: React.FC<NewCompanyDrawerProps> = ({
  open,
  organisationOptions,
  onClose,
  onCreate,
}) => {
  const [form] = Form.useForm<NewCompanyFormValues>();

  const handleFinish = (values: NewCompanyFormValues) => {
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
      title="Onboard company"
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
            Onboard company
          </CustomButton>
        </div>
      }
    >
      <Form<NewCompanyFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{
          organisationName: organisationOptions[0],
          industry: 'Industrial automation',
          region: 'India · Mumbai',
          storageLimitGb: 500,
          aiDocStudio: true,
          clientTransmittals: true,
          technicalVault: true,
        }}
      >
        <Row gutter={12}>
          <Col xs={24} sm={16}>
            <Form.Item
              label="Company name"
              name="name"
              rules={[{ required: true, message: 'Please enter company name' }]}
            >
              <Input placeholder="e.g. Vertex Controls Pvt Ltd" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item
              label="Company code"
              name="code"
              rules={[{ required: true, message: 'Enter code' }]}
            >
              <Input placeholder="VTX-CTR" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Organisation"
          name="organisationName"
          rules={[{ required: true, message: 'Select an organisation' }]}
        >
          <Select
            options={organisationOptions.map((org) => ({
              label: org,
              value: org,
            }))}
          />
        </Form.Item>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Industry"
              name="industry"
              rules={[{ required: true, message: 'Select an industry' }]}
            >
              <Select
                options={[
                  { label: 'Digital engineering', value: 'Digital engineering' },
                  { label: 'Industrial automation', value: 'Industrial automation' },
                  { label: 'Power & utilities', value: 'Power & utilities' },
                  { label: 'Water treatment', value: 'Water treatment' },
                  { label: 'Process engineering', value: 'Process engineering' },
                  { label: 'Pharma compliance', value: 'Pharma compliance' },
                  { label: 'Grid & substations', value: 'Grid & substations' },
                  { label: 'Marine automation', value: 'Marine automation' },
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
              label="Company Admin name"
              name="adminName"
              rules={[{ required: true, message: 'Enter admin name' }]}
            >
              <Input placeholder="e.g. Sneha Patil" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Company Admin email"
              name="adminEmail"
              rules={[
                { required: true, message: 'Enter admin email' },
                { type: 'email', message: 'Enter a valid email' },
              ]}
            >
              <Input placeholder="admin@company.com" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Storage quota (GB)" name="storageLimitGb">
          <InputNumber min={100} max={5000} step={100} style={{ width: '100%' }} />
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

export default NewCompanyDrawer;
