'use client';

import React, { useEffect, useState } from 'react';
import {
  Alert,
  Card,
  Col,
  Divider,
  Input,
  Result,
  Row,
  Spin,
  Tag,
} from 'antd';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Folder,
  FolderKanban,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import { CustomButton } from '@/components/ui';
import type {
  ApiResponse,
  ClientShareDocumentItem,
  ClientShareStatus,
  PublicClientDocumentResponse,
} from '@/lib/api/types';
import { notify } from '@/lib/utils/notification';

export interface PublicClientReviewPageProps {
  token: string;
}

const STATUS_DISPLAY: Record<
  ClientShareStatus,
  { label: string; color: string }
> = {
  SENT: { label: 'Awaiting Review', color: 'processing' },
  ACCEPTED: { label: 'Accepted', color: 'success' },
  REMARKS_ADDED: { label: 'Remarks Submitted', color: 'warning' },
};

export const PublicClientReviewPage: React.FC<PublicClientReviewPageProps> = ({
  token,
}) => {
  const [doc, setDoc] = useState<PublicClientDocumentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [remarksByDoc, setRemarksByDoc] = useState<Record<string, string>>({});
  const [singleRemarks, setSingleRemarks] = useState('');
  const [submittingAction, setSubmittingAction] = useState<
    'ACCEPT' | 'REMARKS' | null
  >(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/public/client-documents/${encodeURIComponent(token)}`, {
      method: 'GET',
      cache: 'no-store',
    })
      .then(async (response) => {
        const payload = (await response.json()) as ApiResponse<PublicClientDocumentResponse> & {
          message?: string;
        };
        if (!active) return;
        if (!response.ok || !payload?.data) {
          setErrorMsg(
            payload?.message ||
              'This document link is invalid or has been removed.'
          );
          setDoc(null);
          return;
        }
        const data = payload.data;
        setErrorMsg(null);
        setDoc(data);
        if (data.shareType === 'FOLDER' && Array.isArray(data.items) && data.items.length > 0) {
          setSelectedDocId(data.items[0].documentId);
          const initialRemarks: Record<string, string> = {};
          data.items.forEach((item) => {
            initialRemarks[item.documentId] = item.clientRemarks || '';
          });
          setRemarksByDoc(initialRemarks);
        } else {
          setSingleRemarks(data.clientRemarks || '');
        }
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Unable to load the shared document right now.');
        setDoc(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const isFolder =
    doc?.shareType === 'FOLDER' && Array.isArray(doc.items);
  const folderItems: ClientShareDocumentItem[] = isFolder
    ? doc!.items ?? []
    : [];
  const activeItem: ClientShareDocumentItem | null = isFolder
    ? folderItems.find((i) => i.documentId === selectedDocId) ??
      folderItems[0] ??
      null
    : null;

  const activeRemarks = isFolder && activeItem
    ? remarksByDoc[activeItem.documentId] ?? activeItem.clientRemarks ?? ''
    : singleRemarks;

  const setActiveRemarks = (value: string) => {
    if (isFolder && activeItem) {
      setRemarksByDoc((prev) => ({
        ...prev,
        [activeItem.documentId]: value,
      }));
    } else {
      setSingleRemarks(value);
    }
  };

  const handleSubmit = async (action: 'ACCEPT' | 'REMARKS') => {
    const cleanRemarks = activeRemarks.trim();
    if (action === 'REMARKS' && !cleanRemarks) {
      notify.warning('Please enter your remarks before submitting.');
      return;
    }

    setSubmittingAction(action);
    try {
      const response = await fetch(
        `/api/public/client-documents/${encodeURIComponent(token)}/feedback`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            documentId: isFolder && activeItem ? activeItem.documentId : undefined,
            action,
            remarks: cleanRemarks || undefined,
          }),
        }
      );
      const payload = (await response.json()) as ApiResponse<PublicClientDocumentResponse> & {
        message?: string;
      };
      if (!response.ok || !payload?.data) {
        notify.error(payload?.message || 'Failed to submit your response.');
        return;
      }
      const updated = payload.data;
      setDoc(updated);
      if (isFolder && Array.isArray(updated.items)) {
        const nextRemarks: Record<string, string> = {};
        updated.items.forEach((item) => {
          nextRemarks[item.documentId] = item.clientRemarks || '';
        });
        setRemarksByDoc(nextRemarks);
      } else {
        setSingleRemarks(updated.clientRemarks || '');
      }
      notify.success(
        action === 'ACCEPT'
          ? isFolder && activeItem
            ? `Accepted "${activeItem.documentName}".`
            : 'Document accepted successfully.'
          : isFolder && activeItem
            ? `Remarks submitted for "${activeItem.documentName}".`
            : 'Remarks sent to the project team.'
      );
    } catch {
      notify.error('Could not submit your response. Please try again.');
    } finally {
      setSubmittingAction(null);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          background: '#f4f7f4',
        }}
      >
        <Spin size="large" />
        <span style={{ color: '#4b5563', fontSize: 14 }}>
          Loading shared {isFolder ? 'folder' : 'document'}...
        </span>
      </div>
    );
  }

  if (errorMsg || !doc) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          background: '#f4f7f4',
        }}
      >
        <Card
          style={{
            maxWidth: 520,
            width: '100%',
            borderRadius: 12,
            borderColor: '#d9e3da',
          }}
        >
          <Result
            status="warning"
            title="Review Link Unavailable"
            subTitle={
              errorMsg || 'This shared link may be expired or no longer valid.'
            }
          />
        </Card>
      </div>
    );
  }

  const displayName =
    isFolder && activeItem ? activeItem.documentName : doc.documentName;
  const displayVersion =
    isFolder && activeItem ? activeItem.documentVersion : doc.documentVersion;
  const displayUrl =
    isFolder && activeItem ? activeItem.documentUrl : doc.documentUrl;
  const displayDescription =
    isFolder && activeItem
      ? activeItem.documentDescription
      : doc.documentDescription;
  const displayStatus: ClientShareStatus =
    isFolder && activeItem
      ? activeItem.status || 'SENT'
      : doc.status || 'SENT';
  const displayRemarks =
    isFolder && activeItem ? activeItem.clientRemarks : doc.clientRemarks;
  const displayRespondedAt =
    isFolder && activeItem ? activeItem.respondedAt : doc.respondedAt;

  const lowerUrl = (displayUrl || '').toLowerCase();
  const lowerName = (displayName || '').toLowerCase();
  const isPdf = Boolean(
    lowerUrl.includes('.pdf') || lowerName.endsWith('.pdf')
  );
  const isImage = Boolean(
    /\.(png|jpe?g|webp|gif|bmp|tiff?)(?:$|\?)/i.test(lowerUrl) ||
      /\.(png|jpe?g|webp|gif|bmp|tiff?)$/i.test(lowerName)
  );
  const statusMeta = STATUS_DISPLAY[displayStatus] ?? STATUS_DISPLAY.SENT;
  const overallStatusMeta =
    STATUS_DISPLAY[doc.status || 'SENT'] ?? STATUS_DISPLAY.SENT;
  const isAccepted = displayStatus === 'ACCEPTED';
  const isExpired = Boolean(doc.expired);

  const acceptedCount = folderItems.filter((i) => i.status === 'ACCEPTED').length;
  const remarksCount = folderItems.filter(
    (i) => i.status === 'REMARKS_ADDED'
  ).length;
  const pendingCount = folderItems.length - acceptedCount - remarksCount;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #f0f5ef 0%, #f8faf8 100%)',
        paddingBottom: 48,
      }}
    >
      {/* Top Brand Header */}
      <header
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #dfe7df',
          padding: '14px 24px',
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                backgroundColor: '#1b5e20',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              I
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>
                IntelliDocs Client Portal
              </div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>
                {doc.companyName || 'External Document Review'} · No login
                required
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tag
              icon={<ShieldCheck size={12} style={{ marginRight: 4 }} />}
              color="green"
              style={{ borderRadius: 9999, margin: 0, padding: '2px 10px' }}
            >
              Secure Share Link
            </Tag>
            <Tag
              color={isExpired ? 'error' : overallStatusMeta.color}
              style={{ borderRadius: 9999, margin: 0, padding: '2px 10px' }}
            >
              {isExpired ? 'Link Expired' : overallStatusMeta.label}
            </Tag>
          </div>
        </div>
      </header>

      <main
        style={{
          maxWidth: 1280,
          margin: '24px auto 0',
          padding: '0 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {isExpired && (
          <Alert
            type="error"
            showIcon
            title="This share link has expired"
            description="You can still view the documents below, or contact the project team for a fresh review link."
          />
        )}

        {/* Package Summary Card */}
        <Card
          style={{ borderRadius: 12, borderColor: '#dce4dd' }}
          styles={{ body: { padding: '20px 24px' } }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Tag
                  icon={<FolderKanban size={12} style={{ marginRight: 4 }} />}
                  style={{ borderRadius: 9999, margin: 0 }}
                >
                  {doc.projectCode ? `${doc.projectCode} · ` : ''}
                  {doc.projectName || 'Project'}
                </Tag>
                {doc.departmentName && (
                  <Tag
                    icon={<Building2 size={12} style={{ marginRight: 4 }} />}
                    style={{ borderRadius: 9999, margin: 0 }}
                  >
                    {doc.departmentName}
                  </Tag>
                )}
                {isFolder ? (
                  <Tag
                    color="processing"
                    icon={<Folder size={12} style={{ marginRight: 4 }} />}
                    style={{ borderRadius: 9999, margin: 0 }}
                  >
                    Folder Package · {folderItems.length} files
                  </Tag>
                ) : (
                  <Tag color="purple" style={{ borderRadius: 9999, margin: 0 }}>
                    {doc.documentVersion || 'Rev A'}
                  </Tag>
                )}
              </div>

              <h1
                style={{
                  margin: '4px 0 0',
                  fontSize: 22,
                  fontWeight: 700,
                  color: '#111827',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                {isFolder ? (
                  <Folder size={22} color="#1b5e20" />
                ) : (
                  <FileText size={22} color="#1b5e20" />
                )}
                {isFolder ? doc.folderName || doc.documentName : doc.documentName}
              </h1>

              {isFolder && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
                  <Tag color="success" style={{ borderRadius: 9999, margin: 0 }}>
                    {acceptedCount} Accepted
                  </Tag>
                  <Tag color="warning" style={{ borderRadius: 9999, margin: 0 }}>
                    {remarksCount} With Remarks
                  </Tag>
                  <Tag color="processing" style={{ borderRadius: 9999, margin: 0 }}>
                    {pendingCount} Pending Review
                  </Tag>
                </div>
              )}

              {!isFolder && doc.documentDescription && (
                <p style={{ margin: 0, color: '#4b5563', fontSize: 14 }}>
                  {doc.documentDescription}
                </p>
              )}

              <div
                style={{
                  display: 'flex',
                  gap: 18,
                  flexWrap: 'wrap',
                  fontSize: 12,
                  color: '#6b7280',
                  marginTop: 4,
                }}
              >
                <span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}>
                  <User size={13} />
                  Shared for: <strong>{doc.clientName}</strong>
                  {doc.clientOrganization ? ` (${doc.clientOrganization})` : ''}
                </span>
                <span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}>
                  <Send size={13} />
                  Sent by: <strong>{doc.sentByName || 'Department Head'}</strong>
                </span>
                {doc.sentAt && (
                  <span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}>
                    <Calendar size={13} />
                    {new Date(doc.sentAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            {displayUrl && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <CustomButton
                  variant="default"
                  icon={<ExternalLink size={14} />}
                  onClick={() => window.open(displayUrl, '_blank')}
                >
                  Open full document
                </CustomButton>
                <CustomButton
                  variant="primary"
                  icon={<Download size={14} />}
                  onClick={() => {
                    const a = document.createElement('a');
                    a.href = displayUrl;
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                    a.download = displayName;
                    a.click();
                  }}
                >
                  Download
                </CustomButton>
              </div>
            )}
          </div>

          {doc.sentMessage && (
            <div
              style={{
                marginTop: 14,
                padding: '10px 14px',
                borderRadius: 8,
                backgroundColor: '#f1f8f2',
                borderLeft: '4px solid #2e7d32',
                fontSize: 13,
                color: '#1f2d24',
              }}
            >
              <strong>Note from {doc.sentByName || 'Department Head'}:</strong>{' '}
              {doc.sentMessage}
            </div>
          )}
        </Card>

        {/* Folder Document Selector Bar */}
        {isFolder && (
          <Card
            title={`Documents in Folder (${folderItems.length}) — select any document to preview & give feedback`}
            style={{ borderRadius: 12, borderColor: '#dce4dd' }}
            styles={{ body: { padding: 12 } }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: 10,
              }}
            >
              {folderItems.map((item) => {
                const isSelected = activeItem?.documentId === item.documentId;
                const iStatus =
                  STATUS_DISPLAY[item.status || 'SENT'] ?? STATUS_DISPLAY.SENT;
                return (
                  <button
                    key={item.documentId}
                    type="button"
                    onClick={() => setSelectedDocId(item.documentId)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: isSelected
                        ? '2px solid #1b5e20'
                        : '1px solid #d9e3da',
                      backgroundColor: isSelected ? '#f1f8f2' : '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          fontWeight: 600,
                          fontSize: 13,
                          color: '#111827',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <FileText size={14} color="#1b5e20" />
                        {item.documentName}
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={{ fontSize: 11, color: '#6b7280' }}>
                        {item.folderName ? `${item.folderName} · ` : ''}
                        {item.documentVersion || 'Rev A'}
                      </span>
                      <Tag
                        color={iStatus.color}
                        style={{ borderRadius: 9999, margin: 0, fontSize: 11 }}
                      >
                        {iStatus.label}
                      </Tag>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        )}

        <Row gutter={[18, 18]}>
          {/* Left: Document Preview */}
          <Col xs={24} lg={14}>
            <Card
              title={
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={16} color="#1b5e20" />
                  {displayName}
                  <Tag color="purple" style={{ margin: 0, borderRadius: 9999 }}>
                    {displayVersion || 'Rev A'}
                  </Tag>
                </span>
              }
              style={{ borderRadius: 12, borderColor: '#dce4dd', height: '100%' }}
              styles={{ body: { padding: 14 } }}
            >
              {displayDescription && isFolder && (
                <p style={{ margin: '0 0 10px', color: '#4b5563', fontSize: 13 }}>
                  {displayDescription}
                </p>
              )}

              {!displayUrl ? (
                <div
                  style={{
                    minHeight: 360,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#6b7280',
                    gap: 8,
                  }}
                >
                  <FileText size={32} />
                  <span>No file preview attached to this document.</span>
                </div>
              ) : isPdf ? (
                <iframe
                  src={displayUrl}
                  title={displayName}
                  style={{
                    width: '100%',
                    height: 540,
                    border: '1px solid #e5e7eb',
                    borderRadius: 8,
                  }}
                />
              ) : isImage ? (
                <div
                  style={{
                    minHeight: 400,
                    maxHeight: 560,
                    overflow: 'auto',
                    backgroundColor: '#1f2937',
                    borderRadius: 8,
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={displayUrl}
                    alt={displayName}
                    style={{
                      maxWidth: '100%',
                      maxHeight: 520,
                      objectFit: 'contain',
                    }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    minHeight: 360,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                    background: '#f9fafb',
                    borderRadius: 8,
                    border: '1px dashed #cbd5e1',
                    padding: 24,
                    textAlign: 'center',
                  }}
                >
                  <FileText size={40} color="#1b5e20" />
                  <div style={{ fontWeight: 600, fontSize: 16 }}>
                    {displayName}
                  </div>
                  <p style={{ margin: 0, color: '#6b7280', maxWidth: 380 }}>
                    Direct inline preview is not available for this file format.
                    Download or open the document in a new tab to review it.
                  </p>
                  <CustomButton
                    variant="primary"
                    icon={<ExternalLink size={14} />}
                    onClick={() => window.open(displayUrl, '_blank')}
                  >
                    Open Document
                  </CustomButton>
                </div>
              )}
            </Card>
          </Col>

          {/* Right: Accept or Submit Remarks for Selected Document */}
          <Col xs={24} lg={10}>
            <Card
              title={
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <span>
                    {isFolder
                      ? `Feedback · ${displayName}`
                      : 'Your Review & Decision'}
                  </span>
                  <Tag
                    color={statusMeta.color}
                    style={{ borderRadius: 9999, margin: 0 }}
                  >
                    {statusMeta.label}
                  </Tag>
                </div>
              }
              style={{ borderRadius: 12, borderColor: '#dce4dd' }}
              styles={{ body: { padding: 20 } }}
            >
              {displayStatus === 'ACCEPTED' && (
                <Alert
                  type="success"
                  showIcon
                  icon={<CheckCircle2 size={16} />}
                  title="Document Accepted"
                  description={
                    <div>
                      <div>
                        You accepted this document
                        {displayRespondedAt
                          ? ` on ${new Date(displayRespondedAt).toLocaleString()}`
                          : ''}
                        .
                      </div>
                      {displayRemarks && (
                        <div style={{ marginTop: 6 }}>
                          <strong>Remarks:</strong> {displayRemarks}
                        </div>
                      )}
                    </div>
                  }
                  style={{ marginBottom: 16 }}
                />
              )}

              {displayStatus === 'REMARKS_ADDED' && (
                <Alert
                  type="warning"
                  showIcon
                  icon={<Clock size={16} />}
                  title="Remarks Submitted"
                  description={
                    <div>
                      Your feedback for <strong>{displayName}</strong> was sent
                      to the project team
                      {displayRespondedAt
                        ? ` on ${new Date(displayRespondedAt).toLocaleString()}`
                        : ''}
                      . You can update your remarks or accept this document
                      below.
                    </div>
                  }
                  style={{ marginBottom: 16 }}
                />
              )}

              {!isExpired && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: 13,
                        color: '#1f2937',
                        marginBottom: 6,
                      }}
                    >
                      Remarks / Comments{' '}
                      <span style={{ color: '#6b7280', fontWeight: 400 }}>
                        (optional when accepting, required when requesting
                        changes)
                      </span>
                    </div>
                    <Input.TextArea
                      rows={6}
                      value={activeRemarks}
                      onChange={(e) => setActiveRemarks(e.target.value)}
                      disabled={Boolean(submittingAction) || isAccepted}
                      placeholder={`Write observations, corrections, or approval notes for "${displayName}"...`}
                    />
                  </div>

                  {!isAccepted && (
                    <>
                      <Divider style={{ margin: '4px 0' }} />
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10,
                        }}
                      >
                        <CustomButton
                          variant="primary"
                          fullWidth
                          size="large"
                          icon={<CheckCircle2 size={16} />}
                          loading={submittingAction === 'ACCEPT'}
                          disabled={Boolean(submittingAction)}
                          onClick={() => void handleSubmit('ACCEPT')}
                        >
                          {isFolder ? `Accept "${displayName}"` : 'Accept Document'}
                        </CustomButton>

                        <CustomButton
                          variant="default"
                          fullWidth
                          size="large"
                          icon={<MessageSquarePlus size={16} />}
                          loading={submittingAction === 'REMARKS'}
                          disabled={Boolean(submittingAction)}
                          onClick={() => void handleSubmit('REMARKS')}
                        >
                          {displayStatus === 'REMARKS_ADDED'
                            ? 'Update Remarks'
                            : 'Submit Remarks / Request Changes'}
                        </CustomButton>
                      </div>
                    </>
                  )}
                </div>
              )}

              {doc.expiresAt && !isExpired && (
                <div
                  style={{
                    marginTop: 18,
                    fontSize: 12,
                    color: '#6b7280',
                    textAlign: 'center',
                  }}
                >
                  This review link stays active until{' '}
                  {new Date(doc.expiresAt).toLocaleDateString()}.
                </div>
              )}
            </Card>
          </Col>
        </Row>
      </main>
    </div>
  );
};

export default PublicClientReviewPage;
