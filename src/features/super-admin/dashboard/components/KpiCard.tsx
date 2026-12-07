'use client';

import React from 'react';
import { Card } from 'antd';
import ReactECharts from 'echarts-for-react';
import { Building2, HardDrive, Sparkles, Users } from 'lucide-react';
import type { KpiMetric } from '../types';
import styles from '../SuperAdminDashboard.module.css';

const KPI_ICONS: Record<KpiMetric['iconName'], React.ReactNode> = {
  building: <Building2 size={16} strokeWidth={1.8} />,
  users: <Users size={16} strokeWidth={1.8} />,
  storage: <HardDrive size={16} strokeWidth={1.8} />,
  ai: <Sparkles size={16} strokeWidth={1.8} />,
};

export interface KpiCardProps {
  metric: KpiMetric;
}

export const KpiCard: React.FC<KpiCardProps> = ({ metric }) => {
  const option = {
    grid: { left: 2, right: 2, top: 4, bottom: 2 },
    xAxis: {
      type: 'category',
      show: false,
      boundaryGap: false,
      data: metric.sparkline.map((_, i) => i),
    },
    yAxis: {
      type: 'value',
      show: false,
      min: (val: { min: number }) => val.min * 0.85,
    },
    tooltip: { show: false },
    series: [
      {
        type: 'line',
        data: metric.sparkline,
        smooth: false,
        symbol: 'none',
        lineStyle: {
          color: metric.color,
          width: 1.75,
        },
        areaStyle: {
          color: metric.areaColor,
        },
      },
    ],
  };

  return (
    <Card className={styles.card} styles={{ body: { padding: '12px 14px' } }}>
      <div className={styles.kpiTop}>
        <div>
          <div className={styles.kpiLabel}>{metric.label}</div>
          <div className={styles.kpiValue}>{metric.value}</div>
          <div className={styles.kpiDelta}>
            <span className={styles.kpiDeltaHighlight}>
              {metric.deltaHighlight}
            </span>
            {metric.delta}
          </div>
        </div>
        <span
          className={styles.kpiIconBox}
          style={{
            backgroundColor: metric.iconBg,
            color: metric.color,
          }}
        >
          {KPI_ICONS[metric.iconName]}
        </span>
      </div>

      <div className={styles.sparklineWrap}>
        <ReactECharts
          option={option}
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'svg' }}
        />
      </div>
    </Card>
  );
};

export default KpiCard;
