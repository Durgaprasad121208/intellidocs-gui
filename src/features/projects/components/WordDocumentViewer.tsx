'use client';

import React, { useMemo, useState } from 'react';
import { Input, Popover, Select, Tooltip } from 'antd';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Palette,
  PanelTop,
  Printer,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { HEADING_COLOR_PRESETS, TEXT_COLOR_PRESETS } from '@/lib/ai/localAssist';

export interface WordDocumentViewerProps {
  fileName: string;
  dept: string;
  version: string;
  content: string;
  headingColor?: string;
  onHeadingColorChange?: (color: string) => void;
  textColor?: string;
  onTextColorChange?: (color: string) => void;
}

type FontOption = 'sans' | 'serif' | 'mono';
type AlignOption = 'left' | 'center' | 'right' | 'justify';
type MarginOption = 'normal' | 'narrow' | 'wide';

const FONT_FAMILIES: Record<FontOption, string> = {
  sans: "'Segoe UI', Calibri, var(--font-family-sans), sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "Consolas, var(--font-family-code), monospace",
};

const MARGIN_PADDING: Record<MarginOption, string> = {
  narrow: '22px 24px',
  normal: '32px 40px',
  wide: '40px 56px',
};

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokenRegex =
    /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|https?:\/\/[^\s)]+|www\.[^\s)]+)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('***') && token.endsWith('***')) {
      parts.push(
        <strong key={key++}>
          <em>{token.slice(3, -3)}</em>
        </strong>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    } else {
      const href = token.startsWith('http') ? token : `https://${token}`;
      parts.push(
        <a
          key={key++}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#1677ff', textDecoration: 'underline' }}
        >
          {token}
        </a>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function paginateLines(content: string): string[][] {
  const rawLines = content.split('\n');
  const pages: string[][] = [];
  let currentPage: string[] = [];
  let weight = 0;
  const MAX_PAGE_WEIGHT = 28;

  for (const line of rawLines) {
    if (line.trim() === '---' || line.includes('\f')) {
      if (currentPage.length > 0) {
        pages.push(currentPage);
        currentPage = [];
        weight = 0;
      }
      continue;
    }

    const estimatedLines = Math.max(1, Math.ceil(line.length / 72));
    if (weight + estimatedLines > MAX_PAGE_WEIGHT && currentPage.length > 0) {
      pages.push(currentPage);
      currentPage = [];
      weight = 0;
    }
    currentPage.push(line);
    weight += estimatedLines + (line.trim() === '' ? 0.5 : 0.4);
  }

  if (currentPage.length > 0 || pages.length === 0) {
    pages.push(currentPage);
  }
  return pages;
}

export const WordDocumentViewer: React.FC<WordDocumentViewerProps> = ({
  fileName,
  dept,
  version,
  content,
  headingColor: controlledHeadingColor,
  onHeadingColorChange,
  textColor: controlledTextColor,
  onTextColorChange,
}) => {
  const [fontFamily, setFontFamily] = useState<FontOption>('sans');
  const [fontSize, setFontSize] = useState<number>(13);
  const [textAlign, setTextAlign] = useState<AlignOption>('left');
  const [margins, setMargins] = useState<MarginOption>('normal');
  const [zoom, setZoom] = useState<number>(90);
  const [localHeadingColor, setLocalHeadingColor] = useState<string>('#111827');
  const [localTextColor, setLocalTextColor] = useState<string>('#1f2937');
  const [showHeaderFooter, setShowHeaderFooter] = useState(true);
  const [headerText, setHeaderText] = useState(`${fileName} · ${dept}`);
  const [footerText, setFooterText] = useState(`IntelliDocs · ${version}`);

  const activeHeadingColor = controlledHeadingColor ?? localHeadingColor;
  const setHeadingColor = (color: string) => {
    setLocalHeadingColor(color);
    onHeadingColorChange?.(color);
  };

  const activeTextColor = controlledTextColor ?? localTextColor;
  const setTextColor = (color: string) => {
    setLocalTextColor(color);
    onTextColorChange?.(color);
  };

  const pages = useMemo(() => paginateLines(content), [content]);

  const handlePrint = () => {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    const escapedPages = pages
      .map(
        (pageLines, idx) => `
        <div class="sheet">
          ${showHeaderFooter ? `<div class="hdr"><span>${headerText}</span><span>${version}</span></div>` : ''}
          <div class="body">${pageLines
            .map((l) => {
              const t = l.trim();
              if (!t) return '<div style="height:8px"></div>';
              if (t.startsWith('# ')) return `<h1>${t.slice(2)}</h1>`;
              if (t.startsWith('## ')) return `<h2>${t.slice(3)}</h2>`;
              if (t.startsWith('### ')) return `<h3>${t.slice(4)}</h3>`;
              if (t.startsWith('- ')) return `<li>${t.slice(2)}</li>`;
              return `<p>${t}</p>`;
            })
            .join('')}</div>
          ${showHeaderFooter ? `<div class="ftr"><span>${footerText}</span><span>Page ${idx + 1} of ${pages.length}</span></div>` : ''}
        </div>`
      )
      .join('');
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>${fileName}</title>
          <style>
            body { margin: 0; background: #e5e7eb; font-family: ${FONT_FAMILIES[fontFamily]}; font-size: ${fontSize}px; text-align: ${textAlign}; }
            .sheet { width: 210mm; min-height: 297mm; margin: 16px auto; background: #fff; padding: ${MARGIN_PADDING[margins]}; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always; }
            .hdr, .ftr { display: flex; justify-content: space-between; font-size: 11px; color: #6b7280; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px; margin-bottom: 14px; }
            .ftr { border-bottom: none; border-top: 1px solid #e5e7eb; padding-top: 6px; margin-top: 14px; margin-bottom: 0; }
            .body { flex: 1; line-height: 1.6; color: ${activeTextColor}; }
            .body h1, .body h2, .body h3 { color: ${activeHeadingColor}; }
            @media print { body { background: #fff; } .sheet { margin: 0; box-shadow: none; } }
          </style>
        </head>
        <body>${escapedPages}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: '1 1 0',
        minHeight: 0,
        border: '1px solid var(--border-color-light)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
        backgroundColor: '#eceef2',
      }}
    >
      {/* Word-style Formatting Ribbon */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 6,
          padding: '6px 10px',
          backgroundColor: 'var(--bg-card)',
          borderBottom: '1px solid var(--border-color-light)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Select<FontOption>
            size="small"
            value={fontFamily}
            onChange={setFontFamily}
            style={{ width: 98 }}
            options={[
              { label: 'Calibri', value: 'sans' },
              { label: 'Georgia', value: 'serif' },
              { label: 'Consolas', value: 'mono' },
            ]}
          />
          <Select<number>
            size="small"
            value={fontSize}
            onChange={setFontSize}
            style={{ width: 68 }}
            options={[11, 12, 13, 14, 16, 18].map((s) => ({
              label: `${s}px`,
              value: s,
            }))}
          />
          <Select<MarginOption>
            size="small"
            value={margins}
            onChange={setMargins}
            style={{ width: 92 }}
            options={[
              { label: 'Normal', value: 'normal' },
              { label: 'Narrow', value: 'narrow' },
              { label: 'Wide', value: 'wide' },
            ]}
          />

          <div style={{ display: 'inline-flex', gap: 2 }}>
            {(
              [
                { val: 'left', icon: <AlignLeft size={13} /> },
                { val: 'center', icon: <AlignCenter size={13} /> },
                { val: 'right', icon: <AlignRight size={13} /> },
                { val: 'justify', icon: <AlignJustify size={13} /> },
              ] as const
            ).map((btn) => (
              <CustomButton
                key={btn.val}
                size="small"
                variant={textAlign === btn.val ? 'primary' : 'ghost'}
                icon={btn.icon}
                onClick={() => setTextAlign(btn.val)}
              />
            ))}
          </div>

          <Popover
            trigger="click"
            title="Header & Footer"
            content={
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 240 }}>
                <CustomButton
                  size="small"
                  variant={showHeaderFooter ? 'primary' : 'default'}
                  onClick={() => setShowHeaderFooter((v) => !v)}
                >
                  {showHeaderFooter ? 'Hide Header & Footer' : 'Show Header & Footer'}
                </CustomButton>
                <Input
                  size="small"
                  addonBefore="Header"
                  value={headerText}
                  onChange={(e) => setHeaderText(e.target.value)}
                />
                <Input
                  size="small"
                  addonBefore="Footer"
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                />
              </div>
            }
          >
            <CustomButton
              size="small"
              variant={showHeaderFooter ? 'default' : 'ghost'}
              icon={<PanelTop size={13} />}
            >
              Header/Footer
            </CustomButton>
          </Popover>

          <Popover
            trigger="click"
            title="Heading Color"
            content={
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 210 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {HEADING_COLOR_PRESETS.map((preset) => (
                    <Tooltip key={preset.color} title={preset.label}>
                      <button
                        type="button"
                        aria-label={preset.label}
                        onClick={() => setHeadingColor(preset.color)}
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          backgroundColor: preset.color,
                          border:
                            activeHeadingColor === preset.color
                              ? '2px solid #000'
                              : '1px solid #d1d5db',
                          cursor: 'pointer',
                        }}
                      />
                    </Tooltip>
                  ))}
                </div>
                <Input
                  size="small"
                  addonBefore="Hex"
                  value={activeHeadingColor}
                  onChange={(e) => setHeadingColor(e.target.value)}
                />
              </div>
            }
          >
            <CustomButton
              size="small"
              variant="default"
              icon={<Palette size={13} color={activeHeadingColor} />}
            >
              Heading
            </CustomButton>
          </Popover>

          <Popover
            trigger="click"
            title="Content Text Color"
            content={
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 210 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {TEXT_COLOR_PRESETS.map((preset) => (
                    <Tooltip key={preset.color} title={preset.label}>
                      <button
                        type="button"
                        aria-label={preset.label}
                        onClick={() => setTextColor(preset.color)}
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          backgroundColor: preset.color,
                          border:
                            activeTextColor === preset.color
                              ? '2px solid #000'
                              : '1px solid #d1d5db',
                          cursor: 'pointer',
                        }}
                      />
                    </Tooltip>
                  ))}
                </div>
                <Input
                  size="small"
                  addonBefore="Hex"
                  value={activeTextColor}
                  onChange={(e) => setTextColor(e.target.value)}
                />
              </div>
            }
          >
            <CustomButton
              size="small"
              variant="default"
              icon={<Palette size={13} color={activeTextColor} />}
            >
              Text
            </CustomButton>
          </Popover>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Tooltip title="Zoom out">
            <CustomButton
              size="small"
              variant="ghost"
              icon={<ZoomOut size={13} />}
              onClick={() => setZoom((z) => Math.max(75, z - 10))}
            />
          </Tooltip>
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', minWidth: 38, textAlign: 'center' }}>
            {zoom}%
          </span>
          <Tooltip title="Zoom in">
            <CustomButton
              size="small"
              variant="ghost"
              icon={<ZoomIn size={13} />}
              onClick={() => setZoom((z) => Math.min(130, z + 10))}
            />
          </Tooltip>
          <Tooltip title="Print / Save as PDF">
            <CustomButton
              size="small"
              variant="default"
              icon={<Printer size={13} />}
              onClick={handlePrint}
            />
          </Tooltip>
        </div>
      </div>

      {/* Multi-Page A4 Paper Stack */}
      <div
        style={{
          flex: '1 1 0',
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'auto',
          padding: '20px 16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
        }}
      >
        {pages.map((pageLines, pageIdx) => (
          <div
            key={pageIdx}
            style={{
              width: `${Math.round(794 * (zoom / 100))}px`,
              maxWidth: '100%',
              minHeight: `${Math.round(1123 * (zoom / 100))}px`,
              aspectRatio: '210 / 297',
              flexShrink: 0,
              backgroundColor: '#ffffff',
              border: '1px solid #d1d5db',
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)',
              padding: MARGIN_PADDING[margins],
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              fontFamily: FONT_FAMILIES[fontFamily],
              fontSize: `${fontSize}px`,
              lineHeight: 1.62,
              color: activeTextColor,
              textAlign,
              boxSizing: 'border-box',
            }}
          >
            {showHeaderFooter && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '11px',
                  color: '#6b7280',
                  borderBottom: '1px solid #e5e7eb',
                  paddingBottom: 6,
                  marginBottom: 16,
                }}
              >
                <span>{headerText}</span>
                <span>{version}</span>
              </div>
            )}

            <div style={{ flex: 1 }}>
              {pageLines.map((rawLine, idx) => {
                const line = rawLine.trimEnd();
                if (!line.trim()) {
                  return <div key={idx} style={{ height: 8 }} />;
                }
                if (line.startsWith('### ')) {
                  return (
                    <h3
                      key={idx}
                      style={{
                        fontSize: `${fontSize + 2}px`,
                        fontWeight: 700,
                        color: activeHeadingColor,
                        margin: '12px 0 6px',
                      }}
                    >
                      {renderInlineFormatting(line.slice(4))}
                    </h3>
                  );
                }
                if (line.startsWith('## ')) {
                  return (
                    <h2
                      key={idx}
                      style={{
                        fontSize: `${fontSize + 4}px`,
                        fontWeight: 700,
                        color: activeHeadingColor,
                        margin: '14px 0 8px',
                      }}
                    >
                      {renderInlineFormatting(line.slice(3))}
                    </h2>
                  );
                }
                if (line.startsWith('# ')) {
                  return (
                    <h1
                      key={idx}
                      style={{
                        fontSize: `${fontSize + 7}px`,
                        fontWeight: 700,
                        color: activeHeadingColor,
                        margin: '0 0 12px',
                      }}
                    >
                      {renderInlineFormatting(line.slice(2))}
                    </h1>
                  );
                }
                if (line.startsWith('- ') || line.startsWith('• ')) {
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 8,
                        paddingLeft: 12,
                        margin: '3px 0',
                      }}
                    >
                      <span style={{ color: activeTextColor, opacity: 0.75 }}>•</span>
                      <span>{renderInlineFormatting(line.slice(2))}</span>
                    </div>
                  );
                }
                return (
                  <p key={idx} style={{ margin: '0 0 8px' }}>
                    {renderInlineFormatting(line)}
                  </p>
                );
              })}
            </div>

            {showHeaderFooter && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '11px',
                  color: '#6b7280',
                  borderTop: '1px solid #e5e7eb',
                  paddingTop: 6,
                  marginTop: 16,
                }}
              >
                <span>{footerText}</span>
                <span>
                  Page {pageIdx + 1} of {pages.length}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default WordDocumentViewer;
