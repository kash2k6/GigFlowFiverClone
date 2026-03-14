"use client"

import React, { useState } from "react"
import {
  Package, DollarSign, Star, Clock, ChevronRight,
  TrendingUp, Download, MessageSquare, RefreshCw, Check, X, Eye
} from "lucide-react"
import { C, GFButton, GFBadge, StatusPill, GFAvatar, StarRating } from "../design-system"
import { Navbar } from "../navbar"
import { cn } from "@/lib/utils"

type Tab = "buying" | "selling"

const buyerOrders = [
  { id: "ORD-3042", gig: "Brand Identity Package", seller: "Sarah Chen", avatar: "/images/avatar-1.jpg", price: 329, status: "delivered" as const, date: "Mar 14, 2026", image: "/images/gig-design.jpg", package: "Standard" },
  { id: "ORD-2871", gig: "React Web Application", seller: "James Wilson", avatar: "/images/avatar-2.jpg", price: 549, status: "in_progress" as const, date: "Mar 11, 2026", image: "/images/gig-dev.jpg", package: "Premium" },
  { id: "ORD-2798", gig: "Blog Content Writing (10 posts)", seller: "Emma Davis", avatar: "/images/avatar-3.jpg", price: 82, status: "completed" as const, date: "Mar 7, 2026", image: "/images/gig-writing.jpg", package: "Basic" },
  { id: "ORD-2612", gig: "Video Editing & Color Grade", seller: "Michael Brown", avatar: "/images/avatar-2.jpg", price: 219, status: "completed" as const, date: "Feb 28, 2026", image: "/images/gig-video.jpg", package: "Standard" },
]

const sellerOrders = [
  { id: "ORD-3055", gig: "Brand Identity Package", buyer: "Alex Thompson", avatar: "/images/avatar-3.jpg", price: 299, status: "in_progress" as const, date: "Mar 14, 2026", dueDate: "Mar 19, 2026" },
  { id: "ORD-3021", gig: "Logo Design", buyer: "Rachel Green", avatar: "/images/avatar-2.jpg", price: 150, status: "revision" as const, date: "Mar 10, 2026", dueDate: "Mar 17, 2026" },
  { id: "ORD-2990", gig: "Social Media Kit", buyer: "David Kim", avatar: "/images/avatar-1.jpg", price: 199, status: "completed" as const, date: "Mar 5, 2026", dueDate: "Mar 12, 2026" },
]

const sellerStats = [
  { label: "Total Earnings", value: "$3,240", change: "+12%", icon: DollarSign, positive: true },
  { label: "Active Orders", value: "4", change: "+2", icon: Package, positive: true },
  { label: "Avg. Rating", value: "4.97", change: "0", icon: Star, positive: true },
  { label: "Response Rate", value: "98%", change: "+1%", icon: Clock, positive: true },
]

interface AccountPageProps { onNavigate: (page: string) => void }

