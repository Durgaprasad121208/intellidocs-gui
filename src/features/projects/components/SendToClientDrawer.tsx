'use client';

import React, { useEffect, useState } from 'react';
import {
  Alert,
  Checkbox,
  Form,
  Input,
  Result,
  Select,
  Spin,
  Tag,
} from 'antd';
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Folder,
  Handshake,
  Plus,
  Send,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton, FloatingDrawer } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import {
  clientService,
  clientShareService,
  type ClientDocumentShareResponse,
  type ClientResponse,
  type ProjectDocumentsResponse,
} from '@/lib/api';
import { notify } from '@/lib/utils/notification';

export interface SendFolderTarget {
  folderId: string;
  folderName: string;
  departmentName?: string;
  directFileCount: number;
  totalFileCount: number;
  subfolderCount: number;
}

export interface SendToClientDrawerProps {
  open: boolean;
  document?: ProjectDocumentsResponse | null;
  folder?: SendFolderTarget | null;
  onClose: () => void;
  onSent?: (share: ClientDocumentShareResponse) => void;
}

export const SendToClientDrawer: React.FC<SendToClientDrawerProps> = ({
  open,
  document,
  folder,
  onClose,
  onSent,
}) => {
  const router = useRouter();
  const isFolderMode = Boolean(folder && !document);
  const [clients, setClients] = useState<ClientResponse[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentResult, setSentResult] =
    useState<ClientDocumentShareResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [form] = Form.useForm<{
    clientId: string;
    message?: string;
    includeSubfolders?: boolean;
  }>();

  useEffect(() => {
    if (!open) return;
    let active = true;
    form.resetFields();
    form.setFieldsValue({ includeSubfolders: true });
    clientService
      .getAll()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setClients(list.filter((c) => (c.status || 'ACTIVE') === 'ACTIVE'));
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load clients'
        );
        setClients([]);
      })
      .finally(() => {
        if (active) setLoadingClients(false);
      });
    return () => {
      active = false;
    };
  }, [open, form]);

  const handleClose = () => {
    setSentResult(null);
    setCopied(false);
    setLoadingClients(false);
    form.resetFields();
    onClose();
  };

  const handleSend = async (values: {
    clientId: string;
    message?: string;
    includeSubfolders?: boolean;
  }) => {
    setSending(true);
    try {
      if (isFolderMode && folder) {
        const res = await clientShareService.sendFolder({
          folderId: folder.folderId,
          clientId: values.clientId,
          message: values.message?.trim() || undefined,
          includeSubfolders: values.includeSubfolders !== false,
        });
        if (res?.data) {
          setSentResult(res.data);
          onSent?.(res.data);
          notify.success(
            `Folder "${folder.folderName}" sent to ${res.data.clientName} (${res.data.clientEmail}).`
          );
        }
      } else if (document) {
        const res = await clientShareService.send({
          documentId: document.id,
          clientId: values.clientId,
          message: values.message?.trim() || undefined,
        });
        if (res?.data) {
          setSentResult(res.data);
          onSent?.(res.data);
          notify.success(
            `Document sent to ${res.data.clientName} (${res.data.clientEmail}).`
          );
        }
      }
    } catch (err) {
      notify.error(
        err instanceof Error
          ? err.message
          : isFolderMode
            ? 'Failed to send folder to client'
            : 'Failed to send document to client'
      );
    } finally {
      setSending(false);
    }
  };

  const handleCopyLink = async () => {
    if (!sentResult?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(sentResult.shareUrl);
      setCopied(true);
      notify.success('Public review link copied to clipboard.');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      notify.warning('Please copy the link manually.');
    }
  };

  const includeSubfolders = Form.useWatch('includeSubfolders', form);
  const selectedFolderCount = folder
    ? includeSubfolders !== false
      ? folder.totalFileCount
      : folder.directFileCount
    : 0;

  return (
    <FloatingDrawer
      title={
        sentResult
          ? isFolderMode
            ? 'Folder Shared Successfully'
            : 'Document Shared Successfully'
          : isFolderMode
            ? `Send Folder to Client · ${folder?.folderName ?? ''}`
            : `Send to Client${document ? ` · ${document.documentName}` : ''}`
      }
      open={open}
      onClose={handleClose}
      size={480}
      destroyOnHidden
      footer={
        sentResult ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              icon={<ExternalLink size={14} />}
              onClick={() => window.open(sentResult.shareUrl, '_blank')}
            >
              Open Public Screen
            </CustomButton>
            <CustomButton variant="primary" onClick={handleClose}>
              Done
            </CustomButton>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton variant="default" onClick={handleClose}>
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              icon={<Send size={14} />}
              loading={sending}
              disabled={
                clients.length === 0 ||
                (isFolderMode && selectedFolderCount === 0)
              }
              onClick={() => form.submit()}
            >
              {isFolderMode ? 'Send Folder to Client' : 'Send to Client'}
            </CustomButton>
          </div>
        )
      }
    >
      {sentResult ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Result
            status="success"
            title={
              sentResult.shareType === 'FOLDER'
                ? `Folder link generated (${sentResult.items?.length ?? 0} documents)!`
                : 'Public review link generated!'
            }
            subTitle={`Shared with ${sentResult.clientName} (${sentResult.clientEmail})${
              sentResult.emailSent
                ? ' — email notification queued.'
                : ' — share the link below directly.'
            }`}
            style={{ padding: '12px 0' }}
          />
          <div
            style={{
              padding: 12,
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-soft)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <span
              style={{
                fontSize: 'var(--font-size-xs)',
                fontWeight: 600,
                color: 'var(--text-secondary)',
              }}
            >
              Public Client Link (No Login Required)
            </span>
            <Input.TextArea
              readOnly
              autoSize={{ minRows: 2, maxRows: 4 }}
              value={sentResult.shareUrl}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <CustomButton
                variant="primary"
                size="small"
                icon={copied ? <Check size={13} /> : <Copy size={13} />}
                onClick={() => void handleCopyLink()}
              >
                {copied ? 'Copied!' : 'Copy link'}
              </CustomButton>
              <CustomButton
                variant="default"
                size="small"
                icon={<ExternalLink size={13} />}
                onClick={() => window.open(sentResult.shareUrl, '_blank')}
              >
                Preview page
              </CustomButton>
            </div>
          </div>
          <Alert
            type="info"
            showIcon
            title="What happens next?"
            description={
              sentResult.shareType === 'FOLDER'
                ? 'Your client will see every document inside this folder without logging in, and can accept or submit remarks individually for each document. Every response updates that exact document in the project and notifies your team.'
                : "Your client can view/download the document without logging in, accept it, or add remarks. Any response will appear immediately inside the project's Client Feedback tab and notify the team."
            }
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {isFolderMode && folder ? (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color-light)',
                backgroundColor: 'var(--bg-soft)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontWeight: 600,
                  color: 'var(--text-heading)',
                }}
              >
                <Folder size={16} color="var(--color-primary)" />
                {folder.folderName}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Tag color="processing" style={{ margin: 0 }}>
                  Folder Package
                </Tag>
                {folder.departmentName && (
                  <Tag style={{ margin: 0 }}>{folder.departmentName}</Tag>
                )}
                <Tag color="purple" style={{ margin: 0 }}>
                  {selectedFolderCount}{' '}
                  {selectedFolderCount === 1 ? 'document' : 'documents'}
                </Tag>
                {folder.subfolderCount > 0 && (
                  <Tag style={{ margin: 0 }}>
                    {folder.subfolderCount}{' '}
                    {folder.subfolderCount === 1 ? 'subfolder' : 'subfolders'}
                  </Tag>
                )}
              </div>
            </div>
          ) : (
            document && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color-light)',
                  backgroundColor: 'var(--bg-soft)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontWeight: 600,
                    color: 'var(--text-heading)',
                  }}
                >
                  <FileText size={16} color="var(--color-primary)" />
                  {document.documentName}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <Tag style={{ margin: 0 }}>{document.version || 'Rev A'}</Tag>
                  {document.departmentName && (
                    <Tag style={{ margin: 0 }}>{document.departmentName}</Tag>
                  )}
                  {document.reviewStatus && (
                    <Tag
                      color={
                        document.reviewStatus === 'APPROVED'
                          ? 'success'
                          : 'default'
                      }
                      style={{ margin: 0 }}
                    >
                      {document.reviewStatus}
                    </Tag>
                  )}
                </div>
              </div>
            )
          )}

          {isFolderMode && folder && selectedFolderCount === 0 && (
            <Alert
              type="warning"
              showIcon
              title="No documents in this folder"
              description="Upload at least one document into this folder before sending it to a client."
            />
          )}

          {!isFolderMode &&
            document &&
            document.reviewStatus &&
            document.reviewStatus !== 'APPROVED' && (
              <Alert
                type="warning"
                showIcon
                title="Document is not marked Approved yet"
                description="You can still send this document to the client, or approve it internally first."
              />
            )}

          <Spin spinning={loadingClients}>
            {!loadingClients && clients.length === 0 ? (
              <Alert
                type="info"
                showIcon
                icon={<Handshake size={16} />}
                title="No active clients onboarded"
                description={
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      marginTop: 4,
                    }}
                  >
                    <span>
                      Onboard a client first so you can select them when sending
                      documents or folders.
                    </span>
                    <CustomButton
                      size="small"
                      variant="primary"
                      icon={<Plus size={13} />}
                      onClick={() => {
                        handleClose();
                        router.push(ROUTES.CLIENTS);
                      }}
                      style={{ alignSelf: 'flex-start' }}
                    >
                      Go to Client Onboarding
                    </CustomButton>
                  </div>
                }
              />
            ) : (
              <Form
                form={form}
                layout="vertical"
                initialValues={{ includeSubfolders: true }}
                onFinish={(v) => void handleSend(v)}
              >
                <Form.Item
                  name="clientId"
                  label="Select Client"
                  rules={[{ required: true, message: 'Please select a client' }]}
                  extra={
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        router.push(ROUTES.CLIENTS);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        color: 'var(--color-primary)',
                        cursor: 'pointer',
                        fontSize: 12,
                      }}
                    >
                      + Onboard a new client
                    </button>
                  }
                >
                  <Select
                    showSearch
                    optionFilterProp="label"
                    placeholder="Choose onboarded client..."
                    options={clients.map((c) => ({
                      label: `${c.name}${
                        c.organizationName ? ` · ${c.organizationName}` : ''
                      } (${c.email})`,
                      value: c.id,
                    }))}
                  />
                </Form.Item>

                {isFolderMode && folder && folder.subfolderCount > 0 && (
                  <Form.Item
                    name="includeSubfolders"
                    valuePropName="checked"
                    style={{ marginBottom: 12 }}
                  >
                    <Checkbox>
                      Include documents from all subfolders (
                      {folder.totalFileCount} total files vs{' '}
                      {folder.directFileCount} direct)
                    </Checkbox>
                  </Form.Item>
                )}

                <Form.Item
                  name="message"
                  label="Message / Cover Note (optional)"
                  extra="Included in the email and shown on the client's public review screen."
                >
                  <Input.TextArea
                    rows={4}
                    placeholder={
                      isFolderMode
                        ? 'Please review all documents in this folder and accept or add remarks for each document...'
                        : 'Please review the attached document and accept it or share your remarks...'
                    }
                  />
                </Form.Item>
              </Form>
            )}
          </Spin>
        </div>
      )}
    </FloatingDrawer>
  );
};

export default SendToClientDrawer;
