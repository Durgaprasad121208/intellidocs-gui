'use client';

import React, { useState } from 'react';
import { Layout } from 'antd';
import { usePathname } from 'next/navigation';
import { Sidebar } from './sidebar/Sidebar';
import { Header } from './header/Header';
import { useAppSelector } from '@/redux/hooks';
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const authRole = useAppSelector((state) => state.auth.role);
  const activeRole = role ?? authRole ?? SUPER_ADMIN;

  if (pathname === ROUTES.LOGIN) {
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
