import { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X, CreditCard, ShieldCheck, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatCurrency } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { normalizeIndianPhone, validateEmail, validateIndianPhone } from '../utils/validation';

export default function CheckoutModal({ event, tier, quantity, onClose, onSuccess }) {
  const { user } = useAuth();
  const [attendeeName, setAttendeeName] = useState(user?.name || '');
  const [attendeeEmail, setAttendeeEmail] = useState(user?.email || '');
  const [attendeePhone, setAttendeePhone] = useState(normalizeIndianPhone(user?.phone || ''));
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);
  const [gatewayOpen, setGatewayOpen] = useState(false);

  const totalAmount = tier.price * quantity;

  const validate = () => {
    const next = {};
    if (attendeeName.trim().length < 2) next.name = 'Attendee name must be at least 2 characters';
    const emailErr = validateEmail(attendeeEmail);
    if (emailErr) next.email = emailErr;
    const phoneErr = validateIndianPhone(attendeePhone, { required: true });
    if (phoneErr) next.phone = phoneErr;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setProcessing(true);

    const formattedPhone = `+91 ${normalizeIndianPhone(attendeePhone)}`;

    try {
      const { data: orderRes } = await api.post('/bookings/create-order', {
        eventId: event._id,
        tierId: tier._id,
        quantity,
      });

      const { order } = orderRes;

      if (order.mode === 'razorpay' && window.Razorpay && order.keyId) {
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'EventSphere',
          description: `${event.title} — ${tier.name}`,
          order_id: order.orderId,
          handler: async (response) => {
            try {
              const { data } = await api.post('/bookings/confirm', {
                eventId: event._id,
                tierId: tier._id,
                quantity,
                orderId: order.orderId,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                mode: 'razorpay',
                attendeeName: attendeeName.trim(),
                attendeeEmail: attendeeEmail.trim(),
                attendeePhone: formattedPhone,
              });
              toast.success('Payment verified & ticket issued!');
              onSuccess(data.booking);
            } catch (err) {
              toast.error(err.response?.data?.message || 'Booking confirmation failed');
            }
          },
          prefill: {
            name: attendeeName.trim(),
            email: attendeeEmail.trim(),
            contact: formattedPhone,
          },
          modal: {
            ondismiss: () => setGatewayOpen(false),
          },
          theme: { color: '#d9582b' },
        });
        setGatewayOpen(true);
        rzp.open();
        setProcessing(false);
        return;
      }

      await new Promise((r) => setTimeout(r, 700));
      const { data } = await api.post('/bookings/confirm', {
        eventId: event._id,
        tierId: tier._id,
        quantity,
        orderId: order.orderId,
        paymentId: `pay_${Date.now().toString(36)}`,
        mode: order.mode,
        attendeeName: attendeeName.trim(),
        attendeeEmail: attendeeEmail.trim(),
        attendeePhone: formattedPhone,
      });

      toast.success('Booking confirmed! QR E-Ticket generated.');
      onSuccess(data.booking);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setProcessing(false);
    }
  };

  if (gatewayOpen) return null;

  const modalContent = (
    <div
      data-lenis-prevent
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#171411]/65 backdrop-blur-md overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 1, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-[28px] glass-modal text-white overflow-hidden my-auto max-h-[92dvh] flex flex-col"
      >
        <div className="px-6 py-5 border-b border-white/12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full liquid-bubble flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-white" />
            </span>
            <div>
              <h3 className="font-semibold text-lg text-white">Secure Checkout</h3>
              <p className="text-xs text-white/65">Instant QR code + PDF boarding pass</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleConfirmBooking} noValidate className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          <div className="p-4 rounded-2xl glass-modal-sub space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-white font-semibold">{event.title}</span>
            </div>
            <div className="flex justify-between text-xs text-white/70 tabular-nums">
              <span>
                {tier.name} × {quantity}
              </span>
              <span>{formatCurrency(tier.price)} each</span>
            </div>
            <div className="pt-2 border-t border-white/12 flex justify-between items-center">
              <span className="text-sm font-medium text-white/80">Total Payable</span>
              <span className="font-semibold text-2xl text-[#ff9f78] tabular-nums">{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-white/75 font-semibold block mb-1">Attendee Name *</label>
              <input
                type="text"
                value={attendeeName}
                onChange={(e) => {
                  setAttendeeName(e.target.value);
                  setErrors((p) => ({ ...p, name: '' }));
                }}
                className="w-full px-4 py-2.5 rounded-xl glass-modal-input text-sm"
              />
              {errors.name && <p className="text-xs text-[#ff8b85] font-semibold mt-1">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/75 font-semibold block mb-1">Email for Ticket *</label>
                <input
                  type="email"
                  value={attendeeEmail}
                  onChange={(e) => {
                    setAttendeeEmail(e.target.value);
                    setErrors((p) => ({ ...p, email: '' }));
                  }}
                  className="w-full px-4 py-2.5 rounded-xl glass-modal-input text-sm"
                />
                {errors.email && <p className="text-xs text-[#ff8b85] font-semibold mt-1">{errors.email}</p>}
              </div>
              <div>
                <label className="text-xs text-white/75 font-semibold block mb-1">Indian Mobile *</label>
                <div className="flex items-center rounded-xl glass-modal-input overflow-hidden">
                  <span className="px-2.5 py-2.5 text-xs font-bold text-[#ff9f78] bg-[#f07446]/15 border-r border-white/12">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={attendeePhone}
                    onChange={(e) => {
                      setAttendeePhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                      setErrors((p) => ({ ...p, phone: '' }));
                    }}
                    placeholder="9876543210"
                    className="w-full px-3 py-2.5 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none tabular-nums"
                  />
                </div>
                {errors.phone && <p className="text-xs text-[#ff8b85] font-semibold mt-1">{errors.phone}</p>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#ff9f78] bg-[#d9582b]/20 border border-[#f07446]/30 px-3.5 py-2.5 rounded-xl font-medium">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {totalAmount === 0
                ? 'Free community pass — instant confirmation with QR e-ticket.'
                : 'Razorpay checkout ready. Your QR & PDF pass unlocks immediately.'}
            </span>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="w-full py-3.5 rounded-full bg-white hover:bg-[#ffe2d4] text-[#171411] font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer shadow-lg"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing & Generating QR Pass...
              </>
            ) : (
              <>
                {totalAmount === 0 ? <CheckCircle2 className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                {totalAmount === 0 ? 'Claim Free Pass' : `Pay ${formatCurrency(totalAmount)} & Confirm`}
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
