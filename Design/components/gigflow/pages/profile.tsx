"use client"

import React, { useState } from "react"
import {
  Camera, MapPin, Link2, Twitter, Linkedin, Github,
  Plus, X, Star, Package, Check, Edit3, ChevronRight,
  Globe, Award, Briefcase
} from "lucide-react"
import { C, GFButton, GFInput, GFTextarea, GFBadge, StarRating, GFToggle, GFProgress } from "../design-system"
import { Navbar } from "../navbar"
import { cn } from "@/lib/utils"

type ProfileTab = "about" | "portfolio" | "reviews" | "settings"

const portfolioItems = [
  { id: 1, image: "/images/gig-design.jpg", title: "Nexus Brand Identity", category: "Branding", likes: 42 },
  { id: 2, image: "/images/gig-marketing.jpg", title: "Pulse Marketing Campaign", category: "Marketing", likes: 28 },
  { id: 3, image: "/images/gig-video.jpg", title: "Cinematic Brand Film", category: "Video", likes: 57 },
  { id: 4, image: "/images/gig-dev.jpg", title: "CloudSync Dashboard", category: "Development", likes: 33 },
]

const profileReviews = [
  { name: "David Kim", avatar: "/images/avatar-2.jpg", rating: 5, text: "Absolutely phenomenal work. Sarah understood my vision perfectly.", date: "2 weeks ago", gig: "Brand Identity Package" },
  { name: "Rachel Green", avatar: "/images/avatar-3.jpg", rating: 5, text: "Fast delivery and incredible quality. Will work with her again.", date: "1 month ago", gig: "Logo Design" },
]

const skills = ["Brand Identity", "Logo Design", "UI/UX Design", "Figma", "Adobe Suite", "Typography", "Motion Design"]

interface ProfilePageProps { onNavigate: (page: string) => void }

