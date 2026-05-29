import type { ReactNode } from 'react';
import AppShell from '@/components/shell/app-shell';

export const metadata = {
  title: 'Benutzer',
};

export default function UsersLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
