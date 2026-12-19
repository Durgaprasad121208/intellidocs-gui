'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Card,
  Col,
  Input,
  Modal,
  Row,
  Segmented,
  Select,
  Spin,
  Tag,
  Tooltip,
  Upload,
} from 'antd';
import {
  Archive,
  Contrast,
  Copy,
  FileDown,
  FileText,
  FolderKanban,
  KeyRound,
  RotateCw,
  ScanText,
  Sparkles,
  Upload as UploadIcon,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton, EmptyState } from '@/components/ui';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { ROUTES } from '@/constants/routes';
import { ALL_AI_MODEL_OPTIONS } from '@/lib/ai/openai';
import {
  getAiHeaders,
  getSessionGeminiKey,
  saveAiStudioImportDraft,
  setSessionGeminiKey,
} from '@/lib/ai/sessionKey';
import {
  apiClient,
  projectDocumentService,
  projectService,
  type ProjectDocumentsResponse,
  type ProjectResponse,
} from '@/lib/api';
import { notify } from '@/lib/utils/notification';
import { WordDocumentViewer } from '@/features/projects/components/WordDocumentViewer';

interface OcrField {
  label: string;
  value: string;
}

interface OcrResultData {
  text: string;
  rawText: string;
  contentType: string;
  documentType: string;
  referenceCode?: string;
  detectedDate?: string;
  department?: string;
  language?: string;
  confidence: 'High' | 'Medium' | 'Low';
  summary?: string;
  fields: OcrField[];
  provider: string;
  model: string;
  ocrUsed: boolean;
}

interface LegacySampleDoc {
  id: string;
  title: string;
  year: string;
  department: string;
  subtitle: string;
  svgMarkup: string;
  sampleOcr: OcrResultData;
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function svgDataUrlToPngBase64(svg: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1120;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.fillStyle = '#f6f0dc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Could not rasterize sample scan'));
    img.src = svgToDataUrl(svg);
  });
}

