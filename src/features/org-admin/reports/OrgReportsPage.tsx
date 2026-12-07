'use client';

import React from 'react';
import { Card, Col, Row } from 'antd';
import ReactECharts from 'echarts-for-react';
import { Download } from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { ORG_DEPT_DOC_COUNTS, ORG_REPORT_METRICS } from './data/orgReportsData';

export default function OrgReportsPage() {
  const barOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 16, top: 20, bottom: 28 },
    xAxis: {
      type: 'category',
      data: ORG_DEPT_DOC_COUNTS.labels,
      axisLabel: { color: '#63695e', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#eee9dd', type: 'dashed' } },
      axisLabel: { color: '#63695e', fontSize: 11 },
    },
    series: [
      {
        name: 'Documents',
        type: 'bar',
        barMaxWidth: 28,
        data: ORG_DEPT_DOC_COUNTS.values,
        itemStyle: { color: '#3f6b2a', borderRadius: [4, 4, 0, 0] },
      },
    ],
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            Organisation reports
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Cross-department document throughput, AI adoption, and turnaround metrics.
          </p>
        </div>
        <CustomButton
          variant="default"
          icon={<Download size={15} />}
          onClick={() => notify.success('Organisation report exported.')}
        >
          Export report
        </CustomButton>
      </div>

      <Row gutter={[16, 16]}>
        {ORG_REPORT_METRICS.map((m) => (
          <Col key={m.label} xs={24} sm={8}>
            <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }} styles={{ body: { padding: '14px 16px' } }}>
              <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>{m.label}</div>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700 }}>{m.value}</div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card style={{ borderRadius: 'var(--radius-sm)', borderColor: 'var(--border-color)' }} styles={{ body: { padding: '16px 18px' } }}>
        <h2 style={{ fontSize: 'var(--font-size-base)', fontWeight: 600, margin: '0 0 12px' }}>
          Documents by department
        </h2>
        <ReactECharts option={barOption} style={{ height: 260, width: '100%' }} opts={{ renderer: 'svg' }} />
      </Card>
    </div>
  );
}
