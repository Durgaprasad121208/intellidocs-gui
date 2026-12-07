'use client';

import React, { useState } from 'react';
import { Card, Segmented } from 'antd';
import ReactECharts from 'echarts-for-react';
import type { OrgChartRange } from '../types';
import { DEPT_ACTIVITY_DATA } from '../data/orgDashboardData';
import styles from '../OrgAdminDashboard.module.css';

const SERIES_META = [
  { key: 'prc', name: 'PRC', color: '#3f6b2a' },
  { key: 'ein', name: 'EIN', color: '#a15c07' },
  { key: 'aut', name: 'AUT', color: '#c84b31' },
  { key: 'swd', name: 'SWD', color: '#7c3aed' },
  { key: 'qdc', name: 'QDC', color: '#5b8c2a' },
] as const;

export const DeptActivityChartCard: React.FC = () => {
  const [range, setRange] = useState<OrgChartRange>('14d');
  const data = DEPT_ACTIVITY_DATA[range];

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#ffffff',
      borderColor: '#e5dfd0',
      textStyle: { color: '#2b3328', fontSize: 12 },
    },
    grid: { left: 32, right: 12, top: 12, bottom: 26 },
    xAxis: {
      type: 'category',
      data: data.labels,
      axisLine: { lineStyle: { color: '#eee9dd' } },
      axisTick: { show: false },
      axisLabel: { color: '#63695e', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#eee9dd', type: 'dashed' } },
      axisLabel: { color: '#63695e', fontSize: 11 },
    },
    series: SERIES_META.map((s, idx) => ({
      name: s.name,
      type: 'bar',
      stack: 'dept',
      barMaxWidth: 22,
      data: data[s.key],
      itemStyle: {
        color: s.color,
        borderRadius: idx === SERIES_META.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0],
      },
    })),
  };

  return (
    <Card className={styles.card} styles={{ body: { padding: '16px 18px' } }}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Document activity by department</h2>
        <Segmented<OrgChartRange>
          size="small"
          value={range}
          onChange={setRange}
          options={[
            { label: '14 days', value: '14d' },
            { label: '30 days', value: '30d' },
            { label: 'Quarter', value: 'quarter' },
          ]}
        />
      </div>

      <div className={styles.legendRow}>
        {SERIES_META.map((s) => (
          <span key={s.key} className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ backgroundColor: s.color }}
            />
            {s.name}
          </span>
        ))}
      </div>

      <ReactECharts
        option={option}
        style={{ height: 235, width: '100%' }}
        opts={{ renderer: 'svg' }}
      />
    </Card>
  );
};

export default DeptActivityChartCard;
