import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Calendar, MapPin, CheckCircle2, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatCurrency, formatDate } from '../utils/api';

export default function TicketModal({ booking, onClose }) {
  if (!booking) return null;

  const handleDownloadPdf = async () => {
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
      toast.success('E-Ticket PDF downloaded!');
    } catch {
      toast.error('Failed to download PDF ticket');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0e0805]/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 1, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          className="relative w-full max-w-lg rounded-3xl bg-[#f4e9d2] text-[#1a0e05] overflow-hidden shadow-2xl border-2 border-[#d4a55b]"
        >
          {/* Metallic Gold & Espresso Header */}
          <div className="bg-gradient-to-r from-[#0e0805] via-[#22150c] to-[#0e0805] px-6 py-5 border-b border-[#d4a55b]/40 flex items-center justify-between text-[#f4e9d2]">
            <div className="flex items-center gap-2.5">
              <Ticket className="w-5 h-5 text-[#f2d9a1]" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#d4a55b] font-bold">
                  Official Boarding Pass
                </p>
                <h3 className="font-editorial-sc font-bold text-lg text-[#f2d9a1]">{booking.bookingCode}</h3>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#f4e9d2] cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            <div className="flex flex-col sm:flex-row gap-5 items-center">
              <div className="bg-white p-3 rounded-2xl border border-[#232323]/15 shadow-sm shrink-0">
                <img src={booking.qrCodeDataUrl} alt={`QR ${booking.bookingCode}`} className="w-36 h-36 object-contain" />
              </div>

              <div className="space-y-2.5 text-sm flex-1 w-full">
                <h4 className="font-editorial font-bold text-xl text-[#1a0e05] leading-snug">
                  {booking.event?.title}
                </h4>
                <p className="flex items-center gap-2 text-[#5f4b33] text-xs font-medium">
                  <Calendar className="w-4 h-4 text-[#da352b] shrink-0" />
                  {formatDate(booking.event?.startDate)} • {booking.event?.startTime}
                </p>
                <p className="flex items-center gap-2 text-[#5f4b33] text-xs font-medium">
                  <MapPin className="w-4 h-4 text-[#7a5418] shrink-0" />
                  {booking.event?.venue}, {booking.event?.city}
                </p>
                <div className="pt-1 flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#232323] text-[#f4e9d2] text-xs font-bold">
                    {booking.tierName} × {booking.quantity}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                      booking.checkedIn
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#e5d9bf] text-[#3c281b] border border-[#3c281b]/20'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {booking.checkedIn ? 'Checked In (Verified)' : booking.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-white/80 border border-[#232323]/12 text-xs">
              <div>
                <span className="text-[#5f4b33] block">Attendee</span>
                <strong className="text-[#1a0e05] text-sm">{booking.attendeeName}</strong>
              </div>
              <div>
                <span className="text-[#5f4b33] block">Amount Paid</span>
                <strong className="text-[#da352b] text-sm">{formatCurrency(booking.totalAmount)}</strong>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleDownloadPdf}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#232323] hover:bg-[#da352b] text-[#f6f4f2] font-bold text-sm transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download PDF Ticket
              </button>
              <button
                onClick={onClose}
                className="px-5 py-3 rounded-full bg-white border border-[#232323]/20 hover:bg-[#e5d9bf] text-sm font-semibold text-[#232323] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
