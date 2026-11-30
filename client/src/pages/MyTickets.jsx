import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Ticket, Heart, QrCode, Calendar, MapPin, XCircle, CheckCircle2, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatCurrency, formatDate, getImageUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import TicketModal from '../components/TicketModal';
import EventCard from '../components/EventCard';

export default function MyTickets() {
  const { user, isWishlisted } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') === 'wishlist' ? 'wishlist' : 'tickets');
  const [bookings, setBookings] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTicket, setActiveTicket] = useState(null);

  useEffect(() => {
    setTab(searchParams.get('tab') === 'wishlist' ? 'wishlist' : 'tickets');
  }, [searchParams]);

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [{ data: bData }, { data: wData }] = await Promise.all([
        api.get('/bookings/my-bookings'),
        api.get('/auth/wishlist'),
      ]);
      setBookings(bData.bookings || []);
      setWishlist(wData.events || []);
    } catch {
      if (!silent) toast.error('Could not load your tickets');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Keep My Tickets & Checked-In state synced automatically across tabs / live check-ins
  useEffect(() => {
    const onFocus = () => loadData({ silent: true });
    const onVisibility = () => {
      if (document.visibilityState === 'visible') loadData({ silent: true });
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    const interval = setInterval(() => loadData({ silent: true }), 5000);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(interval);
    };
  }, [loadData]);

  // Instant wishlist filtering synced directly with AuthContext user.wishlist
  const visibleWishlist = user ? wishlist.filter((ev) => isWishlisted(ev._id)) : wishlist;

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking and restore seats?')) return;
    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled');
      loadData({ silent: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel');
    }
  };

  const handleDownloadPdf = async (booking) => {
    try {
      const response = await api.get(`/bookings/${booking._id}/pdf`, { responseType: 'blob' });
      const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', `EventSphere-${booking.bookingCode}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
      toast.success('Receipt PDF downloaded!');
    } catch {
      toast.error('Failed to download PDF');
    }
  };

  return (
    <div className="bg-[#f6f4f2] min-h-screen pt-28 pb-20 text-[#232323]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#da352b] font-bold">Attendee Wallet</p>
            <h1 className="font-editorial font-bold text-3xl sm:text-4xl text-[#232323] mt-1">
              {tab === 'wishlist' ? `Wishlist (${visibleWishlist.length})` : `My Tickets (${bookings.length})`}
            </h1>
          </div>

          <div className="flex lg:hidden gap-2 p-1 rounded-full bg-white border border-[#232323]/12">
            <button
              onClick={() => {
                setTab('tickets');
                setSearchParams({});
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 cursor-pointer ${
                tab === 'tickets' ? 'bg-[#232323] text-white' : 'text-[#232323]/75'
              }`}
            >
              <Ticket className="w-4 h-4" /> My Tickets ({bookings.length})
            </button>
            <button
              onClick={() => {
                setTab('wishlist');
                setSearchParams({ tab: 'wishlist' });
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 cursor-pointer ${
                tab === 'wishlist' ? 'bg-[#232323] text-white' : 'text-[#232323]/75'
              }`}
            >
              <Heart className="w-4 h-4" /> Wishlist ({visibleWishlist.length})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-36 rounded-2xl bg-[#e5d9bf]/60 animate-pulse" />
            ))}
          </div>
        ) : tab === 'tickets' ? (
          bookings.length === 0 ? (
            <div className="bg-white border border-[#232323]/12 rounded-3xl p-12 text-center space-y-3">
              <Ticket className="w-10 h-10 text-[#da352b] mx-auto" />
              <h3 className="font-editorial font-bold text-xl text-[#232323]">No bookings yet</h3>
              <p className="text-sm text-[#232323]/70">Explore live events and reserve your first QR pass.</p>
              <Link
                to="/events"
                className="inline-block mt-2 px-6 py-2.5 rounded-full bg-[#232323] hover:bg-[#da352b] text-white font-bold text-sm"
              >
                Explore Events
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b._id}
                  className="bg-white rounded-2xl p-5 border border-[#232323]/12 shadow-xs flex flex-col md:flex-row gap-5 items-center justify-between"
                >
                  <div className="flex flex-col sm:flex-row gap-4 items-center w-full md:w-auto">
                    <img
                      src={getImageUrl(b.event?.bannerImage)}
                      alt={b.event?.title}
                      className="w-full sm:w-32 h-24 rounded-xl object-cover shrink-0"
                    />
                    <div className="space-y-1.5 text-center sm:text-left">
                      <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2">
                        <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#f4e9d2] text-[#3a2815] border border-[#d4a55b] font-bold">
                          {b.bookingCode}
                        </span>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                            b.status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {b.status.toUpperCase()}
                        </span>
                        {b.checkedIn && (
                          <span className="text-xs px-3 py-0.5 rounded-full bg-emerald-700 text-white inline-flex items-center gap-1 font-bold">
                            <CheckCircle2 className="w-3 h-3" /> Checked In
                            {b.checkedInAt && (
                              <span className="font-normal opacity-90 ml-1">
                                • {new Date(b.checkedInAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                      <h3 className="font-editorial font-bold text-lg text-[#232323]">{b.event?.title}</h3>
                      <div className="flex flex-wrap justify-center sm:justify-start gap-3 text-xs text-[#232323]/70">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#da352b]" /> {formatDate(b.event?.startDate)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#8a6220]" /> {b.event?.venue}, {b.event?.city}
                        </span>
                      </div>
                      <p className="text-xs text-[#232323]">
                        {b.tierName} × {b.quantity} • <strong>{formatCurrency(b.totalAmount)}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    {b.status === 'confirmed' && !b.checkedIn && (
                      <>
                        <button
                          onClick={() => setActiveTicket(b)}
                          className="px-4 py-2.5 rounded-full bg-[#232323] hover:bg-[#da352b] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <QrCode className="w-4 h-4" /> View QR & PDF
                        </button>
                        <button
                          onClick={() => handleCancel(b._id)}
                          className="px-4 py-2.5 rounded-full bg-[#f6f4f2] border border-[#232323]/15 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" /> Cancel
                        </button>
                      </>
                    )}

                    {b.status === 'confirmed' && b.checkedIn && (
                      <>
                        <span className="px-4 py-2.5 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Entry Completed
                        </span>
                        <button
                          onClick={() => handleDownloadPdf(b)}
                          className="px-4 py-2.5 rounded-full bg-[#f4e9d2] border border-[#232323]/15 hover:bg-[#232323] hover:text-white text-[#232323] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Download className="w-4 h-4" /> Receipt PDF
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : visibleWishlist.length === 0 ? (
          <div className="bg-white border border-[#232323]/12 rounded-3xl p-12 text-center space-y-3">
            <Heart className="w-10 h-10 text-[#da352b] mx-auto" />
            <h3 className="font-editorial font-bold text-xl text-[#232323]">Your wishlist is empty</h3>
            <p className="text-sm text-[#232323]/70">Tap the heart icon on any event to save it here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleWishlist.map((ev, idx) => (
              <EventCard key={ev._id} event={ev} index={idx} />
            ))}
          </div>
        )}
      </div>

      {activeTicket && <TicketModal booking={activeTicket} onClose={() => setActiveTicket(null)} />}
    </div>
  );
}
