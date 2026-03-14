"use client"

import React, { useState } from "react"
import {
  Plus, Eye, Edit3, Pause, Trash2, TrendingUp,
  DollarSign, Star, Package, Clock, BarChart3, ExternalLink, ToggleLeft
} from "lucide-react"
import { C, GFButton, GFBadge, StatusPill, StarRating, GFToggle } from "../design-system"
import { Navbar } from "../navbar"
import { cn } from "@/lib/utils"

const myGigs = [
  { id: 1, title: "I will create a full brand identity system for your business", image: "/images/gig-design.jpg", status: "active", orders: 312, views: 8421, clicks: 1204, impressions: 42100, rating: 5.0, reviews: 312, price: 150, earnings: 24840 },
  { id: 2, title: "I will design a modern mobile app UI/UX in Figma", image: "/images/gig-marketing.jpg", status: "active", orders: 87, views: 2340, clicks: 412, impressions: 11200, rating: 4.9, reviews: 87, price: 299, earnings: 7850 },
  { id: 3, title: "I will create a minimal logo in 24 hours", image: "/images/gig-design.jpg", status: "paused", orders: 24, views: 910, clicks: 98, impressions: 4100, rating: 4.8, reviews: 24, price: 75, earnings: 1620 },
]

const earningsData = [
  { month: "Nov", amount: 1840 },
  { month: "Dec", amount: 2100 },
  { month: "Jan", amount: 1620 },
  { month: "Feb", amount: 2480 },
  { month: "Mar", amount: 3240 },
]

interface SellerPageProps { onNavigate: (page: string) => void }

