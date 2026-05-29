'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { getNavGroups, type UserRole, type NavGroup } from './nav-config';
import { NavIcon } from './nav-icons';

export default function Sidebar() {
  const pathname = usePathname();
  const [navGroups, setNavGroups] = useState<NavGroup[]>(getNavGroups('user'));

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const role: UserRole =
        (data.user?.user_metadata?.role as UserRole) === 'admin' ? 'admin' : 'user';
      setNavGroups(getNavGroups(role));
    });
  }, []);

  return (
    <aside className="flex flex-col w-60 shrink-0 h-screen sticky top-0 border-r border-[var(--border-glass)] bg-[rgba(6,5,14,0.8)] backdrop-blur-xl">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 h-14 border-b border-[var(--border-glass)] shrink-0">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shrink-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          </svg>
        </div>
        <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Brainstorming</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {navGroups.map((group) => (
          <div key={group.title} className="mb-5">
            <p className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                return (
                  <li key={item.href + item.label}>
                    {item.disabled ? (
                      <span className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-[var(--text-tertiary)] cursor-not-allowed opacity-50">
                        <NavIcon name={item.icon} />
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-white/5 text-[var(--text-tertiary)]">
                            {item.badge}
                          </span>
                        )}
                      </span>
                    ) : (
                      <Link
                        href={item.href}
                        className={`flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm transition-all duration-150 ${
                          isActive
                            ? 'bg-indigo-500/15 text-indigo-300 font-medium'
                            : 'text-[var(--text-secondary)] hover:bg-white/[0.05] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <NavIcon
                          name={item.icon}
                          className={isActive ? 'text-indigo-400' : ''}
                        />
                        <span className="flex-1">{item.label}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
