'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Card, Input, Pagination, Table, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import { CustomButton, EmptyState } from '@/components/ui';
import { userService, type UserDirectoryResponse } from '@/lib/api';
import { useFormDebounce } from '@/lib/hooks/useFormDebounce';
import { notify } from '@/lib/utils/notification';

function getInitials(fullName?: string, userName?: string): string {
  const source = (fullName || userName || 'U').trim();
  const parts = source.split(/[\s.@]+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function UserDirectoryPage() {
  const [rows, setRows] = useState<UserDirectoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useFormDebounce(searchInput, 400);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});

  const fetchDirectory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userService.getDirectory({
        page: currentPage - 1,
        size: pageSize,
        search: debouncedSearch.trim() || undefined,
      });
      const pageData = res?.data;
      setRows(Array.isArray(pageData?.content) ? pageData.content : []);
      setTotalElements(pageData?.totalElements ?? 0);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load user directory'
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearch]);

  useEffect(() => {
    let active = true;
    userService
      .getDirectory({
        page: currentPage - 1,
        size: pageSize,
        search: debouncedSearch.trim() || undefined,
      })
      .then((res) => {
        if (!active) return;
        const pageData = res?.data;
        setRows(Array.isArray(pageData?.content) ? pageData.content : []);
        setTotalElements(pageData?.totalElements ?? 0);
      })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load user directory'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentPage, pageSize, debouncedSearch]);

  const togglePassword = (id: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const columns: ColumnsType<UserDirectoryResponse> = [
    {
      title: 'Full name',
      key: 'fullName',
      render: (_, r) => {
        const displayFullName =
          r.fullName ||
          `${r.firstName ?? ''} ${r.lastName ?? ''}`.trim() ||
          r.userName;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 30,
                height: 30,
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-white)',
                fontSize: 11,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {getInitials(displayFullName, r.userName)}
            </span>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>
                {displayFullName}
              </div>
              <div
                style={{
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--text-secondary)',
                }}
              >
                {[r.firstName, r.lastName].filter(Boolean).join(' ') || '—'}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      title: 'Username',
      dataIndex: 'userName',
      key: 'userName',
      render: (val: string) => (
        <span style={{ fontFamily: 'var(--font-family-code)', fontSize: 12 }}>
          {val}
        </span>
      ),
    },
    {
      title: 'Password',
      key: 'password',
      render: (_, r) => {
        const shown = Boolean(visiblePasswords[r.id]);
        const pwd = r.password || '—';
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                fontFamily: 'var(--font-family-code)',
                fontSize: 12,
                minWidth: 90,
              }}
            >
              {r.password ? (shown ? pwd : '••••••••••') : '—'}
            </span>
            {r.password && (
              <>
                <Tooltip title={shown ? 'Hide password' : 'Show password'}>
                  <CustomButton
                    size="small"
                    variant="ghost"
                    icon={shown ? <EyeOff size={13} /> : <Eye size={13} />}
                    onClick={() => togglePassword(r.id)}
                  />
                </Tooltip>
                <Tooltip title="Copy password">
                  <CustomButton
                    size="small"
                    variant="ghost"
                    icon={<Copy size={13} />}
                    onClick={() => {
                      navigator.clipboard?.writeText(pwd);
                      notify.success('Password copied.');
                    }}
                  />
                </Tooltip>
              </>
            )}
          </div>
        );
      },
    },
    {
      title: 'Role',
      dataIndex: 'roleName',
      key: 'roleName',
      render: (val?: string) =>
        val ? (
          <Tag style={{ borderRadius: 9999, margin: 0 }}>{val}</Tag>
        ) : (
          '—'
        ),
    },
    {
      title: 'Company',
      dataIndex: 'companyName',
      key: 'companyName',
      render: (val?: string) => val || '—',
      responsive: ['md'],
    },
    {
      title: 'Department',
      dataIndex: 'departmentName',
      key: 'departmentName',
      render: (val?: string) => val || '—',
      responsive: ['lg'],
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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
          <h1
            style={{
              fontSize: 'var(--font-size-2xl)',
              fontWeight: 600,
              margin: 0,
            }}
          >
            User directory
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-md)',
              color: 'var(--text-secondary)',
              margin: '4px 0 0',
            }}
          >
            View user credentials, full names, roles, and company assignments.
          </p>
        </div>

        <CustomButton
          variant="default"
          icon={<RefreshCw size={15} />}
          loading={loading}
          onClick={() => void fetchDirectory()}
        >
          Refresh
        </CustomButton>
      </div>

      {/* Debounced Search */}
      <Input
        allowClear
        size="middle"
        value={searchInput}
        onChange={(e) => {
          setSearchInput(e.target.value);
          setCurrentPage(1);
        }}
        prefix={<Search size={14} />}
        placeholder="Search by full name, username, role, or company..."
        style={{ maxWidth: 360 }}
      />

      {rows.length === 0 && !loading ? (
        <Card style={{ borderRadius: 'var(--radius-sm)' }}>
          <EmptyState
            icon={<Users size={20} strokeWidth={1.8} />}
            title="No users found"
            description="No directory records matched your search query."
          />
        </Card>
      ) : (
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            overflow: 'hidden',
          }}
        >
          <Table<UserDirectoryResponse>
            rowKey="id"
            columns={columns}
            dataSource={rows}
            loading={loading}
            size="small"
            scroll={{ x: 'max-content' }}
            pagination={false}
          />
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Pagination
          size="middle"
          current={currentPage}
          pageSize={pageSize}
          total={totalElements}
          showSizeChanger
          responsive
          showTotal={(total, range) =>
            total > 0
              ? `Showing ${range[0]}-${range[1]} of ${total} accounts`
              : 'No accounts'
          }
          onChange={(page, nextSize) => {
            setCurrentPage(page);
            setPageSize(nextSize);
          }}
        />
      </div>
    </div>
  );
}
