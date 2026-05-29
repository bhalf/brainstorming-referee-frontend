import type { ReactNode } from 'react';
import AppShell from '@/components/shell/app-shell';

export const metadata = {
  title: 'Dashboard',
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
