import React, { useState } from 'react';
import { Search, Star, Clock, Check, ChevronRight, User, Settings, CreditCard, Bell, LogOut, Menu, X, Filter, Heart, ArrowRight, Upload, MessageSquare, Shield, TrendingUp, Users, DollarSign, AlertCircle, CheckCircle, XCircle, Eye, Edit, Trash2, MoreHorizontal, ChevronDown, Package, Briefcase, Zap, Award, Globe, Play, ArrowUpRight } from 'lucide-react';

// ============================================
// DESIGN SYSTEM
// ============================================
const colors = {
  primary: '#FF6B00', // Whop Orange
  primaryLight: '#FF8533',
  primaryDark: '#CC5500',
  black: '#0A0A0A',
  gray900: '#1A1A1A',
  gray800: '#2D2D2D',
  gray600: '#6B6B6B',
  gray400: '#9CA3AF',
  gray200: '#E5E5E5',
  gray100: '#F5F5F5',
  white: '#FFFFFF',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
};

// ============================================
// PAGE NAVIGATION
// ============================================
const pages = [
  { id: 'cover', label: 'Cover / Landing' },
  { id: 'login', label: 'Login' },
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'gig', label: 'Gig Detail' },
  { id: 'account', label: 'Account' },
  { id: 'admin', label: 'Admin Backend' },
];

// ============================================
// SHARED COMPONENTS
// ============================================
const Logo = ({ dark = false }) => (
  <div className="flex items-center gap-2">
    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: colors.primary }}>
      <Zap size={18} color="white" />
    </div>
    <span className="text-xl tracking-tight" style={{ 
      fontFamily: "'SF Pro Display', -apple-system, sans-serif",
      fontWeight: 600,
      color: dark ? colors.white : colors.black
    }}>
      gigflow
    </span>
  </div>
);

const Button = ({ children, variant = 'primary', size = 'md', icon, className = '', ...props }) => {
  const baseStyles = "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 rounded-full";
  const variants = {
    primary: `text-white hover:opacity-90`,
    secondary: `border hover:bg-gray-50`,
    ghost: `hover:bg-gray-100`,
    outline: `border-2 hover:bg-gray-50`,
  };
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };
  
  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      style={{ 
        backgroundColor: variant === 'primary' ? colors.primary : 'transparent',
        borderColor: variant === 'secondary' || variant === 'outline' ? colors.gray200 : 'transparent',
        color: variant === 'primary' ? colors.white : colors.black,
      }}
      {...props}
    >
      {children}
      {icon && icon}
    </button>
  );
};

const Input = ({ label, icon, className = '', ...props }) => (
  <div className={className}>
    {label && <label className="block text-sm font-medium mb-2" style={{ color: colors.gray600 }}>{label}</label>}
    <div className="relative">
      {icon && <div className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: colors.gray400 }}>{icon}</div>}
      <input 
        className="w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2"
        style={{ 
          borderColor: colors.gray200,
          backgroundColor: colors.white,
          paddingLeft: icon ? '48px' : '16px',
        }}
        {...props}
      />
    </div>
  </div>
);

const Badge = ({ children, variant = 'default' }) => {
  const variants = {
    default: { bg: colors.gray100, color: colors.gray600 },
    success: { bg: '#D1FAE5', color: '#059669' },
    warning: { bg: '#FEF3C7', color: '#D97706' },
    error: { bg: '#FEE2E2', color: '#DC2626' },
    primary: { bg: '#FFF0E5', color: colors.primary },
  };
  const style = variants[variant];
  
  return (
    <span 
      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium"
      style={{ backgroundColor: style.bg, color: style.color }}
    >
      {children}
    </span>
  );
};

