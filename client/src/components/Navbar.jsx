import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Ticket,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Compass,
  UserCircle2,
  Sparkles,
  Heart,
  KeyRound,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapperRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuWrapperRef.current && !menuWrapperRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  const wishlistCount = user?.wishlist?.length || 0;

  const navLinks = [
    { to: '/', label: 'Home', icon: Sparkles },
    { to: '/events', label: 'Explore', icon: Compass },
  ];

  if (user) {
    navLinks.push({ to: '/my-tickets', label: 'My Tickets', icon: Ticket });
    navLinks.push({
      to: '/my-tickets?tab=wishlist',
      label: 'Wishlist',
      icon: Heart,
      badge: wishlistCount,
    });
  }
  if (user?.role === 'organizer' || user?.role === 'admin') {
    navLinks.push({ to: '/organizer', label: 'Studio', icon: LayoutDashboard });
  }
  if (user?.role === 'admin') {
    navLinks.push({ to: '/admin', label: 'Admin', icon: ShieldCheck });
  }

  const isLinkActive = (to) => {
    if (to === '/my-tickets?tab=wishlist') {
      return location.pathname === '/my-tickets' && location.search.includes('tab=wishlist');
    }
    if (to === '/my-tickets') {
      return location.pathname === '/my-tickets' && !location.search.includes('tab=wishlist');
    }
    return location.pathname === to;
  };

  const initials = (user?.name || 'ES')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4 pb-2 pointer-events-none">
      <div
        className={`pointer-events-auto grid grid-cols-2 lg:grid-cols-[1fr_auto_1fr] items-center gap-3 transition-all duration-300 ${
          scrolled
            ? 'px-3.5 sm:px-5 py-2.5 rounded-full bg-[#1a130e]/92 backdrop-blur-2xl border border-white/22 shadow-[0_18px_40px_-14px_rgba(15,10,6,0.82)]'
            : 'px-1 sm:px-2 py-1'
        }`}
      >
        {/* Left: Luminous Glass Peak Brand */}
        <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group justify-self-start">
          <motion.div
            whileHover={{ scale: 1.07, rotate: 4 }}
            transition={{ duration: 0.25 }}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full glass-dark-pill flex items-center justify-center shadow-sm relative"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 18L12 5l8 13" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="12" cy="14" r="2.2" fill="#f07446" stroke="none" />
            </svg>
          </motion.div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-base sm:text-lg tracking-[-0.03em] text-white">EventSphere</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#f07446] shadow-[0_0_8px_#f07446]" />
            </div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/60 -mt-0.5 font-medium hidden sm:block">
              Curated Live Stage
            </p>
          </div>
        </Link>

        {/* Center: Floating Glass Pill Nav with Glossy Liquid Copper Active Bubble */}
        <nav className="hidden lg:flex items-center gap-1 glass-dark-pill px-1.5 py-1.5 rounded-full">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isLinkActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative px-4 py-2 rounded-full text-[13px] font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap focus:outline-none ${
                  active ? 'text-white font-semibold' : 'text-white/75 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full liquid-bubble"
                  />
                )}
                <Icon className={`w-3.5 h-3.5 relative z-10 ${active ? 'text-white' : 'text-white/70'}`} />
                <span className="relative z-10">{link.label}</span>
                {typeof link.badge === 'number' && link.badge > 0 && (
                  <span
                    className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                      active
                        ? 'bg-white/25 text-white'
                        : 'bg-[#f07446]/25 text-[#ff9f78] border border-[#f07446]/35'
                    }`}
                  >
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Account / Menu Trigger with Desktop Hover & Mobile Safe Click */}
        <div
          ref={menuWrapperRef}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse' && user) setMenuOpen(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') setMenuOpen(false);
          }}
          className="relative flex items-center gap-2 justify-self-end"
        >
          {user ? (
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="glass-dark-pill hover:bg-white/20 pl-1.5 pr-2.5 sm:pr-3.5 py-1 rounded-full flex items-center gap-2 transition-all cursor-pointer"
              aria-expanded={menuOpen}
              aria-label="Account menu"
            >
              <span className="relative w-8 h-8 rounded-full bg-gradient-to-br from-[#f07446] to-[#d9582b] text-white font-bold text-xs flex items-center justify-center ring-2 ring-white/45 shrink-0">
                {initials}
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#ff9f78] ring-2 ring-[#1e1610]" />
              </span>
              <div className="leading-tight hidden sm:block text-left">
                <p className="text-xs font-semibold text-white">{user.name}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#ff9f78] font-semibold">{user.role}</p>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-white/75 transition-transform duration-200 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          ) : (
            <>
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  to="/auth"
                  className="px-4 py-2 rounded-full glass-dark-pill text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth?mode=register"
                  className="px-5 py-2 rounded-full text-xs font-semibold bg-white text-[#171411] hover:bg-[#ffe2d4] transition-all hover:scale-[1.03] shadow-lg"
                >
                  Get Tickets
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="lg:hidden w-9 h-9 rounded-full glass-dark-pill flex items-center justify-center text-white cursor-pointer"
                aria-expanded={menuOpen}
                aria-label="Toggle Menu"
              >
                {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </>
          )}

          {/* Anchored Smoked Dark-Glass Popover (pt-2.5 bridges hover gap cleanly, zero page blur!) */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.16, ease: [0.165, 0.84, 0.44, 1] }}
                className="absolute right-0 top-full pt-2.5 z-50 origin-top-right"
              >
                <div className="w-64 sm:w-72 rounded-[24px] bg-[#221a14]/94 backdrop-blur-2xl border border-white/18 shadow-[0_24px_60px_-12px_rgba(12,8,4,0.78)] p-2.5 text-white">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 px-2.5 py-2.5">
                      <span className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#f07446] to-[#d9582b] text-white font-bold text-sm flex items-center justify-center ring-2 ring-white/40 shrink-0">
                        {initials}
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#ff9f78] ring-2 ring-[#221a14]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                        <p className="text-xs text-white/60 truncate">{user.email}</p>
                      </div>
                    </div>

                    <div className="h-px bg-white/10 my-1.5" />

                    <div className="space-y-0.5">
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-white/90 hover:bg-white/10 transition-colors"
                      >
                        <UserCircle2 className="w-4 h-4 text-[#ff9f78]" />
                        My profile
                      </Link>
                      <Link
                        to="/my-tickets"
                        className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-white/90 hover:bg-white/10 transition-colors"
                      >
                        <Ticket className="w-4 h-4 text-white/70" />
                        My Tickets
                      </Link>
                      <Link
                        to="/my-tickets?tab=wishlist"
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium text-white/90 hover:bg-white/10 transition-colors"
                      >
                        <span className="flex items-center gap-3">
                          <Heart className="w-4 h-4 text-white/70" />
                          Wishlist
                        </span>
                        {wishlistCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#f07446]/20 text-[#ff9f78]">
                            {wishlistCount}
                          </span>
                        )}
                      </Link>
                      <Link
                        to="/profile#security"
                        className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-white/90 hover:bg-white/10 transition-colors"
                      >
                        <KeyRound className="w-4 h-4 text-white/70" />
                        Reset password
                      </Link>
                      {(user.role === 'organizer' || user.role === 'admin') && (
                        <Link
                          to="/organizer"
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-white/90 hover:bg-white/10 transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#ff9f78]" />
                          Organizer Studio
                        </Link>
                      )}
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-white/90 hover:bg-white/10 transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#d4a55b]" />
                          Admin Console
                        </Link>
                      )}
                    </div>

                    <div className="h-px bg-white/10 my-1.5" />

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold text-[#ff7b74] hover:bg-[#cf3f3a]/15 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Log out
                    </button>
                  </>
                ) : (
                  <div className="space-y-1">
                    <Link
                      to="/"
                      className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-white/90 hover:bg-white/10 transition-colors"
                    >
                      <Sparkles className="w-4 h-4 text-[#ff9f78]" />
                      Home
                    </Link>
                    <Link
                      to="/events"
                      className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-white/90 hover:bg-white/10 transition-colors"
                    >
                      <Compass className="w-4 h-4 text-white/75" />
                      Explore Events
                    </Link>
                    <div className="h-px bg-white/10 my-1.5" />
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Link
                        to="/auth"
                        className="text-center py-2 rounded-full bg-white/12 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/auth?mode=register"
                        className="text-center py-2 rounded-full bg-white hover:bg-[#ffe2d4] text-xs font-semibold text-[#171411] transition-colors"
                      >
                        Get Tickets
                      </Link>
                    </div>
                  </div>
                )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

export function MobileDock() {
  const { user } = useAuth();
  const location = useLocation();

  const navLinks = [
    { to: '/', label: 'Home', icon: Sparkles },
    { to: '/events', label: 'Explore', icon: Compass },
  ];

  if (user) {
    navLinks.push({ to: '/my-tickets', label: 'Tickets', icon: Ticket });
    navLinks.push({ to: '/my-tickets?tab=wishlist', label: 'Wishlist', icon: Heart });
  }
  if (user?.role === 'organizer' || user?.role === 'admin') {
    navLinks.push({ to: '/organizer', label: 'Studio', icon: LayoutDashboard });
  }
  if (user?.role === 'admin') {
    navLinks.push({ to: '/admin', label: 'Admin', icon: ShieldCheck });
  }

  const isLinkActive = (to) => {
    if (to === '/my-tickets?tab=wishlist') {
      return location.pathname === '/my-tickets' && location.search.includes('tab=wishlist');
    }
    if (to === '/my-tickets') {
      return location.pathname === '/my-tickets' && !location.search.includes('tab=wishlist');
    }
    return location.pathname === to;
  };

  return (
    <nav className="lg:hidden fixed bottom-3 left-3 right-3 z-40 flex items-center justify-around p-1.5 rounded-full bg-[#1f1711]/90 backdrop-blur-2xl border border-white/28 shadow-[0_20px_50px_-10px_rgba(15,10,6,0.85)]">
      {navLinks.slice(0, 5).map((link) => {
        const Icon = link.icon;
        const active = isLinkActive(link.to);
        return (
          <Link
            key={link.to}
            to={link.to}
            className={`relative flex-1 flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-full text-[10px] font-medium transition-colors ${
              active ? 'text-white font-semibold' : 'text-white/75'
            }`}
          >
            {active && <span className="absolute inset-0.5 rounded-full liquid-bubble" />}
            <Icon className="w-4 h-4 relative z-10" />
            <span className="relative z-10 truncate max-w-[60px]">{link.label}</span>
          </Link>
        );
      })}
      {!user && (
        <Link
          to="/auth"
          className={`relative flex-1 flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-full text-[10px] font-medium transition-colors ${
            location.pathname === '/auth' ? 'text-white font-semibold' : 'text-white/75'
          }`}
        >
          {location.pathname === '/auth' && <span className="absolute inset-0.5 rounded-full liquid-bubble" />}
          <UserCircle2 className="w-4 h-4 relative z-10" />
          <span className="relative z-10">Sign In</span>
        </Link>
      )}
    </nav>
  );
}
