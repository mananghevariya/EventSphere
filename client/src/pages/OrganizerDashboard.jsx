import { useEffect, useRef, useState } from 'react';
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
    <div className="bg-[#f6f4f2] min-h-screen pt-28 pb-20 text-[#232323]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#da352b] font-bold">Organizer Studio</p>
            <h1 className="font-editorial font-bold text-3xl sm:text-4xl text-[#232323] mt-1">
              Events, Analytics & Camera Check-In
            </h1>
          </div>
          <button
            onClick={openCreateModal}
            className="px-6 py-3 rounded-full bg-[#232323] hover:bg-[#da352b] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Create New Event
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'My Events', value: events.length, icon: Calendar, color: 'text-[#da352b]' },
            { label: 'Tickets Sold', value: totalSold, icon: Ticket, color: 'text-[#8a6220]' },
            {
              label: 'Gross Revenue',
              value: `₹${totalRevenue.toLocaleString('en-IN')}`,
              icon: IndianRupee,
              color: 'text-emerald-700',
            },
            { label: 'Checked In', value: checkedInCount, icon: CheckCircle2, color: 'text-[#232323]' },
          ].map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div key={idx} className="bg-white border border-[#232323]/12 rounded-2xl p-5 flex items-center gap-4 shadow-xs">
                <div className="w-11 h-11 rounded-full bg-[#f4e9d2] flex items-center justify-center shrink-0">
                  <Icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
                <div>
                  <p className="font-editorial font-bold text-2xl text-[#232323]">{kpi.value}</p>
                  <p className="text-xs text-[#232323]/65 font-medium">{kpi.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live QR Scanner + Recharts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-[#232323]/12 rounded-2xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <QrCode className="w-5 h-5 text-[#da352b]" />
                <h2 className="font-editorial font-bold text-xl text-[#232323]">Live QR Ticket Check-In</h2>
              </div>
              <button
                type="button"
                onClick={scannerOpen ? stopCamera : startCamera}
                className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  scannerOpen ? 'bg-[#da352b] text-white' : 'bg-[#f4e9d2] hover:bg-[#232323] hover:text-white text-[#232323]'
                }`}
              >
                {scannerOpen ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                {scannerOpen ? 'Stop Camera' : 'Scan via Camera'}
              </button>
            </div>

            {scannerOpen && (
              <div className="rounded-2xl overflow-hidden bg-[#0e0805] border border-[#232323]/20 p-2">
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
                className="flex-1 px-4 py-3 rounded-full bg-[#f6f4f2] border border-[#232323]/15 text-sm text-[#232323] focus:outline-none focus:border-[#da352b]"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-full bg-[#232323] hover:bg-[#da352b] text-white font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors"
              >
                Verify Code
              </button>
            </form>

            {checkInResult && (
              <div
                className={`p-4 rounded-2xl border text-sm ${
                  !checkInResult.ok
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : checkInResult.alreadyCheckedIn
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                }`}
              >
                <p className="font-bold">
                  {checkInResult.ok && !checkInResult.alreadyCheckedIn
                    ? 'Checked In — '
                    : ''}
                  {checkInResult.message}
                </p>
                {checkInResult.booking && (
                  <p className="text-xs mt-1">
                    Attendee: <strong>{checkInResult.booking.attendeeName}</strong> • {checkInResult.booking.tierName}{' '}
                    × {checkInResult.booking.quantity} ({checkInResult.booking.event?.title})
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-[#232323]/12 rounded-2xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-5 h-5 text-[#8a6220]" />
              <h2 className="font-editorial font-bold text-xl text-[#232323]">Ticket Sales vs Capacity</h2>
            </div>
            {chartData.length === 0 ? (
              <p className="text-sm text-[#232323]/60 py-12 text-center">Create events to view live sales charts.</p>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(35,35,35,0.1)" />
                    <XAxis dataKey="name" stroke="#232323" fontSize={11} />
                    <YAxis stroke="#232323" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#232323',
                        borderColor: '#d4a55b',
                        borderRadius: '12px',
                        color: '#f6f4f2',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="Sold" fill="#da352b" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Remaining" fill="#d4a55b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* My Events Table */}
        <div className="bg-white border border-[#232323]/12 rounded-2xl p-6 space-y-4 overflow-x-auto shadow-xs">
          <h2 className="font-editorial font-bold text-xl text-[#232323]">Your Events</h2>
          {loading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-[#f4e9d2]/60" />
          ) : events.length === 0 ? (
            <p className="text-sm text-[#232323]/65">No events created yet. Click "Create New Event" to launch one.</p>
          ) : (
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead>
                <tr className="text-xs uppercase text-[#232323]/60 border-b border-[#232323]/12">
                  <th className="pb-3">Event</th>
                  <th className="pb-3">Date & City</th>
                  <th className="pb-3">Sold / Cap</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232323]/8">
                {events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-[#f6f4f2]/70">
                    <td className="py-3.5 pr-4">
                      <p className="font-bold text-[#232323]">{ev.title}</p>
                      <p className="text-xs text-[#232323]/60">{ev.category}</p>
                    </td>
                    <td className="py-3.5 text-[#232323]/80 text-xs">
                      {formatDate(ev.startDate)} • {ev.city}
                    </td>
                    <td className="py-3.5 text-[#232323] font-semibold">
                      {ev.totalSold} / {ev.totalCapacity}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          ev.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : ev.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {ev.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(ev)}
                        className="p-2 rounded-full bg-[#f4e9d2] hover:bg-[#232323] hover:text-white text-[#232323] cursor-pointer transition-colors"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(ev._id)}
                        className="p-2 rounded-full bg-rose-100 hover:bg-[#da352b] hover:text-white text-rose-700 cursor-pointer transition-colors"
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
        <div className="bg-white border border-[#232323]/12 rounded-2xl p-6 space-y-4 overflow-x-auto shadow-xs">
          <h2 className="font-editorial font-bold text-xl text-[#232323]">Recent Ticket Orders</h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-[#232323]/65">No ticket orders yet.</p>
          ) : (
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead>
                <tr className="text-xs uppercase text-[#232323]/60 border-b border-[#232323]/12">
                  <th className="pb-3">Code</th>
                  <th className="pb-3">Attendee</th>
                  <th className="pb-3">Event & Tier</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Check-In</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232323]/8">
                {bookings.slice(0, 20).map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 font-mono text-xs font-bold text-[#da352b]">{b.bookingCode}</td>
                    <td className="py-3">
                      <p className="text-[#232323] font-semibold">{b.attendeeName}</p>
                      <p className="text-xs text-[#232323]/60">{b.attendeeEmail}</p>
                    </td>
                    <td className="py-3 text-xs text-[#232323]/80">
                      {b.event?.title} ({b.tierName} × {b.quantity})
                    </td>
                    <td className="py-3 font-bold text-[#232323]">₹{(b.totalAmount || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                          b.checkedIn ? 'bg-emerald-100 text-emerald-800' : 'bg-[#f6f4f2] text-[#232323]/65'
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

      {/* Create / Edit Event Modal (data-lenis-prevent enables native wheel scrolling inside modal) */}
      {modalOpen && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0e0805]/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-[#f6f4f2] text-[#232323] border border-[#232323]/15 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#232323]/10 px-6 sm:px-8 py-5 shrink-0 bg-[#f6f4f2]">
              <h3 className="font-editorial font-bold text-2xl text-[#232323]">
                {editingId ? 'Edit Event' : 'Launch New Event'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-2 rounded-full hover:bg-[#232323]/10 cursor-pointer">
                <X className="w-5 h-5 text-[#232323]" />
              </button>
            </div>

            <form
              onSubmit={handleSaveEvent}
              noValidate
              data-lenis-prevent
              className="space-y-4 overflow-y-auto flex-1 px-6 sm:px-8 py-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">Event Title * (min 5 chars)</label>
                  <input
                    value={form.title}
                    onChange={(e) => {
                      setForm({ ...form, title: e.target.value });
                      setFormErrors((p) => ({ ...p, title: '' }));
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#232323] ${
                      formErrors.title ? 'border-[#da352b]' : 'border-[#232323]/15'
                    }`}
                  />
                  {formErrors.title && <p className="text-xs text-[#da352b] font-semibold mt-1">{formErrors.title}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">Subtitle</label>
                  <input
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#232323]/15 text-sm text-[#232323]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#232323]/15 text-sm text-[#232323]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">City *</label>
                  <input
                    value={form.city}
                    onChange={(e) => {
                      setForm({ ...form, city: e.target.value });
                      setFormErrors((p) => ({ ...p, city: '' }));
                    }}
                    placeholder="Ahmedabad, Bengaluru..."
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#232323] ${
                      formErrors.city ? 'border-[#da352b]' : 'border-[#232323]/15'
                    }`}
                  />
                  {formErrors.city && <p className="text-xs text-[#da352b] font-semibold mt-1">{formErrors.city}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">Venue *</label>
                  <input
                    value={form.venue}
                    onChange={(e) => {
                      setForm({ ...form, venue: e.target.value });
                      setFormErrors((p) => ({ ...p, venue: '' }));
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#232323] ${
                      formErrors.venue ? 'border-[#da352b]' : 'border-[#232323]/15'
                    }`}
                  />
                  {formErrors.venue && <p className="text-xs text-[#da352b] font-semibold mt-1">{formErrors.venue}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">Start Date *</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => {
                      setForm({ ...form, startDate: e.target.value });
                      setFormErrors((p) => ({ ...p, startDate: '' }));
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#232323] ${
                      formErrors.startDate ? 'border-[#da352b]' : 'border-[#232323]/15'
                    }`}
                  />
                  {formErrors.startDate && (
                    <p className="text-xs text-[#da352b] font-semibold mt-1">{formErrors.startDate}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">Start Time</label>
                  <input
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#232323]/15 text-sm text-[#232323]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">End Time</label>
                  <input
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#232323]/15 text-sm text-[#232323]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">Description * (min 20 chars)</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => {
                      setForm({ ...form, description: e.target.value });
                      setFormErrors((p) => ({ ...p, description: '' }));
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#232323] ${
                      formErrors.description ? 'border-[#da352b]' : 'border-[#232323]/15'
                    }`}
                  />
                  {formErrors.description && (
                    <p className="text-xs text-[#da352b] font-semibold mt-1">{formErrors.description}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">Banner Image URL</label>
                  <input
                    value={form.bannerImage}
                    onChange={(e) => {
                      setForm({ ...form, bannerImage: e.target.value });
                      setFormErrors((p) => ({ ...p, bannerImage: '' }));
                    }}
                    placeholder="https://... (optional)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#232323]/15 text-sm text-[#232323]"
                  />
                  {formErrors.bannerImage && (
                    <p className="text-xs text-[#da352b] font-semibold mt-1">{formErrors.bannerImage}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#232323]/80 block mb-1">Or Upload Image</label>
                  <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-dashed border-[#da352b]/50 text-xs text-[#da352b] font-semibold cursor-pointer">
                    <Upload className="w-4 h-4" />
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

              <div className="space-y-3 pt-2 border-t border-[#232323]/10">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#da352b]">Ticket Tiers</label>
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
                    className="text-xs font-bold text-[#232323] hover:text-[#da352b] cursor-pointer"
                  >
                    + Add Tier
                  </button>
                </div>
                {formErrors.tiers && <p className="text-xs text-[#da352b] font-semibold">{formErrors.tiers}</p>}

                {form.ticketTiers.map((tier, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 p-3 rounded-2xl bg-white border border-[#232323]/10">
                    <input
                      required
                      placeholder="Tier Name"
                      value={tier.name}
                      onChange={(e) => {
                        const copy = [...form.ticketTiers];
                        copy[idx].name = e.target.value;
                        setForm({ ...form, ticketTiers: copy });
                      }}
                      className="col-span-5 px-3 py-2 rounded-lg bg-[#f6f4f2] text-xs text-[#232323] border border-[#232323]/12"
                    />
                    <input
                      type="number"
                      min={0}
                      required
                      placeholder="Price"
                      value={tier.price}
                      onChange={(e) => {
                        const copy = [...form.ticketTiers];
                        copy[idx].price = e.target.value;
                        setForm({ ...form, ticketTiers: copy });
                      }}
                      className="col-span-3 px-3 py-2 rounded-lg bg-[#f6f4f2] text-xs text-[#232323] border border-[#232323]/12"
                    />
                    <input
                      type="number"
                      min={1}
                      required
                      placeholder="Qty"
                      value={tier.quantity}
                      onChange={(e) => {
                        const copy = [...form.ticketTiers];
                        copy[idx].quantity = e.target.value;
                        setForm({ ...form, ticketTiers: copy });
                      }}
                      className="col-span-3 px-3 py-2 rounded-lg bg-[#f6f4f2] text-xs text-[#232323] border border-[#232323]/12"
                    />
                    {form.ticketTiers.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            ticketTiers: form.ticketTiers.filter((_, i) => i !== idx),
                          })
                        }
                        className="col-span-1 flex items-center justify-center text-[#da352b] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <input
                      placeholder="Perks (comma separated)"
                      value={tier.perksText}
                      onChange={(e) => {
                        const copy = [...form.ticketTiers];
                        copy[idx].perksText = e.target.value;
                        setForm({ ...form, ticketTiers: copy });
                      }}
                      className="col-span-12 px-3 py-2 rounded-lg bg-[#f6f4f2] text-xs text-[#232323] border border-[#232323]/12"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 rounded-full bg-[#232323] hover:bg-[#da352b] text-white font-bold text-sm cursor-pointer transition-colors"
              >
                {saving ? 'Saving Event...' : editingId ? 'Save Changes' : 'Submit Event'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
