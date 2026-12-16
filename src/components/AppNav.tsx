'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from '@/components/LogoutButton';

const NAV_ITEMS = [
  { href: '/words', label: '词库' },
  { href: '/stories', label: '故事' },
  { href: '/assets', label: '素材库' },
] as const;

interface AppNavProps {
  username?: string | null;
}

export default function AppNav({ username }: AppNavProps) {
  const pathname = usePathname();

  return (
    <header className="no-print glass sticky top-0 z-40 border-b border-line-soft/80 pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/words" className="flex shrink-0 items-center gap-2.5" aria-label="单词绘本首页">
          <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-gradient-to-br from-accent to-[#46a6ff] text-white shadow-soft">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5Z" />
              <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20" />
            </svg>
          </span>
          <span className="hidden text-[15px] font-semibold tracking-tight sm:block">单词绘本</span>
        </Link>

        <nav
          aria-label="主导航"
          className="flex items-center rounded-full border border-line-soft bg-canvas/90 p-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-full px-3.5 py-2 text-[13px] font-semibold transition sm:px-4 sm:py-1.5 ${
                  active ? 'bg-surface text-ink shadow-soft' : 'text-soft hover:text-ink'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          {username && (
            <span className="hidden max-w-[9rem] truncate text-[13px] text-faint md:block">
              {username}
            </span>
          )}
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
