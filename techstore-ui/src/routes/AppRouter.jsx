import React, { Suspense, lazy } from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { PrivateRoute, AdminRoute } from './ProtectedRoute';

// ─── SKELETON LOADER UNIVERSEL POUR PAGES PUBLIQUES ET CLIENTS ───────────────
const PageSkeleton = () => (
    <div className="min-h-screen bg-apple-white dark:bg-[#0b0e14] py-8 px-4 sm:px-6 max-w-7xl mx-auto space-y-8 animate-pulse">
        <div className="space-y-3">
            <div className="h-8 bg-gray-200 dark:bg-white/5 rounded-2xl w-48" />
            <div className="h-4 bg-gray-100 dark:bg-white/5 rounded-xl w-72" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-gray-100 dark:bg-[#161926] rounded-3xl p-4 space-y-4 border border-transparent dark:border-white/5">
                    <div className="aspect-square bg-gray-200 dark:bg-white/5 rounded-2xl" />
                    <div className="h-4 bg-gray-200 dark:bg-white/5 rounded-xl w-3/4" />
                    <div className="h-4 bg-gray-200 dark:bg-white/5 rounded-xl w-1/2" />
                </div>
            ))}
        </div>
    </div>
);

// ─── SKELETON ADMIN ─────────────────────────────────────────────────────────
const AdminSkeleton = () => (
    <div className="flex h-screen overflow-hidden bg-[#0b0e14] text-gray-300">
        <div style={{ width: '260px' }} className="h-full border-r border-white/5 bg-[#111421] p-6 space-y-6 hidden lg:flex flex-col shrink-0">
            <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 animate-pulse" />
                <div className="space-y-1.5">
                    <div className="h-4 bg-white/10 rounded w-20 animate-pulse" />
                    <div className="h-2 bg-white/5 rounded w-14 animate-pulse" />
                </div>
            </div>
            <div className="space-y-2 pt-4 flex-1">
                {[...Array(9)].map((_, i) => (
                    <div key={i} className="h-11 bg-white/5 rounded-2xl animate-pulse" />
                ))}
            </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
            <div className="h-16 border-b border-white/5 bg-[#0b0e14]/50 flex items-center justify-between px-8">
                <div className="h-5 bg-white/10 rounded-lg w-28 animate-pulse" />
                <div className="h-8 bg-white/10 rounded-xl w-24 animate-pulse" />
            </div>
            <div className="p-8 space-y-6 flex-1 overflow-hidden">
                <div className="h-8 bg-white/10 rounded-2xl w-64 animate-pulse" />
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-28 bg-[#161926] border border-white/5 rounded-3xl p-5 animate-pulse space-y-3">
                            <div className="h-3 bg-white/10 rounded w-1/3" />
                            <div className="h-6 bg-white/10 rounded w-1/2" />
                        </div>
                    ))}
                </div>
                <div className="h-72 bg-[#161926] border border-white/5 rounded-[2.5rem] animate-pulse" />
            </div>
        </div>
    </div>
);

// ─── PAGES PUBLIQUES (lazy) ───────────────────────────────────────────────────
const Home             = lazy(() => import('../pages/public/Home'));
const Login            = lazy(() => import('../pages/auth/Login'));
const Register         = lazy(() => import('../pages/auth/Register'));
const ForgotPassword   = lazy(() => import('../pages/auth/ForgotPassword'));
const Catalog          = lazy(() => import('../pages/public/Catalog'));
const Promotions       = lazy(() => import('../pages/public/Promotions'));
const ProductDetail    = lazy(() => import('../pages/public/ProductDetail'));
const CheckoutPage     = lazy(() => import('../pages/public/CheckoutPage'));
const QuickOrder       = lazy(() => import('../pages/public/QuickOrder'));
const TrackOrder       = lazy(() => import('../pages/public/TrackOrder'));
const Collections      = lazy(() => import('../pages/public/Collections'));
const CollectionDetail = lazy(() => import('../pages/public/CollectionDetail'));
const About            = lazy(() => import('../pages/public/About'));
const InfoPage         = lazy(() => import('../pages/public/InfoPage'));

// ─── PAGES CLIENT (lazy) ─────────────────────────────────────────────────────
const Profile     = lazy(() => import('../pages/client/Profile'));
const MyOrders    = lazy(() => import('../pages/client/MyOrders'));
const OrderDetail = lazy(() => import('../pages/client/OrderDetail'));

// ─── PAGES ADMIN (lazy) ──────────────────────────────────────────────────────
const AdminLayoutWrapper = lazy(() => import('../components/admin/AdminLayoutWrapper'));
const Dashboard        = lazy(() => import('../pages/admin/Dashboard'));
const AdminProducts    = lazy(() => import('../pages/admin/Products'));
const CollectionsAdmin = lazy(() => import('../pages/admin/CollectionsAdmin'));
const AdminPromotions  = lazy(() => import('../pages/admin/Promotions'));
const AdminCategories  = lazy(() => import('../pages/admin/Categories'));
const AdminSuppliers   = lazy(() => import('../pages/admin/Suppliers'));
const StockSupply      = lazy(() => import('../pages/admin/StockSupply'));
const AdminUsers       = lazy(() => import('../pages/admin/Users'));
const AdminOrders      = lazy(() => import('../pages/admin/Orders'));
const AdminSettings    = lazy(() => import('../pages/admin/Settings'));
const AboutAdmin       = lazy(() => import('../pages/admin/AboutAdmin'));
const HistoryPage      = lazy(() => import('../pages/admin/HistoryPage'));
const StatsPage        = lazy(() => import('../pages/admin/StatsPage'));
const Visitors         = lazy(() => import('../pages/admin/Visitors'));
const Reviews          = lazy(() => import('../pages/admin/Reviews'));
const ShippingZonesAdmin = lazy(() => import('../pages/admin/ShippingZones'));
const AutoPublish     = lazy(() => import('../pages/admin/AutoPublish'));
const FavoritesAdmin  = lazy(() => import('../pages/admin/FavoritesAdmin'));

