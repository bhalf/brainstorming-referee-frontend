import type { ReactNode } from 'react';
import AppShell from '@/components/shell/app-shell';

export const metadata = {
  title: 'Organisationen',
};

export default function OrganisationsLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