export const SellerPage = ({ onNavigate }: SellerPageProps) => {
  const [gigStatuses, setGigStatuses] = useState<Record<number, string>>(
    Object.fromEntries(myGigs.map(g => [g.id, g.status]))
  )

  const toggleStatus = (id: number) => {
    setGigStatuses(prev => ({
      ...prev,
      [id]: prev[id] === "active" ? "paused" : "active",
    }))
  }

  const maxEarning = Math.max(...earningsData.map(d => d.amount))

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.surface }}>
      <Navbar currentPage="seller" onNavigate={onNavigate} variant="app" />

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: C.ink }}>Seller Dashboard</h1>
            <p className="text-sm mt-0.5" style={{ color: C.muted }}>Manage your gigs, track performance, and grow your business</p>
          </div>
          <GFButton variant="brand" iconLeft={<Plus size={16} />} onClick={() => onNavigate("gig-create")}>
            New Gig
          </GFButton>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "This Month", value: "$3,240", sub: "+18% vs last month", icon: DollarSign, color: C.brand },
            { label: "Active Orders", value: "4", sub: "2 due this week", icon: Package, color: C.info },
            { label: "Avg Rating", value: "4.97", sub: "312 total reviews", icon: Star, color: C.warning },
            { label: "Response Rate", value: "98%", sub: "Avg 22min reply time", icon: Clock, color: C.success },
          ].map((s, i) => (
            <div key={i} className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${s.color}18` }}>
                  <s.icon size={17} style={{ color: s.color }} />
                </div>
                <TrendingUp size={14} style={{ color: C.success }} />
              </div>
              <div className="text-2xl font-bold" style={{ color: C.ink }}>{s.value}</div>
              <div className="text-xs mt-0.5" style={{ color: C.muted }}>{s.label}</div>
              <div className="text-xs mt-1.5 font-medium" style={{ color: C.success }}>{s.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1fr_300px] gap-6 mb-8">
          {/* Earnings chart */}
          <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold" style={{ color: C.ink }}>Earnings Overview</h2>
                <p className="text-sm" style={{ color: C.muted }}>Last 5 months</p>
              </div>
              <div className="text-2xl font-bold" style={{ color: C.brand }}>$11,280</div>
            </div>
            {/* Bar chart */}
            <div className="flex items-end gap-3 h-32">
              {earningsData.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs font-mono" style={{ color: C.muted }}>${(d.amount / 1000).toFixed(1)}k</span>
                  <div
                    className="w-full rounded-t-lg transition-all hover:opacity-80 cursor-default"
                    style={{
                      height: `${(d.amount / maxEarning) * 80}px`,
                      background: i === earningsData.length - 1
                        ? `linear-gradient(180deg, ${C.brandLight}, ${C.brand})`
                        : C.surface,
                      border: `1px solid ${C.border}`,
                    }}
                  />
                  <span className="text-xs" style={{ color: i === earningsData.length - 1 ? C.brand : C.muted }}>{d.month}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <h3 className="font-bold text-sm mb-4" style={{ color: C.ink }}>Quick actions</h3>
              <div className="flex flex-col gap-2">
                {[
                  { label: "View public profile", icon: ExternalLink, page: "profile" },
                  { label: "Analytics & insights", icon: BarChart3, page: "seller" },
                  { label: "Manage availability", icon: ToggleLeft, page: "profile" },
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => onNavigate(item.page)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium text-left transition-all hover:shadow-sm"
                    style={{ borderColor: C.border, color: C.ink, backgroundColor: C.surface }}
                  >
                    <item.icon size={15} style={{ color: C.muted }} />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Level card */}
            <div
              className="rounded-2xl p-5"
              style={{ background: `linear-gradient(135deg, ${C.ink}, #1a1a2e)` }}
            >
              <GFBadge variant="brand">Pro Seller</GFBadge>
              <p className="text-white font-semibold mt-3 text-sm">Keep it up!</p>
              <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.5)" }}>3 more orders until Top Rated status</p>
              <div className="mt-3 w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.1)" }}>
                <div className="h-full rounded-full" style={{ width: "78%", backgroundColor: C.brand }} />
              </div>
              <div className="flex justify-between text-xs mt-1" style={{ color: "rgba(255,255,255,0.4)" }}>
                <span>Pro Seller</span><span>Top Rated</span>
              </div>
            </div>
          </div>
        </div>

        {/* My Gigs */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg" style={{ color: C.ink }}>My Gigs</h2>
            <span className="text-sm font-mono" style={{ color: C.muted }}>{myGigs.length} gigs</span>
          </div>

          <div className="flex flex-col gap-3">
            {myGigs.map(gig => {
              const isActive = gigStatuses[gig.id] === "active"
              return (
                <div
                  key={gig.id}
                  className="rounded-2xl border p-4 transition-all"
                  style={{ backgroundColor: C.white, borderColor: C.border, opacity: isActive ? 1 : 0.7 }}
                >
                  <div className="flex items-center gap-4">
                    {/* Image */}
                    <div className="w-20 h-14 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={gig.image} alt={gig.title} className="w-full h-full object-cover" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <GFBadge variant={isActive ? "success" : "default"} dot>{isActive ? "Active" : "Paused"}</GFBadge>
                        <span className="text-xs font-mono" style={{ color: C.muted }}>From ${gig.price}</span>
                      </div>
                      <p className="font-semibold text-sm truncate" style={{ color: C.ink }}>{gig.title}</p>
                      <div className="flex items-center gap-4 mt-1.5 text-xs" style={{ color: C.muted }}>
                        <span className="flex items-center gap-1"><Eye size={11} />{gig.views.toLocaleString()} views</span>
                        <span className="flex items-center gap-1"><Package size={11} />{gig.orders} orders</span>
                        <span className="flex items-center gap-1"><StarRating rating={gig.rating} count={gig.reviews} size={11} /></span>
                        <span className="font-semibold" style={{ color: C.success }}>${gig.earnings.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Click-through rate mini bar */}
                    <div className="hidden md:block w-24">
                      <p className="text-xs mb-1 text-right font-mono" style={{ color: C.muted }}>CTR {((gig.clicks / gig.views) * 100).toFixed(1)}%</p>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.border }}>
                        <div className="h-full rounded-full" style={{ width: `${(gig.clicks / gig.views) * 100}%`, backgroundColor: C.brand }} />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        className="p-2 rounded-xl hover:bg-black/5 transition"
                        onClick={() => onNavigate("gig")}
                        title="Preview gig"
                        style={{ color: C.muted }}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        className="p-2 rounded-xl hover:bg-black/5 transition"
                        onClick={() => onNavigate("gig-create")}
                        title="Edit gig"
                        style={{ color: C.muted }}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        className="p-2 rounded-xl hover:bg-black/5 transition"
                        onClick={() => toggleStatus(gig.id)}
                        title={isActive ? "Pause gig" : "Activate gig"}
                        style={{ color: isActive ? C.warning : C.success }}
                      >
                        <Pause size={15} />
                      </button>
                      <button
                        className="p-2 rounded-xl hover:bg-red-50 transition"
                        title="Delete gig"
                        style={{ color: C.error }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Empty add gig CTA */}
            <button
              className="rounded-2xl border-2 border-dashed p-6 flex items-center justify-center gap-3 hover:border-orange-400 hover:bg-orange-50/30 transition-all"
              style={{ borderColor: C.border }}
              onClick={() => onNavigate("gig-create")}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: C.brandMuted }}>
                <Plus size={18} style={{ color: C.brand }} />
              </div>
              <div className="text-left">
                <p className="font-semibold text-sm" style={{ color: C.ink }}>Create a new gig</p>
                <p className="text-xs" style={{ color: C.muted }}>Start earning with a new service offering</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
