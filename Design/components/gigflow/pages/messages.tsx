"use client"

import React, { useState, useRef, useEffect } from "react"
import { Search, Send, Paperclip, MoreVertical, Phone, Video, Image, File, Check, CheckCheck, Circle, X, Star, ArrowLeft } from "lucide-react"
import { C, GFButton, GFAvatar } from "../design-system"
import { Navbar } from "../navbar"
import { cn } from "@/lib/utils"

const conversations = [
  {
    id: 1, name: "Sarah Chen", avatar: "/images/avatar-1.jpg", online: true,
    lastMsg: "I'll have the first concepts ready by tomorrow!", time: "2m", unread: 2,
    order: "ORD-3042", gig: "Brand Identity Package",
  },
  {
    id: 2, name: "James Wilson", avatar: "/images/avatar-2.jpg", online: false,
    lastMsg: "Sure, I can add that feature. Want me to revise the quote?", time: "1h", unread: 0,
    order: "ORD-2871", gig: "React Web Application",
  },
  {
    id: 3, name: "Emma Davis", avatar: "/images/avatar-3.jpg", online: true,
    lastMsg: "Delivered! Please check the files and let me know.", time: "3h", unread: 1,
    order: "ORD-2798", gig: "Blog Content Writing",
  },
  {
    id: 4, name: "Michael Brown", avatar: "/images/avatar-2.jpg", online: false,
    lastMsg: "Thanks for the 5-star review! Was great working with you.", time: "2d", unread: 0,
    order: "ORD-2612", gig: "Video Editing",
  },
]

type MessageType = {
  id: number
  from: "me" | "them"
  text: string
  time: string
  read: boolean
  file?: { name: string; size: string }
}

const messagesByConvo: Record<number, MessageType[]> = {
  1: [
    { id: 1, from: "them", text: "Hi! I've received your order and brief. Really excited to work on this — the minimal direction you described is right in my wheelhouse.", time: "Mar 14 · 11:32 AM", read: true },
    { id: 2, from: "me", text: "Great! One thing I forgot to mention — we'd ideally like a version that works on dark backgrounds too.", time: "Mar 14 · 12:14 PM", read: true },
    { id: 3, from: "them", text: "Absolutely, dark variant is part of my standard deliverable. I'll include all background variations in the final package.", time: "Mar 14 · 12:28 PM", read: true },
    { id: 4, from: "me", text: "Perfect. How are things going so far?", time: "Mar 14 · 3:00 PM", read: true },
    { id: 5, from: "them", text: "I'll have the first concepts ready by tomorrow!", time: "Mar 14 · 3:05 PM", read: false },
  ],
  2: [
    { id: 1, from: "me", text: "Hey James, can you add a user authentication module to the project?", time: "Mar 13 · 10:00 AM", read: true },
    { id: 2, from: "them", text: "Sure, I can add that feature. Want me to revise the quote?", time: "Mar 13 · 11:40 AM", read: true },
  ],
  3: [
    { id: 1, from: "them", text: "Delivered! Please check the files and let me know.", time: "Mar 14 · 9:00 AM", read: false, file: { name: "blog-posts-batch-1.zip", size: "2.4 MB" } },
  ],
  4: [
    { id: 1, from: "them", text: "Thanks for the 5-star review! Was great working with you.", time: "Mar 12 · 4:00 PM", read: true },
    { id: 2, from: "me", text: "Likewise! I'll definitely be back for the next project.", time: "Mar 12 · 4:30 PM", read: true },
  ],
}

interface MessagesPageProps { onNavigate: (page: string) => void }

