"use client"

import React, { useState } from "react"
import { Bell, Search, MessageSquare, ChevronDown, LogOut, Settings, User, Briefcase, Package, Heart, X, Check } from "lucide-react"
import { Logo, C, GFAvatar, GFBadge, GFButton } from "./design-system"
import { cn } from "@/lib/utils"

// ─── Notification Dropdown ────────────────────────────────────────────────────
const notifications = [
  { id: 1, type: "order", title: "Order delivered!", body: "Sarah Chen has delivered your Brand Identity project.", time: "2m ago", read: false, avatar: "/images/avatar-1.jpg" },
  { id: 2, type: "message", title: "New message", body: "James W: 'Hey, I have a quick question about the scope…'", time: "18m ago", read: false, avatar: "/images/avatar-2.jpg" },
  { id: 3, type: "review", title: "Review request", body: "Please leave a review for your completed order ORD-2798.", time: "2h ago", read: false },
  { id: 4, type: "system", title: "Payout processed", body: "Your earnings of $320.00 have been sent to your account.", time: "Yesterday", read: true },
  { id: 5, type: "order", title: "Order started", body: "Emma Davis has started working on your blog content.", time: "2d ago", read: true, avatar: "/images/avatar-3.jpg" },
]

const NotificationPanel = ({ onClose }: { onClose: () => void }) => {
  const [items, setItems] = useState(notifications)
  const unread = items.filter(n => !n.read).length

  const markAll = () => setItems(items.map(n => ({ ...n, read: true })))

  return (
    <div className="absolute right-0 top-full mt-2 w-96 rounded-2xl shadow-2xl border z-50 overflow-hidden" style={{ backgroundColor: C.white, borderColor: C.border }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: C.border }}>
        <div className="flex items-center gap-2">
          <span className="font-semibold" style={{ color: C.ink }}>Notifications</span>
          {unread > 0 && (
            <span className="w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center text-white" style={{ backgroundColor: C.brand }}>{unread}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unread > 0 && (
            <button onClick={markAll} className="text-xs font-medium flex items-center gap-1 hover:opacity-70 transition" style={{ color: C.brand }}>
              <Check size={12} />Mark all read
            </button>
          )}
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-black/5 transition" style={{ color: C.muted }}>
            <X size={16} />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="divide-y max-h-[420px] overflow-y-auto" style={{ borderColor: C.border }}>
        {items.map(n => (
          <div
            key={n.id}
            className={cn("flex items-start gap-3 px-5 py-4 cursor-pointer transition-all hover:bg-black/[0.02]", !n.read && "bg-orange-50/60")}
            onClick={() => setItems(items.map(i => i.id === n.id ? { ...i, read: true } : i))}
          >
            <div className="relative flex-shrink-0 mt-0.5">
              {n.avatar ? (
                <GFAvatar src={n.avatar} name={n.body.split(" ")[0]} size="sm" />
              ) : (
                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: C.brandMuted }}>
                  <Bell size={14} style={{ color: C.brand }} />
                </div>
              )}
              {!n.read && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border-2 border-white" style={{ backgroundColor: C.brand }} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold" style={{ color: C.ink }}>{n.title}</p>
              <p className="text-xs mt-0.5 line-clamp-2" style={{ color: C.muted }}>{n.body}</p>
              <p className="text-xs mt-1 font-mono" style={{ color: C.subtle }}>{n.time}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="px-5 py-3 border-t text-center" style={{ borderColor: C.border }}>
        <button className="text-sm font-medium hover:opacity-70 transition" style={{ color: C.brand }}>View all notifications</button>
      </div>
    </div>
  )
}

// ─── User Dropdown ─────────────────────────────────────────────────────────────
const UserMenu = ({ onNavigate, onClose }: { onNavigate: (page: string) => void; onClose: () => void }) => (
  <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl shadow-2xl border z-50 overflow-hidden py-2" style={{ backgroundColor: C.white, borderColor: C.border }}>
    <div className="px-4 py-3 border-b mb-1" style={{ borderColor: C.border }}>
      <div className="flex items-center gap-3">
        <GFAvatar src="/images/avatar-1.jpg" name="Alex Morgan" size="sm" />
        <div>
          <p className="text-sm font-semibold" style={{ color: C.ink }}>Alex Morgan</p>
          <p className="text-xs" style={{ color: C.muted }}>alex@example.com</p>
        </div>
      </div>
    </div>
    {[
      { icon: User, label: "Profile", page: "profile" },
      { icon: Package, label: "My Orders", page: "account" },
      { icon: Briefcase, label: "My Gigs", page: "seller" },
      { icon: MessageSquare, label: "Messages", page: "messages" },
      { icon: Heart, label: "Favorites", page: "account" },
      { icon: Settings, label: "Settings", page: "account" },
    ].map(item => (
      <button
        key={item.label}
        onClick={() => { onNavigate(item.page); onClose() }}
        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-black/[0.03] transition text-left"
        style={{ color: C.ink }}
      >
        <item.icon size={16} style={{ color: C.muted }} />
        {item.label}
      </button>
    ))}
    <div className="border-t mt-1 pt-1" style={{ borderColor: C.border }}>
      <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-red-50 transition" style={{ color: C.error }}>
        <LogOut size={16} />Sign out
      </button>
    </div>
  </div>
)

// ─── Main Navbar ──────────────────────────────────────────────────────────────
interface NavbarProps {
  currentPage: string
  onNavigate: (page: string) => void
  variant?: "landing" | "app"
}

export const Navbar = ({ currentPage, onNavigate, variant = "app" }: NavbarProps) => {
  const [notifOpen, setNotifOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [searchVal, setSearchVal] = useState("")
  const unreadCount = notifications.filter(n => !n.read).length

  if (variant === "landing") {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4" style={{ backgroundColor: "rgba(255,255,255,0.92)", backdropFilter: "blur(24px)", borderBottom: `1px solid ${C.border}` }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button onClick={() => onNavigate("cover")}><Logo /></button>
          <div className="hidden md:flex items-center gap-8">
            {["Browse", "Become a Seller", "Enterprise"].map(l => (
              <button key={l} className="text-sm font-medium hover:opacity-70 transition" style={{ color: C.muted }}>{l}</button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <GFButton variant="ghost" size="sm" onClick={() => onNavigate("login")}>Sign in</GFButton>
            <GFButton variant="brand" size="sm" onClick={() => onNavigate("marketplace")}>Get started</GFButton>
          </div>
        </div>
      </nav>
    )
  }

  return (
    <header className="sticky top-0 z-50 px-6 h-14 flex items-center" style={{ backgroundColor: "rgba(255,255,255,0.96)", backdropFilter: "blur(24px)", borderBottom: `1px solid ${C.border}` }}>
      <div className="w-full flex items-center gap-4">
        {/* Logo */}
        <button onClick={() => onNavigate("marketplace")} className="flex-shrink-0"><Logo size="sm" /></button>

        {/* Search */}
        <div className="flex-1 max-w-md relative hidden md:block">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: C.muted }} />
          <input
            value={searchVal}
            onChange={e => setSearchVal(e.target.value)}
            placeholder="Search services, skills, or sellers..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2"
            style={{ backgroundColor: C.surface, borderColor: C.border, color: C.ink, "--tw-ring-color": C.brand } as React.CSSProperties}
          />
        </div>

        {/* Nav Links */}
        <nav className="hidden lg:flex items-center gap-1 ml-2">
          {[
            { label: "Explore", page: "marketplace" },
            { label: "Orders", page: "account" },
            { label: "Messages", page: "messages" },
          ].map(n => (
            <button
              key={n.label}
              onClick={() => onNavigate(n.page)}
              className={cn("px-3 py-2 rounded-lg text-sm font-medium transition-all", currentPage === n.page && "bg-black/[0.05]")}
              style={{ color: currentPage === n.page ? C.ink : C.muted }}
            >
              {n.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false) }}
              className="relative p-2 rounded-xl hover:bg-black/5 transition"
            >
              <Bell size={18} style={{ color: C.muted }} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full text-white text-[10px] font-bold flex items-center justify-center" style={{ backgroundColor: C.brand }}>{unreadCount}</span>
              )}
            </button>
            {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}
          </div>

          {/* Messages icon */}
          <button onClick={() => onNavigate("messages")} className="relative p-2 rounded-xl hover:bg-black/5 transition">
            <MessageSquare size={18} style={{ color: C.muted }} />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: C.brand }} />
          </button>

          {/* User */}
          <div className="relative ml-1">
            <button
              onClick={() => { setUserOpen(!userOpen); setNotifOpen(false) }}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-black/5 transition"
            >
              <GFAvatar src="/images/avatar-1.jpg" name="Alex Morgan" size="xs" />
              <ChevronDown size={14} style={{ color: C.muted }} />
            </button>
            {userOpen && <UserMenu onNavigate={onNavigate} onClose={() => setUserOpen(false)} />}
          </div>

          {/* Sell CTA */}
          <GFButton variant="brand" size="sm" className="ml-2 hidden sm:flex" onClick={() => onNavigate("gig-create")}>
            Create Gig
          </GFButton>
        </div>
      </div>
    </header>
  )
}