const LEGACY_SAMPLES: LegacySampleDoc[] = [
  {
    id: 'legacy-plc-1998',
    title: 'PLC-1998-LOOP-04_Scan.png',
    year: '1998',
    department: 'Automation',
    subtitle: 'Scanned maintenance wiring & interlock log with stamp',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1120" viewBox="0 0 900 1120">
      <rect width="900" height="1120" fill="#f3ebd3"/>
      <rect x="34" y="34" width="832" height="1052" fill="none" stroke="#474238" stroke-width="3"/>
      <rect x="44" y="44" width="812" height="120" fill="#ebe1c5" stroke="#474238" stroke-width="1.5"/>
      <text x="64" y="88" font-family="Courier New, monospace" font-size="28" font-weight="bold" fill="#2c2923">ENGGIS AUTOMATION — ARCHIVE RECORD</text>
      <text x="64" y="124" font-family="Courier New, monospace" font-size="18" fill="#464137">DOC NO: PLC-1998-LOOP-04   |   REV: B   |   DATE: 14-NOV-1998</text>
      <text x="64" y="150" font-family="Courier New, monospace" font-size="16" fill="#595246">PLANT: MUMBAI UTILITY UNIT-2   |   DEPT: CONTROLS &amp; INSTRUMENTATION</text>
      <text x="64" y="218" font-family="Courier New, monospace" font-size="21" font-weight="bold" fill="#2c2923">1. BOILER FEEDWATER PUMP INTERLOCK CHECKSHEET</text>
      <line x1="64" y1="230" x2="820" y2="230" stroke="#6f685a" stroke-width="1.5"/>
      <text x="64" y="274" font-family="Courier New, monospace" font-size="18" fill="#2e2a24">TAG ID          DESCRIPTION                     FAILSAFE STATE   VERIFIED</text>
      <line x1="64" y1="286" x2="820" y2="286" stroke="#6f685a" stroke-width="1"/>
      <text x="64" y="324" font-family="Courier New, monospace" font-size="17" fill="#322e27">LSL-204A        Drum Low-Low Level Switch       Trip Pump M-12   [PASS]</text>
      <text x="64" y="362" font-family="Courier New, monospace" font-size="17" fill="#322e27">PSH-118B        Discharge Header High Press.    Open Bypass V-4  [PASS]</text>
      <text x="64" y="400" font-family="Courier New, monospace" font-size="17" fill="#322e27">ESD-001         Control Room Emergency Stop     De-energize All  [PASS]</text>
      <text x="64" y="438" font-family="Courier New, monospace" font-size="17" fill="#322e27">CPU-SYNC        Hot Standby Link Timeout &lt;45ms  Bumpless Hold    [PASS]</text>
      <rect x="64" y="490" width="760" height="170" fill="#efe6cc" stroke="#6f685a" stroke-dasharray="6 4"/>
      <text x="84" y="530" font-family="Courier New, monospace" font-size="18" font-weight="bold" fill="#2c2923">FIELD ENGINEER HANDWRITTEN REMARKS:</text>
      <text x="84" y="572" font-family="Georgia, serif" font-style="italic" font-size="22" fill="#1e3a5f">Replaced relay K4 terminal block on Panel B-03.</text>
      <text x="84" y="612" font-family="Georgia, serif" font-style="italic" font-size="22" fill="#1e3a5f">Retested 24VDC loop continuity — zero drift observed.</text>
      <g transform="translate(560,760) rotate(-11)">
        <rect x="0" y="0" width="230" height="92" rx="8" fill="none" stroke="#8b2626" stroke-width="4"/>
        <text x="20" y="38" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#8b2626">ARCHIVED &amp; SIGNED</text>
        <text x="28" y="68" font-family="Courier New, monospace" font-size="16" fill="#8b2626">QA STAMP #QA-1998-89</text>
      </g>
      <text x="64" y="960" font-family="Courier New, monospace" font-size="17" fill="#322e27">INSPECTED BY: R. DESHMUKH (LEAD ENG.)       APPROVED BY: S. NAIR</text>
      <text x="64" y="998" font-family="Courier New, monospace" font-size="16" fill="#595246">ORIGINAL MICROFILM ARCHIVE BOX #14 — RETENTION: PERMANENT</text>
    </svg>`,
    sampleOcr: {
      text: `# ENGGIS AUTOMATION — ARCHIVE RECORD

**Document No:** \`PLC-1998-LOOP-04\` · **Revision:** B · **Date:** 14-NOV-1998  
**Plant:** Mumbai Utility Unit-2 · **Department:** Controls & Instrumentation

## 1. Boiler Feedwater Pump Interlock Checksheet
- **LSL-204A** — Drum Low-Low Level Switch → Failsafe: Trip Pump M-12 — **[PASS]**
- **PSH-118B** — Discharge Header High Pressure → Failsafe: Open Bypass V-4 — **[PASS]**
- **ESD-001** — Control Room Emergency Stop → Failsafe: De-energize All — **[PASS]**
- **CPU-SYNC** — Hot Standby Link Timeout <45ms → Failsafe: Bumpless Hold — **[PASS]**

## 2. Field Engineer Remarks
- [Handwritten] Replaced relay K4 terminal block on Panel B-03.
- [Handwritten] Retested 24VDC loop continuity — zero drift observed.

## 3. Sign-Off & Archive Stamp
- **Inspected By:** R. Deshmukh (Lead Eng.)
- **Approved By:** S. Nair
- **[Stamp]:** ARCHIVED & SIGNED · \`QA STAMP #QA-1998-89\`
- **Archive Note:** Original Microfilm Archive Box #14 — Retention: Permanent`,
      rawText: 'PLC-1998-LOOP-04 Boiler Feedwater Pump Interlock Checksheet...',
      contentType: 'image/png',
      documentType: 'Legacy Engineering Checksheet (1998)',
      referenceCode: 'PLC-1998-LOOP-04',
      detectedDate: '1998-11-14',
      department: 'Controls & Instrumentation',
      language: 'English',
      confidence: 'High',
      summary:
        '1998 boiler feedwater pump interlock test sheet showing all 4 safety loops passing, handwritten relay K4 replacement notes, and QA stamp #QA-1998-89.',
      fields: [
        { label: 'Document ID', value: 'PLC-1998-LOOP-04 (Rev B)' },
        { label: 'Document Date', value: '14-NOV-1998' },
        { label: 'Plant Unit', value: 'Mumbai Utility Unit-2' },
        { label: 'Inspector', value: 'R. Deshmukh' },
        { label: 'QA Stamp', value: 'QA-1998-89 (Signed)' },
      ],
      provider: 'sample-preset',
      model: 'gemini-3-flash-preview',
      ocrUsed: true,
    },
  },
  {
    id: 'legacy-fat-2014',
    title: 'FAT-2014-CERT-019_Signed.png',
    year: '2014',
    department: 'Quality Assurance',
    subtitle: 'Signed Factory Acceptance Certificate with witness table',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1120" viewBox="0 0 900 1120">
      <rect width="900" height="1120" fill="#f7f4ec"/>
      <rect x="40" y="40" width="820" height="1040" fill="none" stroke="#2c3e26" stroke-width="3"/>
      <text x="72" y="108" font-family="Georgia, serif" font-size="30" font-weight="bold" fill="#23331d">FACTORY ACCEPTANCE TEST CERTIFICATE</text>
      <text x="72" y="148" font-family="Arial, sans-serif" font-size="18" fill="#4f564a">Certificate Ref: FAT-2014-CERT-019   |   Project: MANTIX Phase-I Substations</text>
      <text x="72" y="178" font-family="Arial, sans-serif" font-size="16" fill="#4f564a">Issue Date: 22 August 2014   |   Standard: IEC 61850 / ISO 9001</text>
      <line x1="72" y1="204" x2="828" y2="204" stroke="#2c3e26" stroke-width="2"/>
      <text x="72" y="254" font-family="Arial, sans-serif" font-size="18" fill="#21251f">This certifies that SCADA RTU Rack Assembly Serial #RTU-14-8821</text>
      <text x="72" y="286" font-family="Arial, sans-serif" font-size="18" fill="#21251f">completed dielectric, I/O simulation, and DNP3 telemetry verification.</text>
      <rect x="72" y="330" width="756" height="220" fill="#ffffff" stroke="#b8b2a2"/>
      <text x="92" y="370" font-family="Courier New, monospace" font-size="17" font-weight="bold" fill="#21251f">TEST MODULE             CRITERIA            MEASURED         STATUS</text>
      <line x1="72" y1="386" x2="828" y2="386" stroke="#b8b2a2"/>
      <text x="92" y="424" font-family="Courier New, monospace" font-size="17" fill="#333">AI 4-20mA Calibration   ±0.10% FS           ±0.04% FS        PASSED</text>
      <text x="92" y="464" font-family="Courier New, monospace" font-size="17" fill="#333">DI SOE Timestamping     &lt; 2.0 ms            1.1 ms           PASSED</text>
      <text x="92" y="504" font-family="Courier New, monospace" font-size="17" fill="#333">Dual PSU Failover       0 Packet Loss       0 Loss           PASSED</text>
      <g transform="translate(530,660) rotate(-7)">
        <circle cx="95" cy="95" r="88" fill="none" stroke="#1e5631" stroke-width="4"/>
        <text x="36" y="88" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#1e5631">WITNESSED</text>
        <text x="45" y="118" font-family="Arial, sans-serif" font-size="16" fill="#1e5631">22 AUG 2014</text>
      </g>
      <text x="72" y="920" font-family="Georgia, serif" font-style="italic" font-size="24" fill="#1f3a60">Client Witness: A. Kulkarni (Mantix Energy)</text>
      <text x="72" y="968" font-family="Georgia, serif" font-style="italic" font-size="24" fill="#1f3a60">OEM QA Lead: P. Sharma (Enggis)</text>
    </svg>`,
    sampleOcr: {
      text: `# FACTORY ACCEPTANCE TEST CERTIFICATE

**Certificate Ref:** \`FAT-2014-CERT-019\` · **Date:** 22 August 2014  
**Project:** MANTIX Phase-I Substations · **Standard:** IEC 61850 / ISO 9001

## 1. Equipment Under Test
- **Assembly:** SCADA RTU Rack Assembly
- **Serial Number:** \`RTU-14-8821\`
- **Scope:** Dielectric, I/O simulation, and DNP3 telemetry verification.

## 2. Witnessed Test Results
- **AI 4-20mA Calibration:** Criteria ±0.10% FS → Measured ±0.04% FS (**PASSED**)
- **DI SOE Timestamping:** Criteria < 2.0 ms → Measured 1.1 ms (**PASSED**)
- **Dual PSU Failover:** Criteria 0 Packet Loss → Measured 0 Loss (**PASSED**)

## 3. Signatures & Stamp
- **Client Witness:** A. Kulkarni (Mantix Energy)
- **OEM QA Lead:** P. Sharma (Enggis)
- **[Stamp]:** WITNESSED · 22 AUG 2014`,
      rawText: 'FAT-2014-CERT-019 SCADA RTU Rack Assembly...',
      contentType: 'image/png',
      documentType: 'Signed FAT Certificate (2014)',
      referenceCode: 'FAT-2014-CERT-019',
      detectedDate: '2014-08-22',
      department: 'Quality Assurance',
      language: 'English',
      confidence: 'High',
      summary:
        'Witnessed 2014 Factory Acceptance Test certificate for SCADA RTU rack RTU-14-8821 confirming all 3 calibration and failover checks passed.',
      fields: [
        { label: 'Certificate Ref', value: 'FAT-2014-CERT-019' },
        { label: 'Serial No.', value: 'RTU-14-8821' },
        { label: 'Issue Date', value: '22 August 2014' },
        { label: 'Client Witness', value: 'A. Kulkarni (Mantix Energy)' },
        { label: 'Standard', value: 'IEC 61850 / ISO 9001' },
      ],
      provider: 'sample-preset',
      model: 'gemini-3-flash-preview',
      ocrUsed: true,
    },
  },
];

