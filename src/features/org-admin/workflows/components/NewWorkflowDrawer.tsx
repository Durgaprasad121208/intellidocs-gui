'use client';

import React from 'react';
import { Col, Form, Input, Row, Select, Switch } from 'antd';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import type { NewWorkflowFormValues } from '../types';

export interface NewWorkflowDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreate: (values: NewWorkflowFormValues) => void;
}

export const NewWorkflowDrawer: React.FC<NewWorkflowDrawerProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [form] = Form.useForm<NewWorkflowFormValues>();

  const handleFinish = (values: NewWorkflowFormValues) => {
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
      title="New handoff workflow"
      open={open}
      onClose={handleCancel}
      size={420}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <CustomButton variant="default" onClick={handleCancel}>
            Cancel
          </CustomButton>
          <CustomButton variant="primary" onClick={() => form.submit()}>
            Create rule
          </CustomButton>
        </div>
      }
    >
      <Form<NewWorkflowFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{ fromDept: 'PRC', toDept: 'AUT', requireApproval: true }}
      >
        <Form.Item
          label="Rule name"
          name="name"
          rules={[{ required: true, message: 'Enter rule name' }]}
        >
          <Input placeholder="e.g. Process to Automation fast-track" />
        </Form.Item>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item label="From department" name="fromDept">
              <Select
                options={['PRC', 'EIN', 'AUT', 'SWD', 'QDC', 'PMO'].map((d) => ({
                  label: d,
                  value: d,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="To department" name="toDept">
              <Select
                options={['PRC', 'EIN', 'AUT', 'SWD', 'QDC', 'PMO'].map((d) => ({
                  label: d,
                  value: d,
                }))}
              />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item
          label="Require manager approval"
          name="requireApproval"
          valuePropName="checked"
        >
          <Switch />
        </Form.Item>
      </Form>
    </FloatingDrawer>
  );
};

export default NewWorkflowDrawer;