const AppRouter = () => {
    return (
        <Routes>
            {/* 1. ROUTES PUBLIQUES */}
            <Route path="/" element={<Suspense fallback={<PageSkeleton />}><Home /></Suspense>} />
            <Route path="/login" element={<Suspense fallback={<PageSkeleton />}><Login /></Suspense>} />
            <Route path="/register" element={<Suspense fallback={<PageSkeleton />}><Register /></Suspense>} />
            <Route path="/forgot-password" element={<Suspense fallback={<PageSkeleton />}><ForgotPassword /></Suspense>} />
            <Route path="/catalog" element={<Suspense fallback={<PageSkeleton />}><Catalog /></Suspense>} />
            <Route path="/promotions" element={<Suspense fallback={<PageSkeleton />}><Promotions /></Suspense>} />
            <Route path="/category/:slug" element={<Suspense fallback={<PageSkeleton />}><Catalog /></Suspense>} />
            <Route path="/collections" element={<Suspense fallback={<PageSkeleton />}><Collections /></Suspense>} />
            <Route path="/collections/:slug" element={<Suspense fallback={<PageSkeleton />}><CollectionDetail /></Suspense>} />
            <Route path="/product/:slug" element={<Suspense fallback={<PageSkeleton />}><ProductDetail /></Suspense>} />
            <Route path="/a-propos" element={<Suspense fallback={<PageSkeleton />}><About /></Suspense>} />
            <Route path="/about" element={<Navigate to="/a-propos" replace />} />
            <Route path="/checkout" element={<Suspense fallback={<PageSkeleton />}><CheckoutPage /></Suspense>} />
            <Route path="/quick-order" element={<Suspense fallback={<PageSkeleton />}><QuickOrder /></Suspense>} />
            <Route path="/track" element={<Suspense fallback={<PageSkeleton />}><TrackOrder /></Suspense>} />

            {/* 2. ESPACE CLIENT */}
            <Route path="/profile" element={<PrivateRoute><Suspense fallback={<PageSkeleton />}><Profile /></Suspense></PrivateRoute>} />
            <Route path="/my-orders" element={<PrivateRoute><Suspense fallback={<PageSkeleton />}><MyOrders /></Suspense></PrivateRoute>} />
            <Route path="/my-orders/:id" element={<PrivateRoute><Suspense fallback={<PageSkeleton />}><OrderDetail /></Suspense></PrivateRoute>} />
            <Route path="/orders/:id" element={<PrivateRoute><Suspense fallback={<PageSkeleton />}><OrderDetail /></Suspense></PrivateRoute>} />

            {/* 3. CENTRE DE CONTRÔLE ADMIN AVEC LAYOUT PERSISTANT */}
            <Route path="/admin" element={
                <AdminRoute>
                    <Suspense fallback={<AdminSkeleton />}>
                        <AdminLayoutWrapper />
                    </Suspense>
                </AdminRoute>
            }>
                {/* Routes imbriquées : seul le contenu change, le layout reste monté */}
                <Route index element={<Dashboard />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="collections" element={<CollectionsAdmin />} />
                <Route path="promotions" element={<AdminPromotions />} />
                <Route path="stock" element={<StockSupply />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="suppliers" element={<AdminSuppliers />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="about" element={<AboutAdmin />} />
                <Route path="history" element={<HistoryPage />} />
                <Route path="stats" element={<StatsPage />} />
                <Route path="visitors" element={<Visitors />} />
                <Route path="reviews" element={<Reviews />} />
                <Route path="shipping-zones" element={<ShippingZonesAdmin />} />
                <Route path="auto-publish" element={<AutoPublish />} />
                <Route path="favorites" element={<FavoritesAdmin />} />
            </Route>

            {/* 3b. PAGES D'INFORMATION (liens du pied de page) */}
            {['/support', '/shipping', '/terms', '/privacy'].map(path => (
                <Route key={path} path={path} element={<Suspense fallback={<PageSkeleton />}><InfoPage /></Suspense>} />
            ))}
            <Route path="/track-order" element={<Navigate to="/track" replace />} />

            {/* 4. PAGE 404 */}
            <Route path="*" element={
                <div className="pt-60 text-center select-none bg-white dark:bg-[#0b0e14] min-h-screen">
                    <h1 className="text-9xl font-black italic text-gray-900 dark:text-white opacity-5 tracking-tighter">404</h1>
                    <p className="text-xl font-bold text-slate-400 mt-[-40px]">Perdu dans la tech ? 🍎</p>
                    <Link to="/" className="mt-8 inline-block text-indigo-500 font-bold hover:underline text-sm">
                        Retourner à l'accueil
                    </Link>
                </div>
            } />
        </Routes>
    );
};

export default AppRouter;
