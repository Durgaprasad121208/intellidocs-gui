'use client';

import React, { useState } from 'react';
import { Layout } from 'antd';
import { usePathname } from 'next/navigation';
import { Sidebar } from './sidebar/Sidebar';
import { Header } from './header/Header';
import { SUPER_ADMIN } from '@/lib/data/role';
import styles from './MainLayout.module.css';

const { Content } = Layout;

export interface MainLayoutProps {
  children: React.ReactNode;
  role?: string;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  role = SUPER_ADMIN,
}) => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === '/login') {
    return <>{children}</>;
  }

  return (
    <Layout className={styles.mainLayout} hasSider>
      <Sidebar
        role={role}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <Layout className={styles.innerLayout}>
        <Header
          role={role}
          onMobileMenuToggle={() => setMobileOpen((prev) => !prev)}
        />
        <Content className={styles.content}>{children}</Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
