"use client"

import React, { useState } from "react"
import { Check, Upload, CreditCard, Lock, ChevronRight, Info, ShieldCheck } from "lucide-react"
import { C, GFButton, GFInput, GFTextarea, GFBadge, StarRating } from "../design-system"
import { Navbar } from "../navbar"
import { cn } from "@/lib/utils"

const steps = ["Requirements", "Extras", "Payment", "Confirmation"]

const extras = [
  { id: 1, label: "Extra fast delivery (2 days)", price: 75, desc: "Get your order 3 days sooner" },
  { id: 2, label: "Additional revision pack (+10)", price: 40, desc: "10 extra revision rounds added" },
  { id: 3, label: "Source files (PSD, AI, Sketch)", price: 50, desc: "Full editable source files" },
]

interface OrderCreatePageProps { onNavigate: (page: string) => void }

export const OrderCreatePage = ({ onNavigate }: OrderCreatePageProps) => {
  const [step, setStep] = useState(0)
  const [selectedExtras, setSelectedExtras] = useState<Set<number>>(new Set())
  const [brief, setBrief] = useState("")
  const [payMethod, setPayMethod] = useState<"card" | "paypal" | "crypto">("card")

  const basePrice = 299
  const extrasTotal = extras.filter(e => selectedExtras.has(e.id)).reduce((a, e) => a + e.price, 0)
  const platformFee = Math.round((basePrice + extrasTotal) * 0.1)
  const total = basePrice + extrasTotal + platformFee

  const toggleExtra = (id: number) => {
    setSelectedExtras(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1)
    } else {
      onNavigate("order-track")
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.surface }}>
      <Navbar currentPage="order" onNavigate={onNavigate} variant="app" />

      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm mb-3" style={{ color: C.muted }}>
            <button onClick={() => onNavigate("gig")} className="hover:text-orange-500 transition">Gig Detail</button>
            <ChevronRight size={14} />
            <span style={{ color: C.ink }}>Place Order</span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: C.ink }}>Complete your order</h1>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center mb-10">
          {steps.map((s, i) => (
            <React.Fragment key={s}>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all"
                  style={{
                    backgroundColor: i < step ? C.success : i === step ? C.brand : C.border,
                    color: i <= step ? C.white : C.muted,
                  }}
                >
                  {i < step ? <Check size={14} /> : i + 1}
                </div>
                <span className={cn("text-sm font-medium", i === step ? "" : "hidden sm:block")} style={{ color: i === step ? C.ink : C.muted }}>{s}</span>
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 h-px mx-3 transition-all" style={{ backgroundColor: i < step ? C.success : C.border }} />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          {/* ── Main form ──────────────────────────────────────────────────── */}
          <div>
            {/* Step 0: Requirements */}
            {step === 0 && (
              <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h2 className="font-bold mb-1" style={{ color: C.ink }}>Tell the seller what you need</h2>
                <p className="text-sm mb-6" style={{ color: C.muted }}>The more detail you provide, the better the final result.</p>

                <div className="flex flex-col gap-5">
                  <GFTextarea
                    label="Project brief *"
                    placeholder="Describe your company, target audience, preferred style, colors, and any references..."
                    rows={5}
                    value={brief}
                    onChange={e => setBrief(e.target.value)}
                  />
                  <GFInput
                    label="Website / Company URL (optional)"
                    placeholder="https://yoursite.com"
                    prefix={<Info size={14} />}
                  />

                  {/* File upload area */}
                  <div>
                    <label className="text-sm font-medium mb-1.5 block" style={{ color: C.ink }}>Reference files (optional)</label>
                    <div
                      className="border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-orange-400 transition-all"
                      style={{ borderColor: C.border }}
                    >
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: C.brandMuted }}>
                        <Upload size={20} style={{ color: C.brand }} />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium" style={{ color: C.ink }}>Drag & drop files or <span style={{ color: C.brand }}>browse</span></p>
                        <p className="text-xs mt-1" style={{ color: C.muted }}>PDF, PNG, JPG, ZIP up to 50MB</p>
                      </div>
                    </div>
                  </div>

                  {/* Style preferences */}
                  <div>
                    <label className="text-sm font-medium mb-2 block" style={{ color: C.ink }}>Design style preference</label>
                    <div className="flex flex-wrap gap-2">
                      {["Minimal", "Modern", "Bold", "Classic", "Playful", "Corporate", "Luxury", "Tech"].map(style => (
                        <button
                          key={style}
                          className="px-4 py-1.5 rounded-full text-sm border transition-all hover:border-orange-400 hover:text-orange-600"
                          style={{ borderColor: C.border, color: C.muted }}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Extras */}
            {step === 1 && (
              <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h2 className="font-bold mb-1" style={{ color: C.ink }}>Upgrade your order</h2>
                <p className="text-sm mb-6" style={{ color: C.muted }}>Add extras to get more from your order.</p>

                <div className="flex flex-col gap-3">
                  {extras.map(extra => {
                    const sel = selectedExtras.has(extra.id)
                    return (
                      <label
                        key={extra.id}
                        className={cn("flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all", sel && "shadow-sm")}
                        style={{ borderColor: sel ? C.brand : C.border, backgroundColor: sel ? C.brandMuted : C.white }}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 border-2 transition-all"
                            style={{ borderColor: sel ? C.brand : C.border, backgroundColor: sel ? C.brand : "transparent" }}
                          >
                            {sel && <Check size={12} color="white" />}
                          </div>
                          <div>
                            <p className="text-sm font-semibold" style={{ color: C.ink }}>{extra.label}</p>
                            <p className="text-xs mt-0.5" style={{ color: C.muted }}>{extra.desc}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-sm" style={{ color: C.ink }}>+${extra.price}</span>
                          <input
                            type="checkbox"
                            checked={sel}
                            onChange={() => toggleExtra(extra.id)}
                            className="sr-only"
                          />
                        </div>
                      </label>
                    )
                  })}
                </div>

                <div className="mt-6 p-4 rounded-xl border" style={{ borderColor: C.border, backgroundColor: C.surface }}>
                  <p className="text-sm font-medium mb-1" style={{ color: C.ink }}>Why upgrade?</p>
                  <p className="text-xs" style={{ color: C.muted }}>Buyers who add source files save an average of $200 on future design work by reusing editable files.</p>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h2 className="font-bold mb-1" style={{ color: C.ink }}>Payment details</h2>
                <p className="text-sm mb-6" style={{ color: C.muted }}>Your payment is held securely until you approve the delivery.</p>

                {/* Method selector */}
                <div className="flex gap-2 mb-6">
                  {[
                    { id: "card" as const, label: "Credit Card" },
                    { id: "paypal" as const, label: "PayPal" },
                    { id: "crypto" as const, label: "Crypto" },
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => setPayMethod(m.id)}
                      className="flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all"
                      style={{
                        borderColor: payMethod === m.id ? C.brand : C.border,
                        color: payMethod === m.id ? C.brand : C.muted,
                        backgroundColor: payMethod === m.id ? C.brandMuted : C.white,
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {payMethod === "card" && (
                  <div className="flex flex-col gap-4">
                    <GFInput label="Cardholder name" placeholder="Alex Morgan" />
                    <GFInput
                      label="Card number"
                      placeholder="4242 4242 4242 4242"
                      prefix={<CreditCard size={14} />}
                    />
                    <div className="flex gap-4">
                      <GFInput label="Expiry" placeholder="MM / YY" className="flex-1" />
                      <GFInput label="CVC" placeholder="123" className="flex-1" prefix={<Lock size={14} />} />
                    </div>
                    <div className="flex items-center gap-2 p-3 rounded-xl" style={{ backgroundColor: C.surface }}>
                      <ShieldCheck size={16} style={{ color: C.success }} />
                      <span className="text-xs" style={{ color: C.muted }}>256-bit SSL encryption. Funds held in secure escrow until you approve delivery.</span>
                    </div>
                  </div>
                )}
                {payMethod !== "card" && (
                  <div className="p-8 rounded-xl text-center border" style={{ borderColor: C.border, backgroundColor: C.surface }}>
                    <p className="text-sm" style={{ color: C.muted }}>You will be redirected to {payMethod === "paypal" ? "PayPal" : "your crypto wallet"} to complete payment securely.</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <div className="rounded-2xl border p-8 text-center" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: `linear-gradient(135deg, ${C.success}, #34D399)` }}>
                  <Check size={28} color="white" strokeWidth={3} />
                </div>
                <h2 className="text-xl font-bold mb-2" style={{ color: C.ink }}>Order placed!</h2>
                <p className="text-sm mb-2" style={{ color: C.muted }}>Your order <span className="font-mono font-semibold" style={{ color: C.ink }}>ORD-3042</span> has been confirmed.</p>
                <p className="text-sm mb-8" style={{ color: C.muted }}>Sarah Chen has been notified and will start working shortly. You&apos;ll receive updates via notifications and email.</p>
                <div className="grid grid-cols-3 gap-3 mb-8">
                  {[["Expected", "Mar 19, 2026"], ["Package", "Standard"], ["Total", `$${total}`]].map(([l, v], i) => (
                    <div key={i} className="p-3 rounded-xl" style={{ backgroundColor: C.surface }}>
                      <div className="text-xs" style={{ color: C.muted }}>{l}</div>
                      <div className="font-semibold text-sm mt-0.5" style={{ color: C.ink }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 justify-center">
                  <GFButton variant="brand" onClick={() => onNavigate("order-track")}>Track Order</GFButton>
                  <GFButton variant="outline" onClick={() => onNavigate("messages")}>Message Seller</GFButton>
                </div>
              </div>
            )}

            {/* Navigation */}
            {step < 3 && (
              <div className="flex items-center justify-between mt-6">
                {step > 0 ? (
                  <GFButton variant="ghost" onClick={() => setStep(step - 1)}>Back</GFButton>
                ) : (
                  <button onClick={() => onNavigate("gig")} className="text-sm hover:opacity-70 transition" style={{ color: C.muted }}>← Back to gig</button>
                )}
                <GFButton variant="brand" size="lg" onClick={handleNext} icon={step === 2 ? undefined : <ChevronRight size={16} />}>
                  {step === 2 ? `Pay $${total}` : "Continue"}
                </GFButton>
              </div>
            )}
          </div>

          {/* ── Order Summary Sidebar ─────────────────────────────────────── */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 rounded-2xl border" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <div className="p-5 border-b" style={{ borderColor: C.border }}>
                <h3 className="font-semibold text-sm mb-4" style={{ color: C.ink }}>Order summary</h3>
                <div className="flex items-center gap-3">
                  <img src="/images/gig-design.jpg" alt="Gig" className="w-14 h-10 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium line-clamp-2" style={{ color: C.ink }}>Brand identity package</p>
                    <p className="text-xs mt-0.5" style={{ color: C.muted }}>by Sarah Chen</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <GFBadge variant="dark">Standard</GFBadge>
                  <GFBadge variant="default">5 days delivery</GFBadge>
                </div>
              </div>

              <div className="p-5">
                <div className="flex flex-col gap-2 text-sm mb-4">
                  <div className="flex justify-between" style={{ color: C.muted }}>
                    <span>Standard package</span>
                    <span style={{ color: C.ink }}>${basePrice}</span>
                  </div>
                  {extras.filter(e => selectedExtras.has(e.id)).map(e => (
                    <div key={e.id} className="flex justify-between" style={{ color: C.muted }}>
                      <span className="truncate mr-2">{e.label.split("(")[0].trim()}</span>
                      <span style={{ color: C.ink }}>+${e.price}</span>
                    </div>
                  ))}
                  <div className="flex justify-between" style={{ color: C.muted }}>
                    <span>Platform fee (10%)</span>
                    <span style={{ color: C.ink }}>${platformFee}</span>
                  </div>
                </div>
                <div className="flex justify-between pt-3 border-t" style={{ borderColor: C.border }}>
                  <span className="font-bold text-sm" style={{ color: C.ink }}>Total</span>
                  <span className="font-bold text-lg" style={{ color: C.ink }}>${total}</span>
                </div>

                <div className="mt-4 flex items-start gap-2 p-3 rounded-xl text-xs" style={{ backgroundColor: C.brandMuted, color: C.brand }}>
                  <ShieldCheck size={14} className="flex-shrink-0 mt-0.5" />
                  Money-back guarantee. Full refund if the seller fails to deliver.
                </div>
              </div>

              {/* Seller mini */}
              <div className="p-5 border-t" style={{ borderColor: C.border }}>
                <div className="flex items-center gap-3">
                  <img src="/images/avatar-1.jpg" alt="Sarah" className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="text-sm font-semibold" style={{ color: C.ink }}>Sarah Chen</p>
                    <StarRating rating={5.0} count={312} size={12} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
