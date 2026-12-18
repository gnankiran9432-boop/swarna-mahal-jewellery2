import { useState } from 'react';
import { CheckCircle2, MapPin, PackageCheck, RefreshCw, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderTrackingStage, PageRoute } from '../types/store';
import { formatINR } from '../utils/format';

interface OrderTrackingPageProps {
  initialOrderId?: string | null;
  onNavigate: (page: PageRoute) => void;
}

export function OrderTrackingPage({ initialOrderId, onNavigate }: OrderTrackingPageProps) {
  const { orders, advanceOrderTracking } = useStore();
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialOrderId || orders[0]?.id || null
  );

  const activeOrder =
    orders.find((o) => o.id === selectedOrderId) || orders[0] || null;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium tracking-[0.15em] uppercase text-[#875F18]">
            Insured Vault Logistics
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#241418]">
            Order & Live Location Tracking
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(PageRoute.Explore)}
          className="text-sm font-medium text-[#6A1222] hover:underline self-start sm:self-auto"
        >
          Continue Shopping
        </button>
      </div>

      {!activeOrder ? (
        <div className="bg-[#FFFDF8] border border-[#B8862D]/20 rounded-2xl p-12 text-center max-w-xl mx-auto my-8">
          <div className="w-14 h-14 rounded-full bg-[#F3ECE0] text-[#6A1222] mx-auto flex items-center justify-center">
            <Truck className="w-6 h-6" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#241418]">
            No Active Orders Yet
          </h2>
          <p className="mt-2 text-sm text-[#66544E]">
            Once you confirm an order at checkout, you can track its real-time hub location—from Chennai Flagship Vault to Shipped, Out for Delivery, and Delivered.
          </p>
          <button
            type="button"
            onClick={() => onNavigate(PageRoute.Explore)}
            className="mt-6 px-6 py-3 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17]"
          >
            Browse Bridal Jewellery
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Order Selector List */}
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#66544E]">
              Your Orders ({orders.length})
            </h2>
            {orders.map((order) => {
              const currentCheckpoint = order.checkpoints[order.currentStageIndex];
              const isSelected = order.id === activeOrder.id;
              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`w-full text-left rounded-xl p-4 border transition-colors ${
                    isSelected
                      ? 'bg-[#FFFDF8] border-[#6A1222] shadow-[0_6px_18px_rgba(106,18,34,0.07)]'
                      : 'bg-[#FFFDF8] border-[#B8862D]/20 hover:border-[#6A1222]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#241418] tabular-nums">
                      {order.id}
                    </span>
                    <span className="text-xs font-semibold text-[#6A1222] tabular-nums">
                      {formatINR(order.totals.grandTotal)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#875F18]">
                    {currentCheckpoint.stage}
                  </p>
                  <p className="mt-0.5 text-xs text-[#66544E] truncate">
                    {currentCheckpoint.location}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Active Order Route & Location Tracker */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#B8862D]/20">
                <div>
                  <p className="text-xs text-[#66544E]">
                    Order ID <span className="font-semibold text-[#241418] tabular-nums">{activeOrder.id}</span> ·{' '}
                    {activeOrder.paymentStatus}
                  </p>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#241418]">
                    Status: {activeOrder.checkpoints[activeOrder.currentStageIndex].stage}
                  </h2>
                  <p className="mt-1 text-sm text-[#6A1222] flex items-center gap-1.5 font-medium">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>
                      Current Location: {activeOrder.checkpoints[activeOrder.currentStageIndex].location}
                    </span>
                  </p>
                </div>

                {activeOrder.currentStageIndex < activeOrder.checkpoints.length - 1 && (
                  <button
                    type="button"
                    onClick={() => advanceOrderTracking(activeOrder.id)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-xs font-medium hover:bg-[#4A0B17] transition-colors whitespace-nowrap self-start sm:self-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Simulate Next Transit Update</span>
                  </button>
                )}
              </div>

              {/* Visual Route & Hub Timeline */}
              <div className="mt-6 space-y-5">
                {activeOrder.checkpoints.map((cp, index) => {
                  const isCurrent = index === activeOrder.currentStageIndex;
                  const isCompleted = index <= activeOrder.currentStageIndex;

                  return (
                    <div key={cp.stage} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                            isCurrent
                              ? 'bg-[#6A1222] text-[#FAF6EE] border-[#6A1222]'
                              : isCompleted
                              ? 'bg-[#2E5A36] text-white border-[#2E5A36]'
                              : 'bg-[#FAF6EE] text-[#66544E] border-[#B8862D]/35'
                          }`}
                        >
                          {cp.stage === OrderTrackingStage.Delivered ? (
                            <PackageCheck className="w-4 h-4" />
                          ) : isCompleted ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <Truck className="w-3.5 h-3.5" />
                          )}
                        </div>
                        {index < activeOrder.checkpoints.length - 1 && (
                          <div
                            className={`w-[2px] flex-1 min-h-[28px] my-1 ${
                              index < activeOrder.currentStageIndex
                                ? 'bg-[#2E5A36]'
                                : 'bg-[#B8862D]/25'
                            }`}
                          />
                        )}
                      </div>

                      <div className="pb-4 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p
                            className={`text-sm font-semibold ${
                              isCurrent
                                ? 'text-[#6A1222]'
                                : isCompleted
                                ? 'text-[#241418]'
                                : 'text-[#66544E]'
                            }`}
                          >
                            {cp.stage}
                          </p>
                          <span className="text-xs text-[#66544E] tabular-nums">{cp.timestamp}</span>
                        </div>
                        <p className="text-xs font-medium text-[#241418] mt-0.5">{cp.location}</p>
                        <p className="text-xs text-[#66544E] mt-0.5">{cp.hubDetail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Items & Address Receipt */}
            <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6 grid sm:grid-cols-2 gap-6">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#241418] mb-2">
                  Delivery Destination
                </h3>
                <p className="text-sm font-medium text-[#241418]">{activeOrder.address.fullName}</p>
                <p className="text-xs text-[#66544E] mt-1 leading-relaxed">
                  {activeOrder.address.streetAddress}, {activeOrder.address.city},{' '}
                  {activeOrder.address.state} – {activeOrder.address.pincode}
                </p>
                <p className="text-xs text-[#66544E] mt-1 tabular-nums">
                  {activeOrder.address.mobile} · Est. Delivery: {activeOrder.estimatedDelivery}
                </p>
              </div>

              <div>
                <h3 className="font-display text-xl font-semibold text-[#241418] mb-2">
                  GST & Payment Receipt
                </h3>
                <dl className="space-y-1 text-xs text-[#66544E]">
                  <div className="flex justify-between">
                    <dt>Jewellery Subtotal</dt>
                    <dd className="tabular-nums text-[#241418]">{formatINR(activeOrder.totals.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Total GST & Taxes</dt>
                    <dd className="tabular-nums text-[#241418]">{formatINR(activeOrder.totals.totalGst)}</dd>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-[#B8862D]/15 font-semibold text-sm text-[#6A1222]">
                    <dt>Grand Total</dt>
                    <dd className="tabular-nums">{formatINR(activeOrder.totals.grandTotal)}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
