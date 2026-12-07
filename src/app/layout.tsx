import type { Metadata } from 'next';
import '@/styles/globals.css';
import { ThemeProvider } from '@/providers/theme/ThemeProvider';
import { StoreProvider } from '@/providers/redux/StoreProvider';
import { MainLayout } from '@/components/layout/MainLayout';

export const metadata: Metadata = {
  title: 'IntelliDocs',
  description: 'IntelliDocs Intelligent Document Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" className="dark" suppressHydrationWarning>
      <body className="dark-theme" suppressHydrationWarning>
        <StoreProvider>
          <ThemeProvider defaultMode="dark">
            <MainLayout>{children}</MainLayout>
          </ThemeProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
