import { JewelleryCategory, MotifType, Product } from '../src/types/store';

const SERVER_PRODUCTS_URL = '/api/products';
const DIRECT_AWS_API_URL =
  'https://82zp5taqnd.execute-api.ap-southeast-2.amazonaws.com/products';

const VALID_CATEGORIES = new Set<string>(
  Object.values(JewelleryCategory).filter((c) => c !== JewelleryCategory.All)
);
const VALID_MOTIFS = new Set<string>(['lakshmi', 'peacock', 'mango', 'lotus', 'coin', 'kalash']);

export interface AWSFetchResult {
  products: Product[];
  source: 'dynamodb' | 'aws-api' | 'local-fallback';
  dynamoConfigured: boolean;
}

function normalizeClientProduct(raw: Record<string, unknown>): Product | null {
  const id = String(raw.id || raw.productId || '').trim();
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const category = typeof raw.category === 'string' ? raw.category.trim() : '';

  if (!id || !name || id === 'P001' || /laptop/i.test(name) || !VALID_CATEGORIES.has(category)) {
    return null;
  }

  const priceInr = Number(raw.priceInr ?? raw.price ?? 0);
  const weightGrams = Number(raw.weightGrams ?? 0);
  if (!Number.isFinite(priceInr) || priceInr <= 0) {
    return null;
  }

  const variants = Array.isArray(raw.variants)
    ? raw.variants.map((v) => String(v).trim()).filter(Boolean)
    : ['Antique Temple Matte', 'Traditional 22K Polish'];

  const motifRaw = typeof raw.motifType === 'string' ? raw.motifType.trim() : 'lakshmi';
  const motifType = (VALID_MOTIFS.has(motifRaw) ? motifRaw : 'lakshmi') as MotifType;

  const product: Product = {
    id,
    name,
    category: category as JewelleryCategory,
    priceInr: Math.round(priceInr),
    weightGrams: Number.isFinite(weightGrams) && weightGrams > 0 ? Number(weightGrams.toFixed(1)) : 15,
    purity:
      typeof raw.purity === 'string' && raw.purity.trim()
        ? raw.purity.trim()
        : '22K (916) BIS Hallmarked',
    origin:
      typeof raw.origin === 'string' && raw.origin.trim()
        ? raw.origin.trim()
        : 'Chennai Flagship Workshop',
    craftStyle:
      typeof raw.craftStyle === 'string' && raw.craftStyle.trim()
        ? raw.craftStyle.trim()
        : 'Hand-Chiseled Temple Nakshi',
    stoneType:
      typeof raw.stoneType === 'string' && raw.stoneType.trim()
        ? raw.stoneType.trim()
        : 'Kemp Rubies & Emeralds',
    description:
      typeof raw.description === 'string' && raw.description.trim()
        ? raw.description.trim()
        : `${name} sculpted in 22K 916 BIS hallmarked gold.`,
    variants: variants.length > 0 ? variants : ['Antique Temple Matte'],
    inStock: typeof raw.inStock === 'boolean' ? raw.inStock : true,
    featured: typeof raw.featured === 'boolean' ? raw.featured : false,
    image:
      typeof raw.image === 'string' && raw.image.trim()
        ? raw.image.trim()
        : '/src/assets/images/jewellery_01.jpg',
    motifType,
  };

  if (typeof raw.tag === 'string' && raw.tag.trim()) {
    product.tag = raw.tag.trim();
  }

  return product;
}

export async function getAWSProductsWithMeta(): Promise<AWSFetchResult> {
  try {
    const response = await fetch(SERVER_PRODUCTS_URL);
    if (response.ok) {
      const data = (await response.json()) as {
        products?: Array<Record<string, unknown>>;
        source?: 'dynamodb' | 'aws-api' | 'local-fallback';
        dynamoConfigured?: boolean;
      };
      if (Array.isArray(data.products)) {
        const normalized = data.products
          .map(normalizeClientProduct)
          .filter((p): p is Product => Boolean(p))
          .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
        return {
          products: normalized,
          source: data.source || 'aws-api',
          dynamoConfigured: Boolean(data.dynamoConfigured),
        };
      }
    }
  } catch {
    // Fall back to direct read-only AWS gateway below
  }

  try {
    const response = await fetch(DIRECT_AWS_API_URL);
    if (!response.ok) {
      throw new Error(`AWS API error: ${response.status}`);
    }
    const raw = (await response.json()) as unknown;
    const list = Array.isArray(raw) ? raw : [];
    const normalized = list
      .map((item) => normalizeClientProduct(item as Record<string, unknown>))
      .filter((p): p is Product => Boolean(p))
      .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
    return {
      products: normalized,
      source: 'aws-api',
      dynamoConfigured: false,
    };
  } catch (error) {
    console.error('Unable to fetch AWS products:', error);
    return { products: [], source: 'local-fallback', dynamoConfigured: false };
  }
}

export async function getAWSProducts(): Promise<Product[]> {
  const result = await getAWSProductsWithMeta();
  return result.products;
}