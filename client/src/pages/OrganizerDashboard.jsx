import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus,
  QrCode,
  Calendar,
  Ticket,
  IndianRupee,
  CheckCircle2,
  Trash2,
  Edit3,
  X,
  Upload,
  Camera,
  CameraOff,
  BarChart3,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Html5Qrcode } from 'html5-qrcode';
import toast from 'react-hot-toast';
import api, { formatDate } from '../utils/api';
import GlassSelect from '../components/GlassSelect';

const CATEGORIES = ['Tech & AI', 'Music & Arts', 'Business', 'Workshops', 'Sports', 'Cultural', 'Gaming'];

const emptyForm = () => ({
  title: '',
  subtitle: '',
  description: '',
  category: 'Tech & AI',
  city: '',
  venue: '',
  address: '',
  startDate: '',
  startTime: '10:00 AM',
  endTime: '06:00 PM',
  bannerImage: '',
  highlightsText: 'Keynote Sessions\nNetworking Lunch\nDigital Certificate',
  ticketTiers: [
    { name: 'General Pass', price: 499, quantity: 100, perksText: 'Full Event Access, Certificate' },
  ],
});

export default function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [checkInCode, setCheckInCode] = useState('');
  const [checkInResult, setCheckInResult] = useState(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const scannerRef = useRef(null);
  const scanLockedRef = useRef(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [formErrors, setFormErrors] = useState({});
  const [bannerFile, setBannerFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [{ data: evData }, { data: bkData }] = await Promise.all([
        api.get('/events/organizer/my-events'),
        api.get('/bookings/organizer'),
      ]);
      setEvents(evData.events || []);
      setBookings(bkData.bookings || []);
    } catch {
      toast.error('Failed to load organizer dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      } catch {
        // Ignore stop errors when already closed
      }
      scannerRef.current = null;
    }
    setScannerOpen(false);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const extractBookingCode = (raw = '') => {
    const trimmed = String(raw).trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed.code) return String(parsed.code).trim().toUpperCase();
      } catch {
        // Fallback to raw trimmed string
      }
    }
    return trimmed.toUpperCase();
  };

  const verifyCodeValue = async (rawValue) => {
    const cleanCode = extractBookingCode(rawValue);
    if (!cleanCode) return;
    setCheckInCode(cleanCode);
    try {
      const { data } = await api.post('/bookings/check-in', { bookingCode: cleanCode });
      setCheckInResult({ ok: true, ...data });
      if (data.alreadyCheckedIn) {
        toast(data.message, { icon: '⚠️' });
      } else {
        toast.success(data.message);
      }
      loadData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Verification failed';
      setCheckInResult({ ok: false, message: msg });
      toast.error(msg);
    }
  };

  const startCamera = async () => {
    scanLockedRef.current = false;
    setCheckInResult(null);
    setScannerOpen(true);
    setTimeout(async () => {
      try {
        const qr = new Html5Qrcode('qr-reader-region');
        scannerRef.current = qr;
        await qr.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          async (decodedText) => {
            if (scanLockedRef.current) return;
            scanLockedRef.current = true;
            const cleanCode = extractBookingCode(decodedText);
            setCheckInCode(cleanCode);
            await stopCamera();
            await verifyCodeValue(cleanCode);
          },
          () => {}
        );
      } catch {
        toast.error('Camera permission denied or no webcam found. Use manual code below.');
        setScannerOpen(false);
      }
    }, 120);
  };

  const totalRevenue = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const totalSold = events.reduce((sum, e) => sum + (e.totalSold || 0), 0);
  const checkedInCount = bookings.filter((b) => b.checkedIn).length;

  const chartData = events.map((ev) => ({
    name: ev.title.length > 16 ? `${ev.title.slice(0, 16)}…` : ev.title,
    Sold: ev.totalSold || 0,
    Remaining: Math.max(0, (ev.totalCapacity || 0) - (ev.totalSold || 0)),
  }));

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormErrors({});
    setBannerFile(null);
    setModalOpen(true);
  };

  const openEditModal = (ev) => {
    setEditingId(ev._id);
    setFormErrors({});
    setForm({
      title: ev.title,
      subtitle: ev.subtitle || '',
      description: ev.description,
      category: ev.category,
      city: ev.city,
      venue: ev.venue,
      address: ev.address || '',
      startDate: ev.startDate ? ev.startDate.slice(0, 10) : '',
      startTime: ev.startTime || '10:00 AM',
      endTime: ev.endTime || '06:00 PM',
      bannerImage: ev.bannerImage || '',
      highlightsText: (ev.highlights || []).join('\n'),
      ticketTiers: (ev.ticketTiers || []).map((t) => ({
        _id: t._id,
        name: t.name,
        price: t.price,
        quantity: t.quantity,
        sold: t.sold,
        perksText: (t.perks || []).join(', '),
      })),
    });
    setBannerFile(null);
    setModalOpen(true);
  };

  const validateEventForm = () => {
    const errs = {};
    if (!form.title.trim() || form.title.trim().length < 5) {
      errs.title = 'Title must be at least 5 characters';
    }
    if (!form.city.trim() || form.city.trim().length < 2) {
      errs.city = 'Enter a valid city name';
    }
    if (!form.venue.trim() || form.venue.trim().length < 3) {
      errs.venue = 'Venue must be at least 3 characters';
    }
    if (!form.startDate) {
      errs.startDate = 'Start date is required';
    }
    if (!form.description.trim() || form.description.trim().length < 20) {
      errs.description = 'Description must be at least 20 characters';
    }
    if (
      form.bannerImage.trim() &&
      !/^(https?:\/\/|\/uploads\/)/i.test(form.bannerImage.trim())
    ) {
      errs.bannerImage = 'Banner URL must start with http:// or https://';
    }
    if (!form.ticketTiers.length) {
      errs.tiers = 'At least one ticket tier is required';
    } else {
      const invalidTier = form.ticketTiers.some(
        (t) => !t.name.trim() || Number(t.price) < 0 || Number(t.quantity) < 1
      );
      if (invalidTier) {
        errs.tiers = 'Each tier needs a name, non-negative price, and quantity >= 1';
      }
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    if (!validateEventForm()) {
      toast.error('Please fix the highlighted form fields');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('subtitle', form.subtitle);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('city', form.city);
      fd.append('venue', form.venue);
      fd.append('address', form.address);
      fd.append('startDate', form.startDate);
      fd.append('startTime', form.startTime);
      fd.append('endTime', form.endTime);

      if (bannerFile) {
        fd.append('bannerImage', bannerFile);
      } else if (form.bannerImage) {
        fd.append('bannerImage', form.bannerImage);
      }

      const highlights = form.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      fd.append('highlights', JSON.stringify(highlights));

      const tiers = form.ticketTiers.map((t) => ({
        ...(t._id ? { _id: t._id } : {}),
        name: t.name,
        price: Number(t.price) || 0,
        quantity: Number(t.quantity) || 10,
        sold: Number(t.sold) || 0,
        perks: (t.perksText || '')
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean),
      }));
      fd.append('ticketTiers', JSON.stringify(tiers));

      if (editingId) {
        await api.put(`/events/${editingId}`, fd);
        toast.success('Event updated!');
      } else {
        await api.post('/events', fd);
        toast.success('Event submitted for approval!');
      }

      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save event');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Delete this event permanently?')) return;
    try {
      await api.delete(`/events/${id}`);
      toast.success('Event deleted');
      loadData();
    } catch {
      toast.error('Could not delete event');
    }
  };

  return (
    <div className="pt-6 pb-20 px-4 sm:px-7 text-[#171411]">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#ff9f78] font-semibold">Organizer Studio</p>
            <h1 className="font-semibold text-3xl sm:text-4xl tracking-[-0.03em] text-white mt-1">
              Events, Analytics & Camera Check-In
            </h1>
          </div>
          <button
            onClick={openCreateModal}
            className="px-6 py-3 rounded-full bg-white hover:bg-[#ffe2d4] text-[#171411] font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer self-start sm:self-auto shadow-md"
          >
            <Plus className="w-4 h-4" /> Create New Event
          </button>
        </div>

        {/* Glassy v42 KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {[
            { label: 'My Events', value: events.length, icon: Calendar, color: 'text-[#d9582b]', sub: 'Active listings' },
            { label: 'Tickets Sold', value: totalSold, icon: Ticket, color: 'text-[#a8670c]', sub: 'Passes reserved' },
            {
              label: 'Gross Revenue',
              value: `₹${totalRevenue.toLocaleString('en-IN')}`,
              icon: IndianRupee,
              color: 'text-[#16895a]',
              sub: 'Confirmed orders',
            },
            { label: 'Checked In', value: checkedInCount, icon: CheckCircle2, color: 'text-[#2f62dc]', sub: 'Verified at gate' },
          ].map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div
                key={idx}
                className="group glass-card rounded-[24px] p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-white/95 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs sm:text-sm font-medium text-[#2f2a25]">{kpi.label}</p>
                  <div className="w-9 h-9 rounded-full bg-white/80 border border-[#281e14]/10 group-hover:bg-[#d9582b] group-hover:text-white group-hover:-rotate-12 flex items-center justify-center shrink-0 transition-all">
                    <Icon className={`w-4 h-4 ${kpi.color} group-hover:text-white`} />
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-2xl sm:text-3xl tracking-[-0.035em] text-[#171411] tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="text-[11px] font-medium text-[#5d554d] mt-1">{kpi.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live QR Scanner + Recharts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-card rounded-[26px] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <QrCode className="w-5 h-5 text-[#d9582b]" />
                <h2 className="font-semibold text-lg sm:text-xl text-[#171411]">Live QR Ticket Check-In</h2>
              </div>
              <button
                type="button"
                onClick={scannerOpen ? stopCamera : startCamera}
                className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  scannerOpen
                    ? 'bg-[#cf3f3a] text-white'
                    : 'liquid-bubble text-white hover:opacity-90'
                }`}
              >
                {scannerOpen ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                {scannerOpen ? 'Stop Camera' : 'Scan via Camera'}
              </button>
            </div>

            {scannerOpen && (
              <div className="rounded-2xl overflow-hidden bg-[#171411] border border-white/25 p-2">
                <div id="qr-reader-region" className="w-full" />
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                verifyCodeValue(checkInCode);
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={checkInCode}
                onChange={(e) => setCheckInCode(e.target.value)}
                placeholder="Booking code (e.g. ES-DEMO01)"
                className="flex-1 px-4 py-3 rounded-full glass-input text-sm"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-full bg-[#171411] hover:bg-[#d9582b] text-white font-semibold text-xs uppercase tracking-wider cursor-pointer transition-colors"
              >
                Verify Code
              </button>
            </form>

            {checkInResult && (
              <div
                className={`p-4 rounded-2xl border text-sm ${
                  !checkInResult.ok
                    ? 'bg-[#cf3f3a]/12 border-[#cf3f3a]/30 text-[#cf3f3a]'
                    : checkInResult.alreadyCheckedIn
                    ? 'bg-[#d69628]/16 border-[#d69628]/35 text-[#a8670c]'
                    : 'bg-[#16895a]/14 border-[#16895a]/30 text-[#16895a]'
                }`}
              >
                <p className="font-semibold">
                  {checkInResult.ok && !checkInResult.alreadyCheckedIn ? 'Checked In — ' : ''}
                  {checkInResult.message}
                </p>
                {checkInResult.booking && (
                  <p className="text-xs mt-1 text-[#171411]">
                    Attendee: <strong>{checkInResult.booking.attendeeName}</strong> • {checkInResult.booking.tierName}{' '}
                    × {checkInResult.booking.quantity} ({checkInResult.booking.event?.title})
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 glass-card rounded-[26px] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-5 h-5 text-[#d9582b]" />
              <h2 className="font-semibold text-lg sm:text-xl text-[#171411]">Ticket Sales vs Capacity</h2>
            </div>
            {chartData.length === 0 ? (
              <p className="text-sm text-[#5d554d] py-12 text-center">Create events to view live sales charts.</p>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(40,30,20,0.08)" />
                    <XAxis dataKey="name" stroke="#5d554d" fontSize={11} />
                    <YAxis stroke="#5d554d" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(23, 20, 17, 0.92)',
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        borderRadius: '14px',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="Sold" fill="#d9582b" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="Remaining" fill="#d69628" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* My Events Table */}
        <div className="glass-card rounded-[26px] p-6 space-y-4 overflow-x-auto">
          <h2 className="font-semibold text-lg sm:text-xl text-[#171411]">Your Events</h2>
          {loading ? (
            <div className="h-32 animate-pulse rounded-2xl glass-subrow" />
          ) : events.length === 0 ? (
            <p className="text-sm text-[#5d554d]">No events created yet. Click "Create New Event" to launch one.</p>
          ) : (
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead>
                <tr className="text-xs uppercase text-[#5d554d] border-b border-[#281e14]/10">
                  <th className="pb-3">Event</th>
                  <th className="pb-3">Date & City</th>
                  <th className="pb-3">Sold / Cap</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#281e14]/8">
                {events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-white/40 transition-colors">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-[#171411]">{ev.title}</p>
                      <p className="text-xs text-[#5d554d]">{ev.category}</p>
                    </td>
                    <td className="py-3.5 text-[#2f2a25] text-xs tabular-nums">
                      {formatDate(ev.startDate)} • {ev.city}
                    </td>
                    <td className="py-3.5 text-[#171411] font-semibold tabular-nums">
                      {ev.totalSold} / {ev.totalCapacity}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          ev.status === 'approved'
                            ? 'bg-[#16895a]/14 text-[#16895a]'
                            : ev.status === 'pending'
                            ? 'bg-[#d69628]/20 text-[#a8670c]'
                            : 'bg-[#cf3f3a]/14 text-[#cf3f3a]'
                        }`}
                      >
                        {ev.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(ev)}
                        className="p-2 rounded-full glass-subrow hover:bg-[#171411] hover:text-white text-[#171411] cursor-pointer transition-colors"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(ev._id)}
                        className="p-2 rounded-full bg-[#cf3f3a]/14 hover:bg-[#cf3f3a] hover:text-white text-[#cf3f3a] cursor-pointer transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent Bookings */}
        <div className="glass-card rounded-[26px] p-6 space-y-4 overflow-x-auto">
          <h2 className="font-semibold text-lg sm:text-xl text-[#171411]">Recent Ticket Orders</h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-[#5d554d]">No ticket orders yet.</p>
          ) : (
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead>
                <tr className="text-xs uppercase text-[#5d554d] border-b border-[#281e14]/10">
                  <th className="pb-3">Code</th>
                  <th className="pb-3">Attendee</th>
                  <th className="pb-3">Event & Tier</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Check-In</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#281e14]/8">
                {bookings.slice(0, 20).map((b) => (
                  <tr key={b._id} className="hover:bg-white/40 transition-colors">
                    <td className="py-3 font-mono text-xs font-bold text-[#b23e16]">{b.bookingCode}</td>
                    <td className="py-3">
                      <p className="text-[#171411] font-semibold">{b.attendeeName}</p>
                      <p className="text-xs text-[#5d554d]">{b.attendeeEmail}</p>
                    </td>
                    <td className="py-3 text-xs text-[#2f2a25]">
                      {b.event?.title} ({b.tierName} × {b.quantity})
                    </td>
                    <td className="py-3 font-semibold text-[#171411] tabular-nums">
                      ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                          b.checkedIn
                            ? 'bg-[#16895a]/14 text-[#16895a]'
                            : 'bg-[#281e14]/8 text-[#5d554d]'
                        }`}
                      >
                        {b.checkedIn ? 'Checked In' : b.status === 'cancelled' ? 'Cancelled' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create / Edit Event Frosted Modal (Portal + data-lenis-prevent enables smooth wheel & viewport centering) */}
      {modalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-lenis-prevent
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#171411]/65 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-[28px] glass-modal text-white overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-white/12 px-6 sm:px-8 py-5 shrink-0">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full liquid-bubble flex items-center justify-center">
                    <Plus className="w-4 h-4 text-white" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-xl sm:text-2xl text-white">
                      {editingId ? 'Edit Event' : 'Launch New Event'}
                    </h3>
                    <p className="text-xs text-white/60">Configure venue, timing, banner & pass tiers</p>
                  </div>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveEvent}
                noValidate
                data-lenis-prevent
                className="space-y-4 overflow-y-auto flex-1 px-6 sm:px-8 py-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-white/75 block mb-1">
                      Event Title * (min 5 chars)
                    </label>
                    <input
                      value={form.title}
                      onChange={(e) => {
                        setForm({ ...form, title: e.target.value });
                        setFormErrors((p) => ({ ...p, title: '' }));
                      }}
                      placeholder="e.g. Global AI & Design Summit"
                      className={`w-full px-3.5 py-2.5 rounded-xl glass-modal-input text-sm ${
                        formErrors.title ? '!border-[#ff7b74]' : ''
                      }`}
                    />
                    {formErrors.title && (
                      <p className="text-xs text-[#ff8b85] font-semibold mt-1">{formErrors.title}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-white/75 block mb-1">Subtitle</label>
                    <input
                      value={form.subtitle}
                      onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                      placeholder="Short editorial tagline"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-modal-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/75 block mb-1">Category *</label>
                    <GlassSelect
                      dark
                      value={form.category}
                      onChange={(val) => setForm({ ...form, category: val })}
                      options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                      placeholder="Select category"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/75 block mb-1">City *</label>
                    <input
                      value={form.city}
                      onChange={(e) => {
                        setForm({ ...form, city: e.target.value });
                        setFormErrors((p) => ({ ...p, city: '' }));
                      }}
                      placeholder="Ahmedabad, Bengaluru..."
                      className={`w-full px-3.5 py-2.5 rounded-xl glass-modal-input text-sm ${
                        formErrors.city ? '!border-[#ff7b74]' : ''
                      }`}
                    />
                    {formErrors.city && <p className="text-xs text-[#ff8b85] font-semibold mt-1">{formErrors.city}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/75 block mb-1">Venue *</label>
                    <input
                      value={form.venue}
                      onChange={(e) => {
                        setForm({ ...form, venue: e.target.value });
                        setFormErrors((p) => ({ ...p, venue: '' }));
                      }}
                      placeholder="Convention Center / Amphitheatre"
                      className={`w-full px-3.5 py-2.5 rounded-xl glass-modal-input text-sm ${
                        formErrors.venue ? '!border-[#ff7b74]' : ''
                      }`}
                    />
                    {formErrors.venue && (
                      <p className="text-xs text-[#ff8b85] font-semibold mt-1">{formErrors.venue}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/75 block mb-1">Start Date *</label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) => {
                        setForm({ ...form, startDate: e.target.value });
                        setFormErrors((p) => ({ ...p, startDate: '' }));
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl glass-modal-input text-sm [color-scheme:dark] ${
                        formErrors.startDate ? '!border-[#ff7b74]' : ''
                      }`}
                    />
                    {formErrors.startDate && (
                      <p className="text-xs text-[#ff8b85] font-semibold mt-1">{formErrors.startDate}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/75 block mb-1">Start Time</label>
                    <input
                      value={form.startTime}
                      onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl glass-modal-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/75 block mb-1">End Time</label>
                    <input
                      value={form.endTime}
                      onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl glass-modal-input text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-white/75 block mb-1">
                      Description * (min 20 chars)
                    </label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => {
                        setForm({ ...form, description: e.target.value });
                        setFormErrors((p) => ({ ...p, description: '' }));
                      }}
                      placeholder="Describe speakers, format, and what attendees will experience..."
                      className={`w-full px-3.5 py-2.5 rounded-xl glass-modal-input text-sm ${
                        formErrors.description ? '!border-[#ff7b74]' : ''
                      }`}
                    />
                    {formErrors.description && (
                      <p className="text-xs text-[#ff8b85] font-semibold mt-1">{formErrors.description}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/75 block mb-1">Banner Image URL</label>
                    <input
                      value={form.bannerImage}
                      onChange={(e) => {
                        setForm({ ...form, bannerImage: e.target.value });
                        setFormErrors((p) => ({ ...p, bannerImage: '' }));
                      }}
                      placeholder="https://... (optional)"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-modal-input text-sm"
                    />
                    {formErrors.bannerImage && (
                      <p className="text-xs text-[#ff8b85] font-semibold mt-1">{formErrors.bannerImage}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/75 block mb-1">Or Upload Image</label>
                    <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl glass-modal-sub border-dashed !border-[#f07446]/50 text-xs text-[#ff9f78] font-semibold cursor-pointer hover:bg-white/10 transition-colors">
                      <Upload className="w-4 h-4 shrink-0" />
                      <span className="truncate">{bannerFile ? bannerFile.name : 'Choose JPG/PNG/WEBP'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-white/12">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#ff9f78]">Ticket Tiers</label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          ticketTiers: [
                            ...form.ticketTiers,
                            { name: 'VIP Pass', price: 1499, quantity: 50, perksText: 'Front Row, Networking' },
                          ],
                        })
                      }
                      className="px-3 py-1 rounded-full bg-white/10 hover:bg-[#f07446]/25 text-xs font-semibold text-[#ff9f78] cursor-pointer transition-colors"
                    >
                      + Add Tier
                    </button>
                  </div>
                  {formErrors.tiers && <p className="text-xs text-[#ff8b85] font-semibold">{formErrors.tiers}</p>}

                  {form.ticketTiers.map((tier, idx) => (
                    <div key={idx} className="space-y-2 p-3.5 rounded-2xl glass-modal-sub">
                      <div className="grid grid-cols-12 gap-2 items-end">
                        <div className={form.ticketTiers.length > 1 ? 'col-span-5' : 'col-span-6'}>
                          <span className="text-[10px] uppercase tracking-wider text-white/55 block mb-1">Tier Name</span>
                          <input
                            required
                            placeholder="General Pass"
                            value={tier.name}
                            onChange={(e) => {
                              const copy = [...form.ticketTiers];
                              copy[idx].name = e.target.value;
                              setForm({ ...form, ticketTiers: copy });
                            }}
                            className="w-full px-3 py-2 rounded-lg glass-modal-input text-xs"
                          />
                        </div>
                        <div className="col-span-3">
                          <span className="text-[10px] uppercase tracking-wider text-white/55 block mb-1">Price (₹)</span>
                          <input
                            type="number"
                            min={0}
                            required
                            placeholder="499"
                            value={tier.price}
                            onChange={(e) => {
                              const copy = [...form.ticketTiers];
                              copy[idx].price = e.target.value;
                              setForm({ ...form, ticketTiers: copy });
                            }}
                            className="w-full px-3 py-2 rounded-lg glass-modal-input text-xs tabular-nums"
                          />
                        </div>
                        <div className="col-span-3">
                          <span className="text-[10px] uppercase tracking-wider text-white/55 block mb-1">Seats</span>
                          <input
                            type="number"
                            min={1}
                            required
                            placeholder="100"
                            value={tier.quantity}
                            onChange={(e) => {
                              const copy = [...form.ticketTiers];
                              copy[idx].quantity = e.target.value;
                              setForm({ ...form, ticketTiers: copy });
                            }}
                            className="w-full px-3 py-2 rounded-lg glass-modal-input text-xs tabular-nums"
                          />
                        </div>
                        {form.ticketTiers.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                ticketTiers: form.ticketTiers.filter((_, i) => i !== idx),
                              })
                            }
                            className="col-span-1 h-8 flex items-center justify-center rounded-lg bg-[#cf3f3a]/20 hover:bg-[#cf3f3a] text-[#ff8b85] hover:text-white cursor-pointer transition-colors"
                            title="Remove tier"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <input
                        placeholder="Perks (comma separated)"
                        value={tier.perksText}
                        onChange={(e) => {
                          const copy = [...form.ticketTiers];
                          copy[idx].perksText = e.target.value;
                          setForm({ ...form, ticketTiers: copy });
                        }}
                        className="w-full px-3 py-2 rounded-lg glass-modal-input text-xs"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3.5 rounded-full bg-white hover:bg-[#ffe2d4] text-[#171411] font-semibold text-sm cursor-pointer transition-colors shadow-lg"
                >
                  {saving ? 'Saving Event...' : editingId ? 'Save Changes' : 'Submit Event'}
                </button>
              </form>
            </div>
        </div>,
          document.body
        )}
    </div>
  );
}
