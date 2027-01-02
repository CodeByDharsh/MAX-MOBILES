import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Printer,
  ArrowLeft,
  Loader2,
  AlertCircle,
  ShieldAlert,
  FileText,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import { formatPriceINR, parsePrice } from '../lib/catalog.js';
import {
  STORE_ADDRESS_OMR,
  STORE_HOURS_DAILY,
  ADMIN_PHONE_DISPLAY,
} from '../config/store.js';

export default function BillPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchOrder() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) {
          setError('Store database is not configured.');
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError('');

      const { data, error: fetchError } = await supabase
        .from('orders')
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle();

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
      } else if (!data) {
        setError(`No E-Bill found for Order ID "${orderId}".`);
      } else {
        setOrder(data);
      }
      setLoading(false);
    }

    fetchOrder();
    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return (
      <section className="mx-auto max-w-2xl px-4 sm:px-6 py-16 text-center">
        <div className="inline-flex items-center gap-2 text-sm font-medium text-[#555555]">
          <Loader2 className="h-5 w-5 animate-spin text-black" />
          <span>Loading Official E-Bill...</span>
        </div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="mx-auto max-w-xl px-4 sm:px-6 py-16">
        <div className="rounded-3xl border border-[#E5E5E5] bg-[#F5F5F7] p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white border border-[#E5E5E5] text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-black">
            E-Bill Not Available
          </h1>
          <p className="text-sm text-[#555555]">
            {error || 'Unable to load this order reservation slip.'}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-black hover:bg-[#1428A0] px-6 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to MAX MOBILES
          </Link>
        </div>
      </section>
    );
  }

  const orderItems = Array.isArray(order.items) ? order.items : [];
  const formattedDate = order.created_at
    ? new Date(order.created_at).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '—';

  return (
    <section className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12 bg-white">
      <div className="print:hidden mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#555555] hover:text-black transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Store</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full bg-black hover:bg-[#1428A0] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          <span>Print / Save PDF</span>
        </button>
      </div>

      <article
        id="public-ebill-receipt"
        className="rounded-3xl bg-white border border-[#E5E5E5] p-6 sm:p-9 shadow-sm"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
          <div className="flex items-start gap-3.5">
            <div className="h-12 w-12 rounded-xl overflow-hidden bg-[#0D0D0D] shrink-0">
              <img
                src="/maxmobi.jpeg"
                alt="MAX MOBILES Logo"
                className="h-full w-full object-cover scale-105"
              />
            </div>
            <div>
              <h1 className="font-logo text-xl sm:text-2xl font-bold tracking-tight text-black leading-none">
                MAX MOBILES
              </h1>
              <p className="text-[11px] font-medium text-[#555555] mt-1.5 max-w-xs leading-relaxed">
                {STORE_ADDRESS_OMR}
              </p>
              <p className="text-[11px] text-[#555555] mt-0.5">
                {ADMIN_PHONE_DISPLAY} • {STORE_HOURS_DAILY}
              </p>
            </div>
          </div>

          <div className="sm:text-right">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
              <FileText className="h-3 w-3" />
              PAYMENT PENDING — STOCK HOLD
            </span>
            <p className="mt-2.5 text-[11px] uppercase tracking-wider text-[#555555]">
              Order ID
            </p>
            <p className="font-mono text-sm sm:text-base font-bold text-black">
              {order.order_id}
            </p>
            <p className="text-xs text-[#555555] mt-0.5">{formattedDate}</p>
          </div>
        </div>

        {/* Customer Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-[#E5E5E5] text-xs sm:text-sm">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#555555]">
              Customer Name
            </span>
            <span className="font-semibold text-black">
              {order.customer_name || '—'}
            </span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#555555]">
              Phone Number
            </span>
            <span className="font-mono font-semibold text-black">
              {order.customer_phone || '—'}
            </span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#555555]">
              Fulfillment
            </span>
            <span className="font-semibold text-black">
              {order.fulfillment || 'Store Pickup'}
            </span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#555555]">
              Payment Mode
            </span>
            <span className="font-semibold text-black">
              {order.payment_preference || 'UPI'} (Pending QR Verification)
            </span>
          </div>
          {order.delivery_address && (
            <div className="sm:col-span-2">
              <span className="block text-[11px] uppercase tracking-wider text-[#555555]">
                Delivery Address
              </span>
              <span className="font-semibold text-black">
                {order.delivery_address}
              </span>
            </div>
          )}
          {order.customer_notes && (
            <div className="sm:col-span-2">
              <span className="block text-[11px] uppercase tracking-wider text-[#555555]">
                Notes
              </span>
              <span className="font-semibold text-black">
                {order.customer_notes}
              </span>
            </div>
          )}
        </div>

        {/* Itemized Table */}
        <div className="py-5 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E5E5E5] text-[11px] uppercase tracking-wider text-[#555555]">
                <th className="py-2.5 pr-2 font-semibold">Product ID</th>
                <th className="py-2.5 px-2 font-semibold">Name</th>
                <th className="py-2.5 px-2 font-semibold">Storage</th>
                <th className="py-2.5 px-2 text-center font-semibold">Qty</th>
                <th className="py-2.5 pl-2 text-right font-semibold">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {orderItems.map((item, idx) => {
                const qty = Number(item.qty || item.quantity || 1);
                const lineTotal = parsePrice(item.price) * qty;
                return (
                  <tr key={`${order.order_id}-item-${idx}`}>
                    <td className="py-3 pr-2 font-mono text-xs font-semibold text-[#1428A0] whitespace-nowrap">
                      {item.product_code || '—'}
                    </td>
                    <td className="py-3 px-2 font-medium text-black">
                      {item.name}
                    </td>
                    <td className="py-3 px-2 text-[#555555] whitespace-nowrap">
                      {item.storage || '—'}
                    </td>
                    <td className="py-3 px-2 text-center text-[#555555] tabular-nums">
                      {qty}
                    </td>
                    <td className="py-3 pl-2 text-right font-semibold text-black tabular-nums whitespace-nowrap">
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
            Total Amount
          </span>
          <span className="font-display text-xl sm:text-2xl font-extrabold text-black tabular-nums">
            {formatPriceINR(order.total_amount)}
          </span>
        </div>

        {/* Anti-Fraud Notice */}
        <div className="rounded-2xl bg-[#F5F5F7] border border-[#E5E5E5] p-4 space-y-1.5">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-black">
            <ShieldAlert className="h-3.5 w-3.5 text-[#1428A0]" />
            <span>Official Payment Security Notice</span>
          </p>
          <p className="text-xs text-[#555555] leading-relaxed">
            No online payments on website — verify stock &amp; share official QR on WhatsApp.
            Orders are confirmed only after stock check and official WhatsApp/phone verification
            from MAX MOBILES ({ADMIN_PHONE_DISPLAY}).
          </p>
        </div>

        {/* Bottom Print Button */}
        <div className="print:hidden mt-6 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-black hover:bg-[#1428A0] px-5 py-3 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print / Save PDF</span>
          </button>
          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-white border border-[#E5E5E5] hover:border-black px-5 py-3 text-xs sm:text-sm font-semibold text-black transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Browse More Stock</span>
          </Link>
        </div>
      </article>
    </section>
  );
}
