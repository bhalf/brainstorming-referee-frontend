import type { ReactNode } from 'react';
import AppShell from '@/components/shell/app-shell';

export const metadata = {
  title: 'Sessions',
};

export default function SessionsLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
