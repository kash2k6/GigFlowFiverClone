'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  Package,
  Briefcase,
  Users,
  AlertCircle,
  Globe,
  Settings,
  LogOut,
} from 'lucide-react';
import { Logo, Badge } from '@/components/ui';

const navItems = [
  { id: 'overview', href: '/admin', icon: TrendingUp, label: 'Overview' },
  { id: 'gigs', href: '/admin/gigs', icon: Package, label: 'Gig Reviews' },
  { id: 'orders', href: '/admin/orders', icon: Briefcase, label: 'Orders' },
  { id: 'sellers', href: '/admin/sellers', icon: Users, label: 'Sellers' },
  { id: 'disputes', href: '/admin/disputes', icon: AlertCircle, label: 'Disputes' },
  { id: 'webhooks', href: '/admin/webhooks', icon: Globe, label: 'Webhooks' },
  { id: 'settings', href: '/admin/settings', icon: Settings, label: 'Settings' },
];

export function NavAdmin() {
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/admin/pending-count')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data && typeof data.pendingCount === 'number' && setPendingCount(data.pendingCount))
      .catch(() => {});
  }, []);

  return (
    <aside
      className="fixed left-0 top-0 flex h-screen w-64 flex-col p-6"
      style={{ backgroundColor: 'var(--black)' }}
    >
      <div className="mb-8">
        <Logo dark />
        <div className="mt-2 px-2">
          <Badge variant="default">Admin</Badge>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[var(--gray-400)] transition-all hover:bg-white/5 hover:text-white"
          >
            <item.icon size={18} />
            {item.label}
            {item.id === 'gigs' && pendingCount != null && pendingCount > 0 && (
              <span
                className="ml-auto flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1 text-xs text-white"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                {pendingCount > 99 ? '99+' : pendingCount}
              </span>
            )}
          </Link>
        ))}
      </nav>

      <div className="absolute bottom-6 left-6 right-6">
        <Link
          href="/api/auth/signout?next=/admin/login"
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[var(--gray-400)] hover:bg-white/5"
        >
          <LogOut size={18} />
          Logout
        </Link>
      </div>
    </aside>
  );
}
