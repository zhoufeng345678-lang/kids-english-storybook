'use client';

import { signOut } from 'next-auth/react';

export default function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: '/login' })}
      className="btn btn-ghost px-3 py-2 text-[13px] sm:py-1.5"
    >
      退出
    </button>
  );
}