export const AccountPage = ({ onNavigate }: AccountPageProps) => {
  const [tab, setTab] = useState<Tab>("buying")
  const [statusFilter, setStatusFilter] = useState("all")

  const statusFilters = ["all", "in_progress", "delivered", "completed", "revision", "cancelled"]

  const filteredBuyer = buyerOrders.filter(o => statusFilter === "all" || o.status === statusFilter)

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.surface }}>
      <Navbar currentPage="account" onNavigate={onNavigate} variant="app" />

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: C.ink }}>My Workspace</h1>
            <p className="text-sm mt-0.5" style={{ color: C.muted }}>Manage orders, track projects, and grow your business</p>
          </div>
          <div className="flex items-center gap-2">
            <GFButton variant="outline" size="sm" iconLeft={<Download size={14} />}>Export</GFButton>
            <GFButton variant="brand" size="sm" onClick={() => onNavigate("gig-create")}>Create Gig</GFButton>
          </div>
        </div>

        {/* Seller stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {sellerStats.map((stat, i) => (
            <div key={i} className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: C.brandMuted }}>
                  <stat.icon size={18} style={{ color: C.brand }} />
                </div>
                {stat.change !== "0" && (
                  <span className="text-xs font-semibold flex items-center gap-0.5" style={{ color: stat.positive ? C.success : C.error }}>
                    <TrendingUp size={11} /> {stat.change}
                  </span>
                )}
              </div>
              <div className="text-2xl font-bold" style={{ color: C.ink }}>{stat.value}</div>
              <div className="text-xs mt-0.5" style={{ color: C.muted }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-2 mb-6 p-1.5 rounded-2xl inline-flex border" style={{ backgroundColor: C.white, borderColor: C.border }}>
          {(["buying", "selling"] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold transition-all capitalize"
              style={{
                backgroundColor: tab === t ? C.ink : "transparent",
                color: tab === t ? C.white : C.muted,
              }}
            >
              {t === "buying" ? "Orders (Buying)" : "Orders (Selling)"}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-2 mb-5 flex-wrap">
          {statusFilters.map(f => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all capitalize"
              style={{
                backgroundColor: statusFilter === f ? C.ink : C.white,
                color: statusFilter === f ? C.white : C.muted,
                borderColor: statusFilter === f ? C.ink : C.border,
              }}
            >
              {f === "all" ? "All" : f.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* ── BUYING tab ──────────────────────────────────────────────────── */}
        {tab === "buying" && (
          <div className="flex flex-col gap-3">
            {filteredBuyer.map(order => (
              <div
                key={order.id}
                className="rounded-2xl border p-4 flex items-center gap-4 hover:shadow-sm transition-all cursor-pointer"
                style={{ backgroundColor: C.white, borderColor: C.border }}
                onClick={() => onNavigate("order-track")}
              >
                {/* Image */}
                <div className="w-16 h-12 rounded-xl overflow-hidden flex-shrink-0">
                  <img src={order.image} alt={order.gig} className="w-full h-full object-cover" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-semibold" style={{ color: C.muted }}>{order.id}</span>
                    <StatusPill status={order.status} />
                    <GFBadge variant="default">{order.package}</GFBadge>
                  </div>
                  <p className="font-semibold text-sm truncate" style={{ color: C.ink }}>{order.gig}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <img src={order.avatar} alt={order.seller} className="w-5 h-5 rounded-full object-cover" />
                    <span className="text-xs" style={{ color: C.muted }}>by {order.seller}</span>
                    <span className="text-xs" style={{ color: C.muted }}>· {order.date}</span>
                  </div>
                </div>

                {/* Price */}
                <div className="text-right flex-shrink-0">
                  <div className="font-bold text-base" style={{ color: C.ink }}>${order.price}</div>
                  <div className="text-xs mt-0.5" style={{ color: C.muted }}>Total paid</div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {order.status === "delivered" && (
                    <>
                      <GFButton variant="brand" size="xs" iconLeft={<Check size={12} />} onClick={e => { e.stopPropagation(); onNavigate("order-track") }}>Accept</GFButton>
                      <GFButton variant="outline" size="xs" iconLeft={<RefreshCw size={11} />} onClick={e => { e.stopPropagation(); onNavigate("order-track") }}>Revise</GFButton>
                    </>
                  )}
                  {order.status === "in_progress" && (
                    <GFButton variant="outline" size="xs" iconLeft={<MessageSquare size={12} />} onClick={e => { e.stopPropagation(); onNavigate("messages") }}>Message</GFButton>
                  )}
                  {order.status === "completed" && (
                    <GFButton variant="ghost" size="xs" iconLeft={<Star size={12} />} onClick={e => { e.stopPropagation(); onNavigate("order-track") }}>Review</GFButton>
                  )}
                  <ChevronRight size={16} style={{ color: C.muted }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── SELLING tab ─────────────────────────────────────────────────── */}
        {tab === "selling" && (
          <div className="flex flex-col gap-3">
            {sellerOrders.map(order => (
              <div
                key={order.id}
                className="rounded-2xl border p-4 flex items-center gap-4 hover:shadow-sm transition-all cursor-pointer"
                style={{ backgroundColor: C.white, borderColor: C.border }}
                onClick={() => onNavigate("order-track")}
              >
                {/* Buyer avatar */}
                <img src={order.avatar} alt={order.buyer} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-semibold" style={{ color: C.muted }}>{order.id}</span>
                    <StatusPill status={order.status} />
                  </div>
                  <p className="font-semibold text-sm truncate" style={{ color: C.ink }}>{order.gig}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs" style={{ color: C.muted }}>from {order.buyer}</span>
                    <span className="text-xs" style={{ color: C.muted }}>· Due {order.dueDate}</span>
                  </div>
                </div>

                {/* Earnings */}
                <div className="text-right flex-shrink-0">
                  <div className="font-bold text-base" style={{ color: C.success }}>${order.price}</div>
                  <div className="text-xs mt-0.5" style={{ color: C.muted }}>Earnings</div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {order.status === "in_progress" && (
                    <GFButton variant="brand" size="xs" onClick={e => { e.stopPropagation(); onNavigate("order-track") }}>Deliver</GFButton>
                  )}
                  {order.status === "revision" && (
                    <GFButton variant="outline" size="xs" iconLeft={<RefreshCw size={11} />} onClick={e => { e.stopPropagation(); onNavigate("order-track") }}>View Revision</GFButton>
                  )}
                  <GFButton variant="ghost" size="xs" iconLeft={<MessageSquare size={12} />} onClick={e => { e.stopPropagation(); onNavigate("messages") }}>Message</GFButton>
                  <ChevronRight size={16} style={{ color: C.muted }} />
                </div>
              </div>
            ))}

            {/* Seller gigs CTA */}
            <div
              className="rounded-2xl border-2 border-dashed p-6 text-center mt-2 cursor-pointer hover:border-orange-300 transition-all"
              style={{ borderColor: C.border }}
              onClick={() => onNavigate("gig-create")}
            >
              <p className="font-semibold text-sm mb-1" style={{ color: C.ink }}>Create a new gig</p>
              <p className="text-xs" style={{ color: C.muted }}>Start earning by offering your services on gigflow</p>
              <GFButton variant="brand" size="sm" className="mt-4">+ New Gig</GFButton>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
