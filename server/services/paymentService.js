const crypto = require('crypto');
const Razorpay = require('razorpay');

const isRazorpayConfigured = () =>
  Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

const createPaymentOrder = async ({ amountInInr, receipt }) => {
  if (amountInInr <= 0) {
    return {
      mode: 'free',
      orderId: `free_${receipt}`,
      amount: 0,
      currency: 'INR',
      keyId: null,
    };
  }

  if (isRazorpayConfigured()) {
    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    const order = await instance.orders.create({
      amount: Math.round(amountInInr * 100),
      currency: 'INR',
      receipt,
    });
    return {
      mode: 'razorpay',
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    };
  }

  return {
    mode: 'demo',
    orderId: `demo_ord_${crypto.randomBytes(6).toString('hex')}`,
    amount: Math.round(amountInInr * 100),
    currency: 'INR',
    keyId: null,
  };
};

const verifyPaymentSignature = ({ mode, orderId, paymentId, signature }) => {
  if (mode === 'free' || mode === 'demo') {
    return true;
  }

  if (!isRazorpayConfigured()) return false;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return expected === signature;
};

module.exports = { isRazorpayConfigured, createPaymentOrder, verifyPaymentSignature };
