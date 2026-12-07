'use client';

import React from 'react';
import { Layout } from 'antd';
import styles from './MainLayout.module.css';

const { Content } = Layout;

export interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <Layout className={styles.mainLayout}>
      <Content className={styles.content}>{children}</Content>
    </Layout>
  );
};

export default MainLayout;