export const MessagesPage = ({ onNavigate }: MessagesPageProps) => {
  const [activeConvo, setActiveConvo] = useState(1)
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState(messagesByConvo)
  const [search, setSearch] = useState("")
  const [mobileShowChat, setMobileShowChat] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const convo = conversations.find(c => c.id === activeConvo)!
  const currentMessages = messages[activeConvo] || []

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [activeConvo, messages])

  const sendMessage = () => {
    if (!message.trim()) return
    const newMsg: MessageType = {
      id: Date.now(), from: "me", text: message.trim(),
      time: "Just now", read: false,
    }
    setMessages(prev => ({ ...prev, [activeConvo]: [...(prev[activeConvo] || []), newMsg] }))
    setMessage("")
  }

  const filteredConvos = conversations.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.gig.toLowerCase().includes(search.toLowerCase())
  )

  const selectConvo = (id: number) => {
    setActiveConvo(id)
    setMobileShowChat(true)
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: C.surface }}>
      <Navbar currentPage="messages" onNavigate={onNavigate} variant="app" />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 py-4 gap-0 overflow-hidden" style={{ height: "calc(100vh - 56px)" }}>
        {/* ── Sidebar ─────────────────────────────────────────────────────── */}
        <div
          className={cn(
            "flex flex-col border-r overflow-hidden flex-shrink-0 transition-all",
            mobileShowChat ? "w-0 md:w-80" : "w-full md:w-80"
          )}
          style={{ backgroundColor: C.white, borderColor: C.border, borderRadius: "16px 0 0 16px" }}
        >
          {/* Header */}
          <div className="px-5 pt-5 pb-3 border-b flex-shrink-0" style={{ borderColor: C.border }}>
            <h2 className="text-lg font-bold mb-3" style={{ color: C.ink }}>Messages</h2>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: C.muted }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-8 pr-3 py-2 text-sm rounded-xl border focus:outline-none"
                style={{ backgroundColor: C.surface, borderColor: C.border, color: C.ink }}
              />
            </div>
          </div>

          {/* Conversation list */}
          <div className="flex-1 overflow-y-auto">
            {filteredConvos.map(c => (
              <button
                key={c.id}
                onClick={() => selectConvo(c.id)}
                className={cn("w-full flex items-start gap-3 px-4 py-3.5 text-left transition-all border-b", activeConvo === c.id && "border-l-2")}
                style={{
                  backgroundColor: activeConvo === c.id ? C.brandMuted : "transparent",
                  borderColor: C.border,
                  borderLeftColor: activeConvo === c.id ? C.brand : "transparent",
                }}
              >
                <div className="relative flex-shrink-0">
                  <img src={c.avatar} alt={c.name} className="w-10 h-10 rounded-full object-cover" />
                  {c.online && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white" style={{ backgroundColor: C.success }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-semibold text-sm" style={{ color: C.ink }}>{c.name}</span>
                    <span className="text-xs font-mono" style={{ color: C.muted }}>{c.time}</span>
                  </div>
                  <div className="flex items-center gap-1 mb-0.5">
                    <span className="text-xs px-1.5 py-0.5 rounded font-medium" style={{ backgroundColor: C.surface, color: C.muted }}>{c.order}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs truncate flex-1 mr-2" style={{ color: c.unread > 0 ? C.ink : C.muted, fontWeight: c.unread > 0 ? 500 : 400 }}>
                      {c.lastMsg}
                    </p>
                    {c.unread > 0 && (
                      <span className="w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.brand }}>
                        {c.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Chat Window ─────────────────────────────────────────────────── */}
        <div
          className={cn(
            "flex flex-col flex-1 overflow-hidden transition-all",
            !mobileShowChat ? "hidden md:flex" : "flex"
          )}
          style={{ backgroundColor: C.white, borderRadius: "0 16px 16px 0", border: `1px solid ${C.border}`, borderLeft: "none" }}
        >
          {/* Chat header */}
          <div className="flex items-center gap-3 px-5 py-3.5 border-b flex-shrink-0" style={{ borderColor: C.border }}>
            <button onClick={() => setMobileShowChat(false)} className="md:hidden p-1 rounded-lg mr-1" style={{ color: C.muted }}>
              <ArrowLeft size={18} />
            </button>
            <div className="relative">
              <img src={convo.avatar} alt={convo.name} className="w-9 h-9 rounded-full object-cover" />
              {convo.online && <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full border border-white" style={{ backgroundColor: C.success }} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm" style={{ color: C.ink }}>{convo.name}</p>
              <p className="text-xs" style={{ color: convo.online ? C.success : C.muted }}>
                {convo.online ? "Online now" : "Last seen recently"} · {convo.gig}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button className="p-2 rounded-xl hover:bg-black/5 transition" style={{ color: C.muted }}><Phone size={16} /></button>
              <button className="p-2 rounded-xl hover:bg-black/5 transition" style={{ color: C.muted }}><Video size={16} /></button>
              <button className="p-2 rounded-xl hover:bg-black/5 transition" style={{ color: C.muted }}><MoreVertical size={16} /></button>
            </div>
          </div>

          {/* Order context banner */}
          <div
            className="mx-4 mt-3 mb-1 px-4 py-2.5 rounded-xl flex items-center justify-between text-xs flex-shrink-0"
            style={{ backgroundColor: C.surface, border: `1px solid ${C.border}` }}
          >
            <span style={{ color: C.muted }}>
              <span className="font-mono font-semibold" style={{ color: C.ink }}>{convo.order}</span> · {convo.gig}
            </span>
            <button className="font-medium hover:opacity-70 transition" style={{ color: C.brand }} onClick={() => onNavigate("order-track")}>
              View order →
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
            {currentMessages.map((msg, i) => {
              const isMe = msg.from === "me"
              const showAvatar = !isMe && (i === 0 || currentMessages[i - 1].from === "me")
              return (
                <div key={msg.id} className={cn("flex items-end gap-2", isMe && "flex-row-reverse")}>
                  {!isMe && (
                    <div className="w-7 flex-shrink-0">
                      {showAvatar && <img src={convo.avatar} alt={convo.name} className="w-7 h-7 rounded-full object-cover" />}
                    </div>
                  )}
                  <div className={cn("max-w-[75%] flex flex-col", isMe ? "items-end" : "items-start")}>
                    {msg.file ? (
                      <div
                        className="flex items-center gap-2.5 px-4 py-3 rounded-2xl border text-sm"
                        style={{ backgroundColor: isMe ? C.ink : C.surface, borderColor: C.border, color: isMe ? C.white : C.ink }}
                      >
                        <File size={16} style={{ color: isMe ? "rgba(255,255,255,0.6)" : C.muted }} />
                        <div>
                          <p className="font-medium text-xs">{msg.file.name}</p>
                          <p className="text-xs opacity-60">{msg.file.size}</p>
                        </div>
                        <button className="ml-1 p-1.5 rounded-lg" style={{ backgroundColor: "rgba(255,255,255,0.1)" }}>
                          <ArrowLeft size={12} style={{ color: isMe ? "white" : C.muted, transform: "rotate(-90deg)" }} />
                        </button>
                      </div>
                    ) : (
                      <div
                        className="px-4 py-2.5 rounded-2xl text-sm leading-relaxed"
                        style={{
                          backgroundColor: isMe ? C.ink : C.surface,
                          color: isMe ? C.white : C.ink,
                          borderRadius: isMe ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                        }}
                      >
                        {msg.text}
                      </div>
                    )}
                    <div className="flex items-center gap-1 mt-1 px-1">
                      <span className="text-[10px] font-mono" style={{ color: C.subtle }}>{msg.time}</span>
                      {isMe && (msg.read ? <CheckCheck size={12} style={{ color: C.brand }} /> : <Check size={12} style={{ color: C.muted }} />)}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="px-4 py-3 border-t flex-shrink-0" style={{ borderColor: C.border }}>
            <div className="flex items-end gap-2 p-2 rounded-2xl border" style={{ borderColor: C.border, backgroundColor: C.surface }}>
              <div className="flex items-center gap-1 mb-1.5 ml-1">
                <button className="p-1.5 rounded-lg hover:bg-black/10 transition" style={{ color: C.muted }}><Paperclip size={16} /></button>
                <button className="p-1.5 rounded-lg hover:bg-black/10 transition" style={{ color: C.muted }}><Image size={16} /></button>
              </div>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
                placeholder="Write a message..."
                className="flex-1 bg-transparent text-sm resize-none focus:outline-none min-h-[36px] max-h-[120px] py-1.5"
                style={{ color: C.ink }}
                rows={1}
              />
              <button
                onClick={sendMessage}
                disabled={!message.trim()}
                className="mb-1.5 mr-1 w-9 h-9 rounded-xl flex items-center justify-center transition-all disabled:opacity-40 flex-shrink-0"
                style={{ background: message.trim() ? `linear-gradient(135deg, ${C.brandLight}, ${C.brand})` : C.border }}
              >
                <Send size={15} color="white" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
