'use client';

import { signOut } from 'next-auth/react';

export default function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: '/login' })}
      className="rounded-lg px-3 py-1.5 text-sm text-stone-500 transition-colors hover:bg-stone-200"
    >
      退出
    </button>
  );
}
