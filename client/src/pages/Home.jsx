import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  Search,
  ArrowRight,
  QrCode,
  CreditCard,
  ShieldCheck,
  Zap,
  Calendar,
  MapPin,
  Users,
  TrendingUp,
  Plus,
  Minus,
  Ticket,
  Sparkles,
} from 'lucide-react';
import api, { formatCurrency, formatDate, getImageUrl } from '../utils/api';
import EventCard from '../components/EventCard';
import {
  AnimatedCounter,
  ScrollKineticBand,
  ScrollReveal,
} from '../components/ScrollReveal';

const CATEGORIES = [
  { name: 'Tech & AI', desc: 'Flagship engineering summits & AI builders', num: '01', tint: 'text-[#d9582b]' },
  { name: 'Music & Arts', desc: 'Open-air amphitheatres & live spatial sound', num: '02', tint: 'text-[#7450d0]' },
  { name: 'Business', desc: 'Founder conclaves, SaaS & product craft', num: '03', tint: 'text-[#a8670c]' },
  { name: 'Workshops', desc: 'Hands-on cohorts & creative coding labs', num: '04', tint: 'text-[#2f62dc]' },
  { name: 'Gaming', desc: 'Arena esports & immersive VR tournaments', num: '05', tint: 'text-[#16895a]' },
  { name: 'Cultural', desc: 'Heritage lantern nights & acoustic fusion', num: '06', tint: 'text-[#cf3f3a]' },
];

const STORY_STAGES = [
  {
    step: '01',
    title: 'Discover Curated Worlds',
    desc: 'Browse city-by-city festivals, summits, and workshops with transparent seat availability and wishlist saving.',
    icon: Zap,
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    badge: 'Live Discovery',
  },
  {
    step: '02',
    title: 'Atomic Tier Reservations',
    desc: 'Select Explorer, Pro, or Executive VIP passes with atomic MongoDB seat locking and Razorpay checkout.',
    icon: CreditCard,
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    badge: 'Zero Overbooking',
  },
  {
    step: '03',
    title: 'QR & PDF Boarding Pass',
    desc: 'Receive a scannable QR code e-ticket and downloadable PDF pass the moment checkout finishes.',
    icon: QrCode,
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    badge: 'Instant Wallet',
  },
  {
    step: '04',
    title: 'Live Camera Gate Check-In',
    desc: 'Organizers scan attendee QR tickets via webcam and monitor live sales & category analytics.',
    icon: ShieldCheck,
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
    badge: 'Studio & Admin',
  },
];

