'use client';

import React from 'react';
import { Avatar, Badge, Dropdown, Grid, Input, Layout, Tooltip } from 'antd';
import type { MenuProps } from 'antd';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sun,
  User,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { toggleSidebar } from '@/redux/slices/appSlice';
import { clearCredentials } from '@/redux/slices/authSlice';
import { authService } from '@/lib/api';
import { ROUTES } from '@/constants/routes';
import { useTheme } from '@/providers/theme/ThemeProvider';
import {
  findMenuItemByPath,
  getMenuSectionsForRole,
} from '@/lib/data/menuConfig';
import { SUPER_ADMIN } from '@/lib/data/role';
import styles from './Header.module.css';

const { Header: AntHeader } = Layout;
const { useBreakpoint } = Grid;

function formatRoleLabel(rawRole?: string | null): string {
  if (!rawRole) return 'Super Admin';
  return rawRole
    .replace(/^ROLE_/i, '')
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function getInitials(name: string): string {
  const parts = name.trim().split(/[\s.@]+/).filter(Boolean);
  if (parts.length === 0) return 'AU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export interface HeaderProps {
  role?: string;
  userName?: string;
  userRoleLabel?: string;
  userInitials?: string;
  notificationCount?: number;
  onSearch?: (value: string) => void;
  onLogout?: () => void;
  onMobileMenuToggle?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  role,
  userName,
  userRoleLabel,
  userInitials,
  notificationCount = 1,
  onSearch,
  onLogout,
  onMobileMenuToggle,
}) => {
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((state) => state.app.sidebarCollapsed);
  const authUser = useAppSelector((state) => state.auth);
  const { isDarkMode, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const screens = useBreakpoint();

  const isMobile = screens.md === false;

  const activeRole = role ?? authUser.role ?? SUPER_ADMIN;
  const displayName =
    userName ?? authUser.name ?? authUser.username ?? 'Admin User';
  const displayRoleLabel =
    userRoleLabel ?? formatRoleLabel(authUser.role ?? activeRole);
  const displayInitials = userInitials ?? getInitials(displayName);

  const sections = getMenuSectionsForRole(
    activeRole,
    authUser.headDepartmentIds
  );
  const { item, section } = findMenuItemByPath(pathname, sections);
  const EXTRA_ROUTE_TITLES: Record<string, string> = {
    '/help': 'Help & documentation',
    '/profile': 'My Profile',
    '/ocr': 'OCR Archive',
    '/transmittals': 'Client transmittals',
  };
  const headerTitle =
    item?.label ?? (pathname ? EXTRA_ROUTE_TITLES[pathname] : undefined) ?? 'Dashboard';

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    authService.logout();
    dispatch(clearCredentials());
    router.push(ROUTES.LOGIN);
  };

  const headerNotifications: MenuProps['items'] = [
    {
      key: 'notif-ocr',
      label: 'OCR & Legacy Archive is ready for scanned documents',
      onClick: () => router.push(ROUTES.DOCUMENTS.OCR),
    },
    {
      key: 'notif-reviews',
      label: 'Check pending document approvals in Review Queue',
      onClick: () => router.push(ROUTES.REVIEWS.QUEUE),
    },
    {
      key: 'notif-help',
      label: 'Open Architecture Concepts & Demo Guide',
      onClick: () => router.push('/help'),
    },
  ];

  const profileMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <User size={15} strokeWidth={1.8} />,
      label: 'Profile',
      onClick: () => router.push('/profile'),
    },
    {
      key: 'settings',
      icon: <Settings size={15} strokeWidth={1.8} />,
      label: 'Settings',
      onClick: () => router.push(ROUTES.SUPER_ADMIN.SETTINGS),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogOut size={15} strokeWidth={1.8} />,
      label: 'Sign out',
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <AntHeader className={styles.header}>
      <div className={styles.left}>
        <button
          type="button"
          onClick={() => {
            if (isMobile) {
              onMobileMenuToggle?.();
            } else {
              dispatch(toggleSidebar());
            }
          }}
          aria-label={
            isMobile
              ? 'Open navigation menu'
              : collapsed
                ? 'Expand sidebar'
                : 'Collapse sidebar'
          }
          className={styles.toggleBtn}
        >
          {isMobile ? (
            <Menu size={18} strokeWidth={1.8} />
          ) : collapsed ? (
            <PanelLeftOpen size={16} strokeWidth={1.8} />
          ) : (
            <PanelLeftClose size={16} strokeWidth={1.8} />
          )}
        </button>

        <div className={styles.breadcrumb}>
          {section && (
            <>
              <span className={styles.sectionLabel}>{section.title}</span>
              <ChevronRight size={14} className={styles.separator} />
            </>
          )}
          <h1 className={styles.pageTitle}>{headerTitle}</h1>
        </div>
      </div>

      <div className={styles.right}>
        <Input
          allowClear
          placeholder="Search projects, files, tags, PLC platforms..."
          prefix={<Search size={15} strokeWidth={1.8} color="var(--text-secondary)" />}
          suffix={<span className={styles.shortcutBadge}>Ctrl K</span>}
          onPressEnter={(e) => {
            const val = e.currentTarget.value.trim();
            if (onSearch) {
              onSearch(val);
              return;
            }
            if (/ocr|scan|archive/i.test(val)) {
              router.push(ROUTES.DOCUMENTS.OCR);
            } else {
              router.push(ROUTES.PROJECTS.LIST);
            }
          }}
          className={styles.searchInput}
        />

        <span className={styles.divider} />

        <Tooltip title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className={styles.iconBtn}
          >
            {isDarkMode ? (
              <Sun size={18} strokeWidth={1.8} />
            ) : (
              <Moon size={18} strokeWidth={1.8} />
            )}
          </button>
        </Tooltip>

        <Dropdown
          menu={{ items: headerNotifications }}
          trigger={['click']}
          placement="bottomRight"
        >
          <Tooltip title="Notifications">
            <button
              type="button"
              aria-label="Notifications"
              className={styles.iconBtn}
            >
              <Badge
                dot={notificationCount > 0}
                color="var(--color-ai)"
                offset={[-2, 2]}
              >
                <Bell size={18} strokeWidth={1.8} color="var(--text-secondary)" />
              </Badge>
            </button>
          </Tooltip>
        </Dropdown>

        <Dropdown
          menu={{ items: profileMenuItems }}
          trigger={['click']}
          placement="bottomRight"
        >
          <button type="button" className={styles.profileTrigger}>
            <Avatar size={28} className={styles.avatar}>
              {displayInitials}
            </Avatar>
            <div className={styles.profileMeta}>
              <span className={styles.profileName}>{displayName}</span>
              <span className={styles.profileRole}>{displayRoleLabel}</span>
            </div>
            <ChevronDown size={14} className={styles.profileChevron} />
          </button>
        </Dropdown>
      </div>
    </AntHeader>
  );
};

export default Header;
