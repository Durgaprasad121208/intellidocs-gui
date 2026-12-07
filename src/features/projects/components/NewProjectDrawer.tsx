'use client';

import React from 'react';
import { Col, Form, Input, Row, Select } from 'antd';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import type { NewProjectFormValues } from '../types';

export interface NewProjectDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreate: (values: NewProjectFormValues) => void;
}

export const NewProjectDrawer: React.FC<NewProjectDrawerProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [form] = Form.useForm<NewProjectFormValues>();

  const handleFinish = (values: NewProjectFormValues) => {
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
      title="Onboard project"
      open={open}
      onClose={handleCancel}
      size={460}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <CustomButton variant="default" onClick={handleCancel}>
            Cancel
          </CustomButton>
          <CustomButton variant="primary" onClick={() => form.submit()}>
            Onboard project
          </CustomButton>
        </div>
      }
    >
      <Form<NewProjectFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{
          company: 'Nexsys Automations',
          priority: 'Medium',
          stage: 'Onboarding',
          dueDate: '30 Jan 2027',
        }}
      >
        <Row gutter={12}>
          <Col xs={24} sm={9}>
            <Form.Item
              label="Project code"
              name="code"
              rules={[{ required: true, message: 'Enter code' }]}
            >
              <Input placeholder="PRJ-2055" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={15}>
            <Form.Item
              label="Project title"
              name="title"
              rules={[{ required: true, message: 'Enter project title' }]}
            >
              <Input placeholder="e.g. WTP PLC Upgrade" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Client / End customer"
          name="client"
          rules={[{ required: true, message: 'Enter client name' }]}
        >
          <Input placeholder="e.g. Kaveri Municipal Water Board" />
        </Form.Item>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Company" name="company">
              <Select
                options={[
                  { label: 'Nexsys Automations', value: 'Nexsys Automations' },
                  { label: 'Mantix Digital', value: 'Mantix Digital' },
                  { label: 'Kaveri Water Solutions', value: 'Kaveri Water Solutions' },
                  { label: 'Orion Validation Services', value: 'Orion Validation Services' },
                  { label: 'Deccan Grid Automation', value: 'Deccan Grid Automation' },
                  { label: 'Coastline Marine', value: 'Coastline Marine' },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Priority" name="priority">
              <Select
                options={[
                  { label: 'Low', value: 'Low' },
                  { label: 'Medium', value: 'Medium' },
                  { label: 'High', value: 'High' },
                  { label: 'Critical', value: 'Critical' },
                ]}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Initial stage" name="stage">
              <Select
                options={[
                  { label: 'Onboarding', value: 'Onboarding' },
                  { label: 'In progress', value: 'In progress' },
                  { label: 'Client review', value: 'Client review' },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Target due date"
              name="dueDate"
              rules={[{ required: true, message: 'Enter due date' }]}
            >
              <Input placeholder="30 Jan 2027" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </FloatingDrawer>
  );
};

export default NewProjectDrawer;
