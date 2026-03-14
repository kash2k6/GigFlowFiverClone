"use client"

import React, { useState } from "react"
import { Search, ArrowRight, Star, Clock, Shield, TrendingUp, Zap, Play, ChevronRight, Code2, Palette, Megaphone, PenTool, Video, Music, Globe, Cpu } from "lucide-react"
import { C, GFButton, GFCard, GFBadge, StarRating } from "../design-system"
import { Navbar } from "../navbar"

const categories = [
  { name: "Development", icon: Code2, count: "2.4K", color: "#3B82F6" },
  { name: "Design", icon: Palette, count: "1.8K", color: "#8B5CF6" },
  { name: "Marketing", icon: Megaphone, count: "1.2K", color: "#10B981" },
  { name: "Writing", icon: PenTool, count: "890", color: "#F59E0B" },
  { name: "Video", icon: Video, count: "650", color: "#EF4444" },
  { name: "Music", icon: Music, count: "420", color: "#EC4899" },
  { name: "AI Services", icon: Cpu, count: "310", color: "#06B6D4" },
  { name: "Global SEO", icon: Globe, count: "580", color: "#84CC16" },
]

const featuredGigs = [
  { id: 1, title: "I will design a full brand identity system", seller: "Sarah Chen", rating: 5.0, reviews: 312, price: 299, badge: "Pro", image: "/images/gig-design.jpg", avatar: "/images/avatar-1.jpg", delivery: "5 days" },
  { id: 2, title: "I will build a custom React web application", seller: "James Wilson", rating: 4.9, reviews: 186, price: 499, badge: null, image: "/images/gig-dev.jpg", avatar: "/images/avatar-2.jpg", delivery: "7 days" },
  { id: 3, title: "I will edit and color grade your videos pro level", seller: "Emma Davis", rating: 4.8, reviews: 94, price: 199, badge: "Top Rated", image: "/images/gig-video.jpg", avatar: "/images/avatar-3.jpg", delivery: "3 days" },
]

const stats = [
  { value: "50K+", label: "Active Sellers" },
  { value: "$12M+", label: "Paid Out" },
  { value: "4.9", label: "Avg Rating" },
  { value: "98%", label: "On-time Delivery" },
]

const howItWorks = [
  { step: "01", title: "Post a request", desc: "Tell us what you need. Browse gigs or post a custom project for sellers to bid on." },
  { step: "02", title: "Choose your expert", desc: "Review profiles, portfolios, and reviews. Message sellers before you commit." },
  { step: "03", title: "Get it done", desc: "Pay securely. Your funds are held in escrow until you approve the delivery." },
]

interface LandingPageProps { onNavigate: (page: string) => void }