export const ProfilePage = ({ onNavigate }: ProfilePageProps) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>("about")
  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState("Sarah Chen")
  const [tagline, setTagline] = useState("Brand Designer & Creative Director")
  const [bio, setBio] = useState("I help startups and growing businesses build memorable brands that connect with their audience. With 8+ years of experience across tech, lifestyle, and enterprise clients, I bring strategic thinking and beautiful execution to every project.")
  const [location, setLocation] = useState("Singapore")
  const [website, setWebsite] = useState("sarahchen.design")
  const [availability, setAvailability] = useState(true)
  const [newSkill, setNewSkill] = useState("")
  const [mySkills, setMySkills] = useState(skills)

  const completionItems = [
    { label: "Profile photo", done: true },
    { label: "Display name & tagline", done: true },
    { label: "Bio (100+ chars)", done: bio.length >= 100 },
    { label: "Location", done: !!location },
    { label: "Skills (3+)", done: mySkills.length >= 3 },
    { label: "Portfolio item", done: true },
    { label: "At least 1 live gig", done: true },
  ]
  const completionPct = Math.round((completionItems.filter(c => c.done).length / completionItems.length) * 100)

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.surface }}>
      <Navbar currentPage="profile" onNavigate={onNavigate} variant="app" />

      {/* Hero banner */}
      <div className="relative h-36 overflow-hidden" style={{ background: `linear-gradient(135deg, ${C.ink} 0%, #1A1A2E 100%)` }}>
        <img src="/images/hero-abstract.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 flex items-end px-8 pb-0">
          <div className="w-full max-w-5xl mx-auto" />
        </div>
        {/* Edit banner btn */}
        <button className="absolute top-4 right-6 flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium" style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)", backdropFilter: "blur(8px)" }}>
          <Camera size={12} /> Edit banner
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6">
        {/* Profile header */}
        <div className="relative flex items-end justify-between mb-6" style={{ marginTop: "-40px" }}>
          <div className="flex items-end gap-5">
            {/* Avatar */}
            <div className="relative">
              <img src="/images/avatar-1.jpg" alt={displayName} className="w-24 h-24 rounded-full object-cover border-4" style={{ borderColor: C.white }} />
              <button
                className="absolute bottom-1 right-1 w-7 h-7 rounded-full flex items-center justify-center border-2"
                style={{ backgroundColor: C.brand, borderColor: C.white }}
              >
                <Camera size={12} color="white" />
              </button>
              {availability && <div className="absolute top-1 right-1 w-4 h-4 rounded-full border-2 border-white" style={{ backgroundColor: C.success }} />}
            </div>

            {/* Name & title */}
            <div className="pb-1">
              {editing ? (
                <div className="flex flex-col gap-1.5">
                  <input value={displayName} onChange={e => setDisplayName(e.target.value)} className="text-xl font-bold bg-transparent border-b focus:outline-none" style={{ borderColor: C.brand, color: C.ink }} />
                  <input value={tagline} onChange={e => setTagline(e.target.value)} className="text-sm bg-transparent border-b focus:outline-none" style={{ borderColor: C.border, color: C.muted }} />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold" style={{ color: C.ink }}>{displayName}</h1>
                    <GFBadge variant="dark">Pro Seller</GFBadge>
                    <GFBadge variant="success" dot>Available</GFBadge>
                  </div>
                  <p className="text-sm mt-0.5" style={{ color: C.muted }}>{tagline}</p>
                </>
              )}
              <div className="flex items-center gap-4 mt-2 text-xs" style={{ color: C.muted }}>
                {location && <span className="flex items-center gap-1"><MapPin size={11} />{location}</span>}
                {website && <span className="flex items-center gap-1"><Globe size={11} />{website}</span>}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 pb-1">
            <GFButton
              variant={editing ? "brand" : "outline"}
              size="sm"
              iconLeft={<Edit3 size={14} />}
              onClick={() => setEditing(!editing)}
            >
              {editing ? "Save Profile" : "Edit Profile"}
            </GFButton>
            <GFButton variant="ghost" size="sm" onClick={() => onNavigate("gig-create")}>
              + New Gig
            </GFButton>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[["312", "Orders Done", Package], ["4.97", "Avg Rating", Star], ["$24K", "Total Earned", Award], ["99%", "On-time Delivery", Check]].map(([v, l, Icon], i) => (
            <div key={i} className="rounded-2xl border p-4 text-center" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <div className="text-2xl font-bold" style={{ color: C.ink }}>{v as string}</div>
              <div className="text-xs mt-0.5" style={{ color: C.muted }}>{l as string}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b mb-6" style={{ borderColor: C.border }}>
          {(["about", "portfolio", "reviews", "settings"] as ProfileTab[]).map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={cn("px-5 py-3 text-sm font-semibold transition-all capitalize")}
              style={{
                color: activeTab === t ? C.ink : C.muted,
                borderBottom: activeTab === t ? `2px solid ${C.brand}` : "2px solid transparent",
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── ABOUT TAB ─────────────────────────────────────────────────── */}
        {activeTab === "about" && (
          <div className="grid lg:grid-cols-[1fr_300px] gap-6 pb-10">
            <div className="flex flex-col gap-6">
              {/* Bio */}
              <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h3 className="font-bold mb-3" style={{ color: C.ink }}>About me</h3>
                {editing ? (
                  <GFTextarea value={bio} onChange={e => setBio(e.target.value)} rows={5} />
                ) : (
                  <p className="text-sm leading-relaxed" style={{ color: C.muted }}>{bio}</p>
                )}
              </div>

              {/* Skills */}
              <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold" style={{ color: C.ink }}>Skills</h3>
                  {editing && <span className="text-xs" style={{ color: C.muted }}>{mySkills.length} skills</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {mySkills.map(skill => (
                    <div key={skill} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium" style={{ borderColor: C.border, color: C.ink, backgroundColor: C.surface }}>
                      {skill}
                      {editing && (
                        <button onClick={() => setMySkills(mySkills.filter(s => s !== skill))} className="hover:text-red-500 transition">
                          <X size={12} />
                        </button>
                      )}
                    </div>
                  ))}
                  {editing && (
                    <div className="inline-flex items-center gap-1 border rounded-full overflow-hidden" style={{ borderColor: C.border }}>
                      <input
                        value={newSkill}
                        onChange={e => setNewSkill(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter" && newSkill.trim()) { setMySkills([...mySkills, newSkill.trim()]); setNewSkill("") } }}
                        placeholder="Add skill..."
                        className="px-3 py-1.5 text-sm bg-transparent focus:outline-none"
                        style={{ color: C.ink, width: 120 }}
                      />
                      <button
                        onClick={() => { if (newSkill.trim()) { setMySkills([...mySkills, newSkill.trim()]); setNewSkill("") } }}
                        className="px-2 py-1.5"
                        style={{ backgroundColor: C.brandMuted, color: C.brand }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Languages + Links */}
              <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h3 className="font-bold mb-4" style={{ color: C.ink }}>Links & socials</h3>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Link2 size={16} style={{ color: C.muted }} />
                    {editing ? <GFInput placeholder="Website URL" value={website} onChange={e => setWebsite(e.target.value)} className="flex-1" /> : <span style={{ color: C.brand }}>{website}</span>}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Linkedin size={16} style={{ color: "#0A66C2" }} />
                    {editing ? <GFInput placeholder="LinkedIn URL" className="flex-1" /> : <span style={{ color: C.muted }}>Not connected</span>}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Github size={16} style={{ color: C.ink }} />
                    {editing ? <GFInput placeholder="GitHub username" className="flex-1" /> : <span style={{ color: C.muted }}>Not connected</span>}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Twitter size={16} style={{ color: "#1DA1F2" }} />
                    {editing ? <GFInput placeholder="Twitter @handle" className="flex-1" /> : <span style={{ color: C.muted }}>Not connected</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="flex flex-col gap-4">
              {/* Profile completion */}
              <div className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-sm" style={{ color: C.ink }}>Profile strength</h3>
                  <span className="text-sm font-bold" style={{ color: C.brand }}>{completionPct}%</span>
                </div>
                <GFProgress value={completionPct} max={100} />
                <div className="flex flex-col gap-2 mt-4">
                  {completionItems.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: item.done ? C.success : C.border }}>
                        {item.done ? <Check size={9} color="white" /> : <span style={{ color: C.muted }}>–</span>}
                      </div>
                      <span style={{ color: item.done ? C.ink : C.muted }}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <div className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <GFToggle checked={availability} onChange={setAvailability} label="Available for work" />
                <p className="text-xs mt-2" style={{ color: C.muted }}>When enabled, buyers see a green dot on your profile.</p>
              </div>
            </div>
          </div>
        )}

        {/* ── PORTFOLIO TAB ─────────────────────────────────────────────── */}
        {activeTab === "portfolio" && (
          <div className="pb-10">
            <div className="flex items-center justify-between mb-5">
              <p className="text-sm" style={{ color: C.muted }}>{portfolioItems.length} items</p>
              <GFButton variant="brand" size="sm" iconLeft={<Plus size={14} />}>Add Work</GFButton>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {portfolioItems.map(item => (
                <div key={item.id} className="group rounded-2xl overflow-hidden border cursor-pointer hover:shadow-md transition-all" style={{ borderColor: C.border }}>
                  <div className="aspect-square overflow-hidden relative">
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                      <button className="p-2 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}>
                        <Edit3 size={14} style={{ color: C.ink }} />
                      </button>
                      <button className="p-2 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}>
                        <X size={14} style={{ color: C.error }} />
                      </button>
                    </div>
                  </div>
                  <div className="p-3" style={{ backgroundColor: C.white }}>
                    <p className="font-semibold text-sm" style={{ color: C.ink }}>{item.title}</p>
                    <p className="text-xs mt-0.5" style={{ color: C.muted }}>{item.category}</p>
                  </div>
                </div>
              ))}
              {/* Add slot */}
              <button
                className="rounded-2xl border-2 border-dashed aspect-[1/1.1] flex flex-col items-center justify-center gap-2 hover:border-orange-400 transition-all"
                style={{ borderColor: C.border }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: C.brandMuted }}>
                  <Plus size={18} style={{ color: C.brand }} />
                </div>
                <span className="text-sm font-medium" style={{ color: C.muted }}>Add work</span>
              </button>
            </div>
          </div>
        )}

        {/* ── REVIEWS TAB ───────────────────────────────────────────────── */}
        {activeTab === "reviews" && (
          <div className="pb-10">
            <div className="flex items-center gap-8 p-6 rounded-2xl border mb-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <div className="text-center">
                <div className="text-5xl font-bold" style={{ color: C.ink }}>4.97</div>
                <StarRating rating={4.97} size={18} />
                <div className="text-sm mt-1" style={{ color: C.muted }}>312 reviews</div>
              </div>
              <div className="flex-1 flex flex-col gap-2">
                {[5,4,3,2,1].map(n => (
                  <div key={n} className="flex items-center gap-3">
                    <span className="text-xs w-3 text-right" style={{ color: C.muted }}>{n}</span>
                    <Star size={11} fill={C.brand} color={C.brand} />
                    <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.border }}>
                      <div className="h-full rounded-full" style={{ width: `${n === 5 ? 94 : n === 4 ? 4 : 2}%`, backgroundColor: C.brand }} />
                    </div>
                    <span className="text-xs w-8" style={{ color: C.muted }}>{n === 5 ? "94%" : n === 4 ? "4%" : "2%"}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {profileReviews.map((r, i) => (
                <div key={i} className="rounded-2xl border p-5" style={{ backgroundColor: C.white, borderColor: C.border }}>
                  <div className="flex items-start gap-3 mb-3">
                    <img src={r.avatar} alt={r.name} className="w-10 h-10 rounded-full object-cover" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm" style={{ color: C.ink }}>{r.name}</span>
                        <StarRating rating={r.rating} size={12} />
                      </div>
                      <p className="text-xs" style={{ color: C.muted }}>{r.gig} · {r.date}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: C.muted }}>{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SETTINGS TAB ─────────────────────────────────────────────── */}
        {activeTab === "settings" && (
          <div className="grid md:grid-cols-2 gap-5 pb-10">
            <div className="rounded-2xl border p-6 flex flex-col gap-4" style={{ backgroundColor: C.white, borderColor: C.border }}>
              <h3 className="font-bold" style={{ color: C.ink }}>Account settings</h3>
              <GFInput label="Display name" value={displayName} onChange={e => setDisplayName(e.target.value)} />
              <GFInput label="Location" value={location} onChange={e => setLocation(e.target.value)} prefix={<MapPin size={14} />} />
              <GFInput label="Language" defaultValue="English" prefix={<Globe size={14} />} />
              <GFInput label="Timezone" defaultValue="Asia/Singapore (UTC+8)" />
              <GFButton variant="brand" size="md" className="w-full">Save Changes</GFButton>
            </div>
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h3 className="font-bold mb-4" style={{ color: C.ink }}>Notifications</h3>
                <div className="flex flex-col gap-3">
                  {[
                    ["New order received", true],
                    ["Order message", true],
                    ["Review received", true],
                    ["Payout processed", false],
                    ["Marketing emails", false],
                  ].map(([label, checked], i) => (
                    <GFToggle key={i} checked={checked as boolean} onChange={() => {}} label={label as string} />
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border p-6" style={{ backgroundColor: C.white, borderColor: C.border }}>
                <h3 className="font-bold mb-4" style={{ color: C.ink }}>Security</h3>
                <div className="flex flex-col gap-3">
                  <GFButton variant="outline" size="sm" className="w-full">Change Password</GFButton>
                  <GFButton variant="outline" size="sm" className="w-full">Enable 2FA</GFButton>
                  <GFButton variant="outline" size="sm" className="w-full">Connected Accounts</GFButton>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
