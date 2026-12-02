import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  Calendar,
  IndianRupee,
  Clock,
  CheckCircle2,
  XCircle,
  Star,
  UserCheck,
  UserX,
  BarChart3,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import api, { formatDate } from '../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [categoryStats, setCategoryStats] = useState([]);
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, eRes, uRes, bRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/events'),
        api.get('/admin/users'),
        api.get('/admin/bookings'),
      ]);
      setStats(sRes.data.stats);
      setCategoryStats(sRes.data.categoryStats || []);
      setEvents(eRes.data.events || []);
      setUsers(uRes.data.users || []);
      setBookings(bRes.data.bookings || []);
    } catch {
      toast.error('Failed to load admin console');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleEventUpdate = async (eventId, payload) => {
    try {
      await api.put(`/admin/events/${eventId}/status`, payload);
      toast.success('Event status updated');
      loadAll();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleToggleUser = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/toggle`);
      toast.success('User status updated');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update user');
    }
  };

  if (loading || !stats) {
    return (
      <div className="pt-8 pb-20 max-w-7xl mx-auto px-4 sm:px-7">
        <div className="h-64 rounded-[28px] glass-card animate-pulse" />
      </div>
    );
  }

  const chartData = categoryStats.map((c) => ({
    category: c._id,
    TicketsSold: c.sold || 0,
    Events: c.count || 0,
  }));

  return (
    <div className="pt-6 pb-20 px-4 sm:px-7 text-[#171411]">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#ff9f78] font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Platform Administration
          </p>
          <h1 className="font-semibold text-3xl sm:text-4xl tracking-[-0.03em] text-white mt-1">
            Admin Control Console
          </h1>
        </div>

        {/* Glassy v42 KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {[
            {
              label: 'Total Revenue',
              value: `₹${(stats.totalRevenue || 0).toLocaleString('en-IN')}`,
              icon: IndianRupee,
              color: 'text-[#16895a]',
              sub: 'Confirmed collections',
            },
            {
              label: 'Confirmed Bookings',
              value: stats.totalBookings,
              icon: CheckCircle2,
              color: 'text-[#d9582b]',
              sub: 'Active QR passes',
            },
            {
              label: 'Pending Approvals',
              value: stats.pendingEvents,
              icon: Clock,
              color: 'text-[#a8670c]',
              sub: 'Review queue',
            },
            {
              label: 'Users & Organizers',
              value: stats.totalUsers + stats.totalOrganizers,
              icon: Users,
              color: 'text-[#7450d0]',
              sub: 'Registered accounts',
            },
          ].map((k, idx) => {
            const Icon = k.icon;
            return (
              <div
                key={idx}
                className="group glass-card rounded-[24px] p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-white/95 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs sm:text-sm font-medium text-[#2f2a25]">{k.label}</p>
                  <div className="w-9 h-9 rounded-full bg-white/80 border border-[#281e14]/10 group-hover:bg-[#d9582b] group-hover:text-white group-hover:-rotate-12 flex items-center justify-center shrink-0 transition-all">
                    <Icon className={`w-4 h-4 ${k.color} group-hover:text-white`} />
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-2xl sm:text-3xl tracking-[-0.035em] text-[#171411] tabular-nums">
                    {k.value}
                  </p>
                  <p className="text-[11px] font-medium text-[#5d554d] mt-1">{k.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recharts Analytics */}
        <div className="glass-card rounded-[26px] p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-semibold text-lg sm:text-xl text-[#171411] flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#d9582b]" /> Ticket Demand by Category
            </h2>
            <span className="text-xs font-semibold text-[#5d554d] glass-subrow px-3 py-1 rounded-full">
              {categoryStats.length} active categories
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(40,30,20,0.08)" />
                <XAxis dataKey="category" stroke="#5d554d" fontSize={11} />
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
                <Bar dataKey="TicketsSold" name="Tickets Sold" fill="#d9582b" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Event Moderation */}
        <div className="glass-card rounded-[26px] p-6 space-y-4 overflow-x-auto">
          <h2 className="font-semibold text-lg sm:text-xl text-[#171411] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#d9582b]" /> Event Moderation & Spotlight
          </h2>
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead>
              <tr className="text-xs uppercase text-[#5d554d] border-b border-[#281e14]/10">
                <th className="pb-3">Event</th>
                <th className="pb-3">Organizer</th>
                <th className="pb-3">Date & City</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Featured</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#281e14]/8">
              {events.map((ev) => (
                <tr key={ev._id} className="hover:bg-white/40 transition-colors">
                  <td className="py-3.5 pr-3">
                    <p className="font-semibold text-[#171411]">{ev.title}</p>
                    <p className="text-xs text-[#5d554d]">{ev.category}</p>
                  </td>
                  <td className="py-3.5 text-xs text-[#2f2a25]">
                    {ev.organizer?.organizationName || ev.organizer?.name}
                  </td>
                  <td className="py-3.5 text-xs text-[#2f2a25] tabular-nums">
                    {formatDate(ev.startDate)} • {ev.city}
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
                  <td className="py-3.5">
                    <button
                      onClick={() => handleEventUpdate(ev._id, { isFeatured: !ev.isFeatured })}
                      className={`p-1.5 rounded-full border cursor-pointer transition-colors ${
                        ev.isFeatured
                          ? 'bg-[#d69628]/20 border-[#a8670c]/40 text-[#a8670c]'
                          : 'bg-white/60 border-[#281e14]/10 text-[#8a8279]/50'
                      }`}
                      title="Toggle Featured"
                    >
                      <Star className={`w-4 h-4 ${ev.isFeatured ? 'fill-current' : ''}`} />
                    </button>
                  </td>
                  <td className="py-3.5 text-right space-x-2">
                    {ev.status !== 'approved' && (
                      <button
                        onClick={() => handleEventUpdate(ev._id, { status: 'approved' })}
                        className="px-3 py-1.5 rounded-full bg-[#16895a]/14 hover:bg-[#16895a] hover:text-white text-[#16895a] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                    )}
                    {ev.status !== 'rejected' && (
                      <button
                        onClick={() => handleEventUpdate(ev._id, { status: 'rejected' })}
                        className="px-3 py-1.5 rounded-full bg-[#cf3f3a]/14 hover:bg-[#cf3f3a] hover:text-white text-[#cf3f3a] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* User Management */}
        <div className="glass-card rounded-[26px] p-6 space-y-4 overflow-x-auto">
          <h2 className="font-semibold text-lg sm:text-xl text-[#171411]">User & Organizer Accounts</h2>
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead>
              <tr className="text-xs uppercase text-[#5d554d] border-b border-[#281e14]/10">
                <th className="pb-3">Name</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#281e14]/8">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-white/40 transition-colors">
                  <td className="py-3 font-semibold text-[#171411]">{u.name}</td>
                  <td className="py-3 text-xs text-[#5d554d]">{u.email}</td>
                  <td className="py-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#d9582b]/14 text-[#b23e16] text-xs uppercase font-semibold">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={`text-xs font-semibold ${u.isActive ? 'text-[#16895a]' : 'text-[#cf3f3a]'}`}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleToggleUser(u._id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          u.isActive
                            ? 'bg-[#cf3f3a]/14 text-[#cf3f3a] hover:bg-[#cf3f3a] hover:text-white'
                            : 'bg-[#16895a]/14 text-[#16895a] hover:bg-[#16895a] hover:text-white'
                        }`}
                      >
                        {u.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        {u.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Bookings */}
        <div className="glass-card rounded-[26px] p-6 space-y-4 overflow-x-auto">
          <h2 className="font-semibold text-lg sm:text-xl text-[#171411]">Recent Platform Bookings</h2>
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead>
              <tr className="text-xs uppercase text-[#5d554d] border-b border-[#281e14]/10">
                <th className="pb-3">Booking Code</th>
                <th className="pb-3">Attendee</th>
                <th className="pb-3">Event</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#281e14]/8">
              {bookings.slice(0, 12).map((b) => (
                <tr key={b._id} className="hover:bg-white/40 transition-colors">
                  <td className="py-3 font-mono text-xs font-bold text-[#b23e16]">{b.bookingCode}</td>
                  <td className="py-3 text-xs font-semibold text-[#171411]">{b.attendeeName}</td>
                  <td className="py-3 text-xs text-[#2f2a25]">{b.event?.title}</td>
                  <td className="py-3 font-semibold text-[#171411] tabular-nums">
                    ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 text-xs uppercase font-semibold text-[#16895a]">{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
