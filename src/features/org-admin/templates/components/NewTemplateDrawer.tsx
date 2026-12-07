'use client';

import React from 'react';
import { Col, Form, Input, Row, Select } from 'antd';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import type { NewTemplateFormValues } from '../types';

export interface NewTemplateDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreate: (values: NewTemplateFormValues) => void;
}

export const NewTemplateDrawer: React.FC<NewTemplateDrawerProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [form] = Form.useForm<NewTemplateFormValues>();

  const handleFinish = (values: NewTemplateFormValues) => {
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
      title="New AI template"
      open={open}
      onClose={handleCancel}
      size={440}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <CustomButton variant="default" onClick={handleCancel}>
            Cancel
          </CustomButton>
          <CustomButton variant="ai" onClick={() => form.submit()}>
            Create template
          </CustomButton>
        </div>
      }
    >
      <Form<NewTemplateFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{ category: 'Specification', department: 'AUT' }}
      >
        <Form.Item
          label="Template name"
          name="name"
          rules={[{ required: true, message: 'Enter template name' }]}
        >
          <Input placeholder="e.g. Cause & Effect Matrix" />
        </Form.Item>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item label="Category" name="category">
              <Select
                options={['Specification', 'Testing', 'Commissioning', 'Requirements'].map(
                  (c) => ({ label: c, value: c })
                )}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Department" name="department">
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
          label="Description"
          name="description"
          rules={[{ required: true, message: 'Enter description' }]}
        >
          <Input.TextArea rows={3} placeholder="Describe what this template generates..." />
        </Form.Item>
      </Form>
    </FloatingDrawer>
  );
};

export default NewTemplateDrawer;
