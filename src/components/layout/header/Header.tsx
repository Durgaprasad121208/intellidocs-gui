'use client';

import React from 'react';
import { Avatar, Badge, Dropdown, Grid, Input, Layout, Tooltip } from 'antd';
import type { MenuProps } from 'antd';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  HelpCircle,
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
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/redux/store';
import { toggleSidebar } from '@/redux/slices/appSlice';
import { useTheme } from '@/providers/theme/ThemeProvider';
import {
  findMenuItemByPath,
  getMenuSectionsForRole,
} from '@/lib/data/menuConfig';
import { SUPER_ADMIN } from '@/lib/data/role';
import styles from './Header.module.css';

const { Header: AntHeader } = Layout;
const { useBreakpoint } = Grid;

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
  role = SUPER_ADMIN,
  userName = 'Admin User',
  userRoleLabel = 'Super Admin',
  userInitials = 'AU',
  notificationCount = 1,
  onSearch,
  onLogout,
  onMobileMenuToggle,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const collapsed = useSelector((state: RootState) => state.app.sidebarCollapsed);
  const { isDarkMode, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const screens = useBreakpoint();

  const isMobile = screens.md === false;

  const sections = getMenuSectionsForRole(role);
  const { item, section } = findMenuItemByPath(pathname, sections);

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
      onClick: () => router.push('/super-admin/settings'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogOut size={15} strokeWidth={1.8} />,
      label: 'Sign out',
      danger: true,
      onClick: () => onLogout?.(),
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
          <h1 className={styles.pageTitle}>{item?.label ?? 'Dashboard'}</h1>
        </div>
      </div>

      <div className={styles.right}>
        <Input
          allowClear
          placeholder="Search projects, files, tags, PLC platforms..."
          prefix={<Search size={15} strokeWidth={1.8} color="var(--text-secondary)" />}
          suffix={<span className={styles.shortcutBadge}>Ctrl K</span>}
          onPressEnter={(e) => onSearch?.(e.currentTarget.value)}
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

        <Tooltip title="Help & documentation">
          <button
            type="button"
            aria-label="Help & documentation"
            className={styles.iconBtn}
          >
            <HelpCircle size={18} strokeWidth={1.8} />
          </button>
        </Tooltip>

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

        <Dropdown
          menu={{ items: profileMenuItems }}
          trigger={['click']}
          placement="bottomRight"
        >
          <button type="button" className={styles.profileTrigger}>
            <Avatar size={28} className={styles.avatar}>
              {userInitials}
            </Avatar>
            <div className={styles.profileMeta}>
              <span className={styles.profileName}>{userName}</span>
              <span className={styles.profileRole}>{userRoleLabel}</span>
            </div>
            <ChevronDown size={14} className={styles.profileChevron} />
          </button>
        </Dropdown>
      </div>
    </AntHeader>
  );
};

export default Header;
