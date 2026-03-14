"use client"

import React, { useState } from "react"
import { ChevronRight, Heart, Share2, Flag, Check, Clock, RefreshCw, MessageSquare, Play, Shield, ArrowRight } from "lucide-react"
import { C, GFButton, GFCard, GFBadge, StarRating, GFAvatar } from "../design-system"
import { Navbar } from "../navbar"
import { cn } from "@/lib/utils"

const packages = {
  basic: {
    name: "Basic", price: 150, delivery: 3, revisions: 2,
    features: ["1 logo concept", "PNG + JPG files", "2 revisions", "Commercial rights"],
    desc: "Perfect for startups needing a clean logo."
  },
  standard: {
    name: "Standard", price: 299, delivery: 5, revisions: 5,
    features: ["3 logo concepts", "All file formats (AI, EPS, SVG, PNG)", "5 revisions", "Brand guide (1 page)", "Social media kit"],
    desc: "Most popular. Complete logo package for growing brands."
  },
  premium: {
    name: "Premium", price: 499, delivery: 7, revisions: -1,
    features: ["5 logo concepts", "All file formats", "Unlimited revisions", "Full brand guide (10 pages)", "Social media kit", "Stationery design", "Priority support"],
    desc: "Full brand identity for established businesses."
  },
}

const reviews = [
  { name: "David Kim", avatar: "/images/avatar-2.jpg", rating: 5, text: "Absolutely phenomenal work. Sarah understood my vision perfectly and delivered beyond expectations. The brand guide was a total bonus — couldn't be happier!", date: "2 weeks ago", country: "🇺🇸" },
  { name: "Rachel Green", avatar: "/images/avatar-3.jpg", rating: 5, text: "Fast delivery and incredible quality. I've worked with many designers, but Sarah is genuinely top-tier. Will work with her again without hesitation.", date: "1 month ago", country: "🇬🇧" },
  { name: "Marcus Chen", avatar: "/images/avatar-1.jpg", rating: 5, text: "Responsive, professional, and talented. The whole experience was seamless from brief to delivery.", date: "6 weeks ago", country: "🇨🇦" },
]

const galleryImages = [
  "/images/gig-design.jpg",
  "/images/gig-marketing.jpg",
  "/images/gig-video.jpg",
  "/images/gig-writing.jpg",
  "/images/gig-dev.jpg",
]

interface GigDetailPageProps { onNavigate: (page: string) => void }

