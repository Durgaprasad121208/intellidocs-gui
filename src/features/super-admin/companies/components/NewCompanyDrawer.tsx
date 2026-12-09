'use client';

import React, { useEffect } from 'react';
import { Col, Form, Input, Row, Select } from 'antd';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import type { CompanyFormValues, CompanyItem } from '../types';

export interface NewCompanyDrawerProps {
  open: boolean;
  editingCompany?: CompanyItem | null;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (values: CompanyFormValues) => Promise<void> | void;
}

const INDUSTRY_OPTIONS = [
  { label: 'Digital engineering', value: 'Digital engineering' },
  { label: 'Industrial automation', value: 'Industrial automation' },
  { label: 'Power & utilities', value: 'Power & utilities' },
  { label: 'Water treatment', value: 'Water treatment' },
  { label: 'Process engineering', value: 'Process engineering' },
  { label: 'Pharma compliance', value: 'Pharma compliance' },
  { label: 'Grid & substations', value: 'Grid & substations' },
  { label: 'Marine automation', value: 'Marine automation' },
];

export const NewCompanyDrawer: React.FC<NewCompanyDrawerProps> = ({
  open,
  editingCompany,
  submitting = false,
  onClose,
  onSubmit,
}) => {
  const [form] = Form.useForm<CompanyFormValues>();
  const isEditing = Boolean(editingCompany);

  useEffect(() => {
    if (!open) return;
    if (editingCompany) {
      form.setFieldsValue({
        name: editingCompany.name,
        registrationNumber: editingCompany.registrationNumber,
        industry: editingCompany.industry,
        homeCountry: editingCompany.homeCountry,
        portalURL: editingCompany.portalURL,
        email: editingCompany.email,
        webSite: editingCompany.webSite,
        workAddress: editingCompany.workAddress,
        officeAddress: editingCompany.officeAddress,
        city: editingCompany.city,
        postCode: editingCompany.postCode,
        state: editingCompany.state,
        countryOrRegion: editingCompany.countryOrRegion,
        telephone: editingCompany.telephone,
        fax: editingCompany.fax,
      });
    } else {
      form.resetFields();
    }
  }, [open, editingCompany, form]);

  const handleFinish = async (values: CompanyFormValues) => {
    await onSubmit(values);
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <FloatingDrawer
      title={isEditing ? 'Edit company' : 'Onboard company'}
      open={open}
      onClose={handleCancel}
      size={540}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <CustomButton variant="default" onClick={handleCancel} disabled={submitting}>
            Cancel
          </CustomButton>
          <CustomButton
            variant="primary"
            loading={submitting}
            onClick={() => form.submit()}
          >
            {isEditing ? 'Save changes' : 'Onboard company'}
          </CustomButton>
        </div>
      }
    >
      <Form<CompanyFormValues>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
      >
        <Row gutter={12}>
          <Col xs={24} sm={14}>
            <Form.Item
              label="Company name"
              name="name"
              rules={[{ required: true, message: 'Please enter company name' }]}
            >
              <Input placeholder="e.g. Vertex Controls Pvt Ltd" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={10}>
            <Form.Item label="Registration number" name="registrationNumber">
              <Input placeholder="REG-2026-001" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Company email"
              name="email"
              rules={[
                { required: true, message: 'Please enter company email' },
                { type: 'email', message: 'Enter a valid email' },
              ]}
            >
              <Input placeholder="contact@company.com" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Industry" name="industry">
              <Select
                allowClear
                placeholder="Select industry"
                options={INDUSTRY_OPTIONS}
              />
            </Form.Item>
          </Col>
        </Row>

        {!isEditing && (
          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Admin first name"
                name="adminFirstName"
                rules={[{ required: true, message: 'Enter admin first name' }]}
              >
                <Input placeholder="e.g. Sneha" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Admin last name"
                name="adminLastName"
                rules={[{ required: true, message: 'Enter admin last name' }]}
              >
                <Input placeholder="e.g. Patil" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Admin email"
                name="adminEmail"
                rules={[
                  { required: true, message: 'Enter admin email' },
                  { type: 'email', message: 'Enter a valid email' },
                ]}
              >
                <Input placeholder="admin@company.com" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label="Admin phone number" name="adminPhoneNumber">
                <Input placeholder="+91 9876543210" />
              </Form.Item>
            </Col>
          </Row>
        )}

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Website" name="webSite">
              <Input placeholder="https://company.com" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Portal URL" name="portalURL">
              <Input placeholder="https://portal.company.com" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Telephone" name="telephone">
              <Input placeholder="+91 22 4000 1234" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Fax" name="fax">
              <Input placeholder="+91 22 4000 1235" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Home country" name="homeCountry">
              <Input placeholder="India" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Country or region" name="countryOrRegion">
              <Input placeholder="Asia-Pacific" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={8}>
            <Form.Item label="City" name="city">
              <Input placeholder="Mumbai" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item label="State" name="state">
              <Input placeholder="Maharashtra" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item label="Post code" name="postCode">
              <Input placeholder="400001" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Work address" name="workAddress">
              <Input.TextArea rows={2} placeholder="Plant / work address" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Office address" name="officeAddress">
              <Input.TextArea rows={2} placeholder="Registered office address" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </FloatingDrawer>
  );
};

export default NewCompanyDrawer;
