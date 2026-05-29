import type { ReactNode } from 'react';
import AppShell from '@/components/shell/app-shell';

export const metadata = {
  title: 'Partner',
};

export default function PartnersLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