export const GigDetailPage = ({ onNavigate }: GigDetailPageProps) => {
  const [selectedPackage, setSelectedPackage] = useState<"basic" | "standard" | "premium">("standard")
  const [activeImage, setActiveImage] = useState(0)
  const [fav, setFav] = useState(false)
  const pkg = packages[selectedPackage]

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.white }}>
      <Navbar currentPage="gig" onNavigate={onNavigate} variant="app" />

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm mb-6" style={{ color: C.muted }}>
          <button onClick={() => onNavigate("marketplace")} className="hover:text-orange-500 transition">Marketplace</button>
          <ChevronRight size={14} />
          <button className="hover:text-orange-500 transition">Design</button>
          <ChevronRight size={14} />
          <span style={{ color: C.ink }}>Brand Identity</span>
        </nav>

        <div className="grid lg:grid-cols-[1fr_380px] gap-12">
          {/* ── Main Content ─────────────────────────────────────────────── */}
          <div>
            <h1 className="text-2xl font-bold leading-snug mb-6" style={{ color: C.ink }}>
              I will create a stunning brand identity package for your business
            </h1>

            {/* Seller row */}
            <div className="flex items-center gap-4 mb-6 p-4 rounded-2xl border" style={{ borderColor: C.border, backgroundColor: C.surface }}>
              <img src="/images/avatar-1.jpg" alt="Sarah Chen" className="w-14 h-14 rounded-full object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold" style={{ color: C.ink }}>Sarah Chen</span>
                  <GFBadge variant="dark">Pro Seller</GFBadge>
                  <GFBadge variant="success" dot>Available</GFBadge>
                </div>
                <div className="flex items-center gap-3 mt-1.5 flex-wrap text-sm" style={{ color: C.muted }}>
                  <StarRating rating={5.0} count={312} />
                  <span>|</span>
                  <span className="flex items-center gap-1"><Clock size={13} />4 orders in queue</span>
                  <span>|</span>
                  <span>From 🇸🇬 Singapore</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <GFButton variant="outline" size="sm" iconLeft={<MessageSquare size={14} />} onClick={() => onNavigate("messages")}>Contact</GFButton>
              </div>
            </div>

            {/* Gallery */}
            <div className="rounded-2xl overflow-hidden mb-3 aspect-[16/9] relative border" style={{ borderColor: C.border }}>
              <img src={galleryImages[activeImage]} alt="Gallery" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              {activeImage === 0 && (
                <button className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(255,255,255,0.85)" }}>
                    <Play size={24} style={{ color: C.ink }} />
                  </div>
                </button>
              )}
              {/* Actions */}
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <button onClick={() => setFav(!fav)} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}>
                  <Heart size={16} fill={fav ? C.brand : "none"} stroke={fav ? C.brand : C.ink} />
                </button>
                <button className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}>
                  <Share2 size={16} style={{ color: C.ink }} />
                </button>
              </div>
            </div>

            {/* Thumbnails */}
            <div className="flex gap-2 mb-8 overflow-x-auto pb-1">
              {galleryImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={cn("w-20 h-14 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all", activeImage === i ? "border-orange-500" : "border-transparent hover:border-orange-300")}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Description */}
            <section className="mb-10">
              <h2 className="text-lg font-bold mb-4" style={{ color: C.ink }}>About this gig</h2>
              <div className="text-sm leading-relaxed space-y-3" style={{ color: C.muted }}>
                <p>Welcome to my professional brand identity design service! With over 8 years of experience working with startups and Fortune 500 companies, I create memorable, versatile brand systems that capture your essence and elevate your market position.</p>
                <p>My process is deeply collaborative. I start by understanding your business, audience, and competitive landscape — then craft multiple concepts refined until you&apos;re 100% satisfied.</p>
                <h3 className="font-semibold text-sm mt-4 mb-2" style={{ color: C.ink }}>What you get:</h3>
                <ul className="space-y-2">
                  {["Original, hand-crafted designs (zero templates)", "Unlimited revisions until 100% satisfied (Premium)", "Full source files — AI, EPS, PDF, PNG, SVG", "Complete commercial rights, worldwide license", "48-hour delivery available on request"].map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check size={15} className="flex-shrink-0 mt-0.5" style={{ color: C.success }} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Package compare table */}
            <section className="mb-10">
              <h2 className="text-lg font-bold mb-4" style={{ color: C.ink }}>Compare packages</h2>
              <div className="rounded-2xl border overflow-hidden" style={{ borderColor: C.border }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ backgroundColor: C.surface }}>
                      <th className="text-left px-5 py-4 font-medium" style={{ color: C.muted }}>Feature</th>
                      {(Object.keys(packages) as Array<keyof typeof packages>).map(k => (
                        <th key={k} className="px-4 py-4 text-center font-semibold" style={{ color: selectedPackage === k ? C.brand : C.ink }}>
                          {packages[k].name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {["Price", "Delivery", "Revisions", "Concepts", "Files", "Brand guide"].map((row, ri) => (
                      <tr key={row} style={{ borderTop: `1px solid ${C.border}`, backgroundColor: ri % 2 === 0 ? C.white : C.surface }}>
                        <td className="px-5 py-3 font-medium text-xs" style={{ color: C.muted }}>{row}</td>
                        <td className="px-4 py-3 text-center text-xs" style={{ color: C.ink }}>{["$150","3d","2","1","PNG","—"][ri]}</td>
                        <td className="px-4 py-3 text-center text-xs font-semibold" style={{ color: C.brand }}>{["$299","5d","5","3","All","1 page"][ri]}</td>
                        <td className="px-4 py-3 text-center text-xs" style={{ color: C.ink }}>{["$499","7d","∞","5","All","10 pages"][ri]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Reviews */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold" style={{ color: C.ink }}>Reviews</h2>
                <div className="flex items-center gap-3">
                  <StarRating rating={5.0} count={312} />
                </div>
              </div>
              {/* Rating breakdown */}
              <div className="flex gap-6 mb-6 p-5 rounded-2xl border" style={{ borderColor: C.border, backgroundColor: C.surface }}>
                <div className="text-center">
                  <div className="text-5xl font-bold" style={{ color: C.ink }}>5.0</div>
                  <StarRating rating={5} size={16} />
                  <div className="text-xs mt-1" style={{ color: C.muted }}>312 reviews</div>
                </div>
                <div className="flex-1 flex flex-col gap-1.5 justify-center">
                  {[5,4,3,2,1].map(n => (
                    <div key={n} className="flex items-center gap-2">
                      <span className="text-xs w-4 text-right" style={{ color: C.muted }}>{n}</span>
                      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.border }}>
                        <div className="h-full rounded-full" style={{ width: `${n === 5 ? 92 : n === 4 ? 6 : 2}%`, backgroundColor: C.brand }} />
                      </div>
                      <span className="text-xs" style={{ color: C.muted }}>{n === 5 ? "92%" : n === 4 ? "6%" : "2%"}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                {reviews.map((r, i) => (
                  <div key={i} className="p-5 rounded-2xl border" style={{ borderColor: C.border }}>
                    <div className="flex items-center gap-3 mb-3">
                      <img src={r.avatar} alt={r.name} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <div className="font-semibold text-sm flex items-center gap-1.5" style={{ color: C.ink }}>{r.name} <span>{r.country}</span></div>
                        <div className="text-xs font-mono" style={{ color: C.muted }}>{r.date}</div>
                      </div>
                      <div className="ml-auto"><StarRating rating={r.rating} size={13} /></div>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: C.muted }}>{r.text}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* ── Sidebar / Package Selector ───────────────────────────────── */}
          <div className="lg:col-span-1">
            <div className="sticky top-20">
              <div className="rounded-2xl border overflow-hidden" style={{ borderColor: C.border }}>
                {/* Package tabs */}
                <div className="flex border-b" style={{ borderColor: C.border }}>
                  {(Object.keys(packages) as Array<keyof typeof packages>).map(k => (
                    <button
                      key={k}
                      onClick={() => setSelectedPackage(k)}
                      className="flex-1 py-3.5 text-sm font-semibold transition-all"
                      style={{
                        backgroundColor: selectedPackage === k ? C.white : C.surface,
                        color: selectedPackage === k ? C.ink : C.muted,
                        borderBottom: selectedPackage === k ? `2px solid ${C.brand}` : "2px solid transparent",
                      }}
                    >
                      {packages[k].name}
                    </button>
                  ))}
                </div>

                <div className="p-6">
                  {/* Price + Delivery */}
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-3xl font-bold" style={{ color: C.ink }}>${pkg.price}</span>
                    <span className="text-sm flex items-center gap-1" style={{ color: C.muted }}>
                      <Clock size={13} />{pkg.delivery} days delivery
                    </span>
                  </div>
                  <p className="text-sm mb-5" style={{ color: C.muted }}>{pkg.desc}</p>

                  {/* Features */}
                  <ul className="space-y-2.5 mb-5">
                    {pkg.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-sm" style={{ color: C.muted }}>
                        <Check size={14} className="flex-shrink-0" style={{ color: C.success }} />
                        {f}
                      </li>
                    ))}
                    <li className="flex items-center gap-2.5 text-sm" style={{ color: C.muted }}>
                      <RefreshCw size={14} className="flex-shrink-0" style={{ color: C.success }} />
                      {pkg.revisions === -1 ? "Unlimited revisions" : `${pkg.revisions} revisions`}
                    </li>
                  </ul>

                  {/* CTA */}
                  <GFButton
                    variant="brand"
                    size="lg"
                    className="w-full mb-3"
                    icon={<ArrowRight size={16} />}
                    onClick={() => onNavigate("order-create")}
                  >
                    Continue — ${pkg.price}
                  </GFButton>
                  <GFButton variant="outline" size="md" className="w-full" iconLeft={<MessageSquare size={14} />} onClick={() => onNavigate("messages")}>
                    Contact seller
                  </GFButton>
                </div>

                {/* Trust row */}
                <div className="flex items-center justify-around p-4 border-t text-xs" style={{ borderColor: C.border, backgroundColor: C.surface, color: C.muted }}>
                  <span className="flex items-center gap-1"><Shield size={12} style={{ color: C.success }} />Secure payment</span>
                  <span className="flex items-center gap-1"><Check size={12} style={{ color: C.success }} />Money-back guarantee</span>
                </div>
              </div>

              {/* Seller Stats Card */}
              <div className="mt-4 rounded-2xl border p-5" style={{ borderColor: C.border }}>
                <div className="flex items-center gap-3 mb-4">
                  <img src="/images/avatar-1.jpg" alt="Sarah Chen" className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <div className="font-semibold text-sm" style={{ color: C.ink }}>Sarah Chen</div>
                    <div className="text-xs" style={{ color: C.muted }}>Brand Designer · Singapore</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center mb-4">
                  {[["312", "Orders"], ["$24K", "Earned"], ["99%", "On time"]].map(([v, l], i) => (
                    <div key={i} className="p-2 rounded-xl" style={{ backgroundColor: C.surface }}>
                      <div className="font-bold text-sm" style={{ color: C.ink }}>{v}</div>
                      <div className="text-xs" style={{ color: C.muted }}>{l}</div>
                    </div>
                  ))}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: C.muted }}>
                  Passionate about transforming brands through thoughtful design. 8+ years crafting identities for startups and enterprises worldwide.
                </p>
              </div>

              {/* Report */}
              <button className="mt-3 w-full flex items-center justify-center gap-2 text-xs py-2 hover:opacity-70 transition" style={{ color: C.muted }}>
                <Flag size={12} />Report this gig
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
