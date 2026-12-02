import { createPortal } from 'react-dom';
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

  const content = (
    <AnimatePresence>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#171411]/70 backdrop-blur-md overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 1, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-lg rounded-[28px] glass-modal text-white overflow-hidden my-auto max-h-[92dvh] overflow-y-auto"
        >
          {/* Smoked Glass Header with Liquid Teal Accent */}
          <div className="px-6 py-5 border-b border-white/12 flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full liquid-bubble flex items-center justify-center">
                <Ticket className="w-4 h-4 text-white" />
              </span>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#ff9f78] font-semibold">
                  Official Boarding Pass
                </p>
                <h3 className="font-mono font-bold text-lg text-white">{booking.bookingCode}</h3>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            <div className="flex flex-col sm:flex-row gap-5 items-center">
              <div className="bg-white p-3 rounded-2xl shadow-md shrink-0">
                <img src={booking.qrCodeDataUrl} alt={`QR ${booking.bookingCode}`} className="w-36 h-36 object-contain" />
              </div>

              <div className="space-y-2.5 text-sm flex-1 w-full">
                <h4 className="font-semibold text-xl text-white leading-snug">
                  {booking.event?.title}
                </h4>
                <p className="flex items-center gap-2 text-white/75 text-xs font-medium">
                  <Calendar className="w-4 h-4 text-[#ff9f78] shrink-0" />
                  {formatDate(booking.event?.startDate)} • {booking.event?.startTime}
                </p>
                <p className="flex items-center gap-2 text-white/75 text-xs font-medium">
                  <MapPin className="w-4 h-4 text-[#ff9f78] shrink-0" />
                  {booking.event?.venue}, {booking.event?.city}
                </p>
                <div className="pt-1 flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/15 border border-white/20 text-white text-xs font-semibold">
                    {booking.tierName} × {booking.quantity}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 ${
                      booking.checkedIn
                        ? 'bg-[#16895a] text-white'
                        : 'liquid-bubble text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {booking.checkedIn ? 'Checked In (Verified)' : booking.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl glass-modal-sub text-xs">
              <div>
                <span className="text-white/60 block">Attendee</span>
                <strong className="text-white text-sm">{booking.attendeeName}</strong>
              </div>
              <div>
                <span className="text-white/60 block">Amount Paid</span>
                <strong className="text-[#ff9f78] text-sm tabular-nums">{formatCurrency(booking.totalAmount)}</strong>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleDownloadPdf}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#ffe2d4] text-[#171411] font-semibold text-sm transition-colors cursor-pointer shadow-md"
              >
                <Download className="w-4 h-4" />
                Download PDF Ticket
              </button>
              <button
                onClick={onClose}
                className="px-5 py-3 rounded-full glass-modal-sub hover:bg-white/15 text-sm font-semibold text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
}
