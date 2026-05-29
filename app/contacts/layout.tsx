import type { ReactNode } from 'react';
import AppShell from '@/components/shell/app-shell';

export const metadata = {
  title: 'Kontakte',
};

export default function ContactsLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
