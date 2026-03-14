"use client"

import React, { useState } from "react"
import { Filter, SlidersHorizontal, Heart, Clock, ChevronDown, Star } from "lucide-react"
import { C, GFButton, GFCard, GFBadge, StarRating, GFAvatar } from "../design-system"
import { Navbar } from "../navbar"
import { cn } from "@/lib/utils"

const categories = ["All", "Design", "Development", "Marketing", "Writing", "Video", "Music", "AI Services"]
const sortOptions = ["Best Match", "Newest", "Price: Low to High", "Price: High to Low", "Top Rated"]

const gigs = [
  { id: 1, title: "I will create a full brand identity system for your business", seller: "Sarah Chen", sellerLevel: "Pro", rating: 5.0, reviews: 312, price: 299, delivery: "5 days", image: "/images/gig-design.jpg", avatar: "/images/avatar-1.jpg", category: "Design", tags: ["Branding", "Logo"] },
  { id: 2, title: "I will build a production-ready React + Next.js web application", seller: "James Wilson", sellerLevel: null, rating: 4.9, reviews: 186, price: 499, delivery: "7 days", image: "/images/gig-dev.jpg", avatar: "/images/avatar-2.jpg", category: "Development", tags: ["React", "Next.js"] },
  { id: 3, title: "I will write SEO-optimized blog posts and landing page copy", seller: "Emma Davis", sellerLevel: "Top Rated", rating: 4.8, reviews: 94, price: 75, delivery: "2 days", image: "/images/gig-writing.jpg", avatar: "/images/avatar-3.jpg", category: "Writing", tags: ["SEO", "Copywriting"] },
  { id: 4, title: "I will edit and color grade your video footage at a pro level", seller: "Michael Brown", sellerLevel: null, rating: 4.9, reviews: 153, price: 199, delivery: "3 days", image: "/images/gig-video.jpg", avatar: "/images/avatar-2.jpg", category: "Video", tags: ["Video Editing", "Color"] },
  { id: 5, title: "I will build a full digital marketing strategy and funnel", seller: "Olivia Taylor", sellerLevel: "Pro", rating: 4.7, reviews: 78, price: 350, delivery: "6 days", image: "/images/gig-marketing.jpg", avatar: "/images/avatar-3.jpg", category: "Marketing", tags: ["Growth", "Ads"] },
  { id: 6, title: "I will design a modern mobile app UI/UX in Figma", seller: "Sofia Chen", sellerLevel: "Pro", rating: 5.0, reviews: 247, price: 399, delivery: "5 days", image: "/images/gig-design.jpg", avatar: "/images/avatar-1.jpg", category: "Design", tags: ["Figma", "UX"] },
  { id: 7, title: "I will create AI-powered content workflows for your business", seller: "David Kim", sellerLevel: null, rating: 4.8, reviews: 61, price: 249, delivery: "4 days", image: "/images/gig-writing.jpg", avatar: "/images/avatar-2.jpg", category: "AI Services", tags: ["AI", "Automation"] },
  { id: 8, title: "I will develop a custom Shopify e-commerce store from scratch", seller: "Rachel Green", sellerLevel: "Top Rated", rating: 4.9, reviews: 139, price: 599, delivery: "10 days", image: "/images/gig-dev.jpg", avatar: "/images/avatar-3.jpg", category: "Development", tags: ["Shopify", "eCommerce"] },
  { id: 9, title: "I will create high-converting social media graphics and ads", seller: "Tom Harris", sellerLevel: null, rating: 4.6, reviews: 43, price: 125, delivery: "3 days", image: "/images/gig-marketing.jpg", avatar: "/images/avatar-1.jpg", category: "Marketing", tags: ["Social", "Ads"] },
]

interface MarketplacePageProps { onNavigate: (page: string) => void }

