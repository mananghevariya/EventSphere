import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  MapPin,
  Heart,
  Star,
  CheckCircle2,
  Ticket,
  Sparkles,
  UserCheck,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatCurrency, formatDate, getImageUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import CheckoutModal from '../components/CheckoutModal';
import TicketModal from '../components/TicketModal';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isWishlisted, toggleWishlist } = useAuth();

  const [event, setEvent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTierId, setSelectedTierId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showCheckout, setShowCheckout] = useState(false);
  const [issuedBooking, setIssuedBooking] = useState(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadData = async () => {
    try {
      const [{ data: evData }, { data: revData }] = await Promise.all([
        api.get(`/events/${id}`),
        api.get(`/reviews/${id}`).catch(() => ({ data: { reviews: [] } })),
      ]);
      setEvent(evData.event);
      setReviews(revData.reviews || []);
      if (evData.event?.ticketTiers?.length > 0 && !selectedTierId) {
        setSelectedTierId(evData.event.ticketTiers[0]._id);
      }
    } catch {
      toast.error('Event not found');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="pt-8 pb-20 max-w-6xl mx-auto px-4 sm:px-7">
        <div className="h-96 rounded-[28px] glass-card animate-pulse" />
      </div>
    );
  }

  if (!event) return null;

  const selectedTier = event.ticketTiers.find((t) => t._id === selectedTierId) || event.ticketTiers[0];
  const availableInTier = selectedTier ? selectedTier.quantity - selectedTier.sold : 0;

  const handleBookClick = () => {
    if (!user) {
      toast.error('Please sign in to book tickets');
      navigate('/auth');
      return;
    }
    setShowCheckout(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Sign in to post a review');
      return;
    }
    if (comment.trim().length < 5) {
      toast.error('Review comment must be at least 5 characters');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/reviews/${event._id}`, { rating, comment });
      toast.success('Review saved!');
      setComment('');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Review deleted');
      loadData();
    } catch {
      toast.error('Failed to delete review');
    }
  };

  return (
    <div className="pt-4 pb-20 px-4 sm:px-7 text-[#171411]">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Glass Framed Hero Banner */}
        <div className="relative h-[340px] sm:h-[440px] rounded-[28px] overflow-hidden bg-[#171411] border border-white/40 shadow-xl">
          <motion.img
            initial={{ scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.9 }}
            src={getImageUrl(event.bannerImage)}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/90 via-[#171411]/35 to-transparent" />

          <div className="absolute bottom-6 sm:bottom-8 left-5 right-5 sm:left-8 sm:right-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3.5 py-1 rounded-full text-xs font-semibold liquid-bubble text-white">
                  {event.category}
                </span>
                {event.averageRating > 0 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-[#171411] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#a8670c] text-[#a8670c]" />
                    {event.averageRating.toFixed(1)} ({event.reviewCount} reviews)
                  </span>
                )}
              </div>
              <h1 className="font-semibold text-2xl sm:text-5xl tracking-[-0.035em] text-white leading-tight">
                {event.title}
              </h1>
              {event.subtitle && <p className="text-white/80 text-sm sm:text-base">{event.subtitle}</p>}
            </div>

            <button
              onClick={() => toggleWishlist(event._id)}
              className={`self-start md:self-end px-5 py-2.5 rounded-full flex items-center gap-2 text-xs font-semibold cursor-pointer transition-all shadow-md ${
                isWishlisted(event._id)
                  ? 'bg-[#cf3f3a] text-white'
                  : 'bg-white text-[#171411] hover:bg-[#ffe2d4]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted(event._id) ? 'fill-current' : ''}`} />
              {isWishlisted(event._id) ? 'Saved' : 'Save Event'}
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="glass-card rounded-[26px] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-start gap-3 glass-subrow p-3.5 rounded-2xl">
                <Calendar className="w-5 h-5 text-[#d9582b] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#5d554d] font-medium">Date</p>
                  <p className="text-sm font-semibold text-[#171411] tabular-nums">{formatDate(event.startDate)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 glass-subrow p-3.5 rounded-2xl">
                <Clock className="w-5 h-5 text-[#a8670c] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#5d554d] font-medium">Timing</p>
                  <p className="text-sm font-semibold text-[#171411] tabular-nums">
                    {event.startTime} – {event.endTime}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 glass-subrow p-3.5 rounded-2xl">
                <MapPin className="w-5 h-5 text-[#d9582b] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#5d554d] font-medium">Venue</p>
                  <p className="text-sm font-semibold text-[#171411]">
                    {event.venue}, {event.city}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-[26px] p-6 sm:p-7 space-y-4">
              <h2 className="font-semibold text-xl tracking-[-0.02em] text-[#171411]">About This Experience</h2>
              <p className="text-[#2f2a25] text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
              {event.address && (
                <p className="text-xs text-[#5d554d] pt-2">
                  <strong className="text-[#171411]">Full Address:</strong> {event.address}
                </p>
              )}
            </div>

            {event.highlights?.length > 0 && (
              <div className="glass-card rounded-[26px] p-6 sm:p-7 space-y-4">
                <h2 className="font-semibold text-xl tracking-[-0.02em] text-[#171411]">Key Highlights</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {event.highlights.map((item, i) => (
                    <div key={i} className="flex items-start gap-2.5 p-3.5 rounded-2xl glass-subrow">
                      <CheckCircle2 className="w-4 h-4 text-[#d9582b] shrink-0 mt-0.5" />
                      <span className="text-sm text-[#171411] font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {event.schedule?.length > 0 && (
              <div className="glass-card rounded-[26px] p-6 sm:p-7 space-y-5">
                <h2 className="font-semibold text-xl tracking-[-0.02em] text-[#171411]">Event Schedule</h2>
                <div className="space-y-4 border-l-2 border-[#d9582b]/40 pl-5">
                  {event.schedule.map((slot, i) => (
                    <div key={i} className="relative">
                      <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#d9582b] ring-4 ring-white/70" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#d9582b]">{slot.time}</span>
                      <h4 className="font-semibold text-[#171411] text-base">{slot.title}</h4>
                      {slot.speaker && <p className="text-xs text-[#5d554d]">By {slot.speaker}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="glass-card rounded-[24px] p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#f07446] to-[#d9582b] flex items-center justify-center text-white font-semibold text-lg shadow-sm">
                {(event.organizer?.organizationName || event.organizer?.name || 'E')[0]}
              </div>
              <div>
                <p className="text-xs text-[#16895a] flex items-center gap-1 font-semibold">
                  <UserCheck className="w-3.5 h-3.5" /> Verified Organizer
                </p>
                <h4 className="font-semibold text-lg text-[#171411]">
                  {event.organizer?.organizationName || event.organizer?.name}
                </h4>
              </div>
            </div>

            <div className="glass-card rounded-[26px] p-6 sm:p-7 space-y-6">
              <h2 className="font-semibold text-xl tracking-[-0.02em] text-[#171411]">Attendee Reviews</h2>

              <form onSubmit={handleReviewSubmit} className="space-y-3 p-4 rounded-2xl glass-subrow">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#171411]">Rate this event</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button type="button" key={star} onClick={() => setRating(star)} className="cursor-pointer">
                        <Star
                          className={`w-5 h-5 ${star <= rating ? 'fill-[#a8670c] text-[#a8670c]' : 'text-[#8a8279]/40'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={2}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts about the speakers, venue, or experience..."
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2 rounded-full bg-[#171411] hover:bg-[#d9582b] text-white font-semibold text-xs cursor-pointer transition-colors"
                >
                  {submittingReview ? 'Posting...' : 'Post Review'}
                </button>
              </form>

              <div className="space-y-3">
                {reviews.length === 0 ? (
                  <p className="text-sm text-[#5d554d]">No reviews yet. Be the first to review!</p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev._id} className="p-4 rounded-2xl glass-subrow space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-[#171411]">{rev.user?.name || 'Attendee'}</span>
                          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#a8670c]">
                            <Star className="w-3.5 h-3.5 fill-[#a8670c] text-[#a8670c]" />
                            {rev.rating}
                          </span>
                        </div>
                        {user && (user.role === 'admin' || user._id === rev.user?._id) && (
                          <button
                            onClick={() => handleDeleteReview(rev._id)}
                            className="text-[#8a8279] hover:text-[#cf3f3a] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-[#2f2a25]">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Sticky Booking Glass Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="glass-card rounded-[28px] p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-xl tracking-[-0.02em] text-[#171411] flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-[#d9582b]" /> Select Your Pass
                </h3>
                <span className="text-xs font-semibold text-[#16895a] bg-[#16895a]/12 px-2.5 py-1 rounded-full tabular-nums">
                  {event.totalCapacity - event.totalSold} seats left
                </span>
              </div>

              <div className="space-y-3">
                {event.ticketTiers.map((tier) => {
                  const left = tier.quantity - tier.sold;
                  const active = selectedTier?._id === tier._id;
                  return (
                    <button
                      key={tier._id}
                      type="button"
                      disabled={left <= 0}
                      onClick={() => {
                        setSelectedTierId(tier._id);
                        setQuantity(1);
                      }}
                      className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#d9582b]/12 border-[#d9582b] shadow-xs'
                          : 'glass-subrow hover:border-white'
                      } ${left <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-base text-[#171411]">{tier.name}</span>
                        <span className="font-semibold text-lg text-[#b23e16] tabular-nums">
                          {formatCurrency(tier.price)}
                        </span>
                      </div>
                      <p className="text-xs text-[#5d554d] mt-0.5 font-medium tabular-nums">
                        {left > 0 ? `${left} seats remaining` : 'Sold Out'}
                      </p>
                      {tier.perks?.length > 0 && (
                        <ul className="mt-2.5 flex flex-wrap gap-1.5">
                          {tier.perks.map((p, idx) => (
                            <li
                              key={idx}
                              className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/85 text-[#2f2a25] border border-[#281e14]/10 font-medium"
                            >
                              {p}
                            </li>
                          ))}
                        </ul>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedTier && (
                <div className="pt-4 space-y-4 border-t border-[#281e14]/10">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#2f2a25] font-semibold">Quantity</span>
                    <div className="flex items-center gap-3 glass-subrow px-3 py-1.5 rounded-full">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-7 h-7 rounded-full bg-white hover:bg-[#171411] hover:text-white text-[#171411] font-bold cursor-pointer transition-colors"
                      >
                        -
                      </button>
                      <span className="font-semibold text-[#171411] w-5 text-center tabular-nums">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(Math.min(10, availableInTier), q + 1))}
                        className="w-7 h-7 rounded-full bg-white hover:bg-[#171411] hover:text-white text-[#171411] font-bold cursor-pointer transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#5d554d] font-medium">Total Amount</span>
                    <span className="font-semibold text-3xl tracking-[-0.03em] text-[#171411] tabular-nums">
                      {formatCurrency(selectedTier.price * quantity)}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={availableInTier <= 0}
                    onClick={handleBookClick}
                    className="w-full py-3.5 rounded-full bg-[#171411] hover:bg-[#d9582b] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer shadow-md"
                  >
                    <Sparkles className="w-4 h-4" />
                    {availableInTier <= 0 ? 'Tier Sold Out' : 'Proceed to Checkout'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showCheckout && selectedTier && (
        <CheckoutModal
          event={event}
          tier={selectedTier}
          quantity={quantity}
          onClose={() => setShowCheckout(false)}
          onSuccess={(booking) => {
            setShowCheckout(false);
            setIssuedBooking(booking);
            loadData();
          }}
        />
      )}

      {issuedBooking && <TicketModal booking={issuedBooking} onClose={() => setIssuedBooking(null)} />}
    </div>
  );
}
