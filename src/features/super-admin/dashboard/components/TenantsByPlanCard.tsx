'use client';

import React from 'react';
import { Card } from 'antd';
import ReactECharts from 'echarts-for-react';
import { TENANTS_BY_PLAN } from '../data/dashboardData';
import styles from '../SuperAdminDashboard.module.css';

export const TenantsByPlanCard: React.FC = () => {
  const totalTenants = TENANTS_BY_PLAN.reduce((sum, item) => sum + item.count, 0);

  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#ffffff',
      borderColor: '#e5dfd0',
      textStyle: { color: '#2b3328', fontSize: 12 },
    },
    title: {
      text: String(totalTenants),
      subtext: 'tenants',
      left: 'center',
      top: '37%',
      itemGap: 2,
      textStyle: {
        fontSize: 22,
        fontWeight: 700,
        color: '#1b2318',
      },
      subtextStyle: {
        fontSize: 11,
        color: '#63695e',
      },
    },
    series: [
      {
        name: 'Tenants by plan',
        type: 'pie',
        radius: ['58%', '82%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderColor: '#ffffff',
          borderWidth: 2,
        },
        label: { show: false },
        data: TENANTS_BY_PLAN.map((item) => ({
          name: item.name,
          value: item.count,
          itemStyle: { color: item.color },
        })),
      },
    ],
  };

  return (
    <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Tenants by plan</h2>
      </div>

      <ReactECharts
        option={option}
        style={{ height: 180, width: '100%' }}
        opts={{ renderer: 'svg' }}
      />

      <div className={styles.planList}>
        {TENANTS_BY_PLAN.map((plan) => (
          <div key={plan.name} className={styles.planRow}>
            <span className={styles.planLeft}>
              <span
                className={styles.legendDot}
                style={{ backgroundColor: plan.color }}
              />
              {plan.name}
            </span>
            <span className={styles.planPrice}>{plan.priceLabel}</span>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default TenantsByPlanCard;
