'use client';

import React, { useState } from 'react';
import { Card, Segmented, Tag } from 'antd';
import { ArrowUpRight, Check, ChevronRight, MessageSquare } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_HANDOFFS } from './data/handoffsData';
import type { HandoffItem } from './types';

export default function HandoffsPage() {
  const router = useRouter();
  const [handoffs, setHandoffs] = useState<HandoffItem[]>(INITIAL_HANDOFFS);
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Accepted'>('All');

  const visible =
    filter === 'All' ? handoffs : handoffs.filter((h) => h.status === filter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 600, margin: 0 }}>
            Handoff inbox
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Review incoming project handoffs from upstream departments and assign your team.
          </p>
        </div>
        <Segmented
          size="middle"
          value={filter}
          onChange={(v) => setFilter(v as 'All' | 'Pending' | 'Accepted')}
          options={['All', 'Pending', 'Accepted']}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {visible.map((item) => (
          <Card
            key={item.id}
            style={{
              borderRadius: 'var(--radius-sm)',
              borderColor:
                item.status === 'Pending'
                  ? 'var(--color-ai-outline-border)'
                  : 'var(--border-color)',
            }}
            styles={{ body: { padding: '16px 18px' } }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, fontSize: 'var(--font-size-base)', color: 'var(--text-heading)' }}>
                    {item.projectCode} · {item.projectTitle}
                  </span>
                  <Tag
                    color={item.status === 'Pending' ? 'warning' : 'success'}
                    style={{ borderRadius: 9999, margin: 0 }}
                  >
                    • {item.status}
                  </Tag>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', marginBottom: 8 }}>
                  <Tag style={{ margin: 0 }}>{item.fromDept}</Tag>
                  <ChevronRight size={12} />
                  <Tag style={{ margin: 0 }}>{item.toDept}</Tag>
                  <span>
                    from {item.fromUser} · {item.timeAgo} · {item.filesCount} shared files
                  </span>
                </div>

                <p style={{ margin: 0, fontSize: 'var(--font-size-md)', color: 'var(--text-primary)' }}>
                  &ldquo;{item.note}&rdquo;
                </p>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {item.status === 'Pending' ? (
                  <>
                    <CustomButton
                      size="small"
                      variant="primary"
                      icon={<Check size={14} />}
                      onClick={() => {
                        setHandoffs((prev) =>
                          prev.map((h) =>
                            h.id === item.id ? { ...h, status: 'Accepted' } : h
                          )
                        );
                        notify.success(`Accepted handoff for ${item.projectCode}.`);
                      }}
                    >
                      Accept &amp; assign team
                    </CustomButton>
                    <CustomButton
                      size="small"
                      variant="default"
                      icon={<MessageSquare size={14} />}
                      onClick={() => notify.info(`Opened discussion for ${item.projectCode}.`)}
                    >
                      Ask question
                    </CustomButton>
                  </>
                ) : (
                  <CustomButton
                    size="small"
                    variant="default"
                    icon={<ArrowUpRight size={14} />}
                    onClick={() => router.push(`/projects/${item.projectCode}`)}
                  >
                    Open project
                  </CustomButton>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
