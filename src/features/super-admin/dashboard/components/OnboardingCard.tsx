'use client';

import React from 'react';
import { Card, Tag } from 'antd';
import { ONBOARDING_ITEMS } from '../data/dashboardData';
import styles from '../SuperAdminDashboard.module.css';

export const OnboardingCard: React.FC = () => {
  return (
    <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Onboarding in progress</h2>
      </div>

      {ONBOARDING_ITEMS.map((item) => (
        <div key={item.id} className={styles.onboardingBox}>
          <div className={styles.onboardingTop}>
            <span className={styles.onboardingName}>{item.name}</span>
            <Tag className={styles.onboardingTag}>• {item.status}</Tag>
          </div>

          <div className={styles.stepBar}>
            {Array.from({ length: item.totalSteps }).map((_, idx) => (
              <span
                key={idx}
                className={`${styles.stepSegment} ${
                  idx < item.completedSteps ? styles.stepSegmentDone : ''
                }`}
              />
            ))}
          </div>

          <div className={styles.onboardingNote}>{item.note}</div>
        </div>
      ))}
    </Card>
  );
};

export default OnboardingCard;
