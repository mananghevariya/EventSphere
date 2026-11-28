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
      <div className="min-h-screen pt-28 max-w-6xl mx-auto px-4">
        <div className="h-96 rounded-3xl bg-[#e5d9bf]/60 animate-pulse" />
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
    <div className="bg-[#f6f4f2] min-h-screen pt-20 pb-20 text-[#232323]">
      {/* Banner */}
      <div className="relative h-[420px] sm:h-[480px] overflow-hidden bg-[#0e0805]">
        <motion.img
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.9 }}
          src={getImageUrl(event.bannerImage)}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0805]/90 via-[#0e0805]/40 to-transparent" />

        <div className="absolute bottom-8 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-[#da352b] text-white">
                {event.category}
              </span>
              {event.averageRating > 0 && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#f4e9d2] text-[#232323]">
                  <Star className="w-3.5 h-3.5 fill-[#da352b] text-[#da352b]" />
                  {event.averageRating.toFixed(1)} ({event.reviewCount} reviews)
                </span>
              )}
            </div>
            <h1 className="font-editorial font-bold text-3xl sm:text-5xl text-[#f6f4f2] leading-tight">
              {event.title}
            </h1>
            {event.subtitle && <p className="text-[#f4e9d2]/90 text-sm sm:text-base">{event.subtitle}</p>}
          </div>

          <button
            onClick={() => toggleWishlist(event._id)}
            className={`self-start md:self-end px-5 py-2.5 rounded-full flex items-center gap-2 text-xs font-bold cursor-pointer transition-colors ${
              isWishlisted(event._id) ? 'bg-[#da352b] text-white' : 'bg-[#f6f4f2] text-[#232323] hover:bg-[#f4e9d2]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted(event._id) ? 'fill-current' : ''}`} />
            {isWishlisted(event._id) ? 'Saved' : 'Save Event'}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#232323]/12 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-5 shadow-xs">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-[#da352b] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#232323]/60 font-medium">Date</p>
                <p className="text-sm font-bold text-[#232323]">{formatDate(event.startDate)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#8a6220] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#232323]/60 font-medium">Timing</p>
                <p className="text-sm font-bold text-[#232323]">
                  {event.startTime} – {event.endTime}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#da352b] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#232323]/60 font-medium">Venue</p>
                <p className="text-sm font-bold text-[#232323]">
                  {event.venue}, {event.city}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#232323]/12 rounded-2xl p-7 space-y-4">
            <h2 className="font-editorial font-bold text-2xl text-[#232323]">About This Experience</h2>
            <p className="text-[#232323]/80 text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
            {event.address && (
              <p className="text-xs text-[#232323]/65 pt-2">
                <strong className="text-[#232323]">Full Address:</strong> {event.address}
              </p>
            )}
          </div>

          {event.highlights?.length > 0 && (
            <div className="bg-white border border-[#232323]/12 rounded-2xl p-7 space-y-4">
              <h2 className="font-editorial font-bold text-2xl text-[#232323]">Key Highlights</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {event.highlights.map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#f6f4f2] border border-[#232323]/10">
                    <CheckCircle2 className="w-4 h-4 text-[#da352b] shrink-0 mt-0.5" />
                    <span className="text-sm text-[#232323] font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {event.schedule?.length > 0 && (
            <div className="bg-white border border-[#232323]/12 rounded-2xl p-7 space-y-5">
              <h2 className="font-editorial font-bold text-2xl text-[#232323]">Event Schedule</h2>
              <div className="space-y-4 border-l-2 border-[#da352b]/40 pl-5">
                {event.schedule.map((slot, i) => (
                  <div key={i} className="relative">
                    <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#da352b]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8a6220]">{slot.time}</span>
                    <h4 className="font-bold text-[#232323] text-base">{slot.title}</h4>
                    {slot.speaker && <p className="text-xs text-[#232323]/65">By {slot.speaker}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-[#f4e9d2] border border-[#232323]/12 rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#232323] flex items-center justify-center text-[#f2d9a1] font-editorial font-bold text-xl">
              {(event.organizer?.organizationName || event.organizer?.name || 'E')[0]}
            </div>
            <div>
              <p className="text-xs text-[#5f4b33] flex items-center gap-1 font-semibold">
                <UserCheck className="w-3.5 h-3.5 text-emerald-700" /> Verified Organizer
              </p>
              <h4 className="font-editorial font-bold text-lg text-[#1a0e05]">
                {event.organizer?.organizationName || event.organizer?.name}
              </h4>
            </div>
          </div>

          <div className="bg-white border border-[#232323]/12 rounded-2xl p-7 space-y-6">
            <h2 className="font-editorial font-bold text-2xl text-[#232323]">Attendee Reviews</h2>

            <form onSubmit={handleReviewSubmit} className="space-y-3 p-4 rounded-2xl bg-[#f6f4f2] border border-[#232323]/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#232323]">Rate this event</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button type="button" key={star} onClick={() => setRating(star)} className="cursor-pointer">
                      <Star
                        className={`w-5 h-5 ${star <= rating ? 'fill-[#da352b] text-[#da352b]' : 'text-[#232323]/25'}`}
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#232323]/15 text-sm text-[#232323] focus:outline-none focus:border-[#da352b]"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2 rounded-full bg-[#232323] hover:bg-[#da352b] text-white font-bold text-xs cursor-pointer transition-colors"
              >
                {submittingReview ? 'Posting...' : 'Post Review'}
              </button>
            </form>

            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-sm text-[#232323]/60">No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="p-4 rounded-xl bg-[#f6f4f2] border border-[#232323]/8 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#232323]">{rev.user?.name || 'Attendee'}</span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#da352b]">
                          <Star className="w-3.5 h-3.5 fill-[#da352b] text-[#da352b]" />
                          {rev.rating}
                        </span>
                      </div>
                      {user && (user.role === 'admin' || user._id === rev.user?._id) && (
                        <button
                          onClick={() => handleDeleteReview(rev._id)}
                          className="text-[#232323]/45 hover:text-[#da352b] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-[#232323]/80">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sticky Booking Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl p-6 border-2 border-[#232323]/15 space-y-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial font-bold text-2xl text-[#232323] flex items-center gap-2">
                <Ticket className="w-5 h-5 text-[#da352b]" /> Select Your Pass
              </h3>
              <span className="text-xs font-semibold text-[#232323]/60">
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
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#f4e9d2] border-[#da352b]'
                        : 'bg-[#f6f4f2] border-transparent hover:border-[#232323]/20'
                    } ${left <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-editorial font-bold text-lg text-[#232323]">{tier.name}</span>
                      <span className="font-editorial font-bold text-lg text-[#da352b]">
                        {formatCurrency(tier.price)}
                      </span>
                    </div>
                    <p className="text-xs text-[#232323]/65 mt-0.5 font-medium">
                      {left > 0 ? `${left} seats remaining` : 'Sold Out'}
                    </p>
                    {tier.perks?.length > 0 && (
                      <ul className="mt-2.5 flex flex-wrap gap-1.5">
                        {tier.perks.map((p, idx) => (
                          <li
                            key={idx}
                            className="text-[11px] px-2.5 py-0.5 rounded-full bg-white text-[#232323]/80 border border-[#232323]/10 font-medium"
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
              <div className="pt-4 space-y-4 border-t border-[#232323]/10">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#232323]/80 font-semibold">Quantity</span>
                  <div className="flex items-center gap-3 bg-[#f6f4f2] border border-[#232323]/12 px-3 py-1.5 rounded-full">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-7 h-7 rounded-full bg-white hover:bg-[#232323] hover:text-white text-[#232323] font-bold cursor-pointer transition-colors"
                    >
                      -
                    </button>
                    <span className="font-bold text-[#232323] w-5 text-center">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(Math.min(10, availableInTier), q + 1))}
                      className="w-7 h-7 rounded-full bg-white hover:bg-[#232323] hover:text-white text-[#232323] font-bold cursor-pointer transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#232323]/70 font-medium">Total Amount</span>
                  <span className="font-editorial font-bold text-3xl text-[#232323]">
                    {formatCurrency(selectedTier.price * quantity)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={availableInTier <= 0}
                  onClick={handleBookClick}
                  className="w-full py-3.5 rounded-full bg-[#232323] hover:bg-[#da352b] text-[#f6f4f2] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {availableInTier <= 0 ? 'Tier Sold Out' : 'Proceed to Checkout'}
                </button>
              </div>
            )}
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
