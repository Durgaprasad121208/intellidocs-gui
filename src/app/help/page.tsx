'use client';

import React from 'react';
import { Card, Col, Row, Steps, Tag } from 'antd';
import {
  ArrowRightLeft,
  CheckCircle2,
  FolderKanban,
  ScanText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

export default function HelpPage() {
  const router = useRouter();

  const concepts = [
    {
      title: '1. Department Ownership & Transfer Flow',
      icon: <ArrowRightLeft size={18} color="var(--color-primary)" />,
      badge: 'Core Workflow',
      summary:
        'Each project belongs to an active department (e.g., Sales → Design → Engineering → QA). Employees upload drafts into nested folders, submit for review, and once approved by their Department Head, the project transfers cleanly to the next department.',
      actionLabel: 'Open Projects',
      route: ROUTES.PROJECTS.LIST,
    },
    {
      title: '2. OCR Legacy Document Digitization',
      icon: <ScanText size={18} color="var(--color-ai)" />,
      badge: 'AI Vision OCR',
      summary:
        'Inspect old scanned drawings, stamped certificates, handwritten field remarks, and faded PDFs side-by-side with automated text extraction, structured metadata parsing, contrast enhancement, and one-click Word/AI export.',
      actionLabel: 'Open OCR Archive',
      route: ROUTES.DOCUMENTS.OCR,
    },
    {
      title: '3. AI Doc Studio (Gemini 2.5 & GPT-4o)',
      icon: <Sparkles size={18} color="var(--color-ai)" />,
      badge: 'AI Copilot',
      summary:
        'Draft and refine technical specifications, FAT matrices, SOPs, and handover summaries per project using Gemini 2.5 Flash/Pro or OpenAI GPT-4o with persistent conversation history and instant .doc / PDF export.',
      actionLabel: 'Open AI Studio',
      route: ROUTES.DOCUMENTS.AI_STUDIO,
    },
    {
      title: '4. Role-Based Permissions & Governance',
      icon: <ShieldCheck size={18} color="#16a34a" />,
      badge: 'RBAC + Audit',
      summary:
        'Project visibility is scoped strictly to assigned members and department heads. Only the original document uploader can Submit, Edit, or Delete their documents, while every action writes to the tamper-evident Audit Trail.',
      actionLabel: 'View Audit Trail',
      route: ROUTES.AUDIT,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
          IntelliDocs Architecture, Concepts &amp; Demo Guide
        </h1>
        <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
          Interactive platform overview, department handover lifecycle, OCR legacy viewing, and Gemini AI setup.
        </p>
      </div>

      {/* End-to-End Lifecycle Visual */}
      <Card
        style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}
        title={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <FolderKanban size={16} color="var(--color-primary)" />
            End-to-End Document Lifecycle Concept
          </span>
        }
      >
        <Steps
          responsive
          current={3}
          items={[
            {
              title: 'Onboard & Assign',
              description: 'Admin sets active department, Head & team members',
            },
            {
              title: 'Upload & OCR Scan',
              description: 'Members upload files or digitize old scans via OCR',
            },
            {
              title: 'Submit & Dept Head Review',
              description: 'Draft → Submitted → Approved / Changes Requested',
            },
            {
              title: 'Department Transfer',
              description: 'Handover to next department once team docs are approved',
            },
            {
              title: 'Client Transmittal',
              description: 'Issue approved deliverable package with audit trail',
            },
          ]}
        />
      </Card>

      {/* Concept Cards */}
      <Row gutter={[16, 16]}>
        {concepts.map((c) => (
          <Col key={c.title} xs={24} md={12}>
            <Card
              style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)', height: '100%' }}
              styles={{ body: { padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10, height: '100%' } }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 'var(--font-size-base)' }}>
                  {c.icon}
                  {c.title}
                </span>
                <Tag color="purple" style={{ margin: 0, borderRadius: 9999 }}>{c.badge}</Tag>
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)', flex: 1 }}>
                {c.summary}
              </p>
              <div>
                <CustomButton size="small" variant="default" onClick={() => router.push(c.route)}>
                  {c.actionLabel}
                </CustomButton>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Gemini API Key Setup Card */}
      <Card
        style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }}
        title={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={16} color="var(--color-primary)" />
            Enabling Latest Google Gemini AI (Gemini 2.5 Flash &amp; Pro)
          </span>
        }
      >
        <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8, color: 'var(--text-secondary)' }}>
          <li>
            Visit{' '}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">
              Google AI Studio (aistudio.google.com/apikey)
            </a>{' '}
            and create an API key (starts with <code>AIza...</code>).
          </li>
          <li>
            Either click <strong>AI Key</strong> / <strong>Gemini Key</strong> directly inside{' '}
            <strong>AI Doc Studio</strong> or <strong>OCR Archive</strong> for instant demo testing, or add{' '}
            <code>GEMINI_API_KEY=your_key_here</code> and <code>GEMINI_MODEL=gemini-3-flash-preview</code> inside{' '}
            <code>intellidocs-gui/.env.local</code>.
          </li>
        </ol>
      </Card>
    </div>
  );
}