const FAQS = [
  {
    q: 'How do I receive my ticket after booking?',
    a: 'Your encrypted QR e-ticket and downloadable PDF boarding pass appear immediately after checkout and stay saved in your My Tickets wallet.',
  },
  {
    q: 'Does EventSphere support Razorpay & free passes?',
    a: 'Yes! Paid passes use Razorpay checkout (or instant test mode), while free community passes confirm in one click with zero payment needed.',
  },
  {
    q: 'Can organizers scan tickets at the venue gate?',
    a: 'Yes. Inside Organizer Studio, click "Scan via Camera" to scan attendee QR passes with a laptop or mobile camera, or enter the booking code.',
  },
  {
    q: 'Can I cancel a booking and get seats restored?',
    a: 'Unchecked-in confirmed tickets can be cancelled anytime from My Tickets, automatically restoring tier inventory.',
  },
];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const navigate = useNavigate();

  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Pure physical scroll transforms (never hiding opacity!)
  const heroLeftY = useTransform(heroProgress, [0, 1], [0, 22]);
  const posterY = useTransform(heroProgress, [0, 1], [0, -22]);
  const posterRotate = useTransform(heroProgress, [0, 1], [1.2, -1.2]);

  useEffect(() => {
    api
      .get('/events?sort=newest')
      .then(({ data }) => setEvents(data.events || []))
      .catch(() => {});
  }, []);

  const slides = events.length > 0 ? events.slice(0, 5) : [];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const currentSlide = slides[activeSlide] || null;

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/events${searchTerm.trim() ? `?search=${encodeURIComponent(searchTerm.trim())}` : ''}`);
  };

  return (
    <div className="overflow-x-clip text-[#171411]">
      {/* 1. GLASSY v42 SMOKED-ESPRESSO HERO ZONE */}
      <section ref={heroRef} className="relative pt-6 pb-10 sm:pt-10 sm:pb-14 px-4 sm:px-7">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Hero Copy + White CTA + Search Pill + Glass Glance */}
          <motion.div style={{ y: heroLeftY }} className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-dark-pill text-[11px] font-semibold uppercase tracking-[0.18em] text-white/90">
              <span className="w-2 h-2 rounded-full bg-[#f07446] shadow-[0_0_8px_#f07446]" />
              2026 Season · Curated Live Events
            </div>

            <h1 className="font-semibold text-4xl sm:text-6xl lg:text-[66px] leading-[1.03] tracking-[-0.045em] text-white drop-shadow-[0_2px_24px_rgba(20,12,6,0.35)]">
              Shine. Book.{' '}
              <span className="block text-[#ff9f78] mt-1">Experience Live.</span>
            </h1>

            <p className="text-sm sm:text-base text-white/75 max-w-xl leading-relaxed">
              Flagship summits, nocturnal music festivals, and hands-on workshops — powered by instant QR boarding
              passes, Razorpay checkout, and live camera gate check-in.
            </p>

            {/* Primary Search Pill (Dark Frosted Glass + White Pill Action) */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl sm:rounded-full glass-dark-pill max-w-xl"
            >
              <div className="flex-1 flex items-center gap-3 px-3 sm:px-4">
                <Search className="w-4 h-4 text-[#ff9f78] shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Bengaluru, Mumbai, AI summits, music..."
                  className="w-full bg-transparent text-sm text-white placeholder:text-white/55 focus:outline-none py-2"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl sm:rounded-full bg-white hover:bg-[#ffe2d4] text-[#171411] font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer shrink-0 shadow-md"
              >
                Explore
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Glance Bar (CodexRUI Glassy v42 .glance Strip) */}
            <div className="inline-flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-5 px-5 py-3 rounded-2xl sm:rounded-full glass-dark-pill text-xs text-white/85">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#f07446]" />
                <span><strong className="text-white">2s</strong> QR Gate Check-In</span>
              </span>
              <span className="hidden sm:block w-px h-4 bg-white/20" />
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#d4a55b]" />
                <span><strong className="text-white">Instant</strong> PDF Pass</span>
              </span>
              <span className="hidden sm:block w-px h-4 bg-white/20" />
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#ffe2d4]" />
                <span>Razorpay Checkout</span>
              </span>
            </div>
          </motion.div>

          {/* Right: 3D Stacked Translucent Deck + Auto-Switching Featured Card */}
          <motion.div style={{ y: posterY, rotate: posterRotate }} className="lg:col-span-5 relative pt-4">
            {/* Layered Back Deck Cards (Matching .stack-layer l3 & l2) */}
            <div className="hidden sm:block absolute -top-2 left-8 right-8 h-16 rounded-t-[30px] bg-[#1a130e]/55 border border-white/25 backdrop-blur-md pointer-events-none" />
            <div className="hidden sm:block absolute top-1 left-4 right-4 h-16 rounded-t-[30px] bg-[#1a130e]/65 border border-white/30 backdrop-blur-md pointer-events-none" />

            {currentSlide ? (
              <div className="relative p-4 sm:p-5 rounded-[30px] bg-gradient-to-b from-[#1e1610]/85 via-[#1a130e]/82 to-[#140e0a]/90 border border-white/35 backdrop-blur-2xl shadow-[0_32px_70px_-24px_rgba(20,12,6,0.75)]">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85 mb-3 px-1">
                  <span className="inline-flex items-center gap-1.5 text-[#ff9f78]">
                    <span className="w-2 h-2 rounded-full bg-[#f07446]" />
                    Spotlight Event
                  </span>
                  <span className="text-white/70">2026 Season</span>
                </div>

                {/* Auto-switching Image Frame */}
                <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden bg-[#171411]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentSlide._id}
                      src={getImageUrl(currentSlide.bannerImage)}
                      alt={currentSlide.title}
                      initial={{ opacity: 0.35, scale: 1.07 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.35, scale: 0.98 }}
                      transition={{ duration: 0.55, ease: [0.165, 0.84, 0.44, 1] }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/85 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md text-[#171411] text-[11px] font-semibold">
                    {currentSlide.category}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s._id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className="h-1 flex-1 rounded-full bg-white/35 overflow-hidden cursor-pointer"
                        aria-label={`Show ${s.title}`}
                      >
                        {idx === activeSlide && (
                          <motion.div
                            key={`bar-${activeSlide}`}
                            initial={{ width: '0%' }}
                            animate={{ width: '100%' }}
                            transition={{ duration: 4.5, ease: 'linear' }}
                            className="h-full bg-[#f07446]"
                          />
                        )}
                        {idx < activeSlide && <div className="h-full w-full bg-white/90" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Caption & Action */}
                <div className="pt-4 px-1 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs font-medium text-[#ff9f78] block">
                      {currentSlide.city} · {formatDate(currentSlide.startDate)}
                    </span>
                    <h3 className="font-semibold text-base sm:text-lg text-white tracking-[-0.02em] line-clamp-2">
                      {currentSlide.title}
                    </h3>
                    <p className="text-xs text-white/70 flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#f07446] shrink-0" />
                      {currentSlide.venue}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-3 shrink-0">
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] uppercase tracking-wider text-white/60 block font-semibold">
                        From
                      </span>
                      <span className="font-semibold text-xl text-white tabular-nums">
                        {formatCurrency(currentSlide.minPrice)}
                      </span>
                    </div>
                    <Link
                      to={`/events/${currentSlide._id}`}
                      className="px-5 py-2.5 rounded-full bg-white hover:bg-[#ffe2d4] text-[#171411] font-semibold text-xs transition-all hover:scale-105 shadow-md"
                    >
                      Reserve
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-88 rounded-[30px] glass-dark-pill animate-pulse" />
            )}
          </motion.div>
        </div>
      </section>

      {/* 2. SIGNATURE GLASSY v42 KPI METRICS ROW */}
      <section className="px-4 sm:px-7 pb-10">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {[
            {
              label: 'Curated Experiences',
              value: Math.max(events.length, 6),
              suffix: '+',
              trend: '+18.4% active season',
              icon: Calendar,
            },
            {
              label: 'Tickets Reserved',
              value: 1240,
              suffix: '+',
              trend: '+12.5% from last month',
              icon: Users,
            },
            {
              label: 'Gate Scan Speed',
              value: 2,
              suffix: ' sec',
              trend: 'Instant QR verification',
              icon: Zap,
            },
            {
              label: 'Organizer Rating',
              value: 99,
              suffix: '%',
              trend: 'Verified live hosts',
              icon: TrendingUp,
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="group glass-card rounded-[24px] p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-white/95 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs sm:text-sm font-medium text-[#2f2a25]">{item.label}</p>
                  <div className="w-9 h-9 rounded-full bg-white/75 border border-[#281e14]/10 group-hover:bg-[#d9582b] group-hover:text-white group-hover:-rotate-12 text-[#d9582b] flex items-center justify-center shrink-0 transition-all">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-2xl sm:text-3xl tracking-[-0.035em] text-[#171411] tabular-nums">
                    <AnimatedCounter target={item.value} suffix={item.suffix} />
                  </p>
                  <p className="text-[11px] font-medium text-[#16895a] mt-1">{item.trend}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <ScrollKineticBand text="CURATED EVENTS • LIQUID QR PASSES • LIVE GATE CHECK-IN •" dark={false} />

      {/* 3. CATEGORIES GRID (FROSTED SUB-TILES) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-7 pt-14 sm:pt-16">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d9582b]">Explore Worlds</p>
              <h2 className="font-semibold text-2xl sm:text-4xl tracking-[-0.03em] text-[#171411] mt-1">
                Browse by Category
              </h2>
            </div>
            <Link
              to="/events"
              className="self-start sm:self-auto w-fit shrink-0 text-xs sm:text-sm font-semibold text-[#171411] hover:text-[#d9582b] inline-flex items-center gap-1.5 glass-card px-4 py-2 rounded-full transition-colors"
            >
              View full lineup <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/events?category=${encodeURIComponent(cat.name)}`}
              className="group p-5 sm:p-6 rounded-[24px] glass-card hover:bg-[#171411]/90 hover:border-white/30 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className={`font-semibold text-xl tabular-nums ${cat.tint} group-hover:text-[#ff9f78]`}>
                  {cat.num}
                </span>
                <span className="w-9 h-9 rounded-full bg-white/75 group-hover:bg-white/15 flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4 text-[#2f2a25] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </span>
              </div>
              <div className="pt-4">
                <h3 className="font-semibold text-lg tracking-[-0.02em] text-[#171411] group-hover:text-white">
                  {cat.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#5d554d] group-hover:text-white/70 mt-1">{cat.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. UPCOMING SIGNATURE EVENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-7 pt-16">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a8670c]">Trending Lineup</p>
              <h2 className="font-semibold text-2xl sm:text-4xl tracking-[-0.03em] text-[#171411] mt-1">
                Upcoming Signature Events
              </h2>
            </div>
            <Link
              to="/events"
              className="self-start sm:self-auto w-fit shrink-0 px-5 py-2.5 rounded-full bg-[#171411] hover:bg-[#d9582b] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-colors shadow-sm"
            >
              Browse All Events <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.slice(0, 9).map((event, idx) => (
            <EventCard key={event._id} event={event} index={idx} />
          ))}
        </div>
      </section>

      {/* 5. DIGITAL PASS & 3D POLAROID FAN DARK GLASS STAGE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-7 pt-16">
        <div className="relative rounded-[32px] bg-[#1a130e]/82 backdrop-blur-2xl border border-white/25 p-6 sm:p-10 lg:p-12 text-white overflow-hidden shadow-[0_32px_70px_-30px_rgba(20,12,6,0.75)]">
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#f07446]/20 blur-3xl" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-dark-pill text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ff9f78]">
                <Sparkles className="w-3.5 h-3.5" /> Digital Ticketing Craft
              </span>
              <h2 className="font-semibold text-3xl sm:text-5xl tracking-[-0.035em] leading-tight">
                Your Liquid Pass,{' '}
                <span className="block text-[#ff9f78]">Always Ready.</span>
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-lg">
                Every reservation issues a verifiable QR boarding pass and printable PDF ticket — ready in your wallet
                and scannable in seconds at the venue doors.
              </p>

              {/* Interactive Tilted Glass Pass */}
              <motion.div
                whileHover={{ rotate: 0, scale: 1.03 }}
                transition={{ duration: 0.35, ease: [0.165, 0.84, 0.44, 1] }}
                className="max-w-md sm:rotate-2 rounded-2xl p-1.5 liquid-bubble shadow-[0_24px_60px_-15px_rgba(217,88,43,0.45)]"
              >
                <div className="rounded-xl border border-white/40 bg-[#1c120b]/55 backdrop-blur-md p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#ffe2d4]">
                      ADMIT ONE · VIP PASS
                    </span>
                    <h4 className="font-semibold text-xl tracking-[-0.02em] text-white">EVENTSPHERE 2026</h4>
                    <p className="text-xs text-white/80 font-medium">QR Verified • Instant PDF Pass</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-white text-[#b23e16] flex items-center justify-center shrink-0 shadow-md">
                    <Ticket className="w-5 h-5" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Interactive Spreading Polaroid Fan */}
            <div className="lg:col-span-6 flex items-center justify-center py-6">
              <div className="group/fan relative w-64 sm:w-80 h-72 sm:h-80 cursor-pointer">
                {[
                  {
                    img: slides[0]?.bannerImage,
                    cap: slides[0]?.city || 'Bengaluru',
                    rest: '-rotate-8 -translate-x-5 sm:-translate-x-8',
                    hover: 'group-hover/fan:-rotate-16 group-hover/fan:-translate-x-20',
                  },
                  {
                    img: slides[2]?.bannerImage || slides[0]?.bannerImage,
                    cap: slides[2]?.city || 'Ahmedabad',
                    rest: 'rotate-8 translate-x-5 sm:translate-x-8',
                    hover: 'group-hover/fan:rotate-16 group-hover/fan:translate-x-20',
                  },
                  {
                    img: slides[1]?.bannerImage || slides[0]?.bannerImage,
                    cap: slides[1]?.city || 'Mumbai',
                    rest: '-rotate-1 translate-y-2',
                    hover: 'group-hover/fan:rotate-0 group-hover/fan:-translate-y-4 group-hover/fan:scale-105',
                  },
                ].map((card, i) => (
                  <div
                    key={i}
                    className={`absolute inset-0 rounded-2xl bg-white/90 backdrop-blur-md p-3 pb-10 border border-white shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.165,0.84,0.44,1)] ${card.rest} ${card.hover}`}
                  >
                    <div className="w-full h-full rounded-xl overflow-hidden bg-[#171411]">
                      {card.img ? (
                        <img src={getImageUrl(card.img)} alt={card.cap} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-[#2f2a25]" />
                      )}
                    </div>
                    <p className="font-semibold text-base text-[#171411] text-center pt-2">{card.cap}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SCROLL-SYNCED INTERACTIVE WALKTHROUGH */}
      <section className="max-w-7xl mx-auto px-4 sm:px-7 pt-16">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d9582b]">How It Works</p>
          <h2 className="font-semibold text-2xl sm:text-4xl tracking-[-0.03em] text-[#171411] mt-1">
            Four Stages, Zero Friction.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-3.5">
            {STORY_STAGES.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeStage === idx;
              return (
                <motion.div
                  key={item.step}
                  onViewportEnter={() => setActiveStage(idx)}
                  viewport={{ amount: 0.55 }}
                  onClick={() => setActiveStage(idx)}
                  className={`cursor-pointer rounded-[24px] p-5 border transition-all duration-300 ${
                    isActive
                      ? 'bg-[#171411]/90 text-white border-white/30 shadow-xl backdrop-blur-xl'
                      : 'glass-card text-[#171411] hover:border-white/95'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isActive ? 'liquid-bubble text-white' : 'bg-white/80 text-[#d9582b] border border-[#281e14]/10'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-widest ${
                          isActive ? 'text-[#ff9f78]' : 'text-[#d9582b]'
                        }`}
                      >
                        Stage {item.step}
                      </span>
                      <h3 className="font-semibold text-lg tracking-[-0.02em]">{item.title}</h3>
                      <p className={`text-xs sm:text-sm leading-relaxed ${isActive ? 'text-white/75' : 'text-[#5d554d]'}`}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="rounded-[28px] glass-card p-3 sm:p-4">
              <div className="relative h-72 sm:h-[380px] rounded-[20px] overflow-hidden bg-[#171411]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={STORY_STAGES[activeStage].step}
                    src={STORY_STAGES[activeStage].image}
                    alt={STORY_STAGES[activeStage].title}
                    initial={{ opacity: 0.4, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.4, scale: 0.98 }}
                    transition={{ duration: 0.5, ease: [0.165, 0.84, 0.44, 1] }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/90 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold liquid-bubble text-white mb-2">
                      {STORY_STAGES[activeStage].badge}
                    </span>
                    <h4 className="font-semibold text-xl sm:text-2xl tracking-[-0.02em]">
                      {STORY_STAGES[activeStage].title}
                    </h4>
                  </div>
                  <span className="font-semibold text-3xl text-[#ff9f78]/70 tabular-nums">
                    {STORY_STAGES[activeStage].step}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. GLASSY FAQ CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-7 pt-16">
        <div className="rounded-[28px] glass-card p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d9582b]">Practical Info</p>
            <h2 className="font-semibold text-3xl sm:text-4xl tracking-[-0.03em] text-[#171411] leading-tight">
              Good to know.
            </h2>
            <p className="text-sm text-[#5d554d] leading-relaxed">
              Everything you need to know about reservations, Razorpay checkouts, QR tickets, and venue gate entry.
            </p>
            <div className="pt-2">
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171411] hover:bg-[#d9582b] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm"
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-2.5">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="glass-subrow rounded-2xl px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-semibold text-base sm:text-lg text-[#171411]">{item.q}</span>
                    <span className="w-8 h-8 rounded-full bg-white/80 border border-[#281e14]/12 flex items-center justify-center shrink-0 text-[#171411]">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0.4 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="pt-2.5 text-sm text-[#5d554d] leading-relaxed">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
