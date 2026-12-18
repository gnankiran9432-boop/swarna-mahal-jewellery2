import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PageRoute } from '../types/store';
import { calculateOrderTotals, formatINR } from '../utils/format';

interface CartPageProps {
  onNavigate: (page: PageRoute) => void;
  onSelectProduct: (productId: string) => void;
}

export function CartPage({ onNavigate, onSelectProduct }: CartPageProps) {
  const {
    cartDetailedItems,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  const totals = calculateOrderTotals(cartSubtotal);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium tracking-[0.15em] uppercase text-[#875F18]">
            Your Jewellery Bag
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#241418]">
            Shopping Bag ({cartDetailedItems.reduce((s, i) => s + i.quantity, 0)})
          </h1>
        </div>
        {cartDetailedItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-[#6A1222] hover:underline self-start sm:self-auto"
          >
            Empty Bag
          </button>
        )}
      </div>

      {cartDetailedItems.length === 0 ? (
        <div className="bg-[#FFFDF8] border border-[#B8862D]/20 rounded-2xl p-12 text-center max-w-xl mx-auto my-8">
          <div className="w-14 h-14 rounded-full bg-[#F3ECE0] text-[#6A1222] mx-auto flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#241418]">
            Your Bridal Bag Is Empty
          </h2>
          <p className="mt-2 text-sm text-[#66544E]">
            Browse our 54 handcrafted temple gold creations to add ornaments to your bag.
          </p>
          <button
            type="button"
            onClick={() => onNavigate(PageRoute.Explore)}
            className="mt-6 px-6 py-3 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors"
          >
            Explore Jewellery
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Cart Item List */}
          <div className="lg:col-span-8 space-y-4">
            {cartDetailedItems.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="bg-[#FFFDF8] border border-[#B8862D]/20 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center"
              >
                <div
                  onClick={() => onSelectProduct(item.product.id)}
                  className="w-full sm:w-32 aspect-[4/3] rounded-lg overflow-hidden bg-[#F3ECE0] shrink-0 cursor-pointer"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#66544E]">
                    {item.product.category} <span aria-hidden="true">·</span> {item.product.weightGrams}g <span aria-hidden="true">·</span> 22K
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item.product.id)}
                    className="mt-1 font-display text-xl font-semibold text-[#241418] hover:text-[#6A1222] text-left"
                  >
                    {item.product.name}
                  </button>
                  <p className="text-xs text-[#875F18] mt-1">{item.variant}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex items-center border border-[#B8862D]/35 rounded-lg bg-[#FAF6EE]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.variant, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="p-2 text-[#241418] hover:text-[#6A1222]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3.5 text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.variant, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="p-2 text-[#241418] hover:text-[#6A1222]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-base font-semibold text-[#241418] tabular-nums">
                        {formatINR(item.lineTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variant)}
                        aria-label={`Remove ${item.product.name} from bag`}
                        className="p-2 text-[#66544E] hover:text-[#8B1A2B] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary & Proceed to Delivery Address */}
          <aside className="lg:col-span-4 bg-[#FFFDF8] border border-[#B8862D]/25 rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-semibold text-[#241418]">
              Tax & Order Summary
            </h2>

            <dl className="space-y-3 text-sm border-b border-[#B8862D]/20 pb-4">
              <div className="flex justify-between gap-2">
                <dt className="text-[#66544E]">Jewellery Subtotal</dt>
                <dd className="font-medium text-[#241418] tabular-nums">{formatINR(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#66544E]">CGST (1.5% Gold Jewellery)</dt>
                <dd className="font-medium text-[#241418] tabular-nums">{formatINR(totals.cgst)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#66544E]">SGST (1.5% Gold Jewellery)</dt>
                <dd className="font-medium text-[#241418] tabular-nums">{formatINR(totals.sgst)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#66544E]">Insured Vault Transit</dt>
                <dd className="font-medium text-[#241418] tabular-nums">
                  {totals.transitFee === 0 ? 'Complimentary' : formatINR(totals.transitFee)}
                </dd>
              </div>
              {totals.transitTax > 0 && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[#66544E]">Transit Insurance GST (18%)</dt>
                  <dd className="font-medium text-[#241418] tabular-nums">{formatINR(totals.transitTax)}</dd>
                </div>
              )}
            </dl>

            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-[#241418]">
                Total (Incl. GST & Taxes)
              </span>
              <span className="text-2xl font-bold text-[#6A1222] tabular-nums">
                {formatINR(totals.grandTotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(PageRoute.DeliveryAddress)}
              className="w-full py-3.5 px-5 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors flex items-center justify-center gap-2"
            >
              <span>Proceed to Delivery Address</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-xs text-[#66544E] leading-relaxed">
              Complimentary insured delivery on bridal orders above ₹1,00,000. Both Pay Now and Cash on Delivery are available at checkout.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