export const LandingPage = ({ onNavigate }: LandingPageProps) => {
  const [search, setSearch] = useState("")

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.white }}>
      <Navbar currentPage="cover" onNavigate={onNavigate} variant="landing" />

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative pt-24 pb-20 px-6 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img src="/images/hero-abstract.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-[0.04]" />
          <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-[120px] opacity-10" style={{ background: `radial-gradient(circle, ${C.brand}, transparent)` }} />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <div className="max-w-3xl">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 border text-sm font-medium" style={{ borderColor: C.border, color: C.muted, backgroundColor: C.surface }}>
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: C.brand }} />
              Trusted by 50,000+ freelancers worldwide
            </div>

            <h1 className="text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight mb-6 text-balance" style={{ color: C.ink }}>
              Find talent that<br />
              <span style={{ color: C.brand }}>delivers.</span>
            </h1>

            <p className="text-lg md:text-xl mb-10 max-w-xl leading-relaxed" style={{ color: C.muted }}>
              Connect with world-class freelancers. Secure payments. Exceptional work, on time — every time.
            </p>

            {/* Search */}
            <div className="flex items-center gap-2 p-2 rounded-2xl max-w-2xl mb-6 border" style={{ backgroundColor: C.surface, borderColor: C.border }}>
              <Search size={20} className="ml-3 flex-shrink-0" style={{ color: C.muted }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === "Enter" && onNavigate("marketplace")}
                placeholder='Try "logo design" or "React developer"'
                className="flex-1 bg-transparent py-3 px-2 text-base focus:outline-none"
                style={{ color: C.ink }}
              />
              <GFButton variant="brand" size="md" onClick={() => onNavigate("marketplace")} icon={<ArrowRight size={16} />}>
                Search
              </GFButton>
            </div>

            {/* Popular tags */}
            <div className="flex items-center flex-wrap gap-2">
              <span className="text-sm" style={{ color: C.muted }}>Popular:</span>
              {["Web Design", "Logo", "WordPress", "Video Editing", "AI Writing"].map(tag => (
                <button
                  key={tag}
                  onClick={() => onNavigate("marketplace")}
                  className="px-4 py-1.5 rounded-full text-sm border hover:border-orange-300 hover:text-orange-600 transition-all"
                  style={{ borderColor: C.border, color: C.muted, backgroundColor: C.white }}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Stats row */}
          <div className="flex items-center flex-wrap gap-12 mt-20 pt-10 border-t" style={{ borderColor: C.border }}>
            {stats.map((s, i) => (
              <div key={i}>
                <div className="text-3xl font-bold tracking-tight" style={{ color: C.ink }}>{s.value}</div>
                <div className="text-sm mt-0.5 font-medium" style={{ color: C.muted }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ─────────────────────────────────────────────────────── */}
      <section className="py-20 px-6" style={{ backgroundColor: C.surface }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: C.brand }}>Browse by category</p>
              <h2 className="text-3xl font-bold tracking-tight" style={{ color: C.ink }}>Every skill you need</h2>
            </div>
            <GFButton variant="ghost" size="sm" onClick={() => onNavigate("marketplace")} icon={<ChevronRight size={16} />}>
              View all
            </GFButton>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {categories.map((cat, i) => (
              <button
                key={i}
                onClick={() => onNavigate("marketplace")}
                className="group flex flex-col items-center gap-3 p-4 rounded-2xl border text-center transition-all hover:shadow-md hover:-translate-y-0.5"
                style={{ backgroundColor: C.white, borderColor: C.border }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-all group-hover:scale-110" style={{ backgroundColor: `${cat.color}18` }}>
                  <cat.icon size={20} style={{ color: cat.color }} />
                </div>
                <div>
                  <div className="text-xs font-semibold" style={{ color: C.ink }}>{cat.name}</div>
                  <div className="text-xs mt-0.5 font-mono" style={{ color: C.muted }}>{cat.count} gigs</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Gigs ──────────────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: C.brand }}>Trending this week</p>
              <h2 className="text-3xl font-bold tracking-tight" style={{ color: C.ink }}>Top picks for you</h2>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {featuredGigs.map(gig => (
              <GFCard key={gig.id} hover className="group overflow-hidden" onClick={() => onNavigate("gig")}>
                <div className="aspect-[16/9] overflow-hidden relative">
                  <img src={gig.image} alt={gig.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  {gig.badge && (
                    <div className="absolute top-3 left-3">
                      <GFBadge variant={gig.badge === "Pro" ? "dark" : "brand"}>{gig.badge}</GFBadge>
                    </div>
                  )}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}>
                      <Play size={14} style={{ color: C.ink }} />
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <img src={gig.avatar} alt={gig.seller} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                    <span className="text-sm font-medium" style={{ color: C.muted }}>{gig.seller}</span>
                  </div>
                  <h3 className="font-semibold text-sm leading-snug mb-3 line-clamp-2" style={{ color: C.ink }}>{gig.title}</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <StarRating rating={gig.rating} count={gig.reviews} />
                    <span className="text-xs flex items-center gap-1" style={{ color: C.muted }}>
                      <Clock size={12} />{gig.delivery}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: C.border }}>
                    <span className="text-xs uppercase tracking-wide font-medium" style={{ color: C.muted }}>From</span>
                    <span className="text-lg font-bold" style={{ color: C.ink }}>${gig.price}</span>
                  </div>
                </div>
              </GFCard>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────────────────────── */}
      <section className="py-20 px-6" style={{ backgroundColor: C.surface }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: C.brand }}>Simple process</p>
            <h2 className="text-3xl font-bold tracking-tight" style={{ color: C.ink }}>How gigflow works</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step, i) => (
              <div key={i} className="relative">
                <div className="text-5xl font-bold font-mono mb-4" style={{ color: `${C.brand}20` }}>{step.step}</div>
                <h3 className="text-lg font-bold mb-2" style={{ color: C.ink }}>{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: C.muted }}>{step.desc}</p>
                {i < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-8 right-0 translate-x-1/2">
                    <ChevronRight size={20} style={{ color: C.border }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust Badges ───────────────────────────────────────────────────── */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: "Secure payments", desc: "Funds held in escrow. Released only when you approve the work." },
              { icon: Star, title: "Vetted sellers", desc: "Every seller is reviewed and rated by real buyers, with quality scores." },
              { icon: Zap, title: "Fast delivery", desc: "Get work done in 24 hours or less with our express service options." },
            ].map((f, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center" style={{ backgroundColor: C.brandMuted }}>
                  <f.icon size={18} style={{ color: C.brand }} />
                </div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: C.ink }}>{f.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: C.muted }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────────────── */}
      <section className="py-16 px-6 mb-4">
        <div className="max-w-5xl mx-auto text-center rounded-3xl px-8 py-16" style={{ backgroundColor: C.ink }}>
          <GFBadge variant="brand">Limited time offer</GFBadge>
          <h2 className="text-4xl font-bold tracking-tight mt-4 mb-3 text-white">Ready to get started?</h2>
          <p className="text-lg mb-8 max-w-md mx-auto" style={{ color: "rgba(255,255,255,0.55)" }}>
            Join 50,000+ freelancers and businesses. First order free of platform fees.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <GFButton variant="brand" size="lg" onClick={() => onNavigate("marketplace")}>Find Talent</GFButton>
            <button
              onClick={() => onNavigate("gig-create")}
              className="px-7 py-3.5 rounded-xl text-base font-semibold border transition-all hover:bg-white/10"
              style={{ borderColor: "rgba(255,255,255,0.2)", color: "white" }}
            >
              Become a Seller
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t" style={{ borderColor: C.border }}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <button onClick={() => onNavigate("cover")}><div className="flex items-center gap-2" style={{ color: C.ink }}><Zap size={18} style={{ color: C.brand }} /><span className="font-bold tracking-tight">gigflow</span></div></button>
            {["About", "Careers", "Blog", "Press", "Terms", "Privacy"].map(l => (
              <button key={l} className="text-sm hover:opacity-70 transition" style={{ color: C.muted }}>{l}</button>
            ))}
          </div>
          <p className="text-sm" style={{ color: C.subtle }}>© 2026 gigflow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
