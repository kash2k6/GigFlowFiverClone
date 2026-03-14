"use client"

import React, { useState } from "react"
import { Check, Clock, MessageSquare, Download, RefreshCw, Star, AlertTriangle, ChevronRight, Paperclip, Send, Package, ThumbsUp } from "lucide-react"
import { C, GFButton, GFBadge, GFProgress, StatusPill, GFAvatar } from "../design-system"
import { Navbar } from "../navbar"
import { cn } from "@/lib/utils"

// Timeline events for tracking
const timeline = [
  { id: 1, status: "done", title: "Order placed", desc: "Your order was confirmed and payment secured in escrow.", time: "Mar 14, 2026 · 9:14 AM", icon: Package },
  { id: 2, status: "done", title: "Seller accepted", desc: "Sarah Chen accepted your order and started the project.", time: "Mar 14, 2026 · 11:30 AM", icon: ThumbsUp },
  { id: 3, status: "active", title: "In progress", desc: "Sarah is actively working on your brand identity.", time: "Ongoing", icon: RefreshCw },
  { id: 4, status: "pending", title: "Delivery", desc: "Seller will deliver the completed work.", time: "Est. Mar 19, 2026", icon: Send },
  { id: 5, status: "pending", title: "Review & approve", desc: "You review and either approve or request a revision.", time: "After delivery", icon: Star },
  { id: 6, status: "pending", title: "Order complete", desc: "Funds released to seller. Leave your review.", time: "Final step", icon: Check },
]

const deliveryFiles = [
  { name: "brand-identity-v1.zip", size: "24.3 MB", type: "ZIP" },
  { name: "logo-variations.pdf", size: "8.1 MB", type: "PDF" },
  { name: "brand-guide.pdf", size: "3.4 MB", type: "PDF" },
]

type View = "tracking" | "delivery" | "revision" | "review"

interface OrderTrackPageProps { onNavigate: (page: string) => void }

