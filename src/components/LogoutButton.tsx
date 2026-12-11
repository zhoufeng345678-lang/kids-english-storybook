'use client';

import { signOut } from 'next-auth/react';

export default function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: '/login' })}
      className="rounded-xl px-4 py-2 text-sm font-medium text-inksoft transition-colors hover:bg-blush hover:text-ink"
    >
      退出
    </button>
  );
}
