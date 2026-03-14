"use client"

import React, { useState } from "react"
import { Eye, EyeOff, ArrowRight, Check, Zap } from "lucide-react"
import { C, Logo, GFButton, GFInput, GFDivider, GFBadge, GFAvatar, StarRating } from "../design-system"

interface LoginPageProps { onNavigate: (page: string) => void }

export const LoginPage = ({ onNavigate }: LoginPageProps) => {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login")
  const [showPass, setShowPass] = useState(false)
  const [step, setStep] = useState<"seller" | "buyer" | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onNavigate("marketplace")
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: C.white }}>
      {/* ── Left panel ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col justify-center items-center px-8 py-12">
        <div className="w-full max-w-[420px]">
          <button onClick={() => onNavigate("cover")} className="mb-12 block"><Logo /></button>

          {mode === "login" && (
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight mb-1" style={{ color: C.ink }}>Welcome back</h1>
                <p className="text-sm" style={{ color: C.muted }}>Sign in to access your account</p>
              </div>

              {/* OAuth */}
              <div className="flex flex-col gap-3 mb-6">
                <button
                  className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl border text-sm font-medium transition-all hover:bg-gray-50"
                  style={{ borderColor: C.border, color: C.ink }}
                >
                  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </button>
                <button
                  className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl text-sm font-medium transition-all hover:opacity-90"
                  style={{ backgroundColor: C.ink, color: C.white }}
                >
                  <Zap size={18} />Continue with Whop
                </button>
              </div>

              <GFDivider label="or" />

              <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-6">
                <GFInput label="Email address" type="email" placeholder="you@example.com" autoComplete="email" />
                <GFInput
                  label="Password"
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  suffix={
                    <button type="button" onClick={() => setShowPass(!showPass)}>
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                />
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 cursor-pointer" style={{ color: C.muted }}>
                    <input type="checkbox" className="w-4 h-4 rounded accent-orange-500" />
                    Remember me
                  </label>
                  <button type="button" onClick={() => setMode("forgot")} className="font-medium hover:opacity-70 transition" style={{ color: C.brand }}>
                    Forgot password?
                  </button>
                </div>
                <GFButton type="submit" variant="brand" size="lg" className="w-full mt-2" icon={<ArrowRight size={16} />}>
                  Sign In
                </GFButton>
              </form>

              <p className="text-center mt-6 text-sm" style={{ color: C.muted }}>
                Don&apos;t have an account?{" "}
                <button onClick={() => setMode("signup")} className="font-semibold hover:opacity-70 transition" style={{ color: C.brand }}>
                  Sign up
                </button>
              </p>
            </>
          )}

          {mode === "signup" && (
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight mb-1" style={{ color: C.ink }}>Create account</h1>
                <p className="text-sm" style={{ color: C.muted }}>Join 50,000+ professionals on gigflow</p>
              </div>

              {/* Account type chooser */}
              {!step ? (
                <div className="flex flex-col gap-3">
                  <p className="text-sm font-medium mb-2" style={{ color: C.ink }}>I want to...</p>
                  {[
                    { id: "buyer" as const, label: "Hire talent", desc: "Find and work with top freelancers" },
                    { id: "seller" as const, label: "Offer services", desc: "Earn money with your skills" },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setStep(opt.id)}
                      className="flex items-start gap-4 p-4 rounded-2xl border text-left transition-all hover:border-orange-300"
                      style={{ borderColor: C.border, backgroundColor: C.white }}
                    >
                      <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center mt-0.5" style={{ backgroundColor: C.brandMuted }}>
                        {opt.id === "buyer" ? <Check size={18} style={{ color: C.brand }} /> : <Zap size={18} style={{ color: C.brand }} />}
                      </div>
                      <div>
                        <div className="font-semibold text-sm" style={{ color: C.ink }}>{opt.label}</div>
                        <div className="text-xs mt-0.5" style={{ color: C.muted }}>{opt.desc}</div>
                      </div>
                    </button>
                  ))}
                  <p className="text-center mt-4 text-sm" style={{ color: C.muted }}>
                    Already have an account?{" "}
                    <button onClick={() => setMode("login")} className="font-semibold" style={{ color: C.brand }}>Sign in</button>
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div className="flex gap-3">
                    <GFInput label="First name" placeholder="Alex" className="flex-1" />
                    <GFInput label="Last name" placeholder="Morgan" className="flex-1" />
                  </div>
                  <GFInput label="Email address" type="email" placeholder="you@example.com" />
                  <GFInput
                    label="Password"
                    type={showPass ? "text" : "password"}
                    placeholder="Min. 8 characters"
                    suffix={<button type="button" onClick={() => setShowPass(!showPass)}>{showPass ? <EyeOff size={16} /> : <Eye size={16} />}</button>}
                  />
                  <label className="flex items-start gap-2 text-xs cursor-pointer" style={{ color: C.muted }}>
                    <input type="checkbox" className="w-4 h-4 mt-0.5 accent-orange-500" />
                    I agree to the Terms of Service and Privacy Policy
                  </label>
                  <GFButton type="submit" variant="brand" size="lg" className="w-full mt-2">
                    Create Account
                  </GFButton>
                  <button type="button" onClick={() => setStep(null)} className="text-sm text-center hover:opacity-70 transition" style={{ color: C.muted }}>
                    Back
                  </button>
                </form>
              )}
            </>
          )}

          {mode === "forgot" && (
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight mb-1" style={{ color: C.ink }}>Reset password</h1>
                <p className="text-sm" style={{ color: C.muted }}>{"We'll send you a reset link"}</p>
              </div>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <GFInput label="Email address" type="email" placeholder="you@example.com" />
                <GFButton type="submit" variant="brand" size="lg" className="w-full">Send reset link</GFButton>
                <button type="button" onClick={() => setMode("login")} className="text-sm text-center hover:opacity-70 transition" style={{ color: C.muted }}>
                  Back to sign in
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* ── Right panel ────────────────────────────────────────────────────── */}
      <div className="hidden lg:flex w-[480px] flex-col justify-center p-12 relative overflow-hidden" style={{ backgroundColor: C.ink }}>
        {/* Background art */}
        <div className="absolute inset-0">
          <img src="/images/hero-abstract.jpg" alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${C.ink}F0, ${C.ink}D0)` }} />
        </div>

        <div className="relative z-10">
          {/* Featured seller card */}
          <div className="rounded-2xl p-5 mb-8 border" style={{ backgroundColor: "rgba(255,255,255,0.07)", borderColor: "rgba(255,255,255,0.08)" }}>
            <div className="flex items-center gap-4 mb-5">
              <GFAvatar src="/images/avatar-1.jpg" name="Sarah Chen" size="lg" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">Sarah Chen</span>
                  <GFBadge variant="brand">Pro Seller</GFBadge>
                </div>
                <div className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>Brand Designer</div>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <StarRating rating={4.9} count={521} size={13} />
              <span className="text-sm flex items-center gap-1" style={{ color: "rgba(255,255,255,0.5)" }}>
                <Check size={13} /> 312 orders
              </span>
            </div>
            <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-3" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              {["$24K", "99%", "2d"].map((v, i) => (
                <div key={i} className="text-center">
                  <div className="text-lg font-bold text-white">{v}</div>
                  <div className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{["Earned", "On time", "Avg. delivery"][i]}</div>
                </div>
              ))}
            </div>
          </div>

          <h3 className="text-2xl font-bold mb-5 text-white leading-snug">
            Join 50,000+ freelancers earning on gigflow
          </h3>
          <ul className="flex flex-col gap-3">
            {["Secure escrow payments", "No upfront fees", "Global client base", "24/7 support"].map(item => (
              <li key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.brand }}>
                  <Check size={11} color="white" />
                </div>
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
