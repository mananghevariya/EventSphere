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
      <div className="min-h-screen pt-28 max-w-7xl mx-auto px-4">
        <div className="h-64 rounded-3xl bg-[#e5d9bf]/60 animate-pulse" />
      </div>
    );
  }

  const chartData = categoryStats.map((c) => ({
    category: c._id,
    TicketsSold: c.sold || 0,
    Events: c.count || 0,
  }));

  return (
    <div className="bg-[#f6f4f2] min-h-screen pt-28 pb-20 text-[#232323]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#da352b] font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Platform Administration
          </p>
          <h1 className="font-editorial font-bold text-3xl sm:text-4xl text-[#232323] mt-1">Admin Control Console</h1>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Revenue',
              value: `₹${(stats.totalRevenue || 0).toLocaleString('en-IN')}`,
              icon: IndianRupee,
              color: 'text-emerald-700',
            },
            { label: 'Confirmed Bookings', value: stats.totalBookings, icon: CheckCircle2, color: 'text-[#da352b]' },
            { label: 'Pending Approvals', value: stats.pendingEvents, icon: Clock, color: 'text-[#8a6220]' },
            {
              label: 'Users & Organizers',
              value: stats.totalUsers + stats.totalOrganizers,
              icon: Users,
              color: 'text-[#232323]',
            },
          ].map((k, idx) => {
            const Icon = k.icon;
            return (
              <div key={idx} className="bg-white border border-[#232323]/12 rounded-2xl p-5 flex items-center gap-4 shadow-xs">
                <div className="w-11 h-11 rounded-full bg-[#f4e9d2] flex items-center justify-center shrink-0">
                  <Icon className={`w-5 h-5 ${k.color}`} />
                </div>
                <div>
                  <p className="font-editorial font-bold text-2xl text-[#232323]">{k.value}</p>
                  <p className="text-xs text-[#232323]/65 font-medium">{k.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recharts Analytics */}
        <div className="bg-white border border-[#232323]/12 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-editorial font-bold text-xl text-[#232323] flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#da352b]" /> Ticket Demand by Category
            </h2>
            <span className="text-xs font-semibold text-[#232323]/60">{categoryStats.length} active categories</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(35,35,35,0.1)" />
                <XAxis dataKey="category" stroke="#232323" fontSize={11} />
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
                <Bar dataKey="TicketsSold" name="Tickets Sold" fill="#da352b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Event Moderation */}
        <div className="bg-white border border-[#232323]/12 rounded-2xl p-6 space-y-4 overflow-x-auto shadow-xs">
          <h2 className="font-editorial font-bold text-xl text-[#232323] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#da352b]" /> Event Moderation & Spotlight
          </h2>
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead>
              <tr className="text-xs uppercase text-[#232323]/60 border-b border-[#232323]/12">
                <th className="pb-3">Event</th>
                <th className="pb-3">Organizer</th>
                <th className="pb-3">Date & City</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Featured</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232323]/8">
              {events.map((ev) => (
                <tr key={ev._id}>
                  <td className="py-3.5 pr-3">
                    <p className="font-bold text-[#232323]">{ev.title}</p>
                    <p className="text-xs text-[#232323]/60">{ev.category}</p>
                  </td>
                  <td className="py-3.5 text-xs text-[#232323]/80">
                    {ev.organizer?.organizationName || ev.organizer?.name}
                  </td>
                  <td className="py-3.5 text-xs text-[#232323]/80">
                    {formatDate(ev.startDate)} • {ev.city}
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
                  <td className="py-3.5">
                    <button
                      onClick={() => handleEventUpdate(ev._id, { isFeatured: !ev.isFeatured })}
                      className={`p-1.5 rounded-full border cursor-pointer ${
                        ev.isFeatured
                          ? 'bg-[#f4e9d2] border-[#d4a55b] text-[#8a6220]'
                          : 'bg-[#f6f4f2] border-[#232323]/10 text-[#232323]/30'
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
                        className="px-3 py-1.5 rounded-full bg-emerald-100 hover:bg-emerald-700 hover:text-white text-emerald-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                    )}
                    {ev.status !== 'rejected' && (
                      <button
                        onClick={() => handleEventUpdate(ev._id, { status: 'rejected' })}
                        className="px-3 py-1.5 rounded-full bg-rose-100 hover:bg-[#da352b] hover:text-white text-rose-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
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
        <div className="bg-white border border-[#232323]/12 rounded-2xl p-6 space-y-4 overflow-x-auto shadow-xs">
          <h2 className="font-editorial font-bold text-xl text-[#232323]">User & Organizer Accounts</h2>
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead>
              <tr className="text-xs uppercase text-[#232323]/60 border-b border-[#232323]/12">
                <th className="pb-3">Name</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232323]/8">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3 font-bold text-[#232323]">{u.name}</td>
                  <td className="py-3 text-xs text-[#232323]/75">{u.email}</td>
                  <td className="py-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f4e9d2] text-[#3a2815] text-xs uppercase font-bold">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={`text-xs font-bold ${u.isActive ? 'text-emerald-700' : 'text-[#da352b]'}`}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleToggleUser(u._id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          u.isActive
                            ? 'bg-rose-100 text-rose-800 hover:bg-[#da352b] hover:text-white'
                            : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-700 hover:text-white'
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
        <div className="bg-white border border-[#232323]/12 rounded-2xl p-6 space-y-4 overflow-x-auto shadow-xs">
          <h2 className="font-editorial font-bold text-xl text-[#232323]">Recent Platform Bookings</h2>
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead>
              <tr className="text-xs uppercase text-[#232323]/60 border-b border-[#232323]/12">
                <th className="pb-3">Booking Code</th>
                <th className="pb-3">Attendee</th>
                <th className="pb-3">Event</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232323]/8">
              {bookings.slice(0, 12).map((b) => (
                <tr key={b._id}>
                  <td className="py-3 font-mono text-xs font-bold text-[#da352b]">{b.bookingCode}</td>
                  <td className="py-3 text-xs font-semibold text-[#232323]">{b.attendeeName}</td>
                  <td className="py-3 text-xs text-[#232323]/80">{b.event?.title}</td>
                  <td className="py-3 font-bold text-[#232323]">₹{(b.totalAmount || 0).toLocaleString('en-IN')}</td>
                  <td className="py-3 text-xs uppercase font-bold text-emerald-700">{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
