import { useEffect, useState } from 'react';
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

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
    navLinks.push({ to: '/organizer', label: 'Organizer Studio', icon: LayoutDashboard });
  }
  if (user?.role === 'admin') {
    navLinks.push({ to: '/admin', label: 'Admin Console', icon: ShieldCheck });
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
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'py-2.5 bg-[#f6f4f2]/90 backdrop-blur-xl border-b border-[#232323]/10 shadow-sm'
          : 'py-4 bg-[#f6f4f2]/75 backdrop-blur-md'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand Crest */}
        <Link to="/" className="flex items-center gap-3 group">
          <motion.div
            whileHover={{ scale: 1.08, rotate: 6 }}
            transition={{ duration: 0.25 }}
            className="w-10 h-10 rounded-full bg-[#232323] text-[#f6f4f2] flex items-center justify-center font-editorial-sc font-bold text-sm tracking-tight shadow-sm"
          >
            ES
          </motion.div>
          <div>
            <span className="font-editorial-sc font-bold text-lg tracking-tight text-[#232323]">
              Event<span className="text-[#da352b]">Sphere</span>
            </span>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#232323]/60 -mt-1 font-medium">
              Curated Live Experiences
            </p>
          </div>
        </Link>

        {/* Desktop Pill Nav */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/90 border border-[#232323]/12 px-2 py-1.5 rounded-full shadow-sm">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isLinkActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  active ? 'text-[#f6f4f2]' : 'text-[#232323]/75 hover:text-[#232323]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#232323]"
                  />
                )}
                <Icon className={`w-3.5 h-3.5 relative z-10 ${active ? 'text-[#f2d9a1]' : 'text-[#da352b]'}`} />
                <span className="relative z-10">{link.label}</span>
                {typeof link.badge === 'number' && link.badge > 0 && (
                  <span
                    className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      active ? 'bg-[#da352b] text-white' : 'bg-[#f4e9d2] text-[#232323]'
                    }`}
                  >
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Auth Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="bg-white border border-[#232323]/15 hover:border-[#da352b]/50 px-3.5 py-1.5 rounded-full flex items-center gap-2.5 transition-colors shadow-xs"
                title="Profile & Security"
              >
                <UserCircle2 className="w-5 h-5 text-[#da352b]" />
                <div className="leading-tight">
                  <p className="text-xs font-bold text-[#232323]">{user.name}</p>
                  <p className="text-[10px] uppercase tracking-wider text-[#8a6220] font-semibold">{user.role}</p>
                </div>
              </Link>
              <Link
                to="/profile#security"
                className="p-2.5 rounded-full bg-[#f4e9d2] border border-[#232323]/15 hover:bg-[#da352b] hover:text-white text-[#232323] transition-colors"
                title="Change / Reset Password"
                aria-label="Reset Password"
              >
                <KeyRound className="w-4 h-4" />
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="p-2.5 rounded-full bg-[#232323] hover:bg-[#da352b] text-[#f6f4f2] transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/auth"
                className="px-4 py-2 rounded-full text-xs font-bold text-[#232323] hover:text-[#da352b] transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/auth?mode=register"
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#da352b] hover:bg-[#232323] text-white transition-all hover:scale-105 shadow-sm"
              >
                Get Tickets
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2.5 rounded-full bg-[#232323] text-[#f6f4f2]"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="lg:hidden mx-4 mt-2 p-4 rounded-2xl bg-[#f6f4f2] border border-[#232323]/15 space-y-2 shadow-xl"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#232323] hover:bg-[#232323]/5"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-[#da352b]" />
                    {link.label}
                  </span>
                  {typeof link.badge === 'number' && link.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#f4e9d2] text-[#232323]">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
            {user && (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#232323] hover:bg-[#232323]/5"
                >
                  <UserCircle2 className="w-4 h-4 text-[#8a6220]" />
                  My Profile
                </Link>
                <Link
                  to="/profile#security"
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#232323] hover:bg-[#232323]/5"
                >
                  <KeyRound className="w-4 h-4 text-[#da352b]" />
                  Change / Reset Password
                </Link>
              </>
            )}
            <div className="pt-2 border-t border-[#232323]/10">
              {user ? (
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#da352b] text-white text-sm font-bold"
                >
                  <LogOut className="w-4 h-4" />
                  Logout ({user.name})
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="block w-full text-center px-4 py-2.5 rounded-full bg-[#232323] text-[#f6f4f2] font-bold text-sm"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
