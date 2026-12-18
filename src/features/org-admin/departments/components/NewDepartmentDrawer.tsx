'use client';

import React, { useEffect, useMemo } from 'react';
import { Col, Form, Input, Row, Select } from 'antd';
import { Check } from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import type { CompanyResponse, UserResponse } from '@/lib/api';
import type { DepartmentFormValues, DepartmentItem } from '../types';

export interface NewDepartmentDrawerProps {
  open: boolean;
  editingDepartment?: DepartmentItem | null;
  companies: CompanyResponse[];
  users?: UserResponse[];
  submitting?: boolean;
  onClose: () => void;
  onSave: (values: DepartmentFormValues, editingId?: string) => Promise<void> | void;
}

export const NewDepartmentDrawer: React.FC<NewDepartmentDrawerProps> = ({
  open,
  editingDepartment,
  companies,
  users = [],
  submitting = false,
  onClose,
  onSave,
}) => {
  const [form] = Form.useForm<DepartmentFormValues>();
  const selectedCompanyId = Form.useWatch('companyId', form);

  const companyUsers = useMemo(() => {
    if (!selectedCompanyId) return users;
    return users.filter(
      (u) => !u.companyResponse?.id || u.companyResponse.id === selectedCompanyId
    );
  }, [selectedCompanyId, users]);

  useEffect(() => {
    if (!open) return;
    if (editingDepartment) {
      form.setFieldsValue({
        departmentName: editingDepartment.departmentName,
        code: editingDepartment.code,
        description: editingDepartment.description,
        companyId: editingDepartment.companyResponse?.id,
        departmentHeadId: editingDepartment.departmentHeadId,
      });
    } else {
      form.resetFields();
      if (companies.length > 0) {
        form.setFieldValue('companyId', companies[0].id);
      }
    }
  }, [open, editingDepartment, companies, form]);

  const handleFinish = async (values: DepartmentFormValues) => {
    await onSave(
      {
        departmentName: values.departmentName.trim(),
        code: values.code.trim().toUpperCase(),
        description: values.description?.trim() || undefined,
        companyId: values.companyId,
        departmentHeadId: values.departmentHeadId || undefined,
      },
      editingDepartment?.id
    );
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const isEdit = Boolean(editingDepartment);

  return (
    <FloatingDrawer
      title={isEdit ? 'Edit department' : 'New department'}
      open={open}
      onClose={handleCancel}
      size={440}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <CustomButton variant="default" onClick={handleCancel} disabled={submitting}>
            Cancel
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Check size={15} strokeWidth={2} />}
            loading={submitting}
            onClick={() => form.submit()}
          >
            {isEdit ? 'Save changes' : 'Create department'}
          </CustomButton>
        </div>
      }
    >
      <Form<DepartmentFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
      >
        <Form.Item
          label="Department name"
          name="departmentName"
          rules={[{ required: true, message: 'Please enter department name' }]}
        >
          <Input placeholder="e.g. Mechanical Engineering" />
        </Form.Item>

        <Row gutter={12}>
          <Col xs={24} sm={10}>
            <Form.Item
              label="Code"
              name="code"
              rules={[{ required: true, message: 'Enter code' }]}
            >
              <Input placeholder="MEC" maxLength={12} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={14}>
            <Form.Item
              label="Company"
              name="companyId"
              rules={[{ required: true, message: 'Select a company' }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                placeholder="Select company"
                onChange={() => form.setFieldValue('departmentHeadId', undefined)}
                options={companies.map((c) => ({
                  label: c.name,
                  value: c.id,
                }))}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Department head"
          name="departmentHeadId"
          extra="Assigned user approves department documents and transfers projects to the next department."
        >
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Select department head user"
            options={companyUsers.map((u) => ({
              label: `${u.firstName} ${u.lastName} (${u.email})`,
              value: u.id,
            }))}
          />
        </Form.Item>

        <Form.Item label="Description" name="description">
          <Input.TextArea
            rows={3}
            placeholder="Describe department responsibilities and scope..."
          />
        </Form.Item>
      </Form>
    </FloatingDrawer>
  );
};

export default NewDepartmentDrawer;
