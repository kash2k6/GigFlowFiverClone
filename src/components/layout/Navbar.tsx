"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Search,
  MessageSquare,
  ChevronDown,
  User,
  Briefcase,
  Package,
  Heart,
  Settings,
} from "lucide-react";
import { Logo, C, GFAvatar, GFButton } from "@/components/gigflow/design-system";
import { cn } from "@/lib/utils";
import { NotificationBell } from "./NotificationBell";
import { NavUserAvatar } from "./NavUserAvatar";

interface NavbarProps {
  user: { id: string } | null;
  mode?: "buyer" | "seller";
  isSeller?: boolean;
  pathname?: string;
}

export function NavbarClient({
  user: userProp,
  mode: modeProp = "buyer",
  pathname,
}: Omit<NavbarProps, "isSeller" | "user"> & { user?: { id: string } | null }) {
  const [user, setUser] = useState<{ id: string } | null>(userProp ?? null);
  const [isSeller, setIsSeller] = useState(false);

  useEffect(() => {
    if (userProp !== undefined) {
      setUser(userProp);
      return;
    }
    fetch("/api/profile/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setUser({ id: "1" });
          setIsSeller(!!data.isSeller);
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null));
  }, [userProp]);

  const resolvedUser = userProp !== undefined ? userProp : user;
  return (
    <Navbar user={resolvedUser} mode={modeProp} isSeller={isSeller} pathname={pathname} />
  );
}

const pageToPath: Record<string, string> = {
  cover: "/",
  login: "/login",
  marketplace: "/search",
  account: "/account",
  orders: "/orders",
  messages: "/messages",
  profile: "/account",
  "gig-create": "/sell/gigs/new",
  seller: "/sell/dashboard",
};

function pathToPage(pathname: string): string {
  if (!pathname || pathname === "/") return "cover";
  if (pathname.startsWith("/search") || pathname.startsWith("/categories"))
    return "marketplace";
  if (pathname.startsWith("/account") || pathname.startsWith("/orders"))
    return "account";
  if (pathname.startsWith("/messages")) return "messages";
  if (pathname.startsWith("/sell")) return "seller";
  return "marketplace";
}

export function Navbar({
  user,
  mode = "buyer",
  isSeller = false,
  pathname: pathnameProp,
}: NavbarProps) {
  const pathname = pathnameProp ?? usePathname();
  const currentPage = pathToPage(pathname);

  if (!user) {
    return (
      <nav
        className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
        style={{
          backgroundColor: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(24px)",
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/">
            <Logo />
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/search"
              className="text-sm font-medium hover:opacity-70 transition"
              style={{ color: C.muted }}
            >
              Browse
            </Link>
            <Link
              href="/sell/onboarding"
              className="text-sm font-medium hover:opacity-70 transition"
              style={{ color: C.muted }}
            >
              Become a Seller
            </Link>
            <Link
              href="#"
              className="text-sm font-medium hover:opacity-70 transition"
              style={{ color: C.muted }}
            >
              Enterprise
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <GFButton variant="ghost" size="sm">
                Sign in
              </GFButton>
            </Link>
            <Link href="/search">
              <GFButton variant="brand" size="sm">
                Get started
              </GFButton>
            </Link>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <header
      className="sticky top-0 z-50 px-6 h-14 flex items-center"
      style={{
        backgroundColor: "rgba(255,255,255,0.96)",
        backdropFilter: "blur(24px)",
        borderBottom: `1px solid ${C.border}`,
      }}
    >
      <div className="w-full flex items-center gap-4">
        <Link href="/search" className="flex-shrink-0">
          <Logo size="sm" />
        </Link>

        {mode === "buyer" && (
          <form
            action="/search"
            method="get"
            className="flex-1 max-w-md relative hidden md:block"
          >
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: C.muted }}
            />
            <input
              name="q"
              placeholder="Search services, skills, or sellers..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2"
              style={{
                backgroundColor: C.surface,
                borderColor: C.border,
                color: C.ink,
                "--tw-ring-color": C.brand,
              } as React.CSSProperties}
            />
          </form>
        )}

        <nav className="hidden lg:flex items-center gap-1 ml-2">
          {mode === "buyer" ? (
            <>
              <Link
                href="/search"
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  currentPage === "marketplace" && "bg-black/[0.05]"
                )}
                style={{
                  color: currentPage === "marketplace" ? C.ink : C.muted,
                }}
              >
                Explore
              </Link>
              <Link
                href="/orders"
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  currentPage === "account" && "bg-black/[0.05]"
                )}
                style={{
                  color: currentPage === "account" ? C.ink : C.muted,
                }}
              >
                Orders
              </Link>
              <Link
                href="/messages"
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  currentPage === "messages" && "bg-black/[0.05]"
                )}
                style={{
                  color: currentPage === "messages" ? C.ink : C.muted,
                }}
              >
                Messages
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/sell/dashboard"
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  pathname === "/sell/dashboard" && "bg-black/[0.05]"
                )}
                style={{ color: C.muted }}
              >
                Dashboard
              </Link>
              <Link
                href="/sell/gigs"
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  pathname.startsWith("/sell/gigs") && "bg-black/[0.05]"
                )}
                style={{ color: C.muted }}
              >
                Gigs
              </Link>
              <Link
                href="/sell/orders"
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  pathname === "/sell/orders" && "bg-black/[0.05]"
                )}
                style={{ color: C.muted }}
              >
                Orders
              </Link>
            </>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <NotificationBell pathname={pathname} />
          <Link
            href="/messages"
            className="relative p-2 rounded-xl hover:bg-black/5 transition"
            aria-label="Messages"
          >
            <MessageSquare size={18} style={{ color: C.muted }} />
          </Link>
          <NavUserAvatar />
          {mode === "buyer" && isSeller && (
            <Link href="/sell/dashboard" className="ml-2 hidden sm:block">
              <GFButton variant="outline" size="sm">
                Switch to Selling
              </GFButton>
            </Link>
          )}
          {mode === "seller" && (
            <Link href="/" className="ml-2 hidden sm:block">
              <GFButton variant="outline" size="sm">
                Switch to Buying
              </GFButton>
            </Link>
          )}
          <Link href="/sell/gigs/new" className="ml-2 hidden sm:block">
            <GFButton variant="brand" size="sm">
              Create Gig
            </GFButton>
          </Link>
        </div>
      </div>
    </header>
  );
}