// ============================================
// COVER / LANDING PAGE
// ============================================
const CoverPage = () => {
  const stats = [
    { value: '50K+', label: 'Active Sellers' },
    { value: '$12M', label: 'Paid Out' },
    { value: '4.9', label: 'Avg Rating' },
  ];
  
  const categories = [
    { name: 'Development', icon: '⌨️', count: '2.4K' },
    { name: 'Design', icon: '🎨', count: '1.8K' },
    { name: 'Marketing', icon: '📈', count: '1.2K' },
    { name: 'Writing', icon: '✍️', count: '890' },
    { name: 'Video', icon: '🎬', count: '650' },
    { name: 'Music', icon: '🎵', count: '420' },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.white }}>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4" style={{ backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <div className="hidden md:flex items-center gap-8">
            <a href="#" className="text-sm font-medium" style={{ color: colors.gray600 }}>Browse</a>
            <a href="#" className="text-sm font-medium" style={{ color: colors.gray600 }}>Become a Seller</a>
            <a href="#" className="text-sm font-medium" style={{ color: colors.gray600 }}>Enterprise</a>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm">Sign in</Button>
            <Button variant="primary" size="sm">Get Started</Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8" style={{ backgroundColor: colors.gray100 }}>
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: colors.success }}></span>
              <span className="text-sm font-medium" style={{ color: colors.gray600 }}>Powered by Whop Payments</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold leading-tight tracking-tight mb-6" style={{ color: colors.black, fontFamily: "'SF Pro Display', -apple-system, sans-serif" }}>
              Find talent that
              <br />
              <span style={{ color: colors.primary }}>delivers.</span>
            </h1>
            
            <p className="text-xl mb-10 max-w-xl" style={{ color: colors.gray600, lineHeight: 1.7 }}>
              Connect with vetted professionals. Pay securely. Get exceptional work delivered on time, every time.
            </p>
            
            {/* Search Bar */}
            <div className="flex items-center gap-3 p-2 rounded-2xl max-w-2xl" style={{ backgroundColor: colors.gray100 }}>
              <div className="flex-1 relative">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: colors.gray400 }} />
                <input 
                  type="text" 
                  placeholder="Try 'logo design' or 'web development'"
                  className="w-full pl-12 pr-4 py-4 bg-transparent text-base focus:outline-none"
                  style={{ color: colors.black }}
                />
              </div>
              <Button variant="primary" size="lg" icon={<ArrowRight size={18} />}>Search</Button>
            </div>
            
            {/* Popular Tags */}
            <div className="flex items-center gap-3 mt-6">
              <span className="text-sm" style={{ color: colors.gray400 }}>Popular:</span>
              {['Web Design', 'Logo', 'WordPress', 'Video Editing'].map(tag => (
                <button 
                  key={tag}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-all hover:bg-gray-200"
                  style={{ backgroundColor: colors.white, color: colors.gray600, border: `1px solid ${colors.gray200}` }}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          
          {/* Stats */}
          <div className="flex items-center gap-12 mt-20">
            {stats.map((stat, i) => (
              <div key={i}>
                <div className="text-4xl font-bold tracking-tight" style={{ color: colors.black }}>{stat.value}</div>
                <div className="text-sm mt-1" style={{ color: colors.gray400 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 px-6" style={{ backgroundColor: colors.gray100 }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold tracking-tight" style={{ color: colors.black }}>Browse by category</h2>
              <p className="mt-2" style={{ color: colors.gray600 }}>Find the perfect service for your needs</p>
            </div>
            <Button variant="ghost" icon={<ChevronRight size={18} />}>View all</Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => (
              <div 
                key={i}
                className="group p-6 rounded-2xl cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                style={{ backgroundColor: colors.white }}
              >
                <div className="text-4xl mb-4">{cat.icon}</div>
                <div className="font-semibold" style={{ color: colors.black }}>{cat.name}</div>
                <div className="text-sm mt-1" style={{ color: colors.gray400 }}>{cat.count} gigs</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Gigs Preview */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight mb-12" style={{ color: colors.black }}>Trending this week</h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="group rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl" style={{ backgroundColor: colors.white, border: `1px solid ${colors.gray200}` }}>
                <div className="aspect-video relative overflow-hidden" style={{ backgroundColor: colors.gray100 }}>
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-100 to-orange-50"></div>
                  <div className="absolute top-4 right-4">
                    <button className="p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-all">
                      <Heart size={18} style={{ color: colors.gray600 }} />
                    </button>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full" style={{ backgroundColor: colors.gray200 }}></div>
                    <div>
                      <div className="font-medium text-sm" style={{ color: colors.black }}>Sarah Chen</div>
                      <div className="text-xs" style={{ color: colors.gray400 }}>Top Rated</div>
                    </div>
                  </div>
                  <h3 className="font-semibold mb-3 line-clamp-2" style={{ color: colors.black }}>
                    I will design a modern, minimal logo for your brand
                  </h3>
                  <div className="flex items-center gap-1 mb-4">
                    <Star size={14} fill={colors.primary} color={colors.primary} />
                    <span className="text-sm font-medium" style={{ color: colors.black }}>4.9</span>
                    <span className="text-sm" style={{ color: colors.gray400 }}>(234)</span>
                  </div>
                  <div className="flex items-center justify-between pt-4" style={{ borderTop: `1px solid ${colors.gray100}` }}>
                    <span className="text-xs uppercase tracking-wide" style={{ color: colors.gray400 }}>Starting at</span>
                    <span className="text-lg font-bold" style={{ color: colors.black }}>$150</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center rounded-3xl p-16" style={{ backgroundColor: colors.black }}>
          <h2 className="text-4xl font-bold tracking-tight mb-4" style={{ color: colors.white }}>Ready to get started?</h2>
          <p className="text-lg mb-8" style={{ color: colors.gray400 }}>Join thousands of freelancers and businesses on gigflow</p>
          <div className="flex items-center justify-center gap-4">
            <Button variant="primary" size="lg">Find Talent</Button>
            <Button 
              size="lg" 
              className="text-white border-white/20 hover:bg-white/10"
              style={{ border: `1px solid rgba(255,255,255,0.2)` }}
            >
              Become a Seller
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6" style={{ borderTop: `1px solid ${colors.gray200}` }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <div className="text-sm" style={{ color: colors.gray400 }}>© 2025 gigflow. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
};

// ============================================
// LOGIN PAGE
// ============================================
const LoginPage = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  
  return (
    <div className="min-h-screen flex" style={{ backgroundColor: colors.white }}>
      {/* Left - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Logo />
          
          <h1 className="text-3xl font-bold mt-12 mb-2" style={{ color: colors.black }}>
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mb-8" style={{ color: colors.gray600 }}>
            {isSignUp ? 'Start your freelancing journey today' : 'Sign in to access your account'}
          </p>
          
          {/* OAuth Buttons */}
          <div className="space-y-3 mb-8">
            <button 
              className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl font-medium transition-all hover:bg-gray-50"
              style={{ border: `1px solid ${colors.gray200}`, color: colors.black }}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
            
            <button 
              className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl font-medium transition-all"
              style={{ backgroundColor: colors.black, color: colors.white }}
            >
              <Zap size={20} />
              Continue with Whop
            </button>
          </div>
          
          {/* Divider */}
          <div className="flex items-center gap-4 mb-8">
            <div className="flex-1 h-px" style={{ backgroundColor: colors.gray200 }}></div>
            <span className="text-sm" style={{ color: colors.gray400 }}>or</span>
            <div className="flex-1 h-px" style={{ backgroundColor: colors.gray200 }}></div>
          </div>
          
          {/* Form */}
          <div className="space-y-4">
            {isSignUp && (
              <Input label="Full Name" placeholder="John Doe" />
            )}
            <Input label="Email" type="email" placeholder="you@example.com" />
            <Input label="Password" type="password" placeholder="••••••••" />
            
            {!isSignUp && (
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded" />
                  <span className="text-sm" style={{ color: colors.gray600 }}>Remember me</span>
                </label>
                <a href="#" className="text-sm font-medium" style={{ color: colors.primary }}>Forgot password?</a>
              </div>
            )}
          </div>
          
          <Button variant="primary" className="w-full mt-6" size="lg">
            {isSignUp ? 'Create Account' : 'Sign In'}
          </Button>
          
          <p className="text-center mt-6 text-sm" style={{ color: colors.gray600 }}>
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button 
              onClick={() => setIsSignUp(!isSignUp)}
              className="font-medium"
              style={{ color: colors.primary }}
            >
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
      
      {/* Right - Visual */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-12" style={{ backgroundColor: colors.gray100 }}>
        <div className="max-w-lg">
          <div className="rounded-3xl p-8 mb-8" style={{ backgroundColor: colors.white }}>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full" style={{ backgroundColor: colors.gray200 }}></div>
              <div>
                <div className="font-semibold" style={{ color: colors.black }}>Marcus Rivera</div>
                <div className="text-sm" style={{ color: colors.gray400 }}>Brand Designer</div>
              </div>
              <div className="ml-auto">
                <Badge variant="success">Top Rated</Badge>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm" style={{ color: colors.gray600 }}>
              <span className="flex items-center gap-1">
                <Star size={16} fill={colors.primary} color={colors.primary} />
                4.9 (521 reviews)
              </span>
              <span className="flex items-center gap-1">
                <Clock size={16} />
                2 day delivery
              </span>
            </div>
          </div>
          
          <h3 className="text-2xl font-bold mb-4" style={{ color: colors.black }}>
            Join 50,000+ freelancers earning on gigflow
          </h3>
          <ul className="space-y-3">
            {['Secure payments via Whop', 'No upfront fees', 'Global client base'].map(item => (
              <li key={item} className="flex items-center gap-3" style={{ color: colors.gray600 }}>
                <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.primary }}>
                  <Check size={12} color="white" />
                </div>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

// ============================================
// MARKETPLACE PAGE
// ============================================
const MarketplacePage = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  
  const categories = ['All', 'Design', 'Development', 'Marketing', 'Writing', 'Video', 'Music'];
  
  const gigs = [
    { id: 1, title: 'I will create a stunning brand identity package', seller: 'Alex Morgan', rating: 5.0, reviews: 312, price: 299, image: 'design', badge: 'Pro' },
    { id: 2, title: 'I will develop a custom React web application', seller: 'James Wilson', rating: 4.9, reviews: 186, price: 499, image: 'dev', badge: null },
    { id: 3, title: 'I will write SEO-optimized blog content', seller: 'Emma Davis', rating: 4.8, reviews: 94, price: 75, image: 'writing', badge: 'Top Rated' },
    { id: 4, title: 'I will design a modern mobile app UI', seller: 'Sofia Chen', rating: 5.0, reviews: 247, price: 350, image: 'mobile', badge: 'Pro' },
    { id: 5, title: 'I will edit and color grade your videos', seller: 'Michael Brown', rating: 4.9, reviews: 153, price: 199, image: 'video', badge: null },
    { id: 6, title: 'I will create social media marketing strategy', seller: 'Olivia Taylor', rating: 4.7, reviews: 78, price: 150, image: 'marketing', badge: null },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.gray100 }}>
      {/* Header */}
      <header className="sticky top-0 z-50 px-6 py-4" style={{ backgroundColor: colors.white, borderBottom: `1px solid ${colors.gray200}` }}>
        <div className="max-w-7xl mx-auto flex items-center gap-8">
          <Logo />
          
          {/* Search */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: colors.gray400 }} />
              <input 
                type="text"
                placeholder="Search services..."
                className="w-full pl-12 pr-4 py-2.5 rounded-full text-sm focus:outline-none focus:ring-2"
                style={{ backgroundColor: colors.gray100, color: colors.black }}
              />
            </div>
          </div>
          
          {/* Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="#" className="text-sm font-medium" style={{ color: colors.gray600 }}>Messages</a>
            <a href="#" className="text-sm font-medium" style={{ color: colors.gray600 }}>Orders</a>
            <button className="relative p-2">
              <Bell size={20} style={{ color: colors.gray600 }} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary }}></span>
            </button>
            <div className="w-9 h-9 rounded-full cursor-pointer" style={{ backgroundColor: colors.gray200 }}></div>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters Bar */}
        <div className="flex items-center gap-4 mb-8 overflow-x-auto pb-4">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className="px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all"
              style={{ 
                backgroundColor: activeCategory === cat ? colors.black : colors.white,
                color: activeCategory === cat ? colors.white : colors.gray600,
                border: `1px solid ${activeCategory === cat ? colors.black : colors.gray200}`
              }}
            >
              {cat}
            </button>
          ))}
          
          <div className="ml-auto flex items-center gap-3">
            <button 
              className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium"
              style={{ backgroundColor: colors.white, border: `1px solid ${colors.gray200}`, color: colors.gray600 }}
            >
              <Filter size={16} />
              Filters
            </button>
            <select 
              className="px-4 py-2.5 rounded-full text-sm font-medium focus:outline-none"
              style={{ backgroundColor: colors.white, border: `1px solid ${colors.gray200}`, color: colors.gray600 }}
            >
              <option>Best Match</option>
              <option>Newest</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
              {activeCategory === 'All' ? 'All Services' : activeCategory}
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.gray400 }}>12,847 services available</p>
          </div>
        </div>

        {/* Gigs Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gigs.map(gig => (
            <div 
              key={gig.id}
              className="group rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl cursor-pointer"
              style={{ backgroundColor: colors.white }}
            >
              <div className="aspect-[4/3] relative overflow-hidden" style={{ backgroundColor: colors.gray100 }}>
                <div className="absolute inset-0 bg-gradient-to-br from-orange-100 to-amber-50 group-hover:scale-105 transition-transform duration-500"></div>
                {gig.badge && (
                  <div className="absolute top-4 left-4">
                    <Badge variant={gig.badge === 'Pro' ? 'primary' : 'success'}>{gig.badge}</Badge>
                  </div>
                )}
                <button className="absolute top-4 right-4 p-2 rounded-full bg-white/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <Heart size={18} style={{ color: colors.gray600 }} />
                </button>
              </div>
              
              <div className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full" style={{ backgroundColor: colors.gray200 }}></div>
                  <span className="text-sm font-medium" style={{ color: colors.gray600 }}>{gig.seller}</span>
                </div>
                
                <h3 className="font-semibold mb-3 line-clamp-2 group-hover:text-orange-600 transition-colors" style={{ color: colors.black }}>
                  {gig.title}
                </h3>
                
                <div className="flex items-center gap-1 mb-4">
                  <Star size={14} fill={colors.primary} color={colors.primary} />
                  <span className="text-sm font-semibold" style={{ color: colors.black }}>{gig.rating}</span>
                  <span className="text-sm" style={{ color: colors.gray400 }}>({gig.reviews})</span>
                </div>
                
                <div className="flex items-center justify-between pt-4" style={{ borderTop: `1px solid ${colors.gray100}` }}>
                  <span className="text-xs uppercase tracking-wide" style={{ color: colors.gray400 }}>From</span>
                  <span className="text-xl font-bold" style={{ color: colors.black }}>${gig.price}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-2 mt-12">
          {[1, 2, 3, '...', 42].map((page, i) => (
            <button
              key={i}
              className="w-10 h-10 rounded-full text-sm font-medium transition-all"
              style={{ 
                backgroundColor: page === 1 ? colors.black : 'transparent',
                color: page === 1 ? colors.white : colors.gray600
              }}
            >
              {page}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================
// GIG DETAIL PAGE
// ============================================
const GigDetailPage = () => {
  const [selectedPackage, setSelectedPackage] = useState('standard');
  
  const packages = {
    basic: { name: 'Basic', price: 150, delivery: 3, revisions: 2, features: ['1 concept', 'Logo only', 'PNG files'] },
    standard: { name: 'Standard', price: 299, delivery: 5, revisions: 5, features: ['3 concepts', 'Logo + variants', 'All files', 'Brand guide'] },
    premium: { name: 'Premium', price: 499, delivery: 7, revisions: 'Unlimited', features: ['5 concepts', 'Full identity', 'All files', 'Brand guide', 'Social assets', 'Stationery'] },
  };
  
  const reviews = [
    { name: 'David Kim', rating: 5, text: 'Absolutely phenomenal work. Sarah understood my vision perfectly and delivered beyond expectations.', date: '2 weeks ago' },
    { name: 'Rachel Green', rating: 5, text: 'Fast delivery and amazing quality. Will definitely work with her again!', date: '1 month ago' },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.white }}>
      {/* Header */}
      <header className="sticky top-0 z-50 px-6 py-4" style={{ backgroundColor: colors.white, borderBottom: `1px solid ${colors.gray200}` }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-4">
            <button className="p-2">
              <Heart size={20} style={{ color: colors.gray600 }} />
            </button>
            <button className="p-2">
              <Bell size={20} style={{ color: colors.gray600 }} />
            </button>
            <div className="w-9 h-9 rounded-full" style={{ backgroundColor: colors.gray200 }}></div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm mb-6" style={{ color: colors.gray400 }}>
              <a href="#" className="hover:text-gray-600">Design</a>
              <ChevronRight size={14} />
              <a href="#" className="hover:text-gray-600">Logo Design</a>
            </div>

            <h1 className="text-3xl font-bold mb-6" style={{ color: colors.black }}>
              I will create a stunning brand identity package for your business
            </h1>

            {/* Seller Info */}
            <div className="flex items-center gap-4 mb-8 p-4 rounded-xl" style={{ backgroundColor: colors.gray100 }}>
              <div className="w-14 h-14 rounded-full" style={{ backgroundColor: colors.gray300 }}></div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold" style={{ color: colors.black }}>Sarah Chen</span>
                  <Badge variant="primary">Pro Seller</Badge>
                </div>
                <div className="flex items-center gap-4 mt-1 text-sm" style={{ color: colors.gray600 }}>
                  <span className="flex items-center gap-1">
                    <Star size={14} fill={colors.primary} color={colors.primary} />
                    5.0 (312 reviews)
                  </span>
                  <span>|</span>
                  <span>4 orders in queue</span>
                </div>
              </div>
              <Button variant="secondary" size="sm">Contact</Button>
            </div>

            {/* Gallery */}
            <div className="rounded-2xl overflow-hidden mb-8 aspect-video" style={{ backgroundColor: colors.gray100 }}>
              <div className="w-full h-full bg-gradient-to-br from-orange-100 to-amber-50 flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-white/80 flex items-center justify-center cursor-pointer hover:scale-105 transition-transform">
                  <Play size={32} style={{ color: colors.primary }} />
                </div>
              </div>
            </div>
            
            {/* Thumbnail Strip */}
            <div className="flex gap-3 mb-8">
              {[1, 2, 3, 4, 5].map(i => (
                <div 
                  key={i}
                  className="w-20 h-14 rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ backgroundColor: colors.gray200 }}
                ></div>
              ))}
            </div>

            {/* Description */}
            <div className="mb-12">
              <h2 className="text-xl font-bold mb-4" style={{ color: colors.black }}>About this gig</h2>
              <div className="prose" style={{ color: colors.gray600, lineHeight: 1.8 }}>
                <p className="mb-4">
                  Welcome to my professional brand identity design service! With over 8 years of experience working with startups and established businesses, I create memorable, versatile logos that capture your brand's essence.
                </p>
                <p className="mb-4">
                  My process is collaborative and thorough. I start by understanding your business, target audience, and design preferences. Then I craft multiple concepts for you to choose from, refining until you're 100% satisfied.
                </p>
                <h3 className="text-lg font-semibold mb-3" style={{ color: colors.black }}>What you'll get:</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <Check size={18} style={{ color: colors.success, marginTop: 2 }} />
                    Original, unique designs (no templates)
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={18} style={{ color: colors.success, marginTop: 2 }} />
                    Unlimited revisions until satisfied
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={18} style={{ color: colors.success, marginTop: 2 }} />
                    Full source files (AI, EPS, PDF, PNG, SVG)
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={18} style={{ color: colors.success, marginTop: 2 }} />
                    100% ownership and commercial rights
                  </li>
                </ul>
              </div>
            </div>

            {/* Reviews */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold" style={{ color: colors.black }}>Reviews</h2>
                <span className="flex items-center gap-2" style={{ color: colors.gray600 }}>
                  <Star size={18} fill={colors.primary} color={colors.primary} />
                  <span className="font-semibold" style={{ color: colors.black }}>5.0</span>
                  (312 reviews)
                </span>
              </div>
              
              <div className="space-y-6">
                {reviews.map((review, i) => (
                  <div key={i} className="p-6 rounded-xl" style={{ backgroundColor: colors.gray100 }}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full" style={{ backgroundColor: colors.gray300 }}></div>
                      <div>
                        <div className="font-medium" style={{ color: colors.black }}>{review.name}</div>
                        <div className="text-xs" style={{ color: colors.gray400 }}>{review.date}</div>
                      </div>
                      <div className="ml-auto flex items-center gap-1">
                        {[...Array(review.rating)].map((_, j) => (
                          <Star key={j} size={14} fill={colors.primary} color={colors.primary} />
                        ))}
                      </div>
                    </div>
                    <p style={{ color: colors.gray600 }}>{review.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar - Package Selection */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${colors.gray200}` }}>
                {/* Package Tabs */}
                <div className="flex" style={{ borderBottom: `1px solid ${colors.gray200}` }}>
                  {Object.entries(packages).map(([key, pkg]) => (
                    <button
                      key={key}
                      onClick={() => setSelectedPackage(key)}
                      className="flex-1 py-4 text-sm font-medium transition-all"
                      style={{ 
                        backgroundColor: selectedPackage === key ? colors.white : colors.gray100,
                        color: selectedPackage === key ? colors.black : colors.gray600,
                        borderBottom: selectedPackage === key ? `2px solid ${colors.primary}` : 'none'
                      }}
                    >
                      {pkg.name}
                    </button>
                  ))}
                </div>

                <div className="p-6">
                  <div className="flex items-baseline justify-between mb-6">
                    <span className="text-3xl font-bold" style={{ color: colors.black }}>
                      ${packages[selectedPackage].price}
                    </span>
                    <span className="text-sm" style={{ color: colors.gray400 }}>
                      {packages[selectedPackage].delivery} days delivery
                    </span>
                  </div>

                  <p className="text-sm mb-6" style={{ color: colors.gray600 }}>
                    {selectedPackage === 'basic' && 'Perfect for startups needing a simple logo.'}
                    {selectedPackage === 'standard' && 'Complete logo package with multiple variations.'}
                    {selectedPackage === 'premium' && 'Full brand identity for established businesses.'}
                  </p>

                  <ul className="space-y-3 mb-6">
                    {packages[selectedPackage].features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm" style={{ color: colors.gray600 }}>
                        <Check size={16} style={{ color: colors.success }} />
                        {feature}
                      </li>
                    ))}
                    <li className="flex items-center gap-3 text-sm" style={{ color: colors.gray600 }}>
                      <Check size={16} style={{ color: colors.success }} />
                      {packages[selectedPackage].revisions} revisions
                    </li>
                  </ul>

                  <Button variant="primary" className="w-full" size="lg" icon={<ArrowRight size={18} />}>
                    Continue
                  </Button>
                  
                  <button 
                    className="w-full mt-3 py-3 text-sm font-medium rounded-full transition-all hover:bg-gray-100"
                    style={{ color: colors.gray600 }}
                  >
                    Compare packages
                  </button>
                </div>
              </div>

              {/* Contact Seller */}
              <button 
                className="w-full mt-4 py-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all hover:bg-gray-100"
                style={{ border: `1px solid ${colors.gray200}`, color: colors.gray600 }}
              >
                <MessageSquare size={18} />
                Contact Seller
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// ACCOUNT PAGE
// ============================================
const AccountPage = () => {
  const [activeTab, setActiveTab] = useState('orders');
  
  const orders = [
    { id: 'ORD-2847', gig: 'Brand Identity Package', seller: 'Sarah Chen', status: 'in_progress', price: 299, date: 'Mar 8, 2025', due: 'Mar 15, 2025' },
    { id: 'ORD-2831', gig: 'React Web Application', seller: 'James Wilson', status: 'delivered', price: 499, date: 'Mar 1, 2025', due: 'Mar 14, 2025' },
    { id: 'ORD-2798', gig: 'SEO Blog Content', seller: 'Emma Davis', status: 'completed', price: 75, date: 'Feb 20, 2025', due: 'Feb 25, 2025' },
  ];
  
  const statusStyles = {
    in_progress: { label: 'In Progress', variant: 'primary' },
    delivered: { label: 'Delivered', variant: 'warning' },
    completed: { label: 'Completed', variant: 'success' },
    cancelled: { label: 'Cancelled', variant: 'error' },
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.gray100 }}>
      {/* Header */}
      <header className="sticky top-0 z-50 px-6 py-4" style={{ backgroundColor: colors.white, borderBottom: `1px solid ${colors.gray200}` }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-4">
            <button className="p-2 relative">
              <Bell size={20} style={{ color: colors.gray600 }} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary }}></span>
            </button>
            <div className="w-9 h-9 rounded-full" style={{ backgroundColor: colors.gray300 }}></div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl p-6" style={{ backgroundColor: colors.white }}>
              {/* Profile Summary */}
              <div className="text-center mb-6 pb-6" style={{ borderBottom: `1px solid ${colors.gray200}` }}>
                <div className="w-20 h-20 rounded-full mx-auto mb-4" style={{ backgroundColor: colors.gray200 }}></div>
                <h2 className="font-semibold text-lg" style={{ color: colors.black }}>John Doe</h2>
                <p className="text-sm" style={{ color: colors.gray400 }}>john@example.com</p>
                <Badge variant="default" className="mt-3">Buyer</Badge>
              </div>

              {/* Nav */}
              <nav className="space-y-1">
                {[
                  { id: 'orders', icon: Package, label: 'My Orders' },
                  { id: 'favorites', icon: Heart, label: 'Favorites' },
                  { id: 'messages', icon: MessageSquare, label: 'Messages' },
                  { id: 'settings', icon: Settings, label: 'Settings' },
                  { id: 'billing', icon: CreditCard, label: 'Billing' },
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                    style={{ 
                      backgroundColor: activeTab === item.id ? colors.gray100 : 'transparent',
                      color: activeTab === item.id ? colors.black : colors.gray600
                    }}
                  >
                    <item.icon size={18} />
                    {item.label}
                  </button>
                ))}
              </nav>

              {/* Become Seller CTA */}
              <div className="mt-6 p-4 rounded-xl" style={{ backgroundColor: colors.gray100 }}>
                <h3 className="font-semibold text-sm mb-2" style={{ color: colors.black }}>Start Selling</h3>
                <p className="text-xs mb-3" style={{ color: colors.gray400 }}>Turn your skills into income</p>
                <Button variant="primary" size="sm" className="w-full">Become a Seller</Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold" style={{ color: colors.black }}>My Orders</h1>
                  <div className="flex items-center gap-3">
                    <select 
                      className="px-4 py-2 rounded-lg text-sm focus:outline-none"
                      style={{ backgroundColor: colors.white, border: `1px solid ${colors.gray200}` }}
                    >
                      <option>All Orders</option>
                      <option>In Progress</option>
                      <option>Delivered</option>
                      <option>Completed</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  {orders.map(order => (
                    <div 
                      key={order.id}
                      className="p-6 rounded-2xl transition-all hover:shadow-md cursor-pointer"
                      style={{ backgroundColor: colors.white }}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-12 rounded-lg" style={{ backgroundColor: colors.gray200 }}></div>
                          <div>
                            <div className="text-xs font-mono mb-1" style={{ color: colors.gray400 }}>{order.id}</div>
                            <h3 className="font-semibold" style={{ color: colors.black }}>{order.gig}</h3>
                            <p className="text-sm" style={{ color: colors.gray400 }}>by {order.seller}</p>
                          </div>
                        </div>
                        <Badge variant={statusStyles[order.status].variant}>
                          {statusStyles[order.status].label}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between pt-4" style={{ borderTop: `1px solid ${colors.gray100}` }}>
                        <div className="flex items-center gap-6 text-sm" style={{ color: colors.gray400 }}>
                          <span>Ordered: {order.date}</span>
                          <span>Due: {order.due}</span>
                        </div>
                        <span className="font-semibold" style={{ color: colors.black }}>${order.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div>
                <h1 className="text-2xl font-bold mb-6" style={{ color: colors.black }}>Settings</h1>
                
                <div className="rounded-2xl p-6 mb-6" style={{ backgroundColor: colors.white }}>
                  <h2 className="font-semibold mb-4" style={{ color: colors.black }}>Profile Information</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input label="First Name" defaultValue="John" />
                    <Input label="Last Name" defaultValue="Doe" />
                    <Input label="Email" type="email" defaultValue="john@example.com" className="md:col-span-2" />
                    <Input label="Username" defaultValue="johndoe" className="md:col-span-2" />
                  </div>
                  <Button variant="primary" className="mt-6">Save Changes</Button>
                </div>

                <div className="rounded-2xl p-6" style={{ backgroundColor: colors.white }}>
                  <h2 className="font-semibold mb-4" style={{ color: colors.black }}>Notifications</h2>
                  <div className="space-y-4">
                    {['Order updates', 'Messages', 'Promotions', 'Newsletter'].map(item => (
                      <label key={item} className="flex items-center justify-between cursor-pointer">
                        <span className="text-sm" style={{ color: colors.gray600 }}>{item}</span>
                        <div className="w-12 h-6 rounded-full p-1 transition-all cursor-pointer" style={{ backgroundColor: colors.primary }}>
                          <div className="w-4 h-4 rounded-full bg-white ml-auto"></div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// ADMIN BACKEND PAGE
// ============================================
const AdminPage = () => {
  const [activeSection, setActiveSection] = useState('overview');
  
  const stats = [
    { label: 'Total GMV', value: '$1.2M', change: '+12.5%', icon: DollarSign },
    { label: 'Platform Revenue', value: '$144K', change: '+8.3%', icon: TrendingUp },
    { label: 'Active Sellers', value: '3,847', change: '+5.2%', icon: Users },
    { label: 'Pending Reviews', value: '23', change: '-', icon: AlertCircle },
  ];
  
  const pendingGigs = [
    { id: 1, title: 'Professional Logo Design Service', seller: 'Mike Chen', submitted: '2 hours ago', category: 'Design', status: 'pending' },
    { id: 2, title: 'Full Stack Web Development', seller: 'Sarah Wilson', submitted: '5 hours ago', category: 'Development', status: 'pending' },
    { id: 3, title: 'Social Media Marketing Strategy', seller: 'David Brown', submitted: '1 day ago', category: 'Marketing', status: 'flagged' },
  ];
  
  const recentOrders = [
    { id: 'ORD-3001', buyer: 'John Doe', seller: 'Sarah Chen', amount: 299, status: 'completed', date: 'Today' },
    { id: 'ORD-3000', buyer: 'Alice Kim', seller: 'James Wilson', amount: 499, status: 'in_progress', date: 'Today' },
    { id: 'ORD-2999', buyer: 'Bob Smith', seller: 'Emma Davis', amount: 150, status: 'disputed', date: 'Yesterday' },
  ];

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: colors.gray100 }}>
      {/* Sidebar */}
      <aside className="w-64 fixed left-0 top-0 bottom-0 p-6" style={{ backgroundColor: colors.black }}>
        <div className="mb-8">
          <Logo dark />
          <div className="mt-2 px-2">
            <Badge variant="default">Admin</Badge>
          </div>
        </div>

        <nav className="space-y-1">
          {[
            { id: 'overview', icon: TrendingUp, label: 'Overview' },
            { id: 'gigs', icon: Package, label: 'Gig Reviews' },
            { id: 'orders', icon: Briefcase, label: 'Orders' },
            { id: 'sellers', icon: Users, label: 'Sellers' },
            { id: 'disputes', icon: AlertCircle, label: 'Disputes' },
            { id: 'webhooks', icon: Globe, label: 'Webhooks' },
            { id: 'settings', icon: Settings, label: 'Settings' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
              style={{ 
                backgroundColor: activeSection === item.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: activeSection === item.id ? colors.white : colors.gray400
              }}
            >
              <item.icon size={18} />
              {item.label}
              {item.id === 'gigs' && (
                <span className="ml-auto w-5 h-5 rounded-full text-xs flex items-center justify-center" style={{ backgroundColor: colors.primary, color: colors.white }}>
                  3
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium" style={{ color: colors.gray400 }}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
              {activeSection === 'overview' && 'Dashboard Overview'}
              {activeSection === 'gigs' && 'Gig Review Queue'}
              {activeSection === 'orders' && 'Order Management'}
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.gray400 }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg relative" style={{ backgroundColor: colors.white }}>
              <Bell size={20} style={{ color: colors.gray600 }} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: colors.error }}></span>
            </button>
            <div className="w-10 h-10 rounded-full" style={{ backgroundColor: colors.gray300 }}></div>
          </div>
        </div>

        {/* Overview Section */}
        {activeSection === 'overview' && (
          <>
            {/* Stats Grid */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              {stats.map((stat, i) => (
                <div key={i} className="p-6 rounded-2xl" style={{ backgroundColor: colors.white }}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: colors.gray100 }}>
                      <stat.icon size={20} style={{ color: colors.primary }} />
                    </div>
                    {stat.change !== '-' && (
                      <span className="text-sm font-medium" style={{ color: colors.success }}>{stat.change}</span>
                    )}
                  </div>
                  <div className="text-2xl font-bold" style={{ color: colors.black }}>{stat.value}</div>
                  <div className="text-sm mt-1" style={{ color: colors.gray400 }}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Recent Activity */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="rounded-2xl p-6" style={{ backgroundColor: colors.white }}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold" style={{ color: colors.black }}>Recent Orders</h2>
                  <Button variant="ghost" size="sm">View All</Button>
                </div>
                <div className="space-y-4">
                  {recentOrders.map(order => (
                    <div key={order.id} className="flex items-center justify-between py-3" style={{ borderBottom: `1px solid ${colors.gray100}` }}>
                      <div>
                        <div className="font-mono text-sm" style={{ color: colors.gray400 }}>{order.id}</div>
                        <div className="text-sm" style={{ color: colors.black }}>{order.buyer} → {order.seller}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold" style={{ color: colors.black }}>${order.amount}</div>
                        <Badge variant={order.status === 'disputed' ? 'error' : order.status === 'completed' ? 'success' : 'primary'}>
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl p-6" style={{ backgroundColor: colors.white }}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold" style={{ color: colors.black }}>Pending Gig Reviews</h2>
                  <Badge variant="warning">{pendingGigs.length} pending</Badge>
                </div>
                <div className="space-y-4">
                  {pendingGigs.map(gig => (
                    <div key={gig.id} className="flex items-center justify-between py-3" style={{ borderBottom: `1px solid ${colors.gray100}` }}>
                      <div>
                        <div className="text-sm font-medium" style={{ color: colors.black }}>{gig.title}</div>
                        <div className="text-xs mt-1" style={{ color: colors.gray400 }}>by {gig.seller} • {gig.submitted}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="p-2 rounded-lg hover:bg-gray-100 transition-all">
                          <Eye size={16} style={{ color: colors.gray400 }} />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-green-50 transition-all">
                          <CheckCircle size={16} style={{ color: colors.success }} />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-red-50 transition-all">
                          <XCircle size={16} style={{ color: colors.error }} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Gig Reviews Section */}
        {activeSection === 'gigs' && (
          <div className="rounded-2xl" style={{ backgroundColor: colors.white }}>
            <div className="p-6" style={{ borderBottom: `1px solid ${colors.gray200}` }}>
              <div className="flex items-center gap-4">
                <button className="px-4 py-2 rounded-lg text-sm font-medium" style={{ backgroundColor: colors.primary, color: colors.white }}>
                  All (23)
                </button>
                <button className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: colors.gray600 }}>
                  Pending (18)
                </button>
                <button className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: colors.gray600 }}>
                  Flagged (5)
                </button>
              </div>
            </div>
            
            <div className="divide-y" style={{ borderColor: colors.gray100 }}>
              {pendingGigs.map(gig => (
                <div key={gig.id} className="p-6 flex items-center gap-6">
                  <div className="w-24 h-16 rounded-lg" style={{ backgroundColor: colors.gray200 }}></div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold" style={{ color: colors.black }}>{gig.title}</h3>
                      {gig.status === 'flagged' && <Badge variant="error">Flagged</Badge>}
                    </div>
                    <p className="text-sm" style={{ color: colors.gray400 }}>
                      by {gig.seller} • {gig.category} • Submitted {gig.submitted}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" icon={<Eye size={16} />}>Review</Button>
                    <Button variant="primary" size="sm" icon={<Check size={16} />}>Approve</Button>
                    <Button variant="secondary" size="sm" icon={<X size={16} />}>Reject</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// ============================================
// MAIN APP WITH PAGE NAVIGATION
// ============================================
export default function App() {
  const [currentPage, setCurrentPage] = useState('cover');

  const renderPage = () => {
    switch (currentPage) {
      case 'cover': return <CoverPage />;
      case 'login': return <LoginPage />;
      case 'marketplace': return <MarketplacePage />;
      case 'gig': return <GigDetailPage />;
      case 'account': return <AccountPage />;
      case 'admin': return <AdminPage />;
      default: return <CoverPage />;
    }
  };

  return (
    <div className="relative">
      {/* Page Navigation */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2 px-3 py-2 rounded-full shadow-2xl" style={{ backgroundColor: colors.black }}>
        {pages.map(page => (
          <button
            key={page.id}
            onClick={() => setCurrentPage(page.id)}
            className="px-4 py-2 rounded-full text-sm font-medium transition-all"
            style={{
              backgroundColor: currentPage === page.id ? colors.primary : 'transparent',
              color: colors.white
            }}
          >
            {page.label}
          </button>
        ))}
      </div>

      {/* Current Page */}
      {renderPage()}
    </div>
  );
}
