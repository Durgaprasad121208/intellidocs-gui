'use client';

import React, { useState } from 'react';
import { Card, Col, Input, Row, Select, Tag } from 'antd';
import { Copy, FileText, Sparkles } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { AI_STUDIO_PRESET } from './data/aiStudioData';

export default function AiStudioPage() {
  const [project, setProject] = useState(AI_STUDIO_PRESET.projects[0]);
  const [template, setTemplate] = useState(AI_STUDIO_PRESET.templates[0]);
  const [prompt, setPrompt] = useState(AI_STUDIO_PRESET.defaultPrompt);
  const [draft, setDraft] = useState(AI_STUDIO_PRESET.defaultDraft);

  const handleGenerate = () => {
    setDraft(
      `${template}\nProject: ${project}\n\nGenerated Draft:\n${prompt}\n\n1. Scope & Control Philosophy\nAll sequences execute on Siemens S7-1500 PLC with WinCC Unified HMI supervision and automatic failover.`
    );
    notify.success('AI draft generated.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            AI Doc Studio
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Generate FDS, FAT, SAT, and Control Philosophy drafts grounded in project files.
          </p>
        </div>
        <Tag color="purple" style={{ borderRadius: 9999 }}>
          11 drafts this month
        </Tag>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={10}>
          <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)', height: '100%' }} styles={{ body: { padding: '16px 18px' } }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginBottom: 6 }}>Project</div>
                <Select
                  style={{ width: '100%' }}
                  value={project}
                  onChange={setProject}
                  options={AI_STUDIO_PRESET.projects.map((p) => ({ label: p, value: p }))}
                />
              </div>

              <div>
                <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginBottom: 6 }}>Document template</div>
                <Select
                  style={{ width: '100%' }}
                  value={template}
                  onChange={setTemplate}
                  options={AI_STUDIO_PRESET.templates.map((t) => ({ label: t, value: t }))}
                />
              </div>

              <div>
                <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginBottom: 6 }}>Instructions</div>
                <Input.TextArea
                  rows={5}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>

              <CustomButton
                variant="ai"
                fullWidth
                icon={<Sparkles size={15} />}
                onClick={handleGenerate}
              >
                Draft with AI
              </CustomButton>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={14}>
          <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)', height: '100%' }} styles={{ body: { padding: '16px 18px' } }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <FileText size={15} color="var(--color-primary)" />
                Generated document preview
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <CustomButton
                  size="small"
                  variant="default"
                  icon={<Copy size={13} />}
                  onClick={() => {
                    navigator.clipboard?.writeText(draft);
                    notify.success('Draft copied to clipboard.');
                  }}
                >
                  Copy
                </CustomButton>
                <CustomButton
                  size="small"
                  variant="primary"
                  onClick={() => notify.success('Saved draft to project files.')}
                >
                  Save to project
                </CustomButton>
              </div>
            </div>
            <Input.TextArea
              rows={13}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              style={{ fontFamily: 'var(--font-family-code)', fontSize: 'var(--font-size-sm)' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
