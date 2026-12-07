'use client';

import React, { useState } from 'react';
import { Card, Col, Row, Tag } from 'antd';
import { Plus, Sparkles } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_TEMPLATES } from './data/templatesData';
import type { AiTemplate, NewTemplateFormValues } from './types';
import { NewTemplateDrawer } from './components/NewTemplateDrawer';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<AiTemplate[]>(INITIAL_TEMPLATES);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleCreate = (values: NewTemplateFormValues) => {
    setTemplates((prev) => [
      {
        key: String(Date.now()),
        ...values,
        usageCount: 0,
      },
      ...prev,
    ]);
    notify.success(`Template "${values.name}" created.`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            AI templates
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Standardised document prompts and section schemas for AI Doc Studio.
          </p>
        </div>
        <CustomButton
          variant="ai"
          icon={<Plus size={15} strokeWidth={1.8} />}
          onClick={() => setDrawerOpen(true)}
        >
          New AI template
        </CustomButton>
      </div>

      <Row gutter={[16, 16]}>
        {templates.map((tpl) => (
          <Col key={tpl.key} xs={24} md={12}>
            <Card
              style={{
                borderRadius: 'var(--radius-sm)',
                borderColor: 'var(--border-color)',
                height: '100%',
              }}
              styles={{ body: { padding: '16px 18px' } }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--color-ai-outline-bg)',
                    color: 'var(--color-ai)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sparkles size={15} strokeWidth={1.8} />
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Tag style={{ borderRadius: 9999, margin: 0 }}>{tpl.department}</Tag>
                  <Tag color="purple" style={{ borderRadius: 9999, margin: 0 }}>
                    {tpl.category}
                  </Tag>
                </div>
              </div>
              <div style={{ fontSize: 'var(--font-size-base)', fontWeight: 600, color: 'var(--text-heading)' }}>
                {tpl.name}
              </div>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', margin: '6px 0 12px' }}>
                {tpl.description}
              </p>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                Used in {tpl.usageCount} drafts
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <NewTemplateDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
