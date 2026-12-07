'use client';

import React from 'react';
import { Drawer, Grid, Layout, Tooltip } from 'antd';
import { usePathname, useRouter } from 'next/navigation';
import { FileText, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/redux/store';
import { setSidebarCollapsed } from '@/redux/slices/appSlice';
import {
  getMenuSectionsForRole,
  MenuItem,
  MenuSection,
} from '@/lib/data/menuConfig';
import { SUPER_ADMIN } from '@/lib/data/role';
import styles from './Sidebar.module.css';

const { Sider } = Layout;
const { useBreakpoint } = Grid;

export interface SidebarProps {
  role?: string;
  sections?: MenuSection[];
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role = SUPER_ADMIN,
  sections,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const collapsed = useSelector((state: RootState) => state.app.sidebarCollapsed);
  const screens = useBreakpoint();

  const isMobile = screens.md === false;
  const menuSections = sections ?? getMenuSectionsForRole(role);

  const isItemActive = (item: MenuItem): boolean => {
    if (!pathname) return false;
    const itemPath = item.key.split('?')[0];
    if (pathname === '/' && itemPath.endsWith('/dashboard')) return true;
    return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
  };

  const handleNavigate = (key: string) => {
    router.push(key);
    if (isMobile) {
      onCloseMobile?.();
    }
  };

  const renderSidebarContent = (isCollapsedView: boolean) => (
    <div className={styles.siderInner}>
      {/* Brand Header */}
      <div
        className={`${styles.brand} ${
          isCollapsedView ? styles.brandCollapsed : ''
        }`}
      >
        <div className={styles.brandLeft}>
          <div className={styles.brandLogo}>
            <FileText size={18} strokeWidth={2} />
            <span className={styles.brandDot} />
          </div>
          {!isCollapsedView && (
            <div className={styles.brandText}>
              <span className={styles.brandTitle}>IntelliDocs</span>
              <span className={styles.brandSubtitle}>by Enggis</span>
            </div>
          )}
        </div>

        {isMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className={styles.mobileCloseBtn}
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        )}
      </div>

      {/* Grouped Menu Sections */}
      <nav className={styles.navScroll} aria-label="Sidebar Navigation">
        {menuSections.map((section) => (
          <div key={section.title} className={styles.section}>
            {!isCollapsedView && (
              <div className={styles.sectionTitle}>{section.title}</div>
            )}
            <ul className={styles.menuList}>
              {section.items.map((item) => {
                const active = isItemActive(item);
                const button = (
                  <button
                    type="button"
                    onClick={() => handleNavigate(item.key)}
                    className={`${styles.menuItem} ${
                      isCollapsedView ? styles.menuItemCollapsed : ''
                    } ${active ? styles.menuItemActive : ''}`}
                  >
                    <span className={styles.menuItemLeft}>
                      <span className={styles.menuIcon}>{item.icon}</span>
                      {!isCollapsedView && (
                        <span className={styles.menuLabel}>{item.label}</span>
                      )}
                    </span>
                    {!isCollapsedView && item.badge !== undefined && (
                      <span className={styles.menuBadge}>{item.badge}</span>
                    )}
                  </button>
                );

                return (
                  <li key={item.key}>
                    {isCollapsedView ? (
                      <Tooltip title={item.label} placement="right">
                        {button}
                      </Tooltip>
                    ) : (
                      button
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer
        placement="left"
        open={mobileOpen}
        onClose={onCloseMobile}
        closable={false}
        size={236}
        styles={{
          body: {
            padding: 0,
            backgroundColor: 'var(--sidebar-bg)',
          },
        }}
      >
        {renderSidebarContent(false)}
      </Drawer>
    );
  }

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      breakpoint="lg"
      onBreakpoint={(broken) => dispatch(setSidebarCollapsed(broken))}
      trigger={null}
      width={220}
      collapsedWidth={68}
      className={styles.sider}
    >
      {renderSidebarContent(collapsed)}
    </Sider>
  );
};

export default Sidebar;
