import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function cleanAwsEnvValue(raw: string | undefined, varName: string): string {
  if (!raw) return '';
  let val = raw.trim().replace(/^["']|["']$/g, '').trim();
  const prefix = `${varName}=`;
  if (val.startsWith(prefix)) {
    val = val.slice(prefix.length).trim().replace(/^["']|["']$/g, '').trim();
  }
  return val.replace(/\s+/g, '');
}

const PORT = Number(process.env.PORT || 3000);
const RAW_AWS_REGION = cleanAwsEnvValue(process.env.AWS_REGION, 'AWS_REGION');
const AWS_REGION = /^[a-z]{2}(-[a-z]+)+-\d+$/.test(RAW_AWS_REGION)
  ? RAW_AWS_REGION
  : 'ap-southeast-2';
const AWS_ACCESS_KEY_ID = cleanAwsEnvValue(process.env.AWS_ACCESS_KEY_ID, 'AWS_ACCESS_KEY_ID');
const AWS_SECRET_ACCESS_KEY = cleanAwsEnvValue(
  process.env.AWS_SECRET_ACCESS_KEY,
  'AWS_SECRET_ACCESS_KEY'
);
const DYNAMODB_PRODUCTS_TABLE = cleanAwsEnvValue(
  process.env.DYNAMODB_PRODUCTS_TABLE,
  'DYNAMODB_PRODUCTS_TABLE'
);
const AWS_PRODUCTS_API_URL =
  process.env.AWS_PRODUCTS_API_URL ||
  'https://82zp5taqnd.execute-api.ap-southeast-2.amazonaws.com/products';

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@swarnamahal.in').trim().toLowerCase();
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || '';
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const VALID_CATEGORIES = new Set([
  'Gold Harams',
  'Temple Necklaces',
  'Jhumka & Earrings',
  'Gold Vaddanam',
  'Antique Bangles',
  'Bridal Sets',
  'Bridal Ornaments',
]);

const VALID_MOTIFS = new Set(['lakshmi', 'peacock', 'mango', 'lotus', 'coin', 'kalash']);

const ORDER_STAGE_NAMES = [
  'Order Confirmed',
  'Hallmarked & Sealed',
  'Shipped',
  'In Transit',
  'Out for Delivery',
  'Delivered',
] as const;

interface ServerProduct {
  id: string;
  productId?: string;
  name: string;
  category: string;
  priceInr: number;
  weightGrams: number;
  purity: string;
  origin: string;
  craftStyle: string;
  stoneType: string;
  description: string;
  variants: string[];
  inStock: boolean;
  featured: boolean;
  image: string;
  motifType: string;
  tag?: string;
}

interface ClaimedAdminCredential {
  email: string;
  salt: string;
  hash: string;
}

// In-memory store for claimed admin password (when ADMIN_PASSCODE env var is unset)
// and revoked session tokens.
let claimedCredential: ClaimedAdminCredential | null = null;
const revokedTokens = new Set<string>();

// In-memory product overlay used when DynamoDB write credentials aren't configured yet
const overlayUpserts = new Map<string, ServerProduct>();
const overlayDeletes = new Set<string>();

// Server-side synced orders registry (seeded empty; synced from storefront checkouts & admin updates)
const serverOrders = new Map<string, Record<string, unknown>>();

let dynamoDisabledDueToAuth = false;
let dynamoAuthWarnLogged = false;

const AWS_AUTH_ERROR_NAMES = new Set([
  'IncompleteSignatureException',
  'InvalidSignatureException',
  'SignatureDoesNotMatch',
  'UnrecognizedClientException',
  'AccessDeniedException',
  'ResourceNotFoundException',
]);

function isAwsAuthError(error: unknown): boolean {
  const errName = error instanceof Error ? error.name : '';
  return AWS_AUTH_ERROR_NAMES.has(errName);
}

function hasValidAwsCredentialFormat(): boolean {
  const validKeyId = /^[A-Za-z0-9]{16,64}$/.test(AWS_ACCESS_KEY_ID);
  const validSecret =
    AWS_SECRET_ACCESS_KEY.length >= 20 &&
    !/\s|,/.test(AWS_SECRET_ACCESS_KEY) &&
    !AWS_SECRET_ACCESS_KEY.startsWith('MY_');
  const validTable = /^[a-zA-Z0-9._-]{3,255}$/.test(DYNAMODB_PRODUCTS_TABLE);
  return validKeyId && validSecret && validTable;
}

function isDynamoConfigured(): boolean {
  return !dynamoDisabledDueToAuth && hasValidAwsCredentialFormat();
}

function getDynamoDocClient(): DynamoDBDocumentClient | null {
  if (!isDynamoConfigured()) return null;
  const client = new DynamoDBClient({
    region: AWS_REGION,
    credentials: {
      accessKeyId: AWS_ACCESS_KEY_ID,
      secretAccessKey: AWS_SECRET_ACCESS_KEY,
    },
  });
  return DynamoDBDocumentClient.from(client, {
    marshallOptions: { removeUndefinedValues: true },
  });
}

function sanitizeImageUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '/src/assets/images/jewellery_01.jpg';
  const trimmed = raw.trim();
  if (!trimmed) return '/src/assets/images/jewellery_01.jpg';
  if (trimmed.startsWith('/src/assets/images/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    // Allow relative safe paths under /src/assets/
    if (trimmed.startsWith('/src/assets/') && !trimmed.includes('..')) {
      return trimmed;
    }
  }
  return '/src/assets/images/jewellery_01.jpg';
}

function normalizeProduct(raw: Record<string, unknown>): ServerProduct | null {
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
  const motifType = VALID_MOTIFS.has(motifRaw) ? motifRaw : 'lakshmi';

  const normalized: ServerProduct = {
    id,
    name,
    category,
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
        : 'Kemp Rubies, Emeralds & Pearls',
    description:
      typeof raw.description === 'string' && raw.description.trim()
        ? raw.description.trim()
        : `${name} crafted in 22K 916 BIS hallmarked gold.`,
    variants: variants.length > 0 ? variants : ['Antique Temple Matte'],
    inStock: typeof raw.inStock === 'boolean' ? raw.inStock : true,
    featured: typeof raw.featured === 'boolean' ? raw.featured : false,
    image: sanitizeImageUrl(raw.image),
    motifType,
  };

  if (typeof raw.tag === 'string' && raw.tag.trim()) {
    normalized.tag = raw.tag.trim();
  }

  return normalized;
}

function readLocalFallbackCatalog(): ServerProduct[] {
  try {
    const exportPath = path.resolve(__dirname, 'products-export.json');
    if (!fs.existsSync(exportPath)) return [];
    const parsed = JSON.parse(fs.readFileSync(exportPath, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => normalizeProduct(item as Record<string, unknown>))
      .filter((item): item is ServerProduct => Boolean(item));
  } catch {
    return [];
  }
}

async function loadCatalogue(): Promise<{ products: ServerProduct[]; source: 'dynamodb' | 'aws-api' | 'local-fallback' }> {
  const docClient = getDynamoDocClient();
  if (docClient) {
    try {
      const result = await docClient.send(
        new ScanCommand({ TableName: DYNAMODB_PRODUCTS_TABLE })
      );
      const items = (result.Items || [])
        .map((item) => normalizeProduct(item as Record<string, unknown>))
        .filter((item): item is ServerProduct => Boolean(item))
        .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
      return { products: items, source: 'dynamodb' };
    } catch (error) {
      const errName = error instanceof Error ? error.name : '';
      const isAuthOrConfigError = [
        'IncompleteSignatureException',
        'InvalidSignatureException',
        'SignatureDoesNotMatch',
        'UnrecognizedClientException',
        'AccessDeniedException',
        'ResourceNotFoundException',
      ].includes(errName);

      if (isAuthOrConfigError) {
        dynamoDisabledDueToAuth = true;
      }

      if (!dynamoAuthWarnLogged) {
        dynamoAuthWarnLogged = true;
        console.warn(
          `DynamoDB direct scan unavailable (${errName || 'connection error'}); serving catalogue via AWS API Gateway.`
        );
      }
    }
  }

  let baseList: ServerProduct[] = [];
  let source: 'aws-api' | 'local-fallback' = 'local-fallback';

  try {
    const resp = await fetch(AWS_PRODUCTS_API_URL);
    if (resp.ok) {
      const payload = await resp.json();
      if (Array.isArray(payload)) {
        baseList = payload
          .map((item) => normalizeProduct(item as Record<string, unknown>))
          .filter((item): item is ServerProduct => Boolean(item));
        source = 'aws-api';
      }
    }
  } catch {
    // Fallback below
  }

  if (baseList.length === 0) {
    baseList = readLocalFallbackCatalog();
    source = 'local-fallback';
  }

  // Apply preview-mode admin mutations when DynamoDB write credentials are absent
  const mergedMap = new Map<string, ServerProduct>();
  for (const prod of baseList) {
    if (!overlayDeletes.has(prod.id)) {
      mergedMap.set(prod.id, prod);
    }
  }
  for (const [id, prod] of overlayUpserts.entries()) {
    if (!overlayDeletes.has(id)) {
      mergedMap.set(id, prod);
    }
  }

  const products = Array.from(mergedMap.values()).sort((a, b) =>
    a.id.localeCompare(b.id, undefined, { numeric: true })
  );

  return { products, source };
}

function signAdminToken(email: string): string {
  const payload = {
    role: 'admin',
    email,
    iat: Date.now(),
    exp: Date.now() + 12 * 3600 * 1000,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyAdminToken(token: string): { email: string } | null {
  if (!token || revokedTokens.has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      role?: string;
      email?: string;
      exp?: number;
    };
    if (parsed.role !== 'admin' || !parsed.email || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

function constantTimeMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyScryptPassword(password: string, salt: string, storedHashHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHashHex, 'hex');
  return derived.length === storedBuf.length && crypto.timingSafeEqual(derived, storedBuf);
}

interface AuthedRequest extends Request {
  adminEmail?: string;
  adminToken?: string;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : '';
  const verified = verifyAdminToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  req.adminEmail = verified.email;
  req.adminToken = token;
  next();
}

function validateProductBody(
  body: Record<string, unknown>,
  existingId?: string
): { error?: string; product?: ServerProduct } {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const priceInr = Number(body.priceInr);
  const weightGrams = Number(body.weightGrams);
  const purity = typeof body.purity === 'string' ? body.purity.trim() : '';
  const origin = typeof body.origin === 'string' ? body.origin.trim() : '';
  const craftStyle = typeof body.craftStyle === 'string' ? body.craftStyle.trim() : '';
  const stoneType = typeof body.stoneType === 'string' ? body.stoneType.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const motifType = typeof body.motifType === 'string' ? body.motifType.trim() : 'lakshmi';
  const image = sanitizeImageUrl(body.image);

  if (name.length < 2 || name.length > 140) {
    return { error: 'Product name must be between 2 and 140 characters.' };
  }
  if (!VALID_CATEGORIES.has(category)) {
    return { error: 'Please select a valid jewellery category.' };
  }
  if (!Number.isFinite(priceInr) || priceInr < 500 || priceInr > 50000000) {
    return { error: 'Price must be a valid amount in INR between 500 and 5,00,00,000.' };
  }
  if (!Number.isFinite(weightGrams) || weightGrams <= 0 || weightGrams > 5000) {
    return { error: 'Weight must be between 0.1 and 5000 grams.' };
  }
  if (purity.length < 2) {
    return { error: 'Purity specification is required.' };
  }
  if (description.length < 10) {
    return { error: 'Please provide a descriptive craftsmanship summary (min 10 chars).' };
  }

  const variantsRaw = Array.isArray(body.variants)
    ? body.variants.map((v) => String(v).trim()).filter(Boolean)
    : typeof body.variants === 'string'
      ? body.variants
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean)
      : [];

  const resolvedId =
    existingId ||
    (typeof body.id === 'string' && /^sm-[a-zA-Z0-9_-]{1,32}$/.test(body.id.trim())
      ? body.id.trim()
      : `sm-${Date.now().toString().slice(-6)}`);

  const product: ServerProduct = {
    id: resolvedId,
    productId: resolvedId,
    name,
    category,
    priceInr: Math.round(priceInr),
    weightGrams: Number(weightGrams.toFixed(1)),
    purity,
    origin: origin || 'Chennai Flagship Workshop',
    craftStyle: craftStyle || 'Hand-Chiseled Temple Nakshi',
    stoneType: stoneType || 'Kemp Rubies & Emeralds',
    description,
    variants: variantsRaw.length > 0 ? variantsRaw : ['Antique Temple Matte', 'Traditional 22K Polish'],
    inStock: typeof body.inStock === 'boolean' ? body.inStock : true,
    featured: typeof body.featured === 'boolean' ? body.featured : false,
    image,
    motifType: VALID_MOTIFS.has(motifType) ? motifType : 'lakshmi',
  };

  if (typeof body.tag === 'string' && body.tag.trim()) {
    product.tag = body.tag.trim().slice(0, 40);
  }

  return { product };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Public normalized jewellery catalog endpoint
  app.get('/api/products', async (_req: Request, res: Response) => {
    const result = await loadCatalogue();
    res.json({
      products: result.products,
      source: result.source,
      dynamoConfigured: isDynamoConfigured(),
    });
  });

  // Storefront order sync (allows customer checkouts to appear in Admin Orders dashboard)
  app.post('/api/orders', (req: Request, res: Response) => {
    const order = req.body as Record<string, unknown>;
    const orderId = typeof order?.id === 'string' ? order.id.trim() : '';
    const totals = order?.totals as { grandTotal?: unknown } | undefined;
    if (
      !order ||
      !/^[a-zA-Z0-9_-]{3,48}$/.test(orderId) ||
      typeof totals?.grandTotal !== 'number' ||
      !Number.isFinite(totals.grandTotal)
    ) {
      res.status(400).json({ error: 'Invalid order payload.' });
      return;
    }
    if (serverOrders.size < 1000 || serverOrders.has(orderId)) {
      serverOrders.set(orderId, order);
    }
    res.status(201).json({ order });
  });

  app.post('/api/orders/sync-batch', (req: Request, res: Response) => {
    const orders = (req.body as { orders?: Array<Record<string, unknown>> })?.orders;
    if (!Array.isArray(orders)) {
      res.status(400).json({ error: 'orders array required.' });
      return;
    }
    for (const order of orders.slice(0, 100)) {
      const orderId = typeof order?.id === 'string' ? order.id.trim() : '';
      const totals = order?.totals as { grandTotal?: unknown } | undefined;
      if (
        order &&
        /^[a-zA-Z0-9_-]{3,48}$/.test(orderId) &&
        typeof totals?.grandTotal === 'number' &&
        Number.isFinite(totals.grandTotal) &&
        !serverOrders.has(orderId) &&
        serverOrders.size < 1000
      ) {
        serverOrders.set(orderId, order);
      }
    }
    res.json({ count: serverOrders.size });
  });

  // Admin Auth Routes
  app.get('/api/admin/auth/status', (_req: Request, res: Response) => {
    const hasEnvPasscode = Boolean(ADMIN_PASSCODE);
    const needsSetup = !hasEnvPasscode && !claimedCredential;
    res.json({
      needsSetup,
      adminEmailHint: claimedCredential ? claimedCredential.email : ADMIN_EMAIL,
      dynamoConfigured: isDynamoConfigured(),
    });
  });

  app.post('/api/admin/auth/setup', (req: Request, res: Response) => {
    if (ADMIN_PASSCODE || claimedCredential) {
      res.status(409).json({ error: 'Admin password has already been configured.' });
      return;
    }
    const emailRaw = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const passwordRaw = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) {
      res.status(400).json({ error: 'Please enter a valid admin email address.' });
      return;
    }
    if (passwordRaw.length < 8) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(passwordRaw, salt, 64).toString('hex');
    claimedCredential = { email: emailRaw, salt, hash };

    const token = signAdminToken(emailRaw);
    res.status(201).json({
      token,
      admin: { email: emailRaw, role: 'Boutique Administrator' },
    });
  });

  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const emailRaw = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const passwordRaw = typeof req.body?.password === 'string' ? req.body.password : '';

    if (ADMIN_PASSCODE) {
      const emailOk = constantTimeMatch(emailRaw, ADMIN_EMAIL);
      const passOk = constantTimeMatch(passwordRaw, ADMIN_PASSCODE);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Invalid admin email or passcode.' });
        return;
      }
      const token = signAdminToken(ADMIN_EMAIL);
      res.json({ token, admin: { email: ADMIN_EMAIL, role: 'Boutique Administrator' } });
      return;
    }

    if (!claimedCredential) {
      res.status(403).json({ error: 'First-run admin setup required before sign-in.' });
      return;
    }

    const emailOk = constantTimeMatch(emailRaw, claimedCredential.email);
    const passOk = verifyScryptPassword(
      passwordRaw,
      claimedCredential.salt,
      claimedCredential.hash
    );
    if (!emailOk || !passOk) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }

    const token = signAdminToken(claimedCredential.email);
    res.json({
      token,
      admin: { email: claimedCredential.email, role: 'Boutique Administrator' },
    });
  });

  app.get('/api/admin/auth/me', requireAdmin, (req: AuthedRequest, res: Response) => {
    res.json({ admin: { email: req.adminEmail, role: 'Boutique Administrator' } });
  });

  app.post('/api/admin/auth/logout', requireAdmin, (req: AuthedRequest, res: Response) => {
    if (req.adminToken) {
      revokedTokens.add(req.adminToken);
    }
    res.json({ ok: true });
  });

  // Protected Admin Product Management Routes (DynamoDB SDK + Safe Preview Fallback)
  app.post('/api/admin/products', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const validated = validateProductBody(req.body as Record<string, unknown>);
    if (validated.error || !validated.product) {
      res.status(400).json({ error: validated.error || 'Invalid product payload.' });
      return;
    }
    const item = validated.product;
    const docClient = getDynamoDocClient();

    if (docClient) {
      try {
        await docClient.send(
          new PutCommand({
            TableName: DYNAMODB_PRODUCTS_TABLE,
            Item: item,
          })
        );
        const { productId: _pid, ...clean } = item;
        res.status(201).json({ product: clean, persistedTo: 'dynamodb' });
        return;
      } catch (error) {
        if (isAwsAuthError(error)) {
          dynamoDisabledDueToAuth = true;
        } else {
          console.warn('DynamoDB PutCommand fallback:', error instanceof Error ? error.message : error);
        }
      }
    }

    overlayDeletes.delete(item.id);
    overlayUpserts.set(item.id, item);
    const { productId: _pid, ...clean } = item;
    res.status(201).json({ product: clean, persistedTo: 'server-preview-store' });
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const targetId = String(req.params.id || '').trim();
    if (!targetId || !/^[a-zA-Z0-9_-]{1,64}$/.test(targetId)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }

    const validated = validateProductBody(req.body as Record<string, unknown>, targetId);
    if (validated.error || !validated.product) {
      res.status(400).json({ error: validated.error || 'Invalid product payload.' });
      return;
    }

    const item = validated.product;
    const docClient = getDynamoDocClient();

    if (docClient) {
      try {
        await docClient.send(
          new PutCommand({
            TableName: DYNAMODB_PRODUCTS_TABLE,
            Item: item,
          })
        );
        const { productId: _pid, ...clean } = item;
        res.json({ product: clean, persistedTo: 'dynamodb' });
        return;
      } catch (error) {
        if (isAwsAuthError(error)) {
          dynamoDisabledDueToAuth = true;
        } else {
          console.warn('DynamoDB PutCommand update fallback:', error instanceof Error ? error.message : error);
        }
      }
    }

    overlayDeletes.delete(item.id);
    overlayUpserts.set(item.id, item);
    const { productId: _pid, ...clean } = item;
    res.json({ product: clean, persistedTo: 'server-preview-store' });
  });

  app.delete('/api/admin/products/:id', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const targetId = String(req.params.id || '').trim();
    if (!targetId || !/^[a-zA-Z0-9_-]{1,64}$/.test(targetId)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }

    const docClient = getDynamoDocClient();
    if (docClient) {
      try {
        await docClient.send(
          new DeleteCommand({
            TableName: DYNAMODB_PRODUCTS_TABLE,
            Key: { productId: targetId },
          })
        );
        res.json({ deletedId: targetId, persistedTo: 'dynamodb' });
        return;
      } catch (error) {
        if (isAwsAuthError(error)) {
          dynamoDisabledDueToAuth = true;
        } else {
          console.warn('DynamoDB DeleteCommand fallback:', error instanceof Error ? error.message : error);
        }
      }
    }

    overlayUpserts.delete(targetId);
    overlayDeletes.add(targetId);
    res.json({ deletedId: targetId, persistedTo: 'server-preview-store' });
  });

  // Protected Admin Orders Routes
  app.get('/api/admin/orders', requireAdmin, (_req: AuthedRequest, res: Response) => {
    res.json({ orders: Array.from(serverOrders.values()) });
  });

  app.patch(
    '/api/admin/orders/:id/status',
    requireAdmin,
    (req: AuthedRequest, res: Response) => {
      const orderId = String(req.params.id || '').trim();
      const stageIndex = Number(req.body?.stageIndex);
      if (!Number.isInteger(stageIndex) || stageIndex < 0 || stageIndex >= ORDER_STAGE_NAMES.length) {
        res.status(400).json({ error: 'Valid stageIndex (0-5) is required.' });
        return;
      }

      const existing = serverOrders.get(orderId) as
        | {
            currentStageIndex: number;
            checkpoints: Array<{ completed: boolean; timestamp: string }>;
          }
        | undefined;

      if (!existing) {
        res.json({ orderId, stageIndex, stage: ORDER_STAGE_NAMES[stageIndex] });
        return;
      }

      const nowFormatted = new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });

      const updatedCheckpoints = Array.isArray(existing.checkpoints)
        ? existing.checkpoints.map((cp, idx) =>
            idx <= stageIndex
              ? {
                  ...cp,
                  completed: true,
                  timestamp: idx === stageIndex ? nowFormatted : cp.timestamp.replace(/^Est\.\s*/, ''),
                }
              : {
                  ...cp,
                  completed: false,
                }
          )
        : [];

      const updated = {
        ...existing,
        currentStageIndex: stageIndex,
        checkpoints: updatedCheckpoints,
      };
      serverOrders.set(orderId, updated);
      res.json({ order: updated, stageIndex, stage: ORDER_STAGE_NAMES[stageIndex] });
    }
  );

  // Vite middleware in dev; built static files in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Swarna Mahal server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
