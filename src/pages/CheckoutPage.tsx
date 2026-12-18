import React, { useState } from 'react';
import { ArrowLeft, Banknote, CheckCircle2, CreditCard, MapPin, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PageRoute, PaymentMethod } from '../types/store';
import { calculateOrderTotals, formatINR } from '../utils/format';

interface CheckoutPageProps {
  onNavigate: (page: PageRoute) => void;
  onOrderConfirmed: (orderId: string) => void;
}

export function CheckoutPage({ onNavigate, onOrderConfirmed }: CheckoutPageProps) {
  const { cartDetailedItems, cartSubtotal, selectedAddress, placeOrder } = useStore();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.PayNow);
  const [upiOrCardRef, setUpiOrCardRef] = useState('');
  const [error, setError] = useState<string | null>(null);

  const totals = calculateOrderTotals(cartSubtotal);

  if (cartDetailedItems.length === 0) {
    return (
      <div className="max-w-[720px] mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#241418]">No Items Ready for Checkout</h1>
        <p className="mt-2 text-sm text-[#66544E]">
          Your bag is empty. Add bridal jewellery to proceed with GST billing and order confirmation.
        </p>
        <button
          type="button"
          onClick={() => onNavigate(PageRoute.Explore)}
          className="mt-6 px-6 py-3 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium"
        >
          Explore Jewellery
        </button>
      </div>
    );
  }

  if (!selectedAddress) {
    return (
      <div className="max-w-[720px] mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#241418]">Delivery Address Required</h1>
        <p className="mt-2 text-sm text-[#66544E]">
          Please enter your delivery address before confirming your order.
        </p>
        <button
          type="button"
          onClick={() => onNavigate(PageRoute.DeliveryAddress)}
          className="mt-6 px-6 py-3 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium"
        >
          Enter Delivery Address
        </button>
      </div>
    );
  }

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (paymentMethod === PaymentMethod.PayNow && upiOrCardRef.trim().length < 4) {
      setError('Please enter your UPI ID (e.g., name@okaxis) or last 4 card digits to authorize Pay Now.');
      return;
    }

    const created = placeOrder(
      paymentMethod,
      paymentMethod === PaymentMethod.PayNow ? upiOrCardRef.trim() : undefined
    );
    if (created) {
      onOrderConfirmed(created.id);
    }
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={() => onNavigate(PageRoute.DeliveryAddress)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6A1222] hover:underline mb-3"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Change Delivery Address</span>
      </button>

      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#241418]">
        Checkout & GST Order Confirmation
      </h1>
      <p className="mt-1 text-sm text-[#66544E]">
        Review your delivery address, itemized GST invoice, and choose Pay Now or Cash on Delivery.
      </p>

      <form onSubmit={handleConfirmOrder} className="mt-8 grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Selected Delivery Address */}
          <section className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#6A1222]" />
                <h2 className="font-display text-xl font-semibold text-[#241418]">
                  Delivering To ({selectedAddress.addressType})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(PageRoute.DeliveryAddress)}
                className="text-xs font-medium text-[#6A1222] hover:underline"
              >
                Edit / Change
              </button>
            </div>
            <p className="mt-3 text-sm font-medium text-[#241418]">{selectedAddress.fullName}</p>
            <p className="mt-1 text-sm text-[#66544E] leading-relaxed">
              {selectedAddress.streetAddress}
              {selectedAddress.landmark ? `, ${selectedAddress.landmark}` : ''}, {selectedAddress.city},{' '}
              {selectedAddress.state} – <span className="tabular-nums">{selectedAddress.pincode}</span>
            </p>
            <p className="mt-1.5 text-xs text-[#66544E] tabular-nums">
              Contact: {selectedAddress.mobile}
            </p>
          </section>

          {/* Payment Method Selection */}
          <section className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#241418]">
              Select Payment Method
            </h2>

            <div className="space-y-3">
              <label
                className={`block cursor-pointer rounded-xl p-4 border transition-colors ${
                  paymentMethod === PaymentMethod.PayNow
                    ? 'bg-[#FAF6EE] border-[#6A1222]'
                    : 'bg-[#FFFDF8] border-[#B8862D]/25 hover:border-[#6A1222]/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="payment-method"
                    checked={paymentMethod === PaymentMethod.PayNow}
                    onChange={() => {
                      setPaymentMethod(PaymentMethod.PayNow);
                      setError(null);
                    }}
                    className="mt-1 accent-[#6A1222]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#241418] flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#6A1222]" />
                        Pay Now (UPI / Card / NetBanking)
                      </span>
                      <span className="text-xs font-semibold text-[#6A1222] tabular-nums">
                        {formatINR(totals.grandTotal)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#66544E]">
                      Instant encrypted payment confirmation with immediate vault allocation.
                    </p>

                    {paymentMethod === PaymentMethod.PayNow && (
                      <div className="mt-3">
                        <label htmlFor="upi-ref" className="block text-xs font-medium text-[#241418] mb-1">
                          UPI ID or Card Last 4 Digits
                        </label>
                        <input
                          id="upi-ref"
                          type="text"
                          value={upiOrCardRef}
                          onChange={(e) => setUpiOrCardRef(e.target.value)}
                          placeholder="e.g., ananya@okicici or 4812"
                          className="w-full px-3.5 py-2 rounded-lg bg-[#FFFDF8] border border-[#B8862D]/35 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </label>

              <label
                className={`block cursor-pointer rounded-xl p-4 border transition-colors ${
                  paymentMethod === PaymentMethod.CashOnDelivery
                    ? 'bg-[#FAF6EE] border-[#6A1222]'
                    : 'bg-[#FFFDF8] border-[#B8862D]/25 hover:border-[#6A1222]/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="payment-method"
                    checked={paymentMethod === PaymentMethod.CashOnDelivery}
                    onChange={() => {
                      setPaymentMethod(PaymentMethod.CashOnDelivery);
                      setError(null);
                    }}
                    className="mt-1 accent-[#6A1222]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#241418] flex items-center gap-2">
                        <Banknote className="w-4 h-4 text-[#6A1222]" />
                        Cash on Delivery (COD)
                      </span>
                      <span className="text-xs font-medium text-[#875F18]">Available</span>
                    </div>
                    <p className="mt-1 text-xs text-[#66544E]">
                      Pay {formatINR(totals.grandTotal)} in cash or UPI upon inspecting the sealed 916 BIS hallmarked parcel at your doorstep.
                    </p>
                  </div>
                </div>
              </label>
            </div>

            {error && (
              <p className="text-xs font-medium text-[#8B1A2B] bg-[#8B1A2B]/8 border border-[#8B1A2B]/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
          </section>
        </div>

        {/* Right: Complete GST & Taxes Invoice Box */}
        <aside className="lg:col-span-5 bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold text-[#241418]">
            Final GST Invoice & Order Total
          </h2>

          <ul className="divide-y divide-[#B8862D]/15 max-h-60 overflow-y-auto pr-1">
            {cartDetailedItems.map((item) => (
              <li key={`${item.productId}-${item.variant}`} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-[#241418] truncate">{item.product.name}</p>
                  <p className="text-xs text-[#66544E]">
                    Qty {item.quantity} · {item.variant}
                  </p>
                </div>
                <span className="font-medium text-[#241418] tabular-nums shrink-0">
                  {formatINR(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2.5 text-sm border-t border-b border-[#B8862D]/20 py-4">
            <div className="flex justify-between">
              <dt className="text-[#66544E]">Jewellery Subtotal</dt>
              <dd className="font-medium tabular-nums">{formatINR(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#66544E]">CGST (1.5%)</dt>
              <dd className="font-medium tabular-nums">{formatINR(totals.cgst)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#66544E]">SGST (1.5%)</dt>
              <dd className="font-medium tabular-nums">{formatINR(totals.sgst)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#66544E]">Insured Vault Delivery</dt>
              <dd className="font-medium tabular-nums">
                {totals.transitFee === 0 ? '₹0 (Complimentary)' : formatINR(totals.transitFee)}
              </dd>
            </div>
            {totals.transitTax > 0 && (
              <div className="flex justify-between">
                <dt className="text-[#66544E]">Courier Insurance GST (18%)</dt>
                <dd className="font-medium tabular-nums">{formatINR(totals.transitTax)}</dd>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-[#B8862D]/15 text-xs text-[#875F18]">
              <dt>Total GST & Taxes Included</dt>
              <dd className="font-semibold tabular-nums">{formatINR(totals.totalGst)}</dd>
            </div>
          </dl>

          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-[#241418]">Grand Payable Total</span>
            <span className="text-2xl font-bold text-[#6A1222] tabular-nums">
              {formatINR(totals.grandTotal)}
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {paymentMethod === PaymentMethod.PayNow
                ? `Pay ${formatINR(totals.grandTotal)} & Confirm Order`
                : `Confirm Cash on Delivery Order (${formatINR(totals.grandTotal)})`}
            </span>
          </button>

          <div className="flex items-center gap-2 text-xs text-[#66544E]">
            <ShieldCheck className="w-4 h-4 text-[#875F18] shrink-0" />
            <span>Instant live location tracking begins once your order is confirmed.</span>
          </div>
        </aside>
      </form>
    </div>
  );
}
