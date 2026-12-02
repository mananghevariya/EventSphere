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
        <SpotlightCard className="group h-full rounded-[26px] glass-card hover:border-white/95 flex flex-col justify-between transition-all duration-300">
          {/* Top Media Stage */}
          <div className="p-2.5 pb-0">
            <div className="relative h-52 rounded-[20px] overflow-hidden bg-[#2f2a25]">
              <img
                src={getImageUrl(event.bannerImage)}
                alt={event.title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/80 via-[#171411]/10 to-transparent" />

              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-20">
                <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-white/85 backdrop-blur-md text-[#171411] border border-white/80 shadow-xs">
                  {event.category}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleWishlist(event._id);
                  }}
                  className={`w-9 h-9 rounded-full border backdrop-blur-md flex items-center justify-center transition-all cursor-pointer ${
                    liked
                      ? 'bg-[#cf3f3a] border-[#cf3f3a] text-white scale-105 shadow-md'
                      : 'bg-white/85 border-white/80 text-[#171411] hover:bg-[#d9582b] hover:border-[#d9582b] hover:text-white'
                  }`}
                  title="Save to wishlist"
                >
                  <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-20">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-[#171411]/65 backdrop-blur-md border border-white/25 px-3 py-1 rounded-full tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#ff9f78]" />
                  {formatDate(event.startDate)}
                </span>
                {event.averageRating > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#171411] bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#a8670c] text-[#a8670c]" />
                    {event.averageRating.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-5 flex-1 flex flex-col justify-between space-y-4 relative z-20">
            <div>
              <h3 className="font-semibold text-[19px] tracking-[-0.02em] text-[#171411] leading-snug line-clamp-2 group-hover:text-[#b23e16] transition-colors">
                {event.title}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#5d554d] line-clamp-2">
                {event.subtitle || event.description}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#5d554d] glass-subrow px-3 py-2 rounded-xl">
                <MapPin className="w-3.5 h-3.5 text-[#d9582b] shrink-0" />
                <span className="truncate">
                  {event.venue}, <strong className="text-[#171411] font-semibold">{event.city}</strong>
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] text-[#5d554d] mb-1.5 font-medium tabular-nums">
                  <span className="flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-[#d9582b]" />
                    {event.totalCapacity - event.totalSold} seats left
                  </span>
                  <span>{soldRatio}% reserved</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#281e14]/10 overflow-hidden">
                  <div
                    style={{ width: `${soldRatio}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#d9582b] to-[#f07446] transition-all duration-700"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#281e14]/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#8a8279] block font-semibold">
                    Passes From
                  </span>
                  <span className="font-semibold text-xl tracking-[-0.03em] text-[#171411] tabular-nums">
                    {formatCurrency(event.minPrice)}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#171411] group-hover:bg-[#d9582b] text-white transition-all group-hover:scale-105 shadow-sm">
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
