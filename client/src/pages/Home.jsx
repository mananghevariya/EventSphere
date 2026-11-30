import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  Search,
  ArrowRight,
  QrCode,
  FileText,
  CreditCard,
  ShieldCheck,
  Zap,
  Calendar,
  MapPin,
  Users,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Ticket,
} from 'lucide-react';
import api, { formatCurrency, formatDate, getImageUrl } from '../utils/api';
import EventCard from '../components/EventCard';
import {
  AnimatedCounter,
  MosaicSeam,
  ScrollKineticBand,
  ScrollReveal,
} from '../components/ScrollReveal';

const CATEGORIES = [
  { name: 'Tech & AI', desc: 'Flagship engineering summits & AI builders', num: '01' },
  { name: 'Music & Arts', desc: 'Open-air amphitheatres & live spatial sound', num: '02' },
  { name: 'Business', desc: 'Founder conclaves, SaaS & product craft', num: '03' },
  { name: 'Workshops', desc: 'Hands-on cohorts & creative coding labs', num: '04' },
  { name: 'Gaming', desc: 'Arena esports & immersive VR tournaments', num: '05' },
  { name: 'Cultural', desc: 'Heritage lantern nights & acoustic fusion', num: '06' },
];

const STORY_STAGES = [
  {
    step: '01',
    title: 'Discover Curated Worlds',
    desc: 'Browse city-by-city festivals, summits, and workshops with transparent seat availability and wishlist saving.',
    icon: Zap,
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    badge: 'Editorial Discovery',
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
    title: 'Gold QR & PDF Boarding Pass',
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
  const heroLeftY = useTransform(heroProgress, [0, 1], [0, 24]);
  const posterY = useTransform(heroProgress, [0, 1], [0, -24]);
  const posterRotate = useTransform(heroProgress, [0, 1], [1.5, -1.5]);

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
    <div className="bg-[#f6f4f2] text-[#232323] overflow-x-clip">
      {/* 1. KATEGORA × LE BORREL DAYLIGHT EDITORIAL HERO */}
      <section ref={heroRef} className="relative pt-24 pb-14 sm:pt-32 sm:pb-20 bg-[#f6f4f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Headline */}
          <motion.div style={{ y: heroLeftY }} className="lg:col-span-6 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-[#232323]/15 text-[11px] font-bold uppercase tracking-[0.2em] text-[#232323]">
              <span className="w-2 h-2 rounded-full bg-[#da352b]" />
              2026 Season · Curated Live Events
            </div>

            <h1 className="font-sans font-bold text-4xl sm:text-6xl lg:text-[68px] leading-[1.04] tracking-tight text-[#232323]">
              Shine. Book.{' '}
              <span className="block font-editorial italic font-semibold text-[#da352b] mt-1">
                Experience Live.
              </span>
            </h1>

            <p className="text-sm sm:text-lg text-[#232323]/75 max-w-xl leading-relaxed">
              An editorial platform for flagship summits, nocturnal music festivals, and hands-on workshops — crafted
              with instant QR boarding passes and live camera gate check-in.
            </p>

            {/* Search Pill */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl sm:rounded-full bg-white border border-[#232323]/15 max-w-xl shadow-[0_18px_40px_-20px_rgba(35,35,35,0.28)]"
            >
              <div className="flex-1 flex items-center gap-3 px-3 sm:px-4">
                <Search className="w-4 h-4 text-[#da352b] shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Bengaluru, Mumbai, AI summits, music..."
                  className="w-full bg-transparent text-sm text-[#232323] placeholder:text-[#232323]/45 focus:outline-none py-2"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl sm:rounded-full bg-[#232323] hover:bg-[#da352b] text-[#f6f4f2] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer shrink-0"
              >
                Explore
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Crisp Editorial Feature Strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 sm:gap-6 pt-2 text-xs font-semibold text-[#232323]/75">
              <span className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#da352b]" /> Camera QR Check-In
              </span>
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#8a6220]" /> PDF Boarding Passes
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#232323]" /> Razorpay Checkout
              </span>
            </div>
          </motion.div>

          {/* Right: Auto-Switching Polaroid & Editorial Poster Stage */}
          <motion.div style={{ y: posterY, rotate: posterRotate }} className="lg:col-span-6 relative">
            {currentSlide ? (
              <div className="relative bg-[#e5d9bf] p-4 sm:p-5 rounded-2xl border border-[#3c281b]/20 shadow-[0_30px_70px_-25px_rgba(35,35,35,0.35)]">
                {/* Auto-switching Image Frame */}
                <div className="relative h-72 sm:h-80 rounded-xl overflow-hidden bg-[#232323]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentSlide._id}
                      src={getImageUrl(currentSlide.bannerImage)}
                      alt={currentSlide.title}
                      initial={{ opacity: 0.35, scale: 1.07 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.35, scale: 0.98 }}
                      transition={{ duration: 0.7, ease: [0.165, 0.84, 0.44, 1] }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>

                  {/* Top controls */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-[#f6f4f2] text-[#232323] shadow">
                      Spotlight {activeSlide + 1} / {slides.length}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                        className="p-2 rounded-full bg-[#232323]/85 hover:bg-[#da352b] text-white transition-colors cursor-pointer"
                        aria-label="Previous spotlight"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                        className="p-2 rounded-full bg-[#232323]/85 hover:bg-[#da352b] text-white transition-colors cursor-pointer"
                        aria-label="Next spotlight"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bars */}
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s._id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className="h-1 flex-1 rounded-full bg-white/40 overflow-hidden cursor-pointer"
                        aria-label={`Show ${s.title}`}
                      >
                        {idx === activeSlide && (
                          <motion.div
                            key={`bar-${activeSlide}`}
                            initial={{ width: '0%' }}
                            animate={{ width: '100%' }}
                            transition={{ duration: 4.5, ease: 'linear' }}
                            className="h-full bg-[#da352b]"
                          />
                        )}
                        {idx < activeSlide && <div className="h-full w-full bg-[#f6f4f2]" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Polaroid Handwritten Caption + Price */}
                <div className="pt-4 px-1 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-script text-2xl text-[#3c281b] block leading-none">
                      {currentSlide.city} — {formatDate(currentSlide.startDate)}
                    </span>
                    <h3 className="font-editorial font-bold text-xl text-[#1a0e05] line-clamp-1">
                      {currentSlide.title}
                    </h3>
                    <p className="text-xs text-[#5f4b33] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#da352b]" />
                      {currentSlide.venue}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-3 shrink-0">
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] uppercase tracking-wider text-[#5f4b33] block font-bold">
                        From
                      </span>
                      <span className="font-editorial font-bold text-xl text-[#1a0e05]">
                        {formatCurrency(currentSlide.minPrice)}
                      </span>
                    </div>
                    <Link
                      to={`/events/${currentSlide._id}`}
                      className="px-5 py-2.5 rounded-full bg-[#232323] hover:bg-[#da352b] text-[#f6f4f2] font-bold text-xs transition-all hover:scale-105"
                    >
                      Reserve
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-96 rounded-2xl bg-[#e5d9bf] animate-pulse" />
            )}
          </motion.div>
        </div>
      </section>

      {/* 2. KATEGORA VERMILION RED EDITORIAL TAKEOVER (#da352b) */}
      <section className="relative bg-[#da352b] text-[#f6f4f2] py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#232323]">
                THE EVENTSPHERE STANDARD
              </p>
              <h2 className="font-sans font-bold text-3xl sm:text-5xl text-[#232323] leading-[1.08]">
                Built to turn every gathering into something that{' '}
                <span className="font-editorial italic text-[#f6f4f2]">lasts.</span>
              </h2>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <span className="font-editorial italic font-bold text-7xl sm:text-8xl text-[#f6f4f2]/35 leading-none select-none">
                2026
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Curated Experiences', value: Math.max(events.length, 6), suffix: '+', icon: Calendar },
              { label: 'Tickets Reserved', value: 1240, suffix: '+', icon: Users },
              { label: 'Gate Scan Speed', value: 2, suffix: ' sec', icon: Zap },
              { label: 'Organizer Rating', value: 99, suffix: '%', icon: TrendingUp },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-[#f6f4f2] text-[#232323] rounded-2xl p-3.5 sm:p-5 flex items-center gap-3 sm:gap-4 shadow-md"
                >
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#232323] text-[#f6f4f2] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#f2d9a1]" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-editorial font-bold text-xl sm:text-2xl text-[#232323]">
                      <AnimatedCounter target={item.value} suffix={item.suffix} />
                    </p>
                    <p className="text-[11px] sm:text-xs text-[#232323]/70 font-medium leading-snug">{item.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. MOSAIC SEAM → LE BORREL ESPRESSO & CHAMPAGNE NOCTURNE STAGE */}
      <MosaicSeam topColor="#da352b" bottomColor="#0e0805" accent="#d4a55b" />
      <section className="relative bg-[#0e0805] text-[#f4e9d2] py-16 sm:py-20 overflow-hidden">
        {/* Giant Watermark */}
        <div className="pointer-events-none max-w-7xl mx-auto px-4 sm:px-6 mb-8">
          <p className="font-editorial-sc font-bold text-4xl sm:text-8xl lg:text-[118px] tracking-tight text-[#d4a55b]/20 leading-none select-none text-center">
            EVENTSPHERE
          </p>
        </div>

        {/* Tilted Gold Ticket + Polaroid Fan Showcase */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pb-16">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#d4a55b]">
              DIGITAL TICKETING CRAFT
            </p>
            <h2 className="font-editorial font-bold text-3xl sm:text-5xl text-[#f4e9d2] leading-tight">
              Your Gold Pass,{' '}
              <span className="font-script font-normal text-4xl sm:text-6xl text-[#f2d9a1]">Always Ready.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#baa98c] leading-relaxed max-w-lg">
              Every reservation issues a verifiable QR boarding pass and printable PDF ticket — ready in your wallet
              and scannable in seconds at the venue doors.
            </p>

            {/* Interactive Metallic Gold Ticket */}
            <motion.div
              whileHover={{ rotate: 0, scale: 1.03 }}
              transition={{ duration: 0.35, ease: [0.165, 0.84, 0.44, 1] }}
              className="max-w-md sm:rotate-2 rounded-2xl p-1.5 bg-gradient-to-br from-[#d8b476] via-[#f4e2b7] to-[#b9904d] text-[#3a2815] shadow-[0_24px_60px_-15px_rgba(212,165,91,0.35)]"
            >
              <div className="rounded-xl border border-[#6e5224]/40 p-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-[0.24em] font-bold text-[#6e5224]">
                    ADMIT ONE · VIP PASS
                  </span>
                  <h4 className="font-editorial-sc font-bold text-xl text-[#281c0e]">EVENTSPHERE 2026</h4>
                  <p className="text-xs text-[#5f4b33] font-medium">QR Verified • Instant PDF Pass</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-[#281c0e] text-[#f4e2b7] flex items-center justify-center shrink-0">
                  <Ticket className="w-5 h-5" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Interactive Spreading Polaroid Fan (Le Borrel .archive-card) */}
          <div className="lg:col-span-6 flex items-center justify-center py-8">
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
                  rest: 'rotate-0 z-10',
                  hover: 'group-hover/fan:-translate-y-4 group-hover/fan:scale-105',
                },
              ].map((card, i) => (
                <div
                  key={i}
                  className={`absolute inset-0 bg-[#e5d9bf] p-3 pb-10 rounded-xl border border-[#3c281b]/20 shadow-2xl transition-all duration-500 ease-out ${card.rest} ${card.hover}`}
                >
                  <img
                    src={getImageUrl(card.img)}
                    alt={card.cap}
                    className="w-full h-full object-cover rounded-lg saturate-90"
                  />
                  <span className="font-script text-2xl text-[#3c281b] block text-center pt-1.5">
                    {card.cap}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dual-Row Auto-Scrolling Polaroid Memory Reel */}
        {events.length > 0 && (
          <div className="space-y-5 pt-4 group">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-end justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#d4a55b]">Archive & Upcoming</p>
                <h3 className="font-editorial font-bold text-2xl sm:text-3xl text-[#f4e9d2] mt-1">
                  Memories in Motion
                </h3>
              </div>
              <span className="text-xs text-[#baa98c] hidden sm:inline">Hover to pause · Click to open</span>
            </div>

            <div className="overflow-hidden">
              <div className="animate-marquee-left gap-5 px-3">
                {[...events, ...events].map((ev, i) => (
                  <Link
                    key={`p1-${ev._id}-${i}`}
                    to={`/events/${ev._id}`}
                    className={`w-64 sm:w-72 shrink-0 bg-[#e5d9bf] p-2.5 pb-4 rounded-xl border border-[#3c281b]/20 shadow-xl transition-transform hover:scale-105 ${
                      i % 2 === 0 ? '-rotate-1' : 'rotate-1'
                    }`}
                  >
                    <div className="h-40 rounded-lg overflow-hidden">
                      <img
                        src={getImageUrl(ev.bannerImage)}
                        alt={ev.title}
                        className="w-full h-full object-cover saturate-90"
                      />
                    </div>
                    <div className="pt-2.5 px-1 flex items-baseline justify-between gap-2">
                      <span className="font-script text-2xl text-[#3c281b] leading-none">{ev.city}</span>
                      <span className="text-[11px] font-bold text-[#5f4b33] truncate">{ev.category}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <ScrollKineticBand text="CURATED EVENTS • GOLD QR PASSES • LIVE GATE CHECK-IN •" dark={false} />

      {/* 4. CATEGORIES & SIGNATURE EVENTS ON ALABASTER CANVAS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-20">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#da352b]">Explore Worlds</p>
              <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-[#232323] mt-1">
                Browse by <span className="italic text-[#da352b]">Category</span>
              </h2>
            </div>
            <Link
              to="/events"
              className="self-start sm:self-auto w-fit shrink-0 text-sm font-bold text-[#232323] hover:text-[#da352b] inline-flex items-center gap-1.5"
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
              className="group p-6 rounded-2xl bg-white border border-[#232323]/12 hover:border-[#da352b] hover:bg-[#232323] transition-all duration-300 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="font-editorial italic text-2xl text-[#da352b] group-hover:text-[#f2d9a1]">
                  {cat.num}
                </span>
                <ArrowRight className="w-5 h-5 text-[#232323]/40 group-hover:text-[#f6f4f2] group-hover:translate-x-1 transition-all" />
              </div>
              <div className="pt-4">
                <h3 className="font-editorial font-bold text-xl text-[#232323] group-hover:text-[#f6f4f2]">
                  {cat.name}
                </h3>
                <p className="text-sm text-[#232323]/65 group-hover:text-[#f4e9d2]/75 mt-1">{cat.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* UPCOMING EVENTS GRID (ALWAYS 100% VISIBLE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-20">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8a6220]">Trending Lineup</p>
              <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-[#232323] mt-1">
                Upcoming Signature Events
              </h2>
            </div>
            <Link
              to="/events"
              className="self-start sm:self-auto w-fit shrink-0 px-6 py-2.5 rounded-full bg-[#232323] hover:bg-[#da352b] text-[#f6f4f2] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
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

      {/* SCROLL-SYNCED INTERACTIVE WALKTHROUGH */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-24">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#da352b]">How It Works</p>
          <h2 className="font-editorial font-bold text-3xl sm:text-5xl text-[#232323] mt-1">
            Four Stages, <span className="italic text-[#da352b]">Zero Friction.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-4">
            {STORY_STAGES.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeStage === idx;
              return (
                <motion.div
                  key={item.step}
                  onViewportEnter={() => setActiveStage(idx)}
                  viewport={{ amount: 0.55 }}
                  onClick={() => setActiveStage(idx)}
                  className={`cursor-pointer rounded-2xl p-6 border transition-all duration-300 ${
                    isActive
                      ? 'bg-[#232323] text-[#f6f4f2] border-[#232323] shadow-xl'
                      : 'bg-white text-[#232323] border-[#232323]/12 hover:border-[#da352b]/50'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                        isActive ? 'bg-[#da352b] text-white' : 'bg-[#f4e9d2] text-[#232323]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <span
                        className={`text-xs font-bold uppercase tracking-widest ${
                          isActive ? 'text-[#f2d9a1]' : 'text-[#da352b]'
                        }`}
                      >
                        Stage {item.step}
                      </span>
                      <h3 className="font-editorial font-bold text-xl">{item.title}</h3>
                      <p className={`text-sm leading-relaxed ${isActive ? 'text-[#f4e9d2]/80' : 'text-[#232323]/70'}`}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="rounded-2xl bg-[#e5d9bf] border border-[#3c281b]/20 p-3 sm:p-4 shadow-xl">
              <div className="relative h-72 sm:h-[380px] rounded-xl overflow-hidden bg-[#232323]">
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
                <div className="absolute inset-0 bg-gradient-to-t from-[#0e0805]/85 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-[#f4e9d2]">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#da352b] text-white mb-2">
                      {STORY_STAGES[activeStage].badge}
                    </span>
                    <h4 className="font-editorial font-bold text-2xl">{STORY_STAGES[activeStage].title}</h4>
                  </div>
                  <span className="font-editorial italic font-bold text-4xl text-[#f2d9a1]/60">
                    {STORY_STAGES[activeStage].step}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LE BORREL INSPIRED WARM CREAM FAQ ("Good to know.") */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24">
        <div className="rounded-3xl bg-[#f4e9d2] border border-[#232323]/15 p-5 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#7a5418]">Practical Info</p>
            <h2 className="font-editorial font-bold text-4xl sm:text-5xl text-[#1a0e05] leading-tight">
              Good to <span className="font-script font-normal text-5xl sm:text-6xl text-[#da352b]">know.</span>
            </h2>
            <p className="text-sm text-[#5f4b33] leading-relaxed">
              Everything you need to know about reservations, Razorpay checkouts, QR tickets, and venue gate entry.
            </p>
            <div className="pt-2">
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#232323] hover:bg-[#da352b] text-[#f6f4f2] text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Try 1-Click Demo Roles <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#232323]/15">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-editorial font-semibold text-lg sm:text-xl text-[#1a0e05]">{item.q}</span>
                    <span className="w-8 h-8 rounded-full border border-[#232323]/20 flex items-center justify-center shrink-0 text-[#1a0e05]">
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
                        <p className="pt-2.5 text-sm text-[#5f4b33] leading-relaxed">{item.a}</p>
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
