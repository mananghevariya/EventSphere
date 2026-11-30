import { Link } from 'react-router-dom';
import { Calendar, MapPin, Heart, Star, ArrowUpRight, Ticket } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatCurrency, formatDate, getImageUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { SpotlightCard } from './ScrollReveal';

export default function EventCard({ event, index = 0 }) {
  const { isWishlisted, toggleWishlist } = useAuth();
  const liked = isWishlisted(event._id);
  const soldRatio =
    event.totalCapacity > 0 ? Math.min(100, Math.round((event.totalSold / event.totalCapacity) * 100)) : 0;

  return (
    <motion.div
      initial={{ opacity: 1, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.06, ease: [0.165, 0.84, 0.44, 1] }}
      className="h-full"
    >
      <Link to={`/events/${event._id}`} className="block h-full cursor-pointer">
        <SpotlightCard className="group h-full rounded-2xl bg-white border border-[#232323]/12 hover:border-[#da352b]/55 flex flex-col justify-between transition-all duration-300 shadow-[0_14px_34px_-18px_rgba(35,35,35,0.28)]">
        {/* Sharp editorial photo stage */}
        <div className="relative h-56 overflow-hidden bg-[#e5d9bf]">
          <img
            src={getImageUrl(event.bannerImage)}
            alt={event.title}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0805]/80 via-transparent to-transparent" />

          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-20">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#f6f4f2] text-[#232323] shadow-sm">
              {event.category}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleWishlist(event._id);
              }}
              className={`p-2 rounded-full border transition-all cursor-pointer ${
                liked
                  ? 'bg-[#da352b] border-[#da352b] text-white scale-110 shadow-md'
                  : 'bg-[#f6f4f2]/90 border-[#232323]/15 text-[#232323] hover:bg-[#da352b] hover:text-white'
              }`}
              title="Save to wishlist"
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between z-20">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f4e9d2] bg-[#0e0805]/75 backdrop-blur-sm px-2.5 py-1 rounded-full">
              <Calendar className="w-3.5 h-3.5 text-[#f2d9a1]" />
              {formatDate(event.startDate)}
            </span>
            {event.averageRating > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#232323] bg-[#f4e9d2] px-2.5 py-1 rounded-full">
                <Star className="w-3.5 h-3.5 fill-[#da352b] text-[#da352b]" />
                {event.averageRating.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4 relative z-20">
          <div>
            <h3 className="font-editorial font-bold text-xl text-[#232323] leading-snug line-clamp-2 group-hover:text-[#da352b] transition-colors">
              {event.title}
            </h3>
            <p className="mt-1.5 text-sm text-[#232323]/70 line-clamp-2">{event.subtitle || event.description}</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#232323]/80">
              <MapPin className="w-3.5 h-3.5 text-[#da352b] shrink-0" />
              <span className="truncate">
                {event.venue}, <strong className="text-[#232323]">{event.city}</strong>
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] text-[#232323]/65 mb-1.5 font-medium">
                <span className="flex items-center gap-1">
                  <Ticket className="w-3 h-3 text-[#8a6220]" />
                  {event.totalCapacity - event.totalSold} seats left
                </span>
                <span>{soldRatio}% reserved</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#232323]/10 overflow-hidden">
                <div
                  style={{ width: `${soldRatio}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-[#da352b] to-[#d4a55b] transition-all duration-700"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#232323]/10 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#232323]/55 block font-semibold">
                  Passes From
                </span>
                <span className="font-editorial font-bold text-xl text-[#232323]">
                  {formatCurrency(event.minPrice)}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#232323] group-hover:bg-[#da352b] text-[#f6f4f2] transition-all group-hover:scale-105">
                Book Pass
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
        </SpotlightCard>
      </Link>
    </motion.div>
  );
}
