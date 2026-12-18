import { getAWSProductsWithMeta } from '../../utils/awsProducts';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS as STATIC_PRODUCTS } from '../data/products';
import { AdminUser } from '../types/admin';
import {
  AuthSession,
  CartItem,
  DeliveryAddress,
  OrderRecord,
  OrderTrackingCheckpoint,
  OrderTrackingStage,
  PaymentMethod,
  Product,
  RegisteredAccount,
} from '../types/store';
import { calculateOrderTotals, hashPassword } from '../utils/format';

const STORAGE_KEYS = {
  ACCOUNT: 'swarna_mahal_registered_account',
  SESSION: 'swarna_mahal_session',
  WISHLIST: 'swarna_mahal_wishlist',
  CART: 'swarna_mahal_cart',
  ADDRESSES: 'swarna_mahal_addresses',
  SELECTED_ADDRESS: 'swarna_mahal_selected_address_id',
  ORDERS: 'swarna_mahal_orders',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function buildTrackingCheckpoints(address: DeliveryAddress, createdIso: string): OrderTrackingCheckpoint[] {
  const createdDate = new Date(createdIso);
  const formatTime = (offsetHours: number) => {
    const d = new Date(createdDate.getTime() + offsetHours * 3600 * 1000);
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return [
    {
      stage: OrderTrackingStage.OrderConfirmed,
      location: 'T. Nagar Flagship Vault, Chennai',
      hubDetail: 'Bridal order registered & gold weight allocation locked',
      timestamp: formatTime(0),
      completed: true,
    },
    {
      stage: OrderTrackingStage.HallmarkedAndPacked,
      location: 'Mylapore BIS Assay & Velvet Atelier, Chennai',
      hubDetail: '916 HUID verification & tamper-evident heirloom seal applied',
      timestamp: `Est. ${formatTime(4)}`,
      completed: false,
    },
    {
      stage: OrderTrackingStage.Shipped,
      location: 'Chennai Air Cargo Vault',
      hubDetail: 'Dispatched via Sequel Insured Armoured Logistics',
      timestamp: `Est. ${formatTime(14)}`,
      completed: false,
    },
    {
      stage: OrderTrackingStage.InTransit,
      location: `${address.state} Regional Sorting Vault`,
      hubDetail: `Cleared customs & security scan en route to ${address.city}`,
      timestamp: `Est. ${formatTime(30)}`,
      completed: false,
    },
    {
      stage: OrderTrackingStage.OutForDelivery,
      location: `${address.city} Local Vault Courier (${address.pincode})`,
      hubDetail: `Armed escort courier en route to ${address.streetAddress}`,
      timestamp: `Est. ${formatTime(44)}`,
      completed: false,
    },
    {
      stage: OrderTrackingStage.Delivered,
      location: `${address.city}, ${address.state} - ${address.pincode}`,
      hubDetail: `Delivered to ${address.fullName}`,
      timestamp: `Est. ${formatTime(48)}`,
      completed: false,
    },
  ];
}

interface StoreContextValue {
  products: Product[];
  productsSource: 'dynamodb' | 'aws-api' | 'local-fallback';
  dynamoConfigured: boolean;
  isLoadingProducts: boolean;
  refreshProducts: () => Promise<void>;

  adminToken: string | null;
  adminUser: AdminUser | null;
  setAdminSession: (token: string | null, user: AdminUser | null) => void;

  registeredAccount: RegisteredAccount | null;
  authSession: AuthSession | null;
  registerAccount: (fullName: string, email: string, password: string) => Promise<void>;
  completeOtpLogin: (mobile: string) => void;
  logoutSession: () => void;

  wishlistIds: string[];
  wishlistProducts: Product[];
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;

  cartItems: CartItem[];
  cartCount: number;
  cartDetailedItems: Array<CartItem & { product: Product; lineTotal: number }>;
  cartSubtotal: number;
  addToCart: (productId: string, variant?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, variant: string, quantity: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;

  addresses: DeliveryAddress[];
  selectedAddressId: string | null;
  selectedAddress: DeliveryAddress | null;
  saveAddress: (address: Omit<DeliveryAddress, 'id'> & { id?: string }) => DeliveryAddress;
  selectAddress: (id: string) => void;
  deleteAddress: (id: string) => void;

  orders: OrderRecord[];
  placeOrder: (paymentMethod: PaymentMethod, paymentReference?: string) => OrderRecord | null;
  advanceOrderTracking: (orderId: string) => void;
  setOrderStage: (orderId: string, stageIndex: number) => void;
  mergeOrders: (incomingOrders: OrderRecord[]) => void;

  toastMessage: string | null;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(STATIC_PRODUCTS);
  const [productsSource, setProductsSource] = useState<'dynamodb' | 'aws-api' | 'local-fallback'>('local-fallback');
  const [dynamoConfigured, setDynamoConfigured] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  const setAdminSession = useCallback((token: string | null, user: AdminUser | null) => {
    setAdminToken(token);
    setAdminUser(user);
  }, []);

  const refreshProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    try {
      const result = await getAWSProductsWithMeta();
      if (result.products.length > 0) {
        setProducts(result.products);
      }
      setProductsSource(result.source);
      setDynamoConfigured(result.dynamoConfigured);
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
  }, [refreshProducts]);
  const [registeredAccount, setRegisteredAccount] = useState<RegisteredAccount | null>(() =>
    readStorage<RegisteredAccount | null>(STORAGE_KEYS.ACCOUNT, null)
  );
  const [authSession, setAuthSession] = useState<AuthSession | null>(() =>
    readStorage<AuthSession | null>(STORAGE_KEYS.SESSION, null)
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.WISHLIST, [])
  );
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.CART, [])
  );
  const [addresses, setAddresses] = useState<DeliveryAddress[]>(() =>
    readStorage<DeliveryAddress[]>(STORAGE_KEYS.ADDRESSES, [])
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.SELECTED_ADDRESS, null)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.ORDERS, [])
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ACCOUNT, registeredAccount);
  }, [registeredAccount]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.SESSION, authSession);
  }, [authSession]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.WISHLIST, wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, cartItems);
  }, [cartItems]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ADDRESSES, addresses);
  }, [addresses]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.SELECTED_ADDRESS, selectedAddressId);
  }, [selectedAddressId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  const registerAccount = async (fullName: string, email: string, password: string) => {
    const passwordHash = await hashPassword(password);
    const nextAccount: RegisteredAccount = {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    setRegisteredAccount(nextAccount);
  };

  const completeOtpLogin = (mobile: string) => {
    const accountName =
      registeredAccount?.fullName ||
      (registeredAccount?.email ? registeredAccount.email.split('@')[0] : 'Bridal Patron');
    const accountEmail = registeredAccount?.email || 'patron@gmail.com';
    setAuthSession({
      email: accountEmail,
      fullName: accountName,
      mobile,
      verifiedAt: new Date().toISOString(),
    });
  };

  const logoutSession = () => {
    setAuthSession(null);
  };

  useEffect(() => {
    if (orders.length > 0) {
      void fetch('/api/orders/sync-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orders }),
      }).catch(() => undefined);
    }
  }, [orders.length]);

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [wishlistIds, products]
  );

  const isInWishlist = (productId: string) => wishlistIds.includes(productId);

  const toggleWishlist = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    setWishlistIds((prev) => {
      if (prev.includes(productId)) {
        showToast(product ? `${product.name} removed from Wishlist` : 'Removed from Wishlist');
        return prev.filter((id) => id !== productId);
      }
      showToast(product ? `${product.name} saved to Wishlist` : 'Saved to Wishlist');
      return [...prev, productId];
    });
  };

  const removeFromWishlist = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
    if (product) showToast(`${product.name} removed from Wishlist`);
  };

  const clearWishlist = () => {
    setWishlistIds([]);
    showToast('Wishlist cleared');
  };

  const cartDetailedItems = useMemo(() => {
    return cartItems
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          ...item,
          product,
          lineTotal: product.priceInr * item.quantity,
        };
      })
      .filter((entry): entry is CartItem & { product: Product; lineTotal: number } => Boolean(entry));
  }, [cartItems, products]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartDetailedItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [cartDetailedItems]
  );

  const addToCart = (productId: string, variant?: string, quantity = 1) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const resolvedVariant = variant || product.variants[0];
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === productId && item.variant === resolvedVariant
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
        return updated;
      }
      return [...prev, { productId, variant: resolvedVariant, quantity }];
    });
    showToast(`${product.name} added to your Bag`);
  };

  const updateCartQuantity = (productId: string, variant: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variant);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variant === variant ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId: string, variant: string) => {
    const product = products.find((p) => p.id === productId);
    setCartItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variant === variant))
    );
    if (product) showToast(`${product.name} removed from Bag`);
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null,
    [addresses, selectedAddressId]
  );

  const saveAddress = (input: Omit<DeliveryAddress, 'id'> & { id?: string }): DeliveryAddress => {
    const id = input.id || `addr-${Date.now()}`;
    const saved: DeliveryAddress = { ...input, id };
    setAddresses((prev) => {
      const exists = prev.some((a) => a.id === id);
      if (exists) return prev.map((a) => (a.id === id ? saved : a));
      return [saved, ...prev];
    });
    setSelectedAddressId(id);
    showToast('Delivery address saved');
    return saved;
  };

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
  };

  const deleteAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    if (selectedAddressId === id) {
      setSelectedAddressId(null);
    }
    showToast('Address removed');
  };

  const placeOrder = (paymentMethod: PaymentMethod, paymentReference?: string): OrderRecord | null => {
    if (cartDetailedItems.length === 0 || !selectedAddress) return null;
    const nowIso = new Date().toISOString();
    const orderNumber = `SM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const totals = calculateOrderTotals(cartSubtotal);
    const estDate = new Date(Date.now() + 2 * 24 * 3600 * 1000).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const newOrder: OrderRecord = {
      id: orderNumber,
      createdAt: nowIso,
      items: cartDetailedItems.map((entry) => ({
        productId: entry.product.id,
        name: entry.product.name,
        image: entry.product.image,
        variant: entry.variant,
        quantity: entry.quantity,
        unitPrice: entry.product.priceInr,
        weightGrams: entry.product.weightGrams,
      })),
      address: selectedAddress,
      paymentMethod,
      paymentStatus:
        paymentMethod === PaymentMethod.PayNow
          ? 'Paid Online'
          : 'Cash on Delivery (Due at Doorstep)',
      paymentReference,
      totals,
      currentStageIndex: 0,
      checkpoints: buildTrackingCheckpoints(selectedAddress, nowIso),
      estimatedDelivery: estDate,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCartItems([]);
    void fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder),
    }).catch(() => undefined);
    showToast(`Order ${orderNumber} confirmed`);
    return newOrder;
  };

  const setOrderStage = (orderId: string, stageIndex: number) => {
    const nowFormatted = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const clamped = Math.max(0, Math.min(stageIndex, order.checkpoints.length - 1));
        const checkpoints = order.checkpoints.map((cp, idx) =>
          idx <= clamped
            ? {
                ...cp,
                completed: true,
                timestamp: idx === clamped ? nowFormatted : cp.timestamp.replace(/^Est\.\s*/, ''),
              }
            : {
                ...cp,
                completed: false,
              }
        );
        return {
          ...order,
          currentStageIndex: clamped,
          checkpoints,
        };
      })
    );
  };

  const mergeOrders = (incomingOrders: OrderRecord[]) => {
    if (!Array.isArray(incomingOrders) || incomingOrders.length === 0) return;
    setOrders((prev) => {
      const map = new Map(prev.map((o) => [o.id, o]));
      for (const incoming of incomingOrders) {
        if (incoming?.id && !map.has(incoming.id)) {
          map.set(incoming.id, incoming);
        }
      }
      return Array.from(map.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
    });
  };

  const advanceOrderTracking = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    const nextIndex = Math.min(target.currentStageIndex + 1, target.checkpoints.length - 1);
    setOrderStage(orderId, nextIndex);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        productsSource,
        dynamoConfigured,
        isLoadingProducts,
        refreshProducts,
        adminToken,
        adminUser,
        setAdminSession,
        registeredAccount,
        authSession,
        registerAccount,
        completeOtpLogin,
        logoutSession,
        wishlistIds,
        wishlistProducts,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        cartItems,
        cartCount,
        cartDetailedItems,
        cartSubtotal,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        addresses,
        selectedAddressId,
        selectedAddress,
        saveAddress,
        selectAddress,
        deleteAddress,
        orders,
        placeOrder,
        advanceOrderTracking,
        setOrderStage,
        mergeOrders,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
