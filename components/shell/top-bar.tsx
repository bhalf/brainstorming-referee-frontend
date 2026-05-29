'use client';

import { usePathname } from 'next/navigation';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/': 'Sessions',
  '/workspace': 'Workspaces',
  '/interview-analysis': 'Interview-Analyse',
  '/admin': 'Admin',
};

function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  for (const [key, title] of Object.entries(PAGE_TITLES)) {
    if (key !== '/' && pathname.startsWith(key)) return title;
  }
  return 'Dashboard';
}

export default function TopBar() {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="h-14 shrink-0 flex items-center px-6 border-b border-[var(--border-glass)] bg-[rgba(6,5,14,0.6)] backdrop-blur-sm">
      <h1 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h1>
    </header>
  );
}