export const OrderTrackPage = ({ onNavigate }: OrderTrackPageProps) => {
  const [view, setView] = useState<View>("delivery")
  const [revisionText, setRevisionText] = useState("")
  const [reviewRatings, setReviewRatings] = useState({ overall: 5, communication: 5, delivery: 5, quality: 5 })
  const [reviewText, setReviewText] = useState("")
  const [submitted, setSubmitted] = useState(false)

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.surface }}>
      <Navbar currentPage="account" onNavigate={onNavigate} variant="app" />

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-sm mb-1" style={{ color: C.muted }}>
              <button onClick={() => onNavigate("account")} className="hover:text-orange-500 transition">My Orders</button>
              <ChevronRight size={14} />
              <span className="font-mono font-medium" style={{ color: C.ink }}>ORD-3042</span>
            </div>
            <h1 className="text-2xl font-bold" style={{ color: C.ink }}>Brand Identity Package</h1>
          </div>
          <div className="flex items-center gap-3">
            {view === "delivery" && <StatusPill status="delivered" />}
            {view === "tracking" && <StatusPill status="in_progress" />}
            {view === "revision" && <StatusPill status="revision" />}
            {view === "review" && <StatusPill status="delivered" />}
          </div>
        </div>

        {/* View tabs */}
        <div className="flex gap-2 mb-6 border-b pb-4" style={{ borderColor: C.border }}>
          {(["tracking", "delivery", "revision", "review"] as View[]).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn("px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize", view === v && "shadow-sm")}
              style={{ backgroundColor: view === v ? C.ink : "transparent", color: view === v ? C.white : C.muted }}
            >
              {v === "review" ? "Leave Review" : v.charAt(0).toUpperCase() + v.slice(1).replace("-", " ")}
              {v === "delivery" && <span className="ml-1.5 w-2 h-2 rounded-full inline-block" style={{ backgroundColor: C.brand }} />}
            </button>
          ))}
        </div>

        {/* ── TRACKING VIEW ──────────────────────────────────────────────── */}
        {view === "tracking" && (
          <div className="grid lg:grid-cols-[1fr_300px] gap-6">
            <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <h2 className="font-bold mb-2" style={{ color: C.ink }}>Order timeline</h2>
              <p className="text-sm mb-6" style={{ color: C.muted }}>Expected delivery: <strong>Mar 19, 2026</strong> · 5 days remaining</p>

              <GFProgress value={3} max={6} label="Overall progress" />

              <div className="relative mt-8">
                <div className="absolute left-4 top-4 bottom-0 w-px" style={{ backgroundColor: C.border }} />
                {timeline.map((event, i) => (
                  <div key={event.id} className="flex items-start gap-4 pb-6 relative">
                    <div
                      className="relative z-10 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundColor: event.status === "done" ? C.success : event.status === "active" ? C.brand : C.border,
                        color: event.status === "pending" ? C.muted : C.white,
                      }}
                    >
                      {event.status === "done" ? <Check size={14} strokeWidth={3} /> : <event.icon size={14} className={event.status === "active" ? "animate-spin" : ""} />}
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm" style={{ color: event.status === "pending" ? C.muted : C.ink }}>{event.title}</p>
                        {event.status === "active" && <GFBadge variant="brand" dot>Live</GFBadge>}
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: C.muted }}>{event.desc}</p>
                      <p className="text-xs mt-1 font-mono" style={{ color: C.subtle }}>{event.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h3 className="font-semibold text-sm mb-4" style={{ color: C.ink }}>Order details</h3>
                {[["Order ID", "ORD-3042"], ["Package", "Standard"], ["Total paid", "$329"], ["Revisions left", "5 of 5"], ["Delivery due", "Mar 19, 2026"]].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between py-2 border-b text-sm" style={{ borderColor: C.border }}>
                    <span style={{ color: C.muted }}>{k}</span>
                    <span className="font-medium" style={{ color: C.ink }}>{v}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <div className="flex items-center gap-3 mb-3">
                  <img src="/images/avatar-1.jpg" alt="Sarah" className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-semibold text-sm" style={{ color: C.ink }}>Sarah Chen</p>
                    <p className="text-xs" style={{ color: C.success }}>● Online now</p>
                  </div>
                </div>
                <GFButton variant="outline" size="sm" className="w-full" iconLeft={<MessageSquare size={14} />} onClick={() => onNavigate("messages")}>
                  Send message
                </GFButton>
              </div>
            </div>
          </div>
        )}

        {/* ── DELIVERY VIEW ──────────────────────────────────────────────── */}
        {view === "delivery" && (
          <div className="grid lg:grid-cols-[1fr_300px] gap-6">
            <div>
              {/* Delivery notice */}
              <div className="rounded-2xl border-2 p-5 mb-5 flex items-start gap-3" style={{ borderColor: C.brand, backgroundColor: C.brandMuted }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.brand }}>
                  <Send size={16} color="white" />
                </div>
                <div>
                  <p className="font-semibold text-sm" style={{ color: C.ink }}>Delivery received!</p>
                  <p className="text-xs mt-0.5" style={{ color: C.muted }}>Sarah Chen delivered your order on Mar 18, 2026. Review and either accept or request a revision.</p>
                </div>
              </div>

              {/* Seller message */}
              <div className="rounded-2xl border p-5 mb-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <div className="flex items-center gap-3 mb-3">
                  <img src="/images/avatar-1.jpg" alt="Sarah" className="w-9 h-9 rounded-full object-cover" />
                  <div>
                    <span className="font-semibold text-sm" style={{ color: C.ink }}>Sarah Chen</span>
                    <span className="text-xs ml-2 font-mono" style={{ color: C.muted }}>Mar 18, 2026 · 2:45 PM</span>
                  </div>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: C.muted }}>
                  Hi! I&apos;m excited to deliver the brand identity package. I created 3 logo concepts as discussed, along with a comprehensive brand guide and all the social media assets. I&apos;m really happy with how the minimal direction came together — let me know if you&apos;d like any tweaks!
                </p>
              </div>

              {/* Files */}
              <div className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h3 className="font-semibold text-sm mb-4" style={{ color: C.ink }}>Delivered files ({deliveryFiles.length})</h3>
                <div className="flex flex-col gap-3 mb-5">
                  {deliveryFiles.map((file, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: C.border, backgroundColor: C.surface }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold" style={{ backgroundColor: C.brandMuted, color: C.brand }}>
                        {file.type}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: C.ink }}>{file.name}</p>
                        <p className="text-xs" style={{ color: C.muted }}>{file.size}</p>
                      </div>
                      <button className="p-2 rounded-lg hover:bg-black/5 transition">
                        <Download size={15} style={{ color: C.muted }} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Preview thumbnails */}
                <div className="grid grid-cols-3 gap-2">
                  {["/images/gig-design.jpg", "/images/gig-marketing.jpg", "/images/gig-dev.jpg"].map((img, i) => (
                    <div key={i} className="aspect-square rounded-xl overflow-hidden">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-5">
                <GFButton variant="brand" size="lg" className="flex-1" icon={<Check size={16} />} onClick={() => setView("review")}>
                  Accept Delivery
                </GFButton>
                <GFButton variant="outline" size="lg" className="flex-1" iconLeft={<RefreshCw size={14} />} onClick={() => setView("revision")}>
                  Request Revision
                </GFButton>
              </div>
            </div>

            {/* Sidebar */}
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h3 className="font-semibold text-sm mb-4" style={{ color: C.ink }}>Order details</h3>
                {[["Order ID", "ORD-3042"], ["Package", "Standard"], ["Revisions left", "5"], ["Time to accept", "72h left"]].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between py-2 border-b text-sm last:border-0" style={{ borderColor: C.border }}>
                    <span style={{ color: C.muted }}>{k}</span>
                    <span className="font-medium" style={{ color: C.ink }}>{v}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border p-4 text-xs" style={{ backgroundColor: "#FFF7ED", borderColor: "#FDBA74", color: "#9A3412" }}>
                <p className="font-semibold mb-1 flex items-center gap-1.5"><AlertTriangle size={12} /> Auto-accept in 72 hours</p>
                <p>If you don&apos;t respond, the order will be automatically accepted and funds released to the seller.</p>
              </div>
            </div>
          </div>
        )}

        {/* ── REVISION VIEW ──────────────────────────────────────────────── */}
        {view === "revision" && (
          <div className="max-w-2xl">
            <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <h2 className="font-bold mb-1" style={{ color: C.ink }}>Request a revision</h2>
              <p className="text-sm mb-5" style={{ color: C.muted }}>You have <span className="font-semibold" style={{ color: C.ink }}>5 revisions</span> remaining. Be as specific as possible to get the best result.</p>

              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block" style={{ color: C.ink }}>What needs to be changed? *</label>
                  <textarea
                    value={revisionText}
                    onChange={e => setRevisionText(e.target.value)}
                    placeholder="Please be specific: e.g. 'Make the logo larger and bolder, change the tagline font to something more modern, and use a deeper shade of orange...'"
                    className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 resize-none"
                    style={{ borderColor: C.border, color: C.ink, "--tw-ring-color": C.brand } as React.CSSProperties}
                    rows={5}
                  />
                </div>

                {/* Common revision tags */}
                <div>
                  <p className="text-xs font-medium mb-2" style={{ color: C.muted }}>Common requests (click to add):</p>
                  <div className="flex flex-wrap gap-2">
                    {["Change colors", "Adjust typography", "Resize elements", "Different style", "Add more concepts", "Fix alignment"].map(tag => (
                      <button
                        key={tag}
                        onClick={() => setRevisionText(prev => prev ? `${prev}\n- ${tag}` : `- ${tag}`)}
                        className="px-3 py-1.5 rounded-full text-xs border transition-all hover:border-orange-400 hover:text-orange-600"
                        style={{ borderColor: C.border, color: C.muted }}
                      >
                        + {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Attach files */}
                <div className="border border-dashed rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:border-orange-400 transition-all" style={{ borderColor: C.border }}>
                  <Paperclip size={16} style={{ color: C.muted }} />
                  <span className="text-sm" style={{ color: C.muted }}>Attach reference images or files <span style={{ color: C.brand }}>Browse</span></span>
                </div>

                <div className="flex gap-3">
                  <GFButton variant="brand" size="lg" className="flex-1" onClick={() => { setView("tracking"); }}>
                    Submit Revision Request
                  </GFButton>
                  <GFButton variant="ghost" size="lg" onClick={() => setView("delivery")}>Cancel</GFButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── REVIEW VIEW ──────────────────────────────────────────────── */}
        {view === "review" && (
          <div className="max-w-2xl">
            {submitted ? (
              <div className="rounded-2xl border p-8 text-center" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: `linear-gradient(135deg, ${C.brand}, ${C.brandLight})` }}>
                  <Check size={28} color="white" strokeWidth={3} />
                </div>
                <h2 className="text-xl font-bold mb-2" style={{ color: C.ink }}>Review submitted!</h2>
                <p className="text-sm mb-6" style={{ color: C.muted }}>Thank you for your feedback. Your review helps the gigflow community.</p>
                <GFButton variant="brand" onClick={() => onNavigate("marketplace")}>Browse more services</GFButton>
              </div>
            ) : (
              <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h2 className="font-bold mb-1" style={{ color: C.ink }}>Leave a review</h2>
                <p className="text-sm mb-6" style={{ color: C.muted }}>Share your experience to help other buyers and reward great sellers.</p>

                {/* Seller row */}
                <div className="flex items-center gap-3 mb-6 p-4 rounded-xl" style={{ backgroundColor: C.surface }}>
                  <img src="/images/avatar-1.jpg" alt="Sarah" className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <p className="font-semibold text-sm" style={{ color: C.ink }}>Sarah Chen</p>
                    <p className="text-xs" style={{ color: C.muted }}>Brand Identity Package · ORD-3042</p>
                  </div>
                </div>

                {/* Rating categories */}
                <div className="flex flex-col gap-4 mb-5">
                  {(["overall", "communication", "delivery", "quality"] as const).map(cat => (
                    <div key={cat} className="flex items-center justify-between">
                      <span className="text-sm capitalize" style={{ color: C.ink }}>{cat === "overall" ? "Overall experience" : cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                      <div className="flex items-center gap-1">
                        {[1,2,3,4,5].map(n => (
                          <button
                            key={n}
                            onClick={() => setReviewRatings(prev => ({ ...prev, [cat]: n }))}
                            className="p-0.5"
                          >
                            <Star
                              size={22}
                              fill={n <= reviewRatings[cat] ? C.brand : "none"}
                              stroke={n <= reviewRatings[cat] ? C.brand : C.border}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <textarea
                  value={reviewText}
                  onChange={e => setReviewText(e.target.value)}
                  placeholder="Share what made this experience great (or not)..."
                  className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 resize-none mb-5"
                  style={{ borderColor: C.border, color: C.ink, "--tw-ring-color": C.brand } as React.CSSProperties}
                  rows={4}
                />

                <GFButton variant="brand" size="lg" className="w-full" onClick={() => setSubmitted(true)}>
                  Submit Review
                </GFButton>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
