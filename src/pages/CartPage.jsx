import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  ArrowLeft,
  Image as ImageIcon,
  FileText,
  Printer,
  Phone,
  ShieldAlert,
  X,
  AlertCircle,
} from 'lucide-react';
import useCart, {
  updateCartQuantity,
  removeFromCart,
} from '../hooks/useCart.js';
import { formatPriceINR, parsePrice, getDisplayProductCode } from '../lib/catalog.js';
import {
  ADMIN_WHATSAPP_NUMBER,
  ADMIN_PHONE_DISPLAY,
  ADMIN_PHONE_TEL,
} from '../config/store.js';
import { supabase } from '../lib/supabase.js';

const FULFILLMENT_OPTIONS = ['Store Pickup', 'Local Delivery'];
const PAYMENT_OPTIONS = ['UPI', 'Cash', 'Card', 'EMI'];

function generateOrderId() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MM-${yyyy}${mm}${dd}-${rand}`;
}

export default function CartPage() {
  const { items, totalCount, subtotal } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [fulfillment, setFulfillment] = useState('Store Pickup');
  const [paymentPreference, setPaymentPreference] = useState('UPI');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [fallbackOrderId] = useState(() => generateOrderId());
  const [reservationSlip, setReservationSlip] = useState(null);
  const [savingOrder, setSavingOrder] = useState(false);

  const isLocalDelivery = fulfillment === 'Local Delivery';

  const buildWhatsAppMessage = (slip = null) => {
    const orderId = slip ? slip.orderId : fallbackOrderId;
    const createdAt =
      slip?.createdAt ||
      new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    const slipItems = slip ? slip.items : items;
    const slipTotal = slip ? slip.subtotal : subtotal;
    const nameValue = slip ? slip.customerName : customerName.trim();
    const phoneValue = slip ? slip.phone : phone.trim();
    const fulfillmentValue = slip ? slip.fulfillment : fulfillment;
    const paymentValue = slip ? slip.paymentPreference : paymentPreference;
    const addressValue = slip ? slip.deliveryAddress : deliveryAddress.trim();
    const landmarkValue = slip ? slip.landmark : landmark.trim();
    const noteValue = slip ? slip.note : note.trim();

    const fullAddress =
      fulfillmentValue === 'Local Delivery' && addressValue
        ? `${addressValue}${landmarkValue ? ` (Landmark: ${landmarkValue})` : ''}`
        : '';

    const lines = [
      'MAX MOBILES — ORDER RESERVATION E-BILL',
      `Order ID: ${orderId}`,
      `Date/Time: ${createdAt}`,
      `Name: ${nameValue || 'Customer'}`,
      `Phone: ${phoneValue || 'Not provided'}`,
      `Fulfillment: ${fulfillmentValue}`,
      ...(fullAddress ? [`Address: ${fullAddress}`] : []),
      `Payment: ${paymentValue} (Pending QR Verification)`,
      ...(noteValue ? [`Note: ${noteValue}`] : []),
      '',
      'Items:',
      ...slipItems.map((item, idx) => {
        const code = getDisplayProductCode(item);
        const specs = item.storage ? ` (${item.storage})` : '';
        const unit = formatPriceINR(item.price);
        const lineTotal = formatPriceINR(
          parsePrice(item.price) * Number(item.quantity || 1),
        );
        return `${idx + 1}. [${code}] ${item.name}${specs} × ${item.quantity} @ ${unit} = ${lineTotal}`;
      }),
      '',
      `Total Amount: ${formatPriceINR(slipTotal)}`,
      '',
      'No online payments on website — please verify stock and share official QR on WhatsApp.',
      '',
      'View / Download Official E-Bill:',
      `${window.location.origin}/bill/${orderId}`,
    ];

    return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      lines.join('\n'),
    )}`;
  };

  const persistOrderToSupabase = async (slip) => {
    if (!supabase || !slip || slip.savedToDb) return;
    const serializedItems = slip.items.map((item) => ({
      product_code: getDisplayProductCode(item),
      name: item.name,
      brand: item.brand || null,
      storage: item.storage || null,
      price: parsePrice(item.price),
      qty: Number(item.quantity || 1),
      imei_number: item.imei_number || null,
    }));

    const { error } = await supabase.from('orders').insert([
      {
        order_id: slip.orderId,
        customer_name: slip.customerName,
        customer_phone: slip.phone,
        customer_notes: slip.note || null,
        fulfillment: slip.fulfillment,
        delivery_address: slip.deliveryAddress
          ? `${slip.deliveryAddress}${slip.landmark ? ` (Landmark: ${slip.landmark})` : ''}`
          : null,
        payment_preference: slip.paymentPreference,
        items: serializedItems,
        total_amount: slip.subtotal,
      },
    ]);

    if (!error) {
      setReservationSlip((prev) =>
        prev && prev.orderId === slip.orderId ? { ...prev, savedToDb: true } : prev,
      );
    }
  };

  const handleGenerateSlip = async (e) => {
    e.preventDefault();
    const trimmedName = customerName.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = deliveryAddress.trim();

    if (!trimmedName) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!trimmedPhone || trimmedPhone.replace(/\D/g, '').length < 7) {
      setFormError('Please enter a valid WhatsApp or mobile number.');
      return;
    }
    if (isLocalDelivery && !trimmedAddress) {
      setFormError('Please enter your full delivery address & pincode.');
      return;
    }

    setFormError('');
    setSavingOrder(true);
    const newSlip = {
      orderId: generateOrderId(),
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customerName: trimmedName,
      phone: trimmedPhone,
      fulfillment,
      paymentPreference,
      deliveryAddress: isLocalDelivery ? trimmedAddress : '',
      landmark: isLocalDelivery ? landmark.trim() : '',
      note: note.trim(),
      items: items.map((item) => ({ ...item })),
      subtotal,
      savedToDb: false,
    };

    setReservationSlip(newSlip);
    try {
      await persistOrderToSupabase(newSlip);
    } catch {
      // Non-blocking: customer can still view/print/send slip
    } finally {
      setSavingOrder(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 bg-white">
      <div className="mb-6 sm:mb-8 border-b border-[#E5E5E5] pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1428A0]">
          MAX MOBILES • OMR Chennai
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-black">
          Your Cart
        </h1>
        <p className="mt-1 text-sm text-[#555555]">
          {totalCount} item{totalCount === 1 ? '' : 's'} selected
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-[#E5E5E5] bg-[#F5F5F7] px-6 py-16 text-center animate-fade-in">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white border border-[#E5E5E5] text-black">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-black">
            Your cart is empty
          </h2>
          <p className="mt-2 text-sm text-[#555555] max-w-md mx-auto">
            Browse Today&apos;s Stock and tap &ldquo;Add to Cart&rdquo; on any phone or gadget
            to generate your Order Reservation Slip.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1428A0] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-7 space-y-3 sm:space-y-4">
            {items.map((item) => {
              const lineTotal = parsePrice(item.price) * Number(item.quantity || 1);
              return (
                <article
                  key={item.id}
                  className="flex gap-3.5 sm:gap-5 rounded-2xl sm:rounded-3xl bg-[#F7F7F7] border border-[#E5E5E5] p-3.5 sm:p-5"
                >
                  <Link
                    to={`/product/${item.id}`}
                    className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-[#E5E5E5] flex items-center justify-center"
                  >
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-7 w-7 text-[#A1A1AA]" />
                    )}
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold text-[#1428A0] bg-white border border-[#E5E5E5] rounded-full px-2 py-0.5">
                            {getDisplayProductCode(item)}
                          </span>
                          {item.brand && (
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#1428A0]">
                              {item.brand}
                            </p>
                          )}
                        </div>
                        <Link
                          to={`/product/${item.id}`}
                          className="font-display text-sm sm:text-lg font-bold text-black hover:text-[#1428A0] transition-colors line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        {(item.storage || item.colour) && (
                          <p className="mt-0.5 text-xs text-[#555555]">
                            {[item.storage, item.colour].filter(Boolean).join(' • ')}
                          </p>
                        )}
                      </div>

                      <p className="font-display text-sm sm:text-lg font-bold text-black tabular-nums shrink-0">
                        {formatPriceINR(lineTotal)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-full bg-white border border-[#E5E5E5] p-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-black hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs sm:text-sm font-semibold text-black tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-black hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Order Summary + Minimal Conditional Reservation Form */}
          <aside className="lg:col-span-5 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-5 sm:p-7 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-black">
                Order Summary
              </h2>
              <div className="mt-4 space-y-2 border-y border-[#E5E5E5] py-3.5 text-sm">
                <div className="flex items-center justify-between text-[#555555]">
                  <span>Items ({totalCount})</span>
                  <span className="font-semibold text-black tabular-nums">
                    {formatPriceINR(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#555555]">
                  <span>Store Pickup (Thoraipakkam)</span>
                  <span className="font-semibold text-[#1428A0]">Free</span>
                </div>
              </div>
              <div className="mt-3.5 flex items-baseline justify-between">
                <span className="font-display text-base font-bold text-black">
                  Grand Total
                </span>
                <span className="font-display text-2xl font-extrabold text-black tabular-nums">
                  {formatPriceINR(subtotal)}
                </span>
              </div>
            </div>

            {/* Minimal Conditional Form */}
            <form onSubmit={handleGenerateSlip} className="space-y-4 pt-1 border-t border-[#E5E5E5]">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#555555] pt-2">
                Reservation Details
              </h3>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="res-name"
                  className="block text-xs font-semibold text-[#555555] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="res-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
                />
              </div>

              <div>
                <label
                  htmlFor="res-phone"
                  className="block text-xs font-semibold text-[#555555] mb-1.5"
                >
                  WhatsApp / Mobile Number *
                </label>
                <input
                  id="res-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#555555] mb-1.5">
                  Fulfillment
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {FULFILLMENT_OPTIONS.map((option) => {
                    const isSelected = fulfillment === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setFulfillment(option)}
                        className={`rounded-full px-3.5 py-2.5 text-xs font-semibold border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-black border-black text-white'
                            : 'bg-white border-[#E5E5E5] text-black hover:border-black'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conditional Delivery Fields */}
              {isLocalDelivery && (
                <div className="space-y-3 rounded-2xl bg-white border border-[#E5E5E5] p-3.5 animate-fade-in">
                  <div>
                    <label
                      htmlFor="res-address"
                      className="block text-xs font-semibold text-[#555555] mb-1.5"
                    >
                      Full Delivery Address &amp; Pincode *
                    </label>
                    <textarea
                      id="res-address"
                      rows={2}
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Flat / House No., Street, Area, Chennai - 600..."
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E5] px-3.5 py-2 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-landmark"
                      className="block text-xs font-semibold text-[#555555] mb-1.5"
                    >
                      Landmark (Optional)
                    </label>
                    <input
                      id="res-landmark"
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="e.g. Near Thoraipakkam Toll"
                      className="w-full rounded-xl bg-[#F5F5F7] border border-[#E5E5E5] px-3.5 py-2 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <span className="block text-xs font-semibold text-[#555555] mb-1.5">
                  Payment Preference
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {PAYMENT_OPTIONS.map((option) => {
                    const isSelected = paymentPreference === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setPaymentPreference(option)}
                        className={`rounded-full px-2.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#1428A0] border-[#1428A0] text-white'
                            : 'bg-white border-[#E5E5E5] text-black hover:border-black'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="res-note"
                  className="block text-xs font-semibold text-[#555555] mb-1.5"
                >
                  Note (Optional)
                </label>
                <input
                  id="res-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Exchange query or preferred pickup time"
                  className="w-full rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-black placeholder-[#888888] focus:outline-none focus:border-[#1428A0] focus:ring-1 focus:ring-[#1428A0]"
                />
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="submit"
                  disabled={savingOrder}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-black hover:bg-[#1428A0] disabled:opacity-60 px-6 py-3.5 text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  <span>{savingOrder ? 'Generating E-Bill...' : 'Generate Reservation Slip'}</span>
                </button>

                <Link
                  to="/"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white border border-[#E5E5E5] hover:border-black px-6 py-3 text-sm font-semibold text-black transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Continue Shopping</span>
                </Link>
              </div>
            </form>
          </aside>
        </div>
      )}

      {/* Classy Print-Ready Order Reservation E-Bill Modal */}
      {reservationSlip && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ebill-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6 overflow-y-auto backdrop-blur-xs"
        >
          <div
            id="ebill-receipt"
            className="relative w-full max-w-xl rounded-3xl bg-white border border-[#E5E5E5] p-6 sm:p-9 shadow-2xl my-auto animate-fade-up"
          >
            {/* Close button (hidden in print) */}
            <button
              type="button"
              onClick={() => setReservationSlip(null)}
              aria-label="Close Reservation Slip"
              className="print:hidden absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7] text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Minimalist Receipt Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
              <div className="flex items-center gap-3.5">
                <div className="h-12 w-12 rounded-xl overflow-hidden bg-[#0D0D0D] shrink-0">
                  <img
                    src="/maxmobi.jpeg"
                    alt="MAX MOBILES Logo"
                    className="h-full w-full object-cover scale-105"
                  />
                </div>
                <div>
                  <h2
                    id="ebill-title"
                    className="font-logo text-lg font-bold tracking-[0.04em] text-black"
                  >
                    MAX MOBILES
                  </h2>
                  <p className="text-[11px] text-[#555555] leading-snug max-w-xs">
                    4, 21, NJK Avenue, Raju Nagar, 1st Main Road, Thoraipakkam, Chennai – 600097
                  </p>
                  <p className="text-[11px] font-semibold text-black mt-0.5 tabular-nums">
                    +91 73056 85950
                  </p>
                </div>
              </div>

              <div className="sm:text-right space-y-1.5 pr-6 sm:pr-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-900">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                  PAYMENT PENDING — STOCK HOLD
                </span>
                <p className="font-display text-xs font-bold text-black tabular-nums">
                  Order ID: {reservationSlip.orderId}
                </p>
                <p className="text-[11px] text-[#555555]">{reservationSlip.createdAt}</p>
              </div>
            </div>

            {/* Customer & Fulfillment Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-[#E5E5E5] text-xs">
              <div>
                <span className="block text-[#555555]">Name</span>
                <span className="font-semibold text-black text-sm">
                  {reservationSlip.customerName}
                </span>
              </div>
              <div>
                <span className="block text-[#555555]">Phone</span>
                <span className="font-semibold text-black text-sm tabular-nums">
                  {reservationSlip.phone}
                </span>
              </div>
              <div>
                <span className="block text-[#555555]">Fulfillment</span>
                <span className="font-semibold text-black">{reservationSlip.fulfillment}</span>
              </div>
              <div>
                <span className="block text-[#555555]">Payment</span>
                <span className="font-semibold text-black">
                  {reservationSlip.paymentPreference} (Pending QR Verification)
                </span>
              </div>
              {reservationSlip.note && (
                <div className="sm:col-span-2">
                  <span className="block text-[#555555]">Note</span>
                  <span className="font-semibold text-black">{reservationSlip.note}</span>
                </div>
              )}
              {reservationSlip.deliveryAddress && (
                <div className="sm:col-span-2">
                  <span className="block text-[#555555]">Address</span>
                  <span className="font-semibold text-black">
                    {reservationSlip.deliveryAddress}
                    {reservationSlip.landmark ? ` (Landmark: ${reservationSlip.landmark})` : ''}
                  </span>
                </div>
              )}
            </div>

            {/* Clean Itemized Table */}
            <div className="py-5 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E5E5E5] text-[11px] uppercase tracking-wider text-[#555555]">
                    <th className="py-2.5 pr-2 font-semibold">Product</th>
                    <th className="py-2.5 px-2 text-center font-semibold">Qty</th>
                    <th className="py-2.5 px-2 text-right font-semibold">Unit Price</th>
                    <th className="py-2.5 pl-2 text-right font-semibold">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F0]">
                  {reservationSlip.items.map((item) => {
                    const lineTotal =
                      parsePrice(item.price) * Number(item.quantity || 1);
                    return (
                      <tr key={item.id}>
                        <td className="py-3 pr-2 font-medium text-black">
                          <span className="block font-mono text-[10px] text-[#1428A0]">
                            {getDisplayProductCode(item)}
                          </span>
                          {item.name}
                        </td>
                        <td className="py-3 px-2 text-center text-[#555555] tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="py-3 px-2 text-right text-[#555555] tabular-nums">
                          {formatPriceINR(item.price)}
                        </td>
                        <td className="py-3 pl-2 text-right font-semibold text-black tabular-nums">
                          {formatPriceINR(lineTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Grand Total */}
            <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-4 pb-5">
              <span className="font-display text-sm sm:text-base font-bold text-black">
                Grand Total
              </span>
              <span className="font-display text-xl sm:text-2xl font-extrabold text-black tabular-nums">
                {formatPriceINR(reservationSlip.subtotal)}
              </span>
            </div>

            {/* How Payment Works Callout Box */}
            <div className="rounded-2xl bg-[#F5F5F7] border border-[#E5E5E5] p-4 space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-black">
                <ShieldAlert className="h-3.5 w-3.5 text-[#1428A0]" />
                <span>How Payment Works</span>
              </p>
              <p className="text-xs text-[#555555] leading-relaxed">
                For your security against payment fraud, Max Mobiles does NOT accept payments on
                this website. After you send this reservation on WhatsApp (or call us during store
                hours), our team will confirm stock and share our official verified QR code directly
                on WhatsApp. Orders proceed only after bank verification.
              </p>
            </div>

            {/* Action Buttons (hidden when printing) */}
            <div className="print:hidden mt-6 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={buildWhatsAppMessage(reservationSlip)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => persistOrderToSupabase(reservationSlip)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-black hover:bg-[#1428A0] px-5 py-3.5 text-xs sm:text-sm font-semibold text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Send Reservation on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white border border-[#E5E5E5] hover:border-black px-5 py-3.5 text-xs sm:text-sm font-semibold text-black transition-colors cursor-pointer"
                >
                  <Printer className="h-4 w-4 shrink-0" />
                  <span>Download / Print E-Bill</span>
                </button>
              </div>

              <a
                href={ADMIN_PHONE_TEL}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F5F5F7] border border-[#E5E5E5] hover:border-black px-5 py-2.5 text-xs sm:text-sm font-semibold text-black transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>Call Store to Confirm</span>
              </a>

              <p className="text-center text-[11px] text-[#555555] pt-0.5">
                Store Hours: Open Daily (Mon–Sun), 9:00 AM – 9:00 PM • {ADMIN_PHONE_DISPLAY}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
