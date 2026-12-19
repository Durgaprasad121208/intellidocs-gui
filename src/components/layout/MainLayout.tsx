'use client';

import React, { useEffect, useState } from 'react';
import { Layout } from 'antd';
import { usePathname } from 'next/navigation';
import { Sidebar } from './sidebar/Sidebar';
import { Header } from './header/Header';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { updateProfile } from '@/redux/slices/authSlice';
import { ACCESS_TOKEN_KEY } from '@/lib/api/apiClient';
import { userService } from '@/lib/api';
import { SUPER_ADMIN } from '@/lib/data/role';
import { ROUTES } from '@/constants/routes';
import styles from './MainLayout.module.css';

const { Content } = Layout;

export interface MainLayoutProps {
  children: React.ReactNode;
  role?: string;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  role,
}) => {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const [mobileOpen, setMobileOpen] = useState(false);
  const authRole = useAppSelector((state) => state.auth.role);
  const activeRole = role ?? authRole ?? SUPER_ADMIN;

  const isPublicRoute =
    pathname === ROUTES.LOGIN ||
    Boolean(pathname?.startsWith('/client-review'));

  useEffect(() => {
    if (isPublicRoute) return;
    if (typeof window === 'undefined' || !localStorage.getItem(ACCESS_TOKEN_KEY)) {
      return;
    }
    let active = true;
    userService
      .getMe()
      .then((res) => {
        if (!active || !res?.data) return;
        const me = res.data;
        dispatch(
          updateProfile({
            userId: me.userId,
            username: me.username,
            name: me.name,
            role: me.role,
            roleId: me.roleId,
            companyId: me.companyId,
            departmentId: me.departmentId,
            departmentName: me.departmentName,
            permissions: me.permissions ?? [],
            headDepartmentIds: me.headDepartmentIds ?? [],
          })
        );
      })
      .catch(() => {
        // Non-blocking
      });
    return () => {
      active = false;
    };
  }, [dispatch, isPublicRoute]);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  return (
    <Layout className={styles.mainLayout} hasSider>
      <Sidebar
        role={activeRole}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <Layout className={styles.innerLayout}>
        <Header
          role={activeRole}
          onMobileMenuToggle={() => setMobileOpen((prev) => !prev)}
        />
        <Content className={styles.content}>{children}</Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
