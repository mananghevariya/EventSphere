const crypto = require('crypto');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { createPaymentOrder, verifyPaymentSignature } = require('../services/paymentService');
const { generateBookingQR, generateTicketPdfBuffer } = require('../services/ticketService');
const { sendBookingConfirmationEmail } = require('../services/emailService');

exports.createOrder = async (req, res, next) => {
  try {
    const { eventId, tierId, quantity } = req.body;
    const qty = Number(quantity) || 1;

    if (qty < 1 || qty > 10) {
      return res.status(400).json({ message: 'Quantity must be between 1 and 10' });
    }

    const event = await Event.findById(eventId);
    if (!event || event.status !== 'approved') {
      return res.status(404).json({ message: 'Approved event not found' });
    }

    const tier = event.ticketTiers.id(tierId);
    if (!tier) {
      return res.status(404).json({ message: 'Selected ticket tier not found' });
    }

    const available = tier.quantity - tier.sold;
    if (available < qty) {
      return res.status(400).json({ message: `Only ${available} tickets left in ${tier.name}` });
    }

    const totalAmount = tier.price * qty;
    const receipt = `rcpt_${Date.now().toString(36)}`;
    const order = await createPaymentOrder({ amountInInr: totalAmount, receipt });

    res.json({
      order,
      summary: {
        eventId: event._id,
        eventTitle: event.title,
        tierId: tier._id,
        tierName: tier.name,
        quantity: qty,
        unitPrice: tier.price,
        totalAmount,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyAndConfirmBooking = async (req, res, next) => {
  try {
    const {
      eventId,
      tierId,
      quantity,
      orderId,
      paymentId,
      signature,
      mode = 'demo',
      attendeeName,
      attendeeEmail,
      attendeePhone,
    } = req.body;

    const qty = Number(quantity) || 1;
    const isValid = verifyPaymentSignature({ mode, orderId, paymentId, signature });
    if (!isValid) {
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    const targetEvent = await Event.findOne({ _id: eventId, status: 'approved' });
    if (!targetEvent) {
      return res.status(404).json({ message: 'Approved event not found' });
    }
    const targetTier = targetEvent.ticketTiers.id(tierId);
    if (!targetTier) {
      return res.status(404).json({ message: 'Selected ticket tier not found' });
    }
    if (targetTier.quantity - targetTier.sold < qty) {
      return res.status(400).json({
        message: `Only ${targetTier.quantity - targetTier.sold} tickets left in ${targetTier.name}`,
      });
    }

    // Atomic inventory reservation check & increment (uses standard $lte inside $elemMatch)
    const maxAllowedSold = targetTier.quantity - qty;
    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        status: 'approved',
        ticketTiers: {
          $elemMatch: {
            _id: tierId,
            sold: { $lte: maxAllowedSold },
          },
        },
      },
      {
        $inc: {
          'ticketTiers.$.sold': qty,
          totalSold: qty,
        },
      },
      { new: true }
    );

    if (!event) {
      return res.status(400).json({ message: 'Tickets sold out or event unavailable' });
    }

    const tier = event.ticketTiers.id(tierId);
    const totalAmount = tier.price * qty;
    const bookingCode = `ES-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const { qrCodeDataUrl, qrPayload } = await generateBookingQR({
      bookingCode,
      eventId: event._id,
      userId: req.user._id,
      tierName: tier.name,
      quantity: qty,
    });

    const booking = await Booking.create({
      bookingCode,
      user: req.user._id,
      event: event._id,
      tierId: tier._id,
      tierName: tier.name,
      quantity: qty,
      unitPrice: tier.price,
      totalAmount,
      paymentStatus: 'paid',
      paymentMethod: totalAmount === 0 ? 'free' : mode === 'razorpay' ? 'razorpay' : 'demo_card',
      paymentId: paymentId || `pay_${crypto.randomBytes(5).toString('hex')}`,
      orderId: orderId || `ord_${crypto.randomBytes(5).toString('hex')}`,
      qrCodeDataUrl,
      qrPayload,
      attendeeName: attendeeName || req.user.name,
      attendeeEmail: attendeeEmail || req.user.email,
      attendeePhone: attendeePhone || req.user.phone || '',
      status: 'confirmed',
    });

    // Send confirmation email asynchronously so SMTP latency/cloud port blocks never delay ticket issuance
    sendBookingConfirmationEmail({
      to: booking.attendeeEmail,
      attendeeName: booking.attendeeName,
      eventTitle: event.title,
      bookingCode: booking.bookingCode,
      tierName: booking.tierName,
      quantity: booking.quantity,
      totalAmount: booking.totalAmount,
    }).catch((err) => console.warn('Async email error:', err.message));

    const populated = await Booking.findById(booking._id).populate(
      'event',
      'title startDate startTime venue city bannerImage category'
    );

    res.status(201).json({ booking: populated, message: 'Ticket booked successfully!' });
  } catch (error) {
    next(error);
  }
};

exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event', 'title startDate startTime venue city bannerImage category')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

exports.downloadTicketPdf = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('event');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (req.user.role !== 'admin' && booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to download this ticket' });
    }

    const pdfBuffer = await generateTicketPdfBuffer(booking, booking.event);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="EventSphere-${booking.bookingCode}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (req.user.role !== 'admin' && booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }
    if (booking.checkedIn) {
      return res.status(400).json({ message: 'Checked-in tickets cannot be cancelled' });
    }

    booking.status = 'cancelled';
    booking.paymentStatus = booking.totalAmount > 0 ? 'refunded' : 'paid';
    await booking.save();

    await Event.updateOne(
      { _id: booking.event, 'ticketTiers._id': booking.tierId },
      {
        $inc: {
          'ticketTiers.$.sold': -booking.quantity,
          totalSold: -booking.quantity,
        },
      }
    );

    res.json({ booking, message: 'Booking cancelled and seats restored' });
  } catch (error) {
    next(error);
  }
};

exports.verifyQrCheckIn = async (req, res, next) => {
  try {
    const { bookingCode } = req.body;
    if (!bookingCode) {
      return res.status(400).json({ message: 'Booking code or QR payload is required' });
    }

    let code = bookingCode.trim().toUpperCase();
    // Allow pasting raw JSON QR payload too
    if (bookingCode.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(bookingCode.trim());
        if (parsed.code) code = String(parsed.code).toUpperCase();
      } catch {
        // Treat as plain code
      }
    }

    const booking = await Booking.findOne({ bookingCode: code }).populate('event', 'title organizer venue startDate');
    if (!booking) {
      return res.status(404).json({ valid: false, message: 'Invalid booking code' });
    }

    if (
      req.user.role !== 'admin' &&
      booking.event?.organizer?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ valid: false, message: 'This ticket belongs to another organizer event' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ valid: false, message: 'Ticket is cancelled', booking });
    }

    if (booking.checkedIn) {
      return res.status(200).json({
        valid: true,
        alreadyCheckedIn: true,
        message: `Already checked in at ${new Date(booking.checkedInAt).toLocaleString()}`,
        booking,
      });
    }

    booking.checkedIn = true;
    booking.checkedInAt = new Date();
    await booking.save();

    res.json({
      valid: true,
      alreadyCheckedIn: false,
      message: 'Check-in verified successfully!',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

exports.getOrganizerBookings = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).select('_id');
    const eventIds = events.map((e) => e._id);
    const bookings = await Booking.find({ event: { $in: eventIds } })
      .populate('event', 'title startDate city')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};
