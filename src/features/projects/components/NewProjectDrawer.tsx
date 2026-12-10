'use client';

import React, { useEffect } from 'react';
import { Col, DatePicker, Form, Input, InputNumber, Row, Select } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import type { CompanyResponse } from '@/lib/api';
import type {
  ProjectFormValues,
  ProjectItem,
  ProjectPriority,
  ProjectStage,
} from '../types';

export interface NewProjectDrawerProps {
  open: boolean;
  companies: CompanyResponse[];
  defaultCompanyId?: string;
  editingProject?: ProjectItem | null;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (values: ProjectFormValues) => Promise<void> | void;
}

interface InternalProjectFormValues {
  companyId: string;
  code?: string;
  name: string;
  client?: string;
  stage: ProjectStage;
  priority: ProjectPriority;
  progress: number;
  description?: string;
  startDate?: Dayjs | null;
  endDate?: Dayjs | null;
}

export const NewProjectDrawer: React.FC<NewProjectDrawerProps> = ({
  open,
  companies,
  defaultCompanyId,
  editingProject,
  submitting = false,
  onClose,
  onSubmit,
}) => {
  const [form] = Form.useForm<InternalProjectFormValues>();
  const isEditing = Boolean(editingProject);

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      form.setFieldsValue({
        companyId: editingProject.companyId ?? defaultCompanyId,
        code: editingProject.code,
        name: editingProject.name,
        client: editingProject.client,
        stage: (editingProject.stage as ProjectStage) || 'Onboarding',
        priority: (editingProject.priority as ProjectPriority) || 'Medium',
        progress: editingProject.progress ?? 0,
        description: editingProject.description,
        startDate: editingProject.startDate
          ? dayjs(editingProject.startDate)
          : null,
        endDate: editingProject.endDate ? dayjs(editingProject.endDate) : null,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        companyId:
          defaultCompanyId && defaultCompanyId !== 'All'
            ? defaultCompanyId
            : companies[0]?.id,
        stage: 'Onboarding',
        priority: 'Medium',
        progress: 0,
      });
    }
  }, [open, editingProject, defaultCompanyId, companies, form]);

  const handleFinish = async (values: InternalProjectFormValues) => {
    await onSubmit({
      companyId: values.companyId,
      code: values.code?.trim().toUpperCase() || undefined,
      name: values.name.trim(),
      client: values.client?.trim() || undefined,
      stage: values.stage,
      priority: values.priority,
      progress: values.progress ?? 0,
      description: values.description?.trim() || undefined,
      startDate: values.startDate
        ? values.startDate.format('YYYY-MM-DD')
        : undefined,
      endDate: values.endDate
        ? values.endDate.format('YYYY-MM-DD')
        : undefined,
    });
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <FloatingDrawer
      title={isEditing ? 'Edit project' : 'Onboard project'}
      open={open}
      onClose={handleCancel}
      size={480}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <CustomButton
            variant="default"
            onClick={handleCancel}
            disabled={submitting}
          >
            Cancel
          </CustomButton>
          <CustomButton
            variant="primary"
            loading={submitting}
            onClick={() => form.submit()}
          >
            {isEditing ? 'Save changes' : 'Onboard project'}
          </CustomButton>
        </div>
      }
    >
      <Form<InternalProjectFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
      >
        {!isEditing && (
          <Form.Item
            label="Company"
            name="companyId"
            rules={[{ required: true, message: 'Select a company' }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Select company"
              options={companies.map((c) => ({
                label: c.name,
                value: c.id,
              }))}
            />
          </Form.Item>
        )}

        <Row gutter={12}>
          <Col xs={24} sm={9}>
            <Form.Item label="Project code" name="code">
              <Input placeholder="PRJ-2055" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={15}>
            <Form.Item
              label="Project title"
              name="name"
              rules={[{ required: true, message: 'Enter project title' }]}
            >
              <Input placeholder="e.g. WTP PLC Upgrade" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Client" name="client">
          <Input placeholder="e.g. Kaveri Municipal Water Board" />
        </Form.Item>

        <Row gutter={12}>
          <Col xs={24} sm={8}>
            <Form.Item label="Stage" name="stage">
              <Select
                options={[
                  { label: 'Onboarding', value: 'Onboarding' },
                  { label: 'In progress', value: 'In progress' },
                  { label: 'Client review', value: 'Client review' },
                  { label: 'Closed', value: 'Closed' },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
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
          <Col xs={24} sm={8}>
            <Form.Item label="Progress (%)" name="progress">
              <InputNumber min={0} max={100} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Start date" name="startDate">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Due date" name="endDate">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Description" name="description">
          <Input.TextArea
            rows={3}
            placeholder="Describe project scope and deliverables..."
          />
        </Form.Item>
      </Form>
    </FloatingDrawer>
  );
};

export default NewProjectDrawer;
