import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PageRoute } from '../types/store';
import { formatINR } from '../utils/format';

interface WishlistPageProps {
  onNavigate: (page: PageRoute) => void;
  onSelectProduct: (productId: string) => void;
}

export function WishlistPage({ onNavigate, onSelectProduct }: WishlistPageProps) {
  const { wishlistProducts, removeFromWishlist, clearWishlist, addToCart } = useStore();

  const handleMoveToBag = (productId: string, variant: string) => {
    addToCart(productId, variant, 1);
    removeFromWishlist(productId);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium tracking-[0.15em] uppercase text-[#875F18]">
            Saved Trousseau Selections
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#241418]">
            Your Bridal Wishlist ({wishlistProducts.length})
          </h1>
        </div>

        {wishlistProducts.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="text-xs font-medium text-[#6A1222] hover:underline self-start sm:self-auto"
          >
            Clear All Saved Pieces
          </button>
        )}
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="bg-[#FFFDF8] border border-[#B8862D]/20 rounded-2xl p-12 text-center max-w-xl mx-auto my-8">
          <div className="w-14 h-14 rounded-full bg-[#F3ECE0] text-[#6A1222] mx-auto flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#241418]">
            Your Wishlist Is Currently Empty
          </h2>
          <p className="mt-2 text-sm text-[#66544E]">
            Tap the heart icon on any Haram, Temple Necklace, Jhumka, or Vaddanam to save your preferred pieces here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate(PageRoute.Explore)}
            className="mt-6 px-6 py-3 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-sm font-medium hover:bg-[#4A0B17] transition-colors"
          >
            Explore Jewellery Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {wishlistProducts.map((product) => (
            <article
              key={product.id}
              className="bg-[#FFFDF8] border border-[#B8862D]/20 rounded-xl overflow-hidden flex flex-col"
            >
              <div
                onClick={() => onSelectProduct(product.id)}
                className="aspect-[4/3] w-full bg-[#F3ECE0] cursor-pointer overflow-hidden"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </div>

              <div className="p-5 flex flex-col flex-1 gap-3">
                <p className="text-xs text-[#66544E]">
                  {product.category} <span aria-hidden="true">·</span> {product.weightGrams}g <span aria-hidden="true">·</span> 22K
                </p>

                <button
                  type="button"
                  onClick={() => onSelectProduct(product.id)}
                  className="text-left font-display text-xl font-semibold text-[#241418] hover:text-[#6A1222] transition-colors"
                >
                  {product.name}
                </button>

                <p className="text-base font-semibold text-[#6A1222] tabular-nums">
                  {formatINR(product.priceInr)}
                </p>

                <div className="mt-auto pt-3 border-t border-[#B8862D]/15 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMoveToBag(product.id, product.variants[0])}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#6A1222] text-[#FAF6EE] text-xs font-medium hover:bg-[#4A0B17] transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Move to Bag</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => removeFromWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="p-2.5 rounded-lg border border-[#B8862D]/30 text-[#66544E] hover:text-[#8B1A2B] hover:border-[#8B1A2B] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
