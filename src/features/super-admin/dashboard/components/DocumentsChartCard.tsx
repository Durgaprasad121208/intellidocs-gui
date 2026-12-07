'use client';

import React, { useState } from 'react';
import { Card, Segmented } from 'antd';
import ReactECharts from 'echarts-for-react';
import type { ChartRange } from '../types';
import { DOCUMENTS_CHART_DATA } from '../data/dashboardData';
import styles from '../SuperAdminDashboard.module.css';

export const DocumentsChartCard: React.FC = () => {
  const [range, setRange] = useState<ChartRange>('12m');
  const seriesData = DOCUMENTS_CHART_DATA[range];

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#ffffff',
      borderColor: '#e5dfd0',
      textStyle: { color: '#2b3328', fontSize: 12 },
    },
    grid: { left: 42, right: 14, top: 16, bottom: 26 },
    xAxis: {
      type: 'category',
      data: seriesData.labels,
      axisLine: { lineStyle: { color: '#eee9dd' } },
      axisTick: { show: false },
      axisLabel: { color: '#63695e', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#eee9dd', type: 'dashed' } },
      axisLabel: { color: '#63695e', fontSize: 11 },
    },
    series: [
      {
        name: 'Documents created',
        type: 'bar',
        data: seriesData.created,
        barMaxWidth: 20,
        itemStyle: {
          color: '#3f6b2a',
          borderRadius: [4, 4, 0, 0],
        },
      },
      {
        name: 'AI-generated',
        type: 'line',
        data: seriesData.aiGenerated,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: { color: '#7c3aed' },
        lineStyle: { color: '#7c3aed', width: 2 },
      },
    ],
  };

  return (
    <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Documents across all tenants</h2>
        <Segmented<ChartRange>
          size="small"
          value={range}
          onChange={setRange}
          options={[
            { label: '12 months', value: '12m' },
            { label: '90 days', value: '90d' },
            { label: '30 days', value: '30d' },
          ]}
        />
      </div>

      <div className={styles.legendRow}>
        <span className={styles.legendItem}>
          <span
            className={styles.legendDot}
            style={{ backgroundColor: '#3f6b2a' }}
          />
          Documents created
        </span>
        <span className={styles.legendItem}>
          <span
            className={styles.legendDot}
            style={{ backgroundColor: '#7c3aed' }}
          />
          AI-generated
        </span>
      </div>

      <ReactECharts
        option={option}
        style={{ height: 240, width: '100%' }}
        opts={{ renderer: 'svg' }}
      />
    </Card>
  );
};

export default DocumentsChartCard;
