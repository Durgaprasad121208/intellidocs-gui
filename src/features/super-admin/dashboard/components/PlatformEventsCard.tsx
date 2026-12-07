'use client';

import React from 'react';
import { Card } from 'antd';
import {
  AlertTriangle,
  Building2,
  HardDrive,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import type { PlatformEventItem } from '../types';
import { PLATFORM_EVENTS } from '../data/dashboardData';
import styles from '../SuperAdminDashboard.module.css';

const EVENT_ICONS: Record<PlatformEventItem['iconName'], React.ReactNode> = {
  building: <Building2 size={14} strokeWidth={1.8} />,
  user: <UserPlus size={14} strokeWidth={1.8} />,
  alert: <AlertTriangle size={14} strokeWidth={1.8} />,
  storage: <HardDrive size={14} strokeWidth={1.8} />,
  shield: <ShieldCheck size={14} strokeWidth={1.8} />,
};

const TONE_STYLES: Record<
  PlatformEventItem['tone'],
  { bg: string; color: string }
> = {
  success: { bg: 'rgba(21, 127, 61, 0.12)', color: 'var(--color-success)' },
  ai: { bg: 'rgba(124, 58, 237, 0.10)', color: 'var(--color-ai)' },
  warning: { bg: 'rgba(161, 92, 7, 0.12)', color: 'var(--color-warning)' },
  neutral: { bg: 'var(--bg-tag)', color: 'var(--color-neutral)' },
};

export const PlatformEventsCard: React.FC = () => {
  return (
    <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Platform events</h2>
      </div>

      <div className={styles.eventList}>
        {PLATFORM_EVENTS.map((event) => {
          const tone = TONE_STYLES[event.tone];
          return (
            <div key={event.id} className={styles.eventItem}>
              <span
                className={styles.eventIcon}
                style={{ backgroundColor: tone.bg, color: tone.color }}
              >
                {EVENT_ICONS[event.iconName]}
              </span>
              <div>
                <div className={styles.eventTitle}>{event.title}</div>
                <div className={styles.eventTime}>{event.timeAgo}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default PlatformEventsCard;
