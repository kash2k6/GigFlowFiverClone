"use client"

import React, { useState } from "react"
import {
  ChevronRight, Upload, Plus, X, Check, Info, DollarSign,
  Clock, RefreshCw, Image as ImageIcon, Tag, Sparkles, Eye
} from "lucide-react"
import { C, GFButton, GFInput, GFTextarea, GFBadge, GFProgress, GFToggle } from "../design-system"
import { Navbar } from "../navbar"
import { cn } from "@/lib/utils"

const STEPS = [
  { id: 0, label: "Overview", desc: "Title, category, tags" },
  { id: 1, label: "Pricing", desc: "Packages & extras" },
  { id: 2, label: "Description", desc: "Details & FAQ" },
  { id: 3, label: "Gallery", desc: "Images & video" },
  { id: 4, label: "Publish", desc: "Review & go live" },
]

const categories = ["Design", "Development", "Marketing", "Writing", "Video", "Music", "AI Services", "Consulting"]
const subcategories: Record<string, string[]> = {
  "Design": ["Logo & Brand Identity", "UI/UX Design", "Illustration", "Print Design", "Social Media Design"],
  "Development": ["Web Development", "Mobile Apps", "WordPress", "E-commerce", "API & Backend"],
  "Marketing": ["SEO", "Social Media", "PPC Ads", "Email Marketing", "Content Strategy"],
  "Writing": ["Blog Posts", "Copywriting", "Proofreading", "Ghostwriting", "Technical Writing"],
  "Video": ["Video Editing", "Animation", "Motion Graphics", "Whiteboard", "Short Films"],
  "Music": ["Music Production", "Mixing & Mastering", "Jingles", "Voiceover", "Podcast Editing"],
  "AI Services": ["AI Writing", "AI Art", "Automation", "Chatbots", "Data Analysis"],
  "Consulting": ["Business Strategy", "Financial", "Legal", "Career Coaching", "Life Coaching"],
}

interface GigCreatePageProps { onNavigate: (page: string) => void }

