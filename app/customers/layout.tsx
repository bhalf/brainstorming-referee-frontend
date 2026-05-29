import type { ReactNode } from 'react';
import AppShell from '@/components/shell/app-shell';

export const metadata = {
  title: 'Kunden',
};

export default function CustomersLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