export const MarketplacePage = ({ onNavigate }: MarketplacePageProps) => {
  const [activeCategory, setActiveCategory] = useState("All")
  const [sortBy, setSortBy] = useState("Best Match")
  const [favs, setFavs] = useState<Set<number>>(new Set())
  const [filterOpen, setFilterOpen] = useState(false)

  const filtered = activeCategory === "All" ? gigs : gigs.filter(g => g.category === activeCategory)

  const toggleFav = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    setFavs(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.surface }}>
      <Navbar currentPage="marketplace" onNavigate={onNavigate} variant="app" />

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: C.ink }}>
            {activeCategory === "All" ? "All Services" : activeCategory}
          </h1>
          <p className="text-sm mt-1 font-mono" style={{ color: C.muted }}>{filtered.length.toLocaleString()} services available</p>
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-3 mb-8 flex-wrap">
          {/* Categories */}
          <div className="flex items-center gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn("px-4 py-2 rounded-xl text-sm font-medium border transition-all whitespace-nowrap", activeCategory === cat && "shadow-sm")}
                style={{
                  backgroundColor: activeCategory === cat ? C.ink : C.white,
                  color: activeCategory === cat ? C.white : C.muted,
                  borderColor: activeCategory === cat ? C.ink : C.border,
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Filter button */}
            <GFButton
              variant="outline"
              size="sm"
              iconLeft={<SlidersHorizontal size={14} />}
              onClick={() => setFilterOpen(!filterOpen)}
            >
              Filters
            </GFButton>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="appearance-none pl-4 pr-8 py-2 rounded-xl border text-sm font-medium focus:outline-none cursor-pointer"
                style={{ backgroundColor: C.white, borderColor: C.border, color: C.ink }}
              >
                {sortOptions.map(o => <option key={o}>{o}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: C.muted }} />
            </div>
          </div>
        </div>

        {/* Filter panel */}
        {filterOpen && (
          <div className="rounded-2xl border p-6 mb-6 grid md:grid-cols-4 gap-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: C.muted }}>Budget</p>
              <div className="flex flex-col gap-2">
                {["Under $50", "$50–$100", "$100–$500", "$500+"].map(b => (
                  <label key={b} className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: C.ink }}>
                    <input type="checkbox" className="accent-orange-500" />{b}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: C.muted }}>Delivery Time</p>
              <div className="flex flex-col gap-2">
                {["Express (24h)", "Up to 3 days", "Up to 7 days", "Any"].map(d => (
                  <label key={d} className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: C.ink }}>
                    <input type="radio" name="delivery" className="accent-orange-500" />{d}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: C.muted }}>Seller Level</p>
              <div className="flex flex-col gap-2">
                {["Any", "Top Rated", "Pro", "New Seller"].map(l => (
                  <label key={l} className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: C.ink }}>
                    <input type="checkbox" className="accent-orange-500" />{l}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: C.muted }}>Rating</p>
              <div className="flex flex-col gap-2">
                {[5, 4.5, 4, 3].map(r => (
                  <label key={r} className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: C.ink }}>
                    <input type="radio" name="rating" className="accent-orange-500" />
                    <Star size={12} fill={C.brand} color={C.brand} /> {r}+
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Gigs Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(gig => (
            <GFCard
              key={gig.id}
              hover
              className="group overflow-hidden"
              onClick={() => onNavigate("gig")}
            >
              {/* Image */}
              <div className="aspect-[16/10] overflow-hidden relative">
                <img src={gig.image} alt={gig.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

                {/* Badge */}
                {gig.sellerLevel && (
                  <div className="absolute top-3 left-3">
                    <GFBadge variant={gig.sellerLevel === "Pro" ? "dark" : "brand"}>{gig.sellerLevel}</GFBadge>
                  </div>
                )}

                {/* Favorite */}
                <button
                  onClick={(e) => toggleFav(gig.id, e)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                  style={{ backgroundColor: "rgba(255,255,255,0.9)" }}
                >
                  <Heart
                    size={15}
                    fill={favs.has(gig.id) ? C.brand : "none"}
                    stroke={favs.has(gig.id) ? C.brand : C.ink}
                  />
                </button>
              </div>

              {/* Content */}
              <div className="p-4">
                {/* Seller row */}
                <div className="flex items-center gap-2 mb-2">
                  <img src={gig.avatar} alt={gig.seller} className="w-6 h-6 rounded-full object-cover flex-shrink-0" />
                  <span className="text-xs font-medium" style={{ color: C.muted }}>{gig.seller}</span>
                </div>

                {/* Title */}
                <h3 className="text-sm font-semibold leading-snug mb-2.5 line-clamp-2" style={{ color: C.ink }}>
                  {gig.title}
                </h3>

                {/* Tags */}
                <div className="flex items-center gap-1.5 mb-3 flex-wrap">
                  {gig.tags.map(t => (
                    <span key={t} className="px-2 py-0.5 rounded-full text-xs border" style={{ borderColor: C.border, color: C.muted }}>{t}</span>
                  ))}
                </div>

                {/* Meta */}
                <div className="flex items-center gap-3 mb-3">
                  <StarRating rating={gig.rating} count={gig.reviews} size={13} />
                  <span className="text-xs flex items-center gap-1" style={{ color: C.muted }}>
                    <Clock size={11} />{gig.delivery}
                  </span>
                </div>

                {/* Price */}
                <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: C.border }}>
                  <span className="text-xs uppercase tracking-wide font-medium" style={{ color: C.muted }}>Starting at</span>
                  <span className="text-base font-bold" style={{ color: C.ink }}>${gig.price}</span>
                </div>
              </div>
            </GFCard>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-1.5 mt-12">
          {[1, 2, 3, "…", 42].map((page, i) => (
            <button
              key={i}
              className={cn("w-9 h-9 rounded-xl text-sm font-medium transition-all", page === 1 && "shadow-sm")}
              style={{
                backgroundColor: page === 1 ? C.ink : C.white,
                color: page === 1 ? C.white : C.muted,
                border: `1px solid ${page === 1 ? C.ink : C.border}`,
              }}
            >
              {page}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