export const GigCreatePage = ({ onNavigate }: GigCreatePageProps) => {
  const [step, setStep] = useState(0)

  // Step 0: Overview
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("")
  const [subcategory, setSubcategory] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState("")

  // Step 1: Pricing
  const [packages, setPackages] = useState({
    basic: { name: "Basic", price: "", delivery: "", revisions: "1", description: "", features: [""] },
    standard: { name: "Standard", price: "", delivery: "", revisions: "3", description: "", features: ["", ""] },
    premium: { name: "Premium", price: "", delivery: "", revisions: "", description: "", features: ["", "", ""] },
  })
  const [extrasEnabled, setExtrasEnabled] = useState(false)

  // Step 2: Description
  const [description, setDescription] = useState("")
  const [faqItems, setFaqItems] = useState([{ q: "", a: "" }])

  // Step 3: Gallery
  const [uploadedImages, setUploadedImages] = useState<string[]>([])

  // Step 4: Preview
  const [published, setPublished] = useState(false)

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !tags.includes(t) && tags.length < 5) {
      setTags([...tags, t])
      setTagInput("")
    }
  }

  const removeTag = (tag: string) => setTags(tags.filter(t => t !== tag))

  const updatePackageFeature = (pkg: keyof typeof packages, index: number, value: string) => {
    setPackages(prev => ({
      ...prev,
      [pkg]: {
        ...prev[pkg],
        features: prev[pkg].features.map((f, i) => i === index ? value : f),
      },
    }))
  }

  const addPackageFeature = (pkg: keyof typeof packages) => {
    setPackages(prev => ({
      ...prev,
      [pkg]: { ...prev[pkg], features: [...prev[pkg].features, ""] },
    }))
  }

  const addFaq = () => setFaqItems([...faqItems, { q: "", a: "" }])
  const removeFaq = (i: number) => setFaqItems(faqItems.filter((_, idx) => idx !== i))

  const progress = ((step) / (STEPS.length - 1)) * 100

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.surface }}>
      <Navbar currentPage="seller" onNavigate={onNavigate} variant="app" />

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-sm mb-1" style={{ color: C.muted }}>
              <button onClick={() => onNavigate("seller")} className="hover:text-orange-500 transition">My Gigs</button>
              <ChevronRight size={14} />
              <span style={{ color: C.ink }}>Create New Gig</span>
            </div>
            <h1 className="text-2xl font-bold" style={{ color: C.ink }}>Create a Gig</h1>
          </div>
          <GFButton variant="outline" size="sm" iconLeft={<Eye size={14} />}>Preview</GFButton>
        </div>

        {/* Step Navigation */}
        <div className="flex items-center gap-0 mb-8 rounded-2xl border overflow-hidden" style={{ borderColor: C.border, backgroundColor: C.white }}>
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => step > i && setStep(i)}
              className={cn(
                "flex-1 flex flex-col items-center gap-0.5 py-4 px-3 text-center transition-all relative",
                i < step && "cursor-pointer hover:bg-orange-50/60",
                step === i && "shadow-sm"
              )}
              style={{ backgroundColor: step === i ? C.brandMuted : "transparent" }}
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mb-1"
                style={{
                  backgroundColor: i < step ? C.success : step === i ? C.brand : C.border,
                  color: i <= step ? C.white : C.muted,
                }}
              >
                {i < step ? <Check size={12} /> : i + 1}
              </div>
              <span className="text-xs font-semibold hidden sm:block" style={{ color: step === i ? C.brand : i < step ? C.success : C.muted }}>{s.label}</span>
              <span className="text-[10px] hidden md:block" style={{ color: C.muted }}>{s.desc}</span>
              {i < STEPS.length - 1 && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-px h-8" style={{ backgroundColor: C.border }} />
              )}
            </button>
          ))}
        </div>

        <div className="mb-4">
          <GFProgress value={step} max={STEPS.length - 1} label={`Step ${step + 1} of ${STEPS.length} — ${STEPS[step].label}`} />
        </div>

        {/* ── STEP 0: Overview ───────────────────────────────────────────── */}
        {step === 0 && (
          <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
            <h2 className="font-bold mb-1" style={{ color: C.ink }}>Gig overview</h2>
            <p className="text-sm mb-6" style={{ color: C.muted }}>Start with a compelling title and category to help buyers find your gig.</p>

            <div className="flex flex-col gap-6">
              {/* Title */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium" style={{ color: C.ink }}>Gig title *</label>
                  <span className="text-xs font-mono" style={{ color: title.length > 80 ? C.error : C.muted }}>{title.length}/80</span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium pointer-events-none" style={{ color: C.muted }}>I will</span>
                  <input
                    value={title}
                    onChange={e => setTitle(e.target.value.slice(0, 80))}
                    placeholder="design a professional brand identity system"
                    className="w-full pl-14 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2"
                    style={{ borderColor: C.border, color: C.ink, "--tw-ring-color": C.brand } as React.CSSProperties}
                  />
                </div>
                <p className="text-xs mt-1.5 flex items-center gap-1" style={{ color: C.muted }}>
                  <Info size={11} /> Be specific. Titles starting with action verbs perform 30% better.
                </p>
              </div>

              {/* Category */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block" style={{ color: C.ink }}>Category *</label>
                  <select
                    value={category}
                    onChange={e => { setCategory(e.target.value); setSubcategory("") }}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none appearance-none"
                    style={{ borderColor: C.border, color: category ? C.ink : C.muted, backgroundColor: C.white }}
                  >
                    <option value="">Select a category</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block" style={{ color: C.ink }}>Subcategory *</label>
                  <select
                    value={subcategory}
                    onChange={e => setSubcategory(e.target.value)}
                    disabled={!category}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none appearance-none disabled:opacity-50"
                    style={{ borderColor: C.border, color: subcategory ? C.ink : C.muted, backgroundColor: C.white }}
                  >
                    <option value="">Select subcategory</option>
                    {(subcategories[category] || []).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="text-sm font-medium mb-1.5 block" style={{ color: C.ink }}>
                  Search tags <span style={{ color: C.muted }}>(up to 5)</span>
                </label>
                <div className="flex items-center gap-2 flex-wrap p-2 rounded-xl border min-h-[48px]" style={{ borderColor: C.border, backgroundColor: C.white }}>
                  {tags.map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium" style={{ backgroundColor: C.brandMuted, color: C.brand }}>
                      <Tag size={11} />{tag}
                      <button onClick={() => removeTag(tag)} className="hover:opacity-70"><X size={12} /></button>
                    </span>
                  ))}
                  {tags.length < 5 && (
                    <input
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag() } }}
                      placeholder={tags.length === 0 ? "Type a tag and press Enter..." : "Add more..."}
                      className="flex-1 min-w-[140px] bg-transparent text-sm focus:outline-none py-1 px-1"
                      style={{ color: C.ink }}
                    />
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {["Logo Design", "Brand Identity", "Minimal", "Modern", "UI Design"].filter(s => !tags.includes(s)).slice(0, 4).map(s => (
                    <button key={s} onClick={() => { if (tags.length < 5) setTags([...tags, s]) }}
                      className="px-3 py-1 rounded-full text-xs border transition-all hover:border-orange-300 hover:text-orange-600"
                      style={{ borderColor: C.border, color: C.muted }}>
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 1: Pricing ────────────────────────────────────────────── */}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <div className="px-6 py-4 border-b" style={{ borderColor: C.border }}>
                <h2 className="font-bold" style={{ color: C.ink }}>Set your packages</h2>
                <p className="text-sm mt-0.5" style={{ color: C.muted }}>Offer up to 3 packages. Sellers with multiple packages earn 40% more.</p>
              </div>

              {/* Package columns */}
              <div className="grid grid-cols-3 divide-x" style={{ borderColor: C.border }}>
                {(["basic", "standard", "premium"] as const).map((pkg, pi) => {
                  const p = packages[pkg]
                  const colors = [C.muted, C.brand, C.ink]
                  const labels = ["Basic", "Standard", "Premium"]
                  return (
                    <div key={pkg} className="p-5 flex flex-col gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors[pi] }} />
                        <span className="font-bold text-sm" style={{ color: colors[pi] }}>{labels[pi]}</span>
                      </div>

                      <div className="relative">
                        <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: C.muted }} />
                        <input
                          value={p.price}
                          onChange={e => setPackages(prev => ({ ...prev, [pkg]: { ...prev[pkg], price: e.target.value } }))}
                          placeholder="Price"
                          type="number"
                          className="w-full pl-8 pr-3 py-2 rounded-xl border text-sm focus:outline-none font-semibold"
                          style={{ borderColor: C.border, color: C.ink }}
                        />
                      </div>

                      <input
                        value={p.description}
                        onChange={e => setPackages(prev => ({ ...prev, [pkg]: { ...prev[pkg], description: e.target.value } }))}
                        placeholder="Short package description..."
                        className="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none resize-none"
                        style={{ borderColor: C.border, color: C.ink }}
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-xs mb-1" style={{ color: C.muted }}>Delivery (days)</p>
                          <div className="relative">
                            <Clock size={12} className="absolute left-2 top-1/2 -translate-y-1/2" style={{ color: C.muted }} />
                            <input value={p.delivery} onChange={e => setPackages(prev => ({ ...prev, [pkg]: { ...prev[pkg], delivery: e.target.value } }))} placeholder="3" type="number"
                              className="w-full pl-7 pr-2 py-2 rounded-xl border text-xs focus:outline-none" style={{ borderColor: C.border, color: C.ink }} />
                          </div>
                        </div>
                        <div>
                          <p className="text-xs mb-1" style={{ color: C.muted }}>Revisions</p>
                          <div className="relative">
                            <RefreshCw size={12} className="absolute left-2 top-1/2 -translate-y-1/2" style={{ color: C.muted }} />
                            <input value={p.revisions} onChange={e => setPackages(prev => ({ ...prev, [pkg]: { ...prev[pkg], revisions: e.target.value } }))} placeholder="∞"
                              className="w-full pl-7 pr-2 py-2 rounded-xl border text-xs focus:outline-none" style={{ borderColor: C.border, color: C.ink }} />
                          </div>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-medium mb-1.5" style={{ color: C.muted }}>What&apos;s included</p>
                        {p.features.map((f, fi) => (
                          <div key={fi} className="flex items-center gap-1.5 mb-1.5">
                            <Check size={11} style={{ color: C.success }} className="flex-shrink-0" />
                            <input
                              value={f}
                              onChange={e => updatePackageFeature(pkg, fi, e.target.value)}
                              placeholder={`Feature ${fi + 1}`}
                              className="flex-1 px-2 py-1.5 rounded-lg border text-xs focus:outline-none"
                              style={{ borderColor: C.border, color: C.ink }}
                            />
                          </div>
                        ))}
                        <button onClick={() => addPackageFeature(pkg)} className="flex items-center gap-1 text-xs mt-1 hover:opacity-70 transition" style={{ color: C.brand }}>
                          <Plus size={12} /> Add feature
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Extras toggle */}
            <div className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <GFToggle checked={extrasEnabled} onChange={setExtrasEnabled} label="Add order extras / upsells (e.g. fast delivery, extra revisions)" />
              {extrasEnabled && (
                <div className="mt-4 flex flex-col gap-3">
                  {[
                    { label: "Extra fast delivery", hint: "Deliver 3 days sooner" },
                    { label: "Additional revision pack", hint: "+10 revision rounds" },
                  ].map((ex, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: C.border }}>
                      <input placeholder={ex.label} className="flex-1 bg-transparent text-sm focus:outline-none" style={{ color: C.ink }} defaultValue={ex.label} />
                      <input placeholder="$0" type="number" className="w-20 text-right px-2 py-1 rounded-lg border text-sm focus:outline-none" style={{ borderColor: C.border, color: C.ink }} />
                    </div>
                  ))}
                  <button className="flex items-center gap-1.5 text-sm hover:opacity-70 transition" style={{ color: C.brand }}><Plus size={14} /> Add extra</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── STEP 2: Description ────────────────────────────────────────── */}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <h2 className="font-bold mb-1" style={{ color: C.ink }}>Describe your service</h2>
              <p className="text-sm mb-5" style={{ color: C.muted }}>A compelling description converts visitors into buyers. Be specific about what you offer and how you work.</p>

              <div className="relative mb-2">
                <GFTextarea
                  label="Description *"
                  placeholder="Describe your service in detail. Include your experience, process, and what makes you stand out. Minimum 120 characters."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={8}
                />
                <div className="flex items-center justify-between mt-1.5">
                  <button className="flex items-center gap-1.5 text-xs hover:opacity-70 transition" style={{ color: C.brand }}>
                    <Sparkles size={12} /> AI assist
                  </button>
                  <span className="text-xs font-mono" style={{ color: description.length < 120 ? C.warning : C.success }}>{description.length} / 120 min</span>
                </div>
              </div>
            </div>

            {/* FAQ */}
            <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-bold" style={{ color: C.ink }}>Frequently Asked Questions</h2>
                  <p className="text-sm mt-0.5" style={{ color: C.muted }}>Answer common questions to reduce back-and-forth with buyers.</p>
                </div>
                <GFButton variant="outline" size="xs" iconLeft={<Plus size={13} />} onClick={addFaq}>Add FAQ</GFButton>
              </div>
              <div className="flex flex-col gap-4">
                {faqItems.map((faq, i) => (
                  <div key={i} className="p-4 rounded-xl border" style={{ borderColor: C.border, backgroundColor: C.surface }}>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <GFInput
                        label={`Question ${i + 1}`}
                        value={faq.q}
                        onChange={e => setFaqItems(prev => prev.map((f, idx) => idx === i ? { ...f, q: e.target.value } : f))}
                        placeholder="e.g. What information do you need to start?"
                        className="flex-1"
                      />
                      {faqItems.length > 1 && (
                        <button onClick={() => removeFaq(i)} className="mt-7 p-1.5 rounded-lg hover:bg-red-50 transition flex-shrink-0" style={{ color: C.error }}>
                          <X size={14} />
                        </button>
                      )}
                    </div>
                    <GFTextarea
                      label="Answer"
                      value={faq.a}
                      onChange={e => setFaqItems(prev => prev.map((f, idx) => idx === i ? { ...f, a: e.target.value } : f))}
                      placeholder="Provide a helpful, detailed answer..."
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 3: Gallery ────────────────────────────────────────────── */}
        {step === 3 && (
          <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
            <h2 className="font-bold mb-1" style={{ color: C.ink }}>Gig gallery</h2>
            <p className="text-sm mb-5" style={{ color: C.muted }}>High-quality visuals get 5x more clicks. Add images showcasing your best work.</p>

            {/* Main upload */}
            <div
              className="border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-orange-400 transition-all mb-5"
              style={{ borderColor: C.border }}
            >
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: C.brandMuted }}>
                <ImageIcon size={28} style={{ color: C.brand }} />
              </div>
              <div className="text-center">
                <p className="font-semibold" style={{ color: C.ink }}>Drop your images here</p>
                <p className="text-sm mt-1" style={{ color: C.muted }}>or <span style={{ color: C.brand }}>browse files</span> · PNG, JPG, GIF · Max 50MB · Up to 10 images</p>
              </div>
              <GFButton variant="outline" size="sm" iconLeft={<Upload size={14} />}>Upload Images</GFButton>
            </div>

            {/* Existing gig images as preview */}
            <div className="grid grid-cols-4 gap-3">
              {["/images/gig-design.jpg", "/images/gig-marketing.jpg", "/images/gig-video.jpg"].map((img, i) => (
                <div key={i} className="group aspect-square rounded-xl overflow-hidden relative border" style={{ borderColor: C.border }}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                    <button className="p-1.5 rounded-lg" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}><Eye size={14} style={{ color: C.ink }} /></button>
                    <button className="p-1.5 rounded-lg" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}><X size={14} style={{ color: C.error }} /></button>
                  </div>
                  {i === 0 && (
                    <div className="absolute top-2 left-2">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: C.brand, color: "white" }}>MAIN</span>
                    </div>
                  )}
                </div>
              ))}
              {/* Add more slot */}
              <button
                className="aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 hover:border-orange-400 transition-all"
                style={{ borderColor: C.border }}
              >
                <Plus size={20} style={{ color: C.muted }} />
                <span className="text-xs" style={{ color: C.muted }}>Add more</span>
              </button>
            </div>

            {/* Video link */}
            <div className="mt-5">
              <GFInput label="Video URL (optional)" placeholder="YouTube or Vimeo link to preview video" prefix={<ImageIcon size={14} />} />
              <p className="text-xs mt-1.5" style={{ color: C.muted }}>Adding a video increases conversions by up to 70%.</p>
            </div>
          </div>
        )}

        {/* ── STEP 4: Publish ────────────────────────────────────────────── */}
        {step === 4 && (
          <div>
            {published ? (
              <div className="rounded-2xl border p-10 text-center" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5" style={{ background: `linear-gradient(135deg, ${C.brandLight}, ${C.brand})` }}>
                  <Sparkles size={32} color="white" />
                </div>
                <GFBadge variant="success" dot>Live</GFBadge>
                <h2 className="text-2xl font-bold mt-4 mb-2" style={{ color: C.ink }}>Your gig is live!</h2>
                <p className="text-sm mb-2" style={{ color: C.muted }}>Buyers can now find and order your service on gigflow.</p>
                <p className="font-mono text-xs mb-8 px-3 py-1.5 rounded-lg inline-block" style={{ backgroundColor: C.surface, color: C.muted }}>gigflow.io/gigs/i-will-{title.toLowerCase().replace(/\s+/g, "-").slice(0, 30) || "your-gig"}</p>
                <div className="flex gap-3 justify-center">
                  <GFButton variant="brand" onClick={() => onNavigate("gig")}>View Gig</GFButton>
                  <GFButton variant="outline" onClick={() => onNavigate("seller")}>My Gigs</GFButton>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* Summary card */}
                <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
                  <h2 className="font-bold mb-4" style={{ color: C.ink }}>Review before publishing</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    {[
                      { label: "Title", value: title ? `I will ${title}` : "Not set", ok: !!title },
                      { label: "Category", value: category || "Not selected", ok: !!category },
                      { label: "Tags", value: tags.length > 0 ? tags.join(", ") : "None added", ok: tags.length > 0 },
                      { label: "Pricing", value: packages.basic.price ? `Basic from $${packages.basic.price}` : "Not set", ok: !!packages.basic.price },
                      { label: "Description", value: description.length >= 120 ? "Complete" : `${description.length}/120 chars`, ok: description.length >= 120 },
                      { label: "Gallery", value: "3 images added", ok: true },
                    ].map(({ label, value, ok }) => (
                      <div key={label} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: ok ? C.success + "33" : C.border, backgroundColor: ok ? "#F0FDF4" : C.surface }}>
                        <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: ok ? C.success : C.border }}>
                          {ok ? <Check size={12} color="white" /> : <X size={12} style={{ color: C.muted }} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold" style={{ color: C.ink }}>{label}</p>
                          <p className="text-xs truncate" style={{ color: C.muted }}>{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Checklist */}
                <div className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
                  <h3 className="font-semibold text-sm mb-3" style={{ color: C.ink }}>Pro tips to boost performance</h3>
                  <ul className="space-y-2">
                    {[
                      "Use a professional photo or video as your main gallery image",
                      "Set competitive pricing — check similar gigs to calibrate",
                      "Answer messages within 1 hour to boost your response rate",
                      "Share your gig on social media after publishing",
                    ].map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm" style={{ color: C.muted }}>
                        <Check size={13} className="flex-shrink-0 mt-0.5" style={{ color: C.brand }} />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between">
                  <GFButton variant="ghost" onClick={() => setStep(3)}>Back</GFButton>
                  <GFButton variant="brand" size="lg" onClick={() => setPublished(true)} icon={<Sparkles size={16} />}>
                    Publish Gig
                  </GFButton>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigation buttons */}
        {step < 4 && (
          <div className="flex items-center justify-between mt-6">
            {step > 0 ? (
              <GFButton variant="ghost" onClick={() => setStep(step - 1)}>Back</GFButton>
            ) : (
              <button onClick={() => onNavigate("seller")} className="text-sm hover:opacity-70 transition" style={{ color: C.muted }}>← Cancel</button>
            )}
            <GFButton variant="brand" size="lg" onClick={() => setStep(step + 1)} icon={<ChevronRight size={16} />}>
              {step === 3 ? "Review & Publish" : "Save & Continue"}
            </GFButton>
          </div>
        )}
      </div>
    </div>
  )
}
