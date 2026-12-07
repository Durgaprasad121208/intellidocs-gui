'use client';

import React, { useEffect } from 'react';
import { Col, Form, Input, Row, Select, Switch } from 'antd';
import { Check } from 'lucide-react';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { DEPARTMENT_COLORS } from '../data/departmentsData';
import type { DepartmentItem, NewDepartmentFormValues } from '../types';
import styles from '../DepartmentsPage.module.css';

export interface NewDepartmentDrawerProps {
  open: boolean;
  editingDepartment?: DepartmentItem | null;
  availableCodes: string[];
  onClose: () => void;
  onSave: (values: NewDepartmentFormValues, editingKey?: string) => void;
}

export const NewDepartmentDrawer: React.FC<NewDepartmentDrawerProps> = ({
  open,
  editingDepartment,
  availableCodes,
  onClose,
  onSave,
}) => {
  const [form] = Form.useForm<NewDepartmentFormValues>();
  const selectedColor = Form.useWatch('color', form) ?? DEPARTMENT_COLORS[0];
  const selectedCodes = Form.useWatch('canSendTo', form) ?? [];

  useEffect(() => {
    if (!open) return;
    if (editingDepartment) {
      form.setFieldsValue({
        name: editingDepartment.name,
        code: editingDepartment.code,
        company: editingDepartment.company,
        managerName: editingDepartment.managerName,
        color: editingDepartment.color,
        canSendTo: editingDepartment.canSendTo,
        useAiDocStudio: editingDepartment.useAiDocStudio,
      });
    } else {
      form.resetFields();
    }
  }, [open, editingDepartment, form]);

  const handleToggleSendTo = (code: string) => {
    const next = selectedCodes.includes(code)
      ? selectedCodes.filter((c) => c !== code)
      : [...selectedCodes, code];
    form.setFieldValue('canSendTo', next);
  };

  const handleFinish = (values: NewDepartmentFormValues) => {
    onSave(values, editingDepartment?.key);
    form.resetFields();
    onClose();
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
      size={420}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <CustomButton variant="default" onClick={handleCancel}>
            Cancel
          </CustomButton>
          <CustomButton
            variant="primary"
            icon={<Check size={15} strokeWidth={2} />}
            onClick={() => form.submit()}
          >
            {isEdit ? 'Save changes' : 'Create department'}
          </CustomButton>
        </div>
      }
    >
      <Form<NewDepartmentFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{
          company: 'All companies',
          managerName: 'Anil Gupta',
          color: DEPARTMENT_COLORS[0],
          canSendTo: ['PRC', 'EIN', 'AUT', 'QDC'],
          useAiDocStudio: true,
        }}
      >
        <Form.Item
          label="Department name"
          name="name"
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
              <Input placeholder="MEC" maxLength={6} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={14}>
            <Form.Item label="Company" name="company">
              <Select
                options={[
                  { label: 'All companies', value: 'All companies' },
                  { label: 'Mantix Digital', value: 'Mantix Digital' },
                  { label: 'Nexsys Automations', value: 'Nexsys Automations' },
                  { label: 'Stability', value: 'Stability' },
                ]}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Department manager"
          name="managerName"
          rules={[{ required: true, message: 'Select a manager' }]}
        >
          <Select
            options={[
              { label: 'Anil Gupta', value: 'Anil Gupta' },
              { label: 'Priya Nair', value: 'Priya Nair' },
              { label: 'Rahul Verma', value: 'Rahul Verma' },
              { label: 'Sneha Kulkarni', value: 'Sneha Kulkarni' },
              { label: 'Vikram Rao', value: 'Vikram Rao' },
              { label: 'Ananya Iyer', value: 'Ananya Iyer' },
            ]}
          />
        </Form.Item>

        <Form.Item label="Colour" name="color">
          <div className={styles.colorRow}>
            {DEPARTMENT_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Select colour ${hex}`}
                onClick={() => form.setFieldValue('color', hex)}
                className={`${styles.colorSwatch} ${
                  selectedColor === hex ? styles.colorSwatchActive : ''
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </Form.Item>

        <Form.Item label="Can send projects to" name="canSendTo">
          <div className={styles.handoffChips}>
            {availableCodes.map((code) => {
              const active = selectedCodes.includes(code);
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleToggleSendTo(code)}
                  className={`${styles.handoffChip} ${
                    active ? styles.handoffChipActive : ''
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>
        </Form.Item>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 4,
          }}
        >
          <span style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-primary)' }}>
            Use AI Doc Studio
          </span>
          <Form.Item name="useAiDocStudio" valuePropName="checked" noStyle>
            <Switch size="small" />
          </Form.Item>
        </div>
      </Form>
    </FloatingDrawer>
  );
};

export default NewDepartmentDrawer;
