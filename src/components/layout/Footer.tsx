import Link from 'next/link';
import { Zap } from 'lucide-react';
import { C } from '@/lib/design-tokens';

export function Footer() {
  return (
    <footer className="py-10 px-6 border-t" style={{ borderColor: C.border }}>
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2" style={{ color: C.ink }}>
            <Zap size={18} style={{ color: C.brand }} />
            <span className="font-bold tracking-tight">gigflow</span>
          </Link>
          {['About', 'Careers', 'Blog', 'Press', 'Terms', 'Privacy'].map((l) => (
            <Link
              key={l}
              href="#"
              className="text-sm hover:opacity-70 transition"
              style={{ color: C.muted }}
            >
              {l}
            </Link>
          ))}
        </div>
        <p className="text-sm" style={{ color: C.subtle }}>
          © {new Date().getFullYear()} gigflow. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
