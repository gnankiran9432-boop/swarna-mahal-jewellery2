import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ClipboardList,
  Gem,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminTab } from '../types/admin';
import { PageRoute } from '../types/store';
import { fetchAdminOrders, logoutAdmin } from '../utils/adminApi';
import { formatINR } from '../utils/format';
import { AdminOrdersPanel } from '../components/admin/AdminOrdersPanel';
import { AdminProductsPanel } from '../components/admin/AdminProductsPanel';

interface AdminDashboardPageProps {
  onNavigate: (page: PageRoute) => void;
}

export function AdminDashboardPage({ onNavigate }: AdminDashboardPageProps) {
  const {
    products,
    refreshProducts,
    orders,
    setOrderStage,
    mergeOrders,
    adminToken,
    adminUser,
    setAdminSession,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!adminToken) return;
    fetchAdminOrders(adminToken)
      .then((res) => {
        if (Array.isArray(res.orders) && res.orders.length > 0) {
          mergeOrders(res.orders);
        }
      })
      .catch(() => undefined);
  }, [adminToken]);

  const totalSalesInr = useMemo(
    () => orders.reduce((sum, order) => sum + (order.totals?.grandTotal || 0), 0),
    [orders]
  );

  const inStockCount = useMemo(
    () => products.filter((p) => p.inStock).length,
    [products]
  );

  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [products]);

  if (!adminToken || !adminUser) {
    return null;
  }

  const handleRefreshAll = async () => {
    setRefreshing(true);
    try {
      await refreshProducts();
      const res = await fetchAdminOrders(adminToken);
      if (Array.isArray(res.orders) && res.orders.length > 0) {
        mergeOrders(res.orders);
      }
      showToast('Catalogue and orders synced');
    } catch {
      showToast('Refreshed local catalogue');
    } finally {
      setRefreshing(false);
    }
  };

  const handleAdminLogout = async () => {
    await logoutAdmin(adminToken);
    setAdminSession(null, null);
    showToast('Signed out from Admin Portal');
    onNavigate(PageRoute.AdminLogin);
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Gem },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
  ];

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#241418] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#4A0B17] text-[#FAF6EE] border-r border-[#B8862D]/20">
        <div className="px-6 py-6 border-b border-[#FAF6EE]/15">
          <p className="font-display text-2xl font-semibold text-[#FAF6EE]">Swarna Mahal</p>
          <p className="text-xs text-[#E6C785] mt-1">Admin Vault Console</p>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#E6C785] text-[#241418]'
                    : 'text-[#FAF6EE]/85 hover:bg-[#FAF6EE]/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#FAF6EE]/15 space-y-2">
          <p className="px-3 text-xs text-[#FAF6EE]/70 truncate">{adminUser.email}</p>
          <button
            type="button"
            onClick={() => onNavigate(PageRoute.Home)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-[#E6C785] hover:bg-[#FAF6EE]/10 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>View Customer Boutique</span>
          </button>
          <button
            type="button"
            onClick={handleAdminLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-[#FAF6EE]/85 hover:bg-[#FAF6EE]/10 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-[#4A0B17] text-[#FAF6EE] flex flex-col h-full">
            <div className="px-5 py-5 border-b border-[#FAF6EE]/15 flex items-center justify-between">
              <div>
                <p className="font-display text-xl font-semibold">Swarna Mahal</p>
                <p className="text-xs text-[#E6C785]">Admin Console</p>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="p-1.5 rounded-lg text-[#FAF6EE]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                      active
                        ? 'bg-[#E6C785] text-[#241418]'
                        : 'text-[#FAF6EE]/85 hover:bg-[#FAF6EE]/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#FAF6EE]/15 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  onNavigate(PageRoute.Home);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#E6C785]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>View Customer Boutique</span>
              </button>
              <button
                type="button"
                onClick={handleAdminLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#FAF6EE]/85"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
          <div
            className="flex-1 bg-[#241418]/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Breadcrumb Bar */}
        <header className="bg-[#FFFDF8] border-b border-[#B8862D]/20 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg text-[#241418] hover:bg-[#F3ECE0]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs sm:text-sm font-medium text-[#66544E] truncate">
              Admin Console <span aria-hidden="true">/</span>{' '}
              <span className="text-[#241418] font-semibold">
                {navItems.find((i) => i.id === activeTab)?.label}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={refreshing}
              onClick={handleRefreshAll}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#B8862D]/35 text-xs font-medium text-[#241418] hover:border-[#6A1222] transition-colors whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1280px] w-full mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#241418]">
                  Swarna Mahal Performance Overview
                </h1>
                <p className="text-sm text-[#66544E] mt-1">
                  Real-time summary across your AWS bridal catalogue, customer orders, and GST-inclusive sales.
                </p>
              </div>

              {/* KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl p-6">
                  <p className="text-xs font-medium text-[#66544E]">Total Jewellery Products</p>
                  <p className="mt-2 font-display text-4xl font-semibold text-[#241418] tabular-nums">
                    {products.length}
                  </p>
                  <p className="mt-2 text-xs text-[#875F18] tabular-nums">
                    {inStockCount} in stock · {products.length - inStockCount} out of stock
                  </p>
                </div>

                <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl p-6">
                  <p className="text-xs font-medium text-[#66544E]">Total Customer Orders</p>
                  <p className="mt-2 font-display text-4xl font-semibold text-[#241418] tabular-nums">
                    {orders.length}
                  </p>
                  <p className="mt-2 text-xs text-[#875F18] tabular-nums">
                    {orders.filter((o) => o.currentStageIndex >= 5).length} delivered ·{' '}
                    {orders.filter((o) => o.currentStageIndex < 5).length} active
                  </p>
                </div>

                <div className="bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl p-6">
                  <p className="text-xs font-medium text-[#66544E]">Total Bridal Sales (Incl. GST)</p>
                  <p className="mt-2 font-display text-4xl font-semibold text-[#6A1222] tabular-nums">
                    {formatINR(totalSalesInr)}
                  </p>
                  <p className="mt-2 text-xs text-[#875F18]">
                    Across Pay Now & Cash on Delivery orders
                  </p>
                </div>
              </div>

              {/* Quick Split: Category Inventory & Recent Orders */}
              <div className="grid lg:grid-cols-12 gap-6">
                <section className="lg:col-span-5 bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl p-6">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h2 className="font-display text-2xl font-semibold text-[#241418]">
                      Category Inventory
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="text-xs font-medium text-[#6A1222] hover:underline"
                    >
                      Manage Catalogue
                    </button>
                  </div>
                  <dl className="divide-y divide-[#B8862D]/15 text-sm">
                    {categoryBreakdown.map(([category, count]) => (
                      <div key={category} className="py-2.5 flex items-center justify-between">
                        <dt className="text-[#241418]">{category}</dt>
                        <dd className="font-semibold text-[#6A1222] tabular-nums">{count}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section className="lg:col-span-7 bg-[#FFFDF8] border border-[#B8862D]/25 rounded-xl p-6">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h2 className="font-display text-2xl font-semibold text-[#241418]">
                      Recent Customer Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-medium text-[#6A1222] hover:underline"
                    >
                      View All Orders
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <p className="text-sm text-[#66544E] py-8 text-center">
                      No customer orders recorded yet. Orders confirmed at checkout will appear here automatically.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#B8862D]/15 text-sm">
                      {orders.slice(0, 5).map((order) => (
                        <div key={order.id} className="py-3 flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#241418] tabular-nums">
                              {order.id} · {order.address.fullName}
                            </p>
                            <p className="text-xs text-[#66544E] truncate">
                              {order.checkpoints[order.currentStageIndex]?.stage} ·{' '}
                              {order.address.city}
                            </p>
                          </div>
                          <span className="font-semibold text-[#6A1222] tabular-nums shrink-0">
                            {formatINR(order.totals.grandTotal)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <AdminProductsPanel
              products={products}
              adminToken={adminToken}
              onCatalogMutated={refreshProducts}
              onToast={showToast}
            />
          )}

          {activeTab === 'orders' && (
            <AdminOrdersPanel
              orders={orders}
              adminToken={adminToken}
              onUpdateOrderStage={setOrderStage}
              onToast={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}
