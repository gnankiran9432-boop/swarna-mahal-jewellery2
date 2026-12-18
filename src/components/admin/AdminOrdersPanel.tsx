import { useState } from 'react';
import { PackageCheck, Search } from 'lucide-react';
import { OrderRecord, OrderTrackingStage } from '../../types/store';
import { updateAdminOrderStage } from '../../utils/adminApi';
import { formatINR } from '../../utils/format';

interface AdminOrdersPanelProps {
  orders: OrderRecord[];
  adminToken: string;
  onUpdateOrderStage: (orderId: string, stageIndex: number) => void;
  onToast: (msg: string) => void;
}

const TRACKING_STAGES: OrderTrackingStage[] = [
  OrderTrackingStage.OrderConfirmed,
  OrderTrackingStage.HallmarkedAndPacked,
  OrderTrackingStage.Shipped,
  OrderTrackingStage.InTransit,
  OrderTrackingStage.OutForDelivery,
  OrderTrackingStage.Delivered,
];

export function AdminOrdersPanel({
  orders,
  adminToken,
  onUpdateOrderStage,
  onToast,
}: AdminOrdersPanelProps) {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const filteredOrders = orders.filter((order) => {
    const stageName = order.checkpoints[order.currentStageIndex]?.stage || OrderTrackingStage.OrderConfirmed;
    if (stageFilter !== 'all' && stageName !== stageFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${order.id} ${order.address.fullName} ${order.address.city} ${order.address.mobile}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleStageChange = async (order: OrderRecord, nextStageIndex: number) => {
    setUpdatingOrderId(order.id);
    try {
      await updateAdminOrderStage(adminToken, order.id, nextStageIndex);
      onUpdateOrderStage(order.id, nextStageIndex);
      onToast(`Order ${order.id} updated to ${TRACKING_STAGES[nextStageIndex]}`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to update order status.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#241418]">
          Customer Orders & Shipment Tracking
        </h2>
        <p className="text-sm text-[#66544E] mt-1">
          Inspect bridal orders placed through Checkout and update live transit stages visible on Customer Order Tracking.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7 relative">
          <Search className="w-4 h-4 text-[#875F18] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, patron name, city, or phone..."
            className="w-full pl-10 pr-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/25 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
          />
        </div>

        <div className="md:col-span-5">
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            aria-label="Filter orders by tracking stage"
            className="w-full px-3.5 py-2 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/25 text-sm text-[#241418] focus:border-[#6A1222] focus:outline-none"
          >
            <option value="all">All Order Statuses</option>
            {TRACKING_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-[#F3ECE0] text-[#6A1222] mx-auto flex items-center justify-center">
            <PackageCheck className="w-5 h-5" />
          </div>
          <h3 className="mt-4 font-display text-2xl font-semibold text-[#241418]">
            {orders.length === 0 ? 'No Customer Orders Yet' : 'No Matching Orders Found'}
          </h3>
          <p className="mt-1.5 text-sm text-[#66544E] max-w-md mx-auto">
            {orders.length === 0
              ? 'Orders placed by shoppers during Pay Now or Cash on Delivery checkout appear here immediately.'
              : 'Try adjusting your order search or tracking status filter.'}
          </p>
        </div>
      ) : (
        <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F3ECE0] border-b border-[#B8862D]/20 text-xs font-semibold text-[#66544E]">
                  <th className="py-3 px-4">Order ID & Date</th>
                  <th className="py-3 px-4">Customer & Destination</th>
                  <th className="py-3 px-4">Items & Payment</th>
                  <th className="py-3 px-4 text-right">Total (Incl. GST)</th>
                  <th className="py-3 px-4">Fulfillment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#B8862D]/15 text-sm">
                {filteredOrders.map((order) => {
                  const currentStage =
                    order.checkpoints[order.currentStageIndex]?.stage ||
                    OrderTrackingStage.OrderConfirmed;

                  return (
                    <tr key={order.id} className="hover:bg-[#FAF6EE]/70 transition-colors">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-semibold text-[#241418] tabular-nums">{order.id}</p>
                        <p className="text-xs text-[#66544E] tabular-nums">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 min-w-[200px]">
                        <p className="font-medium text-[#241418]">{order.address.fullName}</p>
                        <p className="text-xs text-[#66544E]">
                          {order.address.city}, {order.address.state} –{' '}
                          <span className="tabular-nums">{order.address.pincode}</span>
                        </p>
                        <p className="text-xs text-[#66544E] tabular-nums">{order.address.mobile}</p>
                      </td>
                      <td className="py-3.5 px-4 min-w-[200px]">
                        <p className="text-xs font-medium text-[#241418] truncate max-w-[240px]">
                          {order.items.map((it) => `${it.name} ×${it.quantity}`).join(', ')}
                        </p>
                        <p className="text-xs text-[#66544E] mt-0.5">{order.paymentStatus}</p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-[#6A1222] tabular-nums whitespace-nowrap">
                        {formatINR(order.totals.grandTotal)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Update status for order ${order.id}`}
                          disabled={updatingOrderId === order.id}
                          value={order.currentStageIndex}
                          onChange={(e) => handleStageChange(order, Number(e.target.value))}
                          className="px-3 py-1.5 rounded-lg bg-[#FAF6EE] border border-[#B8862D]/35 text-xs font-medium text-[#241418] focus:border-[#6A1222] focus:outline-none disabled:opacity-60"
                        >
                          {TRACKING_STAGES.map((stage, idx) => (
                            <option key={stage} value={idx}>
                              {idx + 1}. {stage}
                            </option>
                          ))}
                        </select>
                        <p className="text-[11px] text-[#875F18] mt-1">{currentStage}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