export default function OcrArchivePage() {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>();
  const [projectDocs, setProjectDocs] = useState<ProjectDocumentsResponse[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | undefined>();

  const [selectedModel, setSelectedModel] = useState('gemini-3-flash-preview');
  const [previewUrl, setPreviewUrl] = useState<string>(() =>
    svgToDataUrl(LEGACY_SAMPLES[0].svgMarkup)
  );
  const [previewTitle, setPreviewTitle] = useState<string>(LEGACY_SAMPLES[0].title);
  const [previewIsPdf, setPreviewIsPdf] = useState(false);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(
    LEGACY_SAMPLES[0].id
  );
  const [ocrResult, setOcrResult] = useState<OcrResultData | null>(
    LEGACY_SAMPLES[0].sampleOcr
  );
  const [editedText, setEditedText] = useState<string>(
    LEGACY_SAMPLES[0].sampleOcr.text
  );

  const [scanning, setScanning] = useState(false);
  const [rightTab, setRightTab] = useState<'formatted' | 'markdown'>('formatted');
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [enhanceScan, setEnhanceScan] = useState(false);

  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [sessionKeyInput, setSessionKeyInput] = useState(() =>
    getSessionGeminiKey()
  );

  useEffect(() => {
    let active = true;
    projectService
      .getAll({ page: 0, size: 50 })
      .then((res) => {
        if (!active) return;
        setProjects(res?.data?.content ?? []);
      })
      .catch(() => {
        if (active) setProjects([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectProject = async (projectId: string) => {
    setSelectedProjectId(projectId);
    setSelectedDocId(undefined);
    try {
      const res = await projectDocumentService.getByProject(projectId);
      setProjectDocs(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setProjectDocs([]);
    }
  };

  const runOcrFromUrl = useCallback(
    async (doc: ProjectDocumentsResponse) => {
      if (!doc.documentUrl) {
        notify.warning('This document has no uploaded file URL to scan.');
        return;
      }
      setActiveSampleId(null);
      setPreviewTitle(doc.documentName);
      setPreviewUrl(doc.documentUrl);
      const isPdf =
        doc.documentUrl.toLowerCase().includes('.pdf') ||
        doc.documentName.toLowerCase().endsWith('.pdf');
      setPreviewIsPdf(isPdf);
      setZoom(100);
      setRotation(0);

      setScanning(true);
      try {
        const res = await apiClient.post<{ data?: OcrResultData }>(
          API_ENDPOINTS.DOCUMENTS_OCR.OCR,
          {
            url: doc.documentUrl,
            fileName: doc.documentName,
            model: selectedModel,
          },
          { timeout: 120000, headers: getAiHeaders() }
        );
        if (res.data?.data) {
          setOcrResult(res.data.data);
          setEditedText(res.data.data.text || '');
          notify.success(`OCR extracted text from ${doc.documentName}.`);
        }
      } catch (err) {
        notify.error(
          err instanceof Error ? err.message : 'OCR scan failed for document'
        );
      } finally {
        setScanning(false);
      }
    },
    [selectedModel]
  );

  const handleUploadForOcr = async (file: File) => {
    setActiveSampleId(null);
    setSelectedDocId(undefined);
    setPreviewTitle(file.name);
    const isPdf =
      file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
    const isImg =
      file.type.startsWith('image/') ||
      /\.(png|jpe?g|webp|gif|bmp|tiff?)$/i.test(file.name);
    setPreviewIsPdf(isPdf);
    setZoom(100);
    setRotation(0);

    if (isPdf || isImg) {
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    } else {
      setPreviewUrl('');
    }

    setScanning(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('model', selectedModel);

      const res = await apiClient.post<{ data?: OcrResultData }>(
        API_ENDPOINTS.DOCUMENTS_OCR.OCR,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            ...getAiHeaders(),
          },
          timeout: 120000,
        }
      );
      if (res.data?.data) {
        setOcrResult(res.data.data);
        setEditedText(res.data.data.text || '');
        notify.success(`OCR digitization completed for ${file.name}.`);
      }
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to run OCR on uploaded file'
      );
    } finally {
      setScanning(false);
    }
    return false;
  };

  const handleRunLiveOcrOnSample = async (sample: LegacySampleDoc) => {
    setScanning(true);
    try {
      const pngBase64 = await svgDataUrlToPngBase64(sample.svgMarkup);
      const res = await apiClient.post<{ data?: OcrResultData }>(
        API_ENDPOINTS.DOCUMENTS_OCR.OCR,
        {
          base64: pngBase64,
          mimeType: 'image/png',
          fileName: sample.title,
          model: selectedModel,
        },
        { timeout: 120000, headers: getAiHeaders() }
      );
      if (res.data?.data) {
        setOcrResult(res.data.data);
        setEditedText(res.data.data.text || '');
        notify.success(
          `Live Vision OCR completed via ${res.data.data.model}!`
        );
      }
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Live Vision OCR failed'
      );
    } finally {
      setScanning(false);
    }
  };

  const handleOpenInAiStudio = () => {
    saveAiStudioImportDraft({
      title: previewTitle.replace(/\.[^.]+$/, ''),
      draft: editedText,
      prompt: 'Clean up OCR formatting and summarize action items',
    });
    router.push(ROUTES.DOCUMENTS.AI_STUDIO);
  };

  const handleExportWord = () => {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${previewTitle}</title></head><body><pre style="font-family:Arial,sans-serif;white-space:pre-wrap;line-height:1.5">${editedText.replace(/</g, '&lt;')}</pre></body></html>`;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${previewTitle.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-ocr.doc`;
    a.click();
    URL.revokeObjectURL(url);
    notify.success('OCR document exported (.doc).');
  };

  const activeSample = LEGACY_SAMPLES.find((s) => s.id === activeSampleId) || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Page Header */}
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
            OCR &amp; Legacy Document Archive
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Inspect faded scans, old PDFs, and archived engineering logs side-by-side with AI Vision OCR.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Select
            size="middle"
            value={selectedModel}
            onChange={setSelectedModel}
            options={[...ALL_AI_MODEL_OPTIONS]}
            style={{ width: 205 }}
          />
          <CustomButton
            variant="default"
            icon={<KeyRound size={14} />}
            onClick={() => setKeyModalOpen(true)}
          >
            Gemini Key
          </CustomButton>
          <Upload
            showUploadList={false}
            accept=".png,.jpg,.jpeg,.webp,.bmp,.tif,.tiff,.pdf,.docx,.doc,.txt,.md"
            beforeUpload={(file) => {
              void handleUploadForOcr(file);
              return false;
            }}
          >
            <CustomButton variant="primary" icon={<UploadIcon size={14} />}>
              Scan / Upload Old File
            </CustomButton>
          </Upload>
        </div>
      </div>

      {/* Legacy Samples & Existing Project Documents Bar */}
      <Row gutter={[12, 12]}>
        {LEGACY_SAMPLES.map((sample) => {
          const isSelected = activeSampleId === sample.id;
          return (
            <Col key={sample.id} xs={24} md={8}>
              <Card
                hoverable
                onClick={() => {
                  setActiveSampleId(sample.id);
                  setSelectedDocId(undefined);
                  setPreviewTitle(sample.title);
                  setPreviewUrl(svgToDataUrl(sample.svgMarkup));
                  setPreviewIsPdf(false);
                  setOcrResult(sample.sampleOcr);
                  setEditedText(sample.sampleOcr.text);
                  setZoom(100);
                  setRotation(0);
                }}
                style={{
                  borderRadius: 'var(--radius-sm)',
                  borderColor: isSelected
                    ? 'var(--color-primary)'
                    : 'var(--border-color)',
                  backgroundColor: isSelected ? 'var(--bg-soft)' : undefined,
                  height: '100%',
                }}
                styles={{ body: { padding: '12px 14px' } }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <Tag color="amber" style={{ margin: 0, borderRadius: 9999 }}>
                    Archive · {sample.year}
                  </Tag>
                  <Tag style={{ margin: 0 }}>{sample.department}</Tag>
                </div>
                <div style={{ fontWeight: 600, fontSize: 'var(--font-size-md)', color: 'var(--text-heading)' }}>
                  {sample.title}
                </div>
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
                  {sample.subtitle}
                </div>
              </Card>
            </Col>
          );
        })}

        <Col xs={24} md={8}>
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
              height: '100%',
            }}
            styles={{ body: { padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 } }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>
              <FolderKanban size={15} color="var(--color-primary)" />
              Scan Uploaded Project Document
            </div>
            <Select
              size="small"
              placeholder="Choose project..."
              value={selectedProjectId}
              onChange={(val) => void handleSelectProject(val)}
              options={projects.map((p) => ({
                label: p.code ? `${p.code} · ${p.name}` : p.name,
                value: p.id,
              }))}
            />
            <Select
              size="small"
              placeholder={
                selectedProjectId
                  ? 'Select document to run OCR...'
                  : 'Select a project first'
              }
              disabled={!selectedProjectId}
              value={selectedDocId}
              onChange={(docId) => {
                setSelectedDocId(docId);
                const doc = projectDocs.find((d) => d.id === docId);
                if (doc) void runOcrFromUrl(doc);
              }}
              options={projectDocs.map((d) => ({
                label: `${d.documentName} (${d.departmentName || 'Dept'})`,
                value: d.id,
              }))}
            />
          </Card>
        </Col>
      </Row>

      {/* Split View: Original Scan Viewer + Digitized OCR Output */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={11}>
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
              height: '100%',
            }}
            styles={{ body: { padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 } }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <Archive size={15} color="var(--color-primary)" />
                Original Scan: {previewTitle}
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Tooltip title="Zoom out">
                  <CustomButton
                    size="small"
                    variant="ghost"
                    icon={<ZoomOut size={14} />}
                    onClick={() => setZoom((z) => Math.max(60, z - 15))}
                  />
                </Tooltip>
                <span style={{ fontSize: 12, minWidth: 38, textAlign: 'center' }}>{zoom}%</span>
                <Tooltip title="Zoom in">
                  <CustomButton
                    size="small"
                    variant="ghost"
                    icon={<ZoomIn size={14} />}
                    onClick={() => setZoom((z) => Math.min(180, z + 15))}
                  />
                </Tooltip>
                <Tooltip title="Rotate 90°">
                  <CustomButton
                    size="small"
                    variant="ghost"
                    icon={<RotateCw size={14} />}
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                  />
                </Tooltip>
                <Tooltip title="Enhance contrast for faded paper scans">
                  <CustomButton
                    size="small"
                    variant={enhanceScan ? 'primary' : 'default'}
                    icon={<Contrast size={13} />}
                    onClick={() => setEnhanceScan((v) => !v)}
                  >
                    Enhance
                  </CustomButton>
                </Tooltip>
              </div>
            </div>

            {activeSample && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-soft)',
                  border: '1px solid var(--border-color-light)',
                  fontSize: 'var(--font-size-xs)',
                }}
              >
                <span>Pre-loaded legacy scan sample ready for live Vision OCR.</span>
                <CustomButton
                  size="small"
                  variant="ai"
                  loading={scanning}
                  icon={<ScanText size={13} />}
                  onClick={() => void handleRunLiveOcrOnSample(activeSample)}
                >
                  Run Live AI OCR
                </CustomButton>
              </div>
            )}

            <div
              style={{
                height: 540,
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color-light)',
                backgroundColor: '#1d1f1b',
                overflow: 'auto',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                padding: 14,
              }}
            >
              {previewIsPdf && previewUrl ? (
                <iframe
                  src={previewUrl}
                  title={previewTitle}
                  style={{ width: '100%', height: '100%', border: 'none', backgroundColor: '#fff' }}
                />
              ) : previewUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={previewUrl}
                  alt={previewTitle}
                  style={{
                    width: `${zoom}%`,
                    maxWidth: 'none',
                    transform: `rotate(${rotation}deg)`,
                    transformOrigin: 'center center',
                    transition: 'transform 0.2s ease, filter 0.2s ease',
                    filter: enhanceScan
                      ? 'grayscale(1) contrast(1.5) brightness(1.06)'
                      : undefined,
                    borderRadius: 4,
                  }}
                />
              ) : (
                <div style={{ margin: 'auto', color: '#cbd5e1', textAlign: 'center' }}>
                  <FileText size={32} />
                  <div style={{ marginTop: 8 }}>Binary document loaded for text OCR</div>
                </div>
              )}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={13}>
          <Card
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor: 'var(--border-color)',
              height: '100%',
            }}
            styles={{ body: { padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 } }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <ScanText size={15} color="var(--color-ai)" />
                Digitized OCR Extraction
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <Segmented<'formatted' | 'markdown'>
                  size="small"
                  value={rightTab}
                  onChange={setRightTab}
                  options={[
                    { label: 'Formatted View', value: 'formatted' },
                    { label: 'Edit Markdown', value: 'markdown' },
                  ]}
                />
                <CustomButton
                  size="small"
                  variant="default"
                  icon={<Copy size={13} />}
                  disabled={!editedText}
                  onClick={() => {
                    navigator.clipboard?.writeText(editedText);
                    notify.success('OCR text copied.');
                  }}
                >
                  Copy
                </CustomButton>
                <CustomButton
                  size="small"
                  variant="default"
                  icon={<FileDown size={13} />}
                  disabled={!editedText}
                  onClick={handleExportWord}
                >
                  Export .doc
                </CustomButton>
                <CustomButton
                  size="small"
                  variant="ai"
                  icon={<Sparkles size={13} />}
                  disabled={!editedText}
                  onClick={handleOpenInAiStudio}
                >
                  Open in AI Studio
                </CustomButton>
              </div>
            </div>

            {scanning ? (
              <div style={{ minHeight: 460, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                <Spin size="large" />
                <span style={{ color: 'var(--text-secondary)' }}>
                  Scanning old document with {selectedModel}...
                </span>
              </div>
            ) : !ocrResult ? (
              <EmptyState
                icon={<ScanText size={22} />}
                title="No document scanned yet"
                description="Upload an old scanned file, choose a legacy archive sample, or pick a project document."
              />
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <Tag color="purple" style={{ margin: 0, borderRadius: 9999 }}>
                    {ocrResult.documentType}
                  </Tag>
                  {ocrResult.referenceCode && (
                    <Tag color="blue" style={{ margin: 0 }}>
                      Ref: {ocrResult.referenceCode}
                    </Tag>
                  )}
                  {ocrResult.detectedDate && (
                    <Tag style={{ margin: 0 }}>Date: {ocrResult.detectedDate}</Tag>
                  )}
                  <Tag
                    color={ocrResult.confidence === 'High' ? 'success' : 'warning'}
                    style={{ margin: 0 }}
                  >
                    Confidence: {ocrResult.confidence}
                  </Tag>
                  <Tag style={{ margin: 0, marginLeft: 'auto' }}>
                    {ocrResult.model}
                  </Tag>
                </div>

                {ocrResult.summary && (
                  <div
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-soft)',
                      fontSize: 'var(--font-size-xs)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <strong style={{ color: 'var(--text-heading)' }}>AI Summary:</strong>{' '}
                    {ocrResult.summary}
                  </div>
                )}

                {ocrResult.fields.length > 0 && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
                      gap: 8,
                    }}
                  >
                    {ocrResult.fields.map((f, idx) => (
                      <div
                        key={`${f.label}-${idx}`}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-color-light)',
                          backgroundColor: 'var(--bg-card)',
                        }}
                      >
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                          {f.label}
                        </div>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-heading)' }}>
                          {f.value}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {rightTab === 'formatted' ? (
                  <div style={{ height: 390, overflow: 'auto', border: '1px solid var(--border-color-light)', borderRadius: 'var(--radius-sm)' }}>
                    <WordDocumentViewer
                      fileName={previewTitle}
                      dept={ocrResult.department || 'Legacy Archive'}
                      version={ocrResult.referenceCode || 'OCR v1'}
                      content={editedText}
                    />
                  </div>
                ) : (
                  <Input.TextArea
                    rows={16}
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    style={{ fontFamily: 'var(--font-family-code)', fontSize: 13 }}
                  />
                )}
              </>
            )}
          </Card>
        </Col>
      </Row>

      <Modal
        title="Configure Gemini API Key for OCR & AI"
        open={keyModalOpen}
        onCancel={() => setKeyModalOpen(false)}
        onOk={() => {
          setSessionGeminiKey(sessionKeyInput);
          setKeyModalOpen(false);
          if (sessionKeyInput.trim()) {
            setSelectedModel('gemini-3-flash-preview');
            notify.success('Gemini API key connected for OCR scanning.');
          } else {
            notify.info('Session Gemini API key cleared.');
          }
        }}
        okText="Save key"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
            Paste your Google AI Studio key (<code>AIza...</code>) to run{' '}
            <strong>Gemini 2.5 Flash</strong> Vision OCR immediately, or add{' '}
            <code>GEMINI_API_KEY</code> to <code>.env.local</code>.
          </p>
          <Input.Password
            value={sessionKeyInput}
            onChange={(e) => setSessionKeyInput(e.target.value)}
            placeholder="AIzaSy..."
          />
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)' }}
          >
            Create or copy key at Google AI Studio &rarr;
          </a>
        </div>
      </Modal>
    </div>
  );
}
