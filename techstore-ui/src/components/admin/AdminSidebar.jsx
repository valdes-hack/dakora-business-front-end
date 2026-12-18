import React, { useState } from 'react';
import {
    LayoutDashboard, Box, Users, ShoppingCart,
    BarChart3, Settings, Sun, Moon,
    ChevronLeft, ChevronRight, X, Layers, Truck,
    PackagePlus, LogOut, Globe, Lock, Flame,
    LayoutGrid, Star, Clock, FileText, Info, Activity,
    MoreHorizontal, Share2
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useStockConfig } from '../../context/StockConfigContext';
import { useAdminLayout } from '../../context/AdminLayoutContext';
import logoImg from '../../assets/logo.jpeg';

// ─── COMPOSANT AVATAR AVEC CERCEAUX ──────────────────────────────
export const UserAvatar = ({ user, isAdmin, size = 36 }) => {
    const initiale = user?.username?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase() || 'A';

    if (isAdmin) {
        return (
            <div className="relative shrink-0" style={{ width: size + 8, height: size + 8 }}>
                <div
                    className="absolute inset-0 rounded-full animate-spin"
                    style={{
                        animationDuration: '3s',
                        background: 'conic-gradient(from 0deg, #ff0040, #ff7a00, #ffd500, #00e676, #00e5ff, #2979ff, #7c4dff, #ff00c8, #ff0040)',
                    }}
                />
                <div
                    className="absolute bg-indigo-600 flex items-center justify-center text-white font-black rounded-full overflow-hidden shadow-md ring-2 ring-[#0f121d] dark:ring-[#0f121d]"
                    style={{ inset: 3, fontSize: size * 0.38 }}
                >
                    {user?.avatarUrl || user?.profilePictureUrl
                        ? <img src={user.profilePictureUrl || user.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
                        : initiale}
                </div>
            </div>
        );
    }

    return (
        <div className="relative shrink-0" style={{ width: size + 6, height: size + 6 }}>
            <div
                className="absolute rounded-full"
                style={{ inset: 0, background: 'conic-gradient(#10b981, #34d399, #10b981)', opacity: 0.9 }}
            />
            <div
                className="absolute bg-slate-700 dark:bg-[#161926] flex items-center justify-center text-white font-black rounded-full overflow-hidden shadow-md"
                style={{ inset: 3, fontSize: size * 0.38 }}
            >
                {user?.avatarUrl
                    ? <img src={user.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
                    : initiale}
            </div>
        </div>
    );
};

// ─── GROUPES DE LA SIDEBAR ────────────────────────────────────────
// roles : ['ADMIN'] = réservé aux administrateurs ; les agents SAV ne voient
// que les rubriques dont le rôle figure dans leur liste.
export const MENU_GROUPS = [
    {
        label: 'Principal',
        items: [
            { icon: <LayoutDashboard size={20} />, label: 'Dashboard',    path: '/admin', roles: ['ADMIN', 'SAV_AGENT'] },
        ]
    },
    {
        label: 'Catalogue',
        items: [
            { icon: <Box size={20} />,        label: 'Produits',      path: '/admin/products', roles: ['ADMIN'] },
            { icon: <LayoutGrid size={20} />, label: 'Collections',   path: '/admin/collections', roles: ['ADMIN'] },
            { icon: <Layers size={20} />,     label: 'Catégories',    path: '/admin/categories', roles: ['ADMIN'] },
            { icon: <Flame size={20} />,      label: 'Promotions',    path: '/admin/promotions', roles: ['ADMIN'], iconClass: 'text-red-500' },
        ]
    },
    {
        label: 'Inventaire',
        items: [
            {
                icon: <PackagePlus size={20} />,
                label: 'Ravitaillement',
                path: '/admin/stock',
                isBlockedKey: true,
                roles: ['ADMIN']
            },
            { icon: <Truck size={20} />,      label: 'Fournisseurs',  path: '/admin/suppliers', roles: ['ADMIN'] },
        ]
    },
    {
        label: 'Utilisateurs & Ventes',
        items: [
            { icon: <ShoppingCart size={20} />, label: 'Commandes',   path: '/admin/orders', roles: ['ADMIN', 'SAV_AGENT'] },
            { icon: <Users size={20} />,        label: 'Utilisateurs', path: '/admin/users', roles: ['ADMIN', 'SAV_AGENT'] },
            { icon: <Star size={20} />,         label: 'Avis & Commentaires', path: '/admin/reviews', roles: ['ADMIN'] },
            { icon: <BarChart3 size={20} />,    label: 'Rapports & Analyses', path: '/admin/stats', roles: ['ADMIN'] },
            { icon: <Activity size={20} />,     label: 'Analytics Visiteurs', path: '/admin/visitors', roles: ['ADMIN', 'SAV_AGENT'] },
        ]
    },
    {
        label: 'Communication',
        items: [
            { icon: <Share2 size={20} />,  label: 'Publication auto', path: '/admin/auto-publish', roles: ['ADMIN'] },
            { icon: <Star size={20} />,    label: 'Favoris & animations', path: '/admin/favorites', roles: ['ADMIN'] },
        ]
    },
    {
        label: 'Paramètres & Contenu',
        items: [
            { icon: <Settings size={20} />,   label: 'Paramètres',    path: '/admin/settings', roles: ['ADMIN'] },
            { icon: <FileText size={20} />,   label: 'À propos (CMS)', path: '/admin/about', roles: ['ADMIN'] },
            { icon: <Truck size={20} />,      label: 'Zones livraison', path: '/admin/shipping-zones', roles: ['ADMIN'] },
        ]
    },
];

// Ne garder que les rubriques autorisées pour le rôle connecté
export const filterGroupsByRole = (role) => {
    const r = (role || '').replace('ROLE_', '') || 'ADMIN';
    return MENU_GROUPS
        .map(g => ({ ...g, items: g.items.filter(i => !i.roles || i.roles.includes(r)) }))
        .filter(g => g.items.length > 0);
};

// Aplatir tous les items autorisés dans une liste ordonnée pour la barre horizontale
const ALL_ITEMS = (role) => filterGroupsByRole(role).flatMap(g => g.items);

// Les 4 premiers items apparaissent directement, le reste va dans « Plus »
const HORIZONTAL_MAIN_COUNT = 4;

// ─── BARRE DE NAVIGATION HORIZONTALE (BAS DE L'ÉCRAN) ────────────
const AdminBottomBar = () => {
    const { theme } = useTheme();
    const { logout, user } = useAuth();
    const { stockConfig } = useStockConfig();
    const location = useLocation();
    const navigate = useNavigate();
    const isDark = theme === 'dark';

    const [moreOpen, setMoreOpen] = useState(false);

    const roleItems = ALL_ITEMS(user?.role);
    const mainItems = roleItems.slice(0, HORIZONTAL_MAIN_COUNT);
    const extraItems = roleItems.slice(HORIZONTAL_MAIN_COUNT);

    const isActive = (path) =>
        location.pathname === path ||
        (path !== '/admin' && location.pathname.startsWith(path));

    const renderItem = (item, inMore = false) => {
        const active = isActive(item.path);
        const isBlocked = item.isBlockedKey && stockConfig.requiresConfig && !stockConfig.isConfigured;

        const baseClass = inMore
            ? `flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all w-full ${
                active
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white'
                    : isDark
                        ? 'text-gray-400 hover:text-white hover:bg-white/5'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-gray-100'
              } ${isBlocked ? 'opacity-50' : ''}`
            : `flex flex-col items-center justify-center gap-1 py-1 px-2 rounded-2xl transition-all min-w-[56px] flex-1 ${
                active
                    ? 'text-indigo-500'
                    : isDark
                        ? 'text-gray-500 hover:text-gray-300'
                        : 'text-slate-400 hover:text-slate-700'
              } ${isBlocked ? 'opacity-50' : ''}`;

        const content = inMore ? (
            <>
                <span className={`shrink-0 ${item.iconClass || ''}`}>{item.icon}</span>
                <span>{item.label}</span>
                {isBlocked && <Lock size={10} className="ml-auto text-amber-500" />}
            </>
        ) : (
            <>
                <span className={`relative shrink-0 ${item.iconClass || ''}`}>
                    {item.icon}
                    {isBlocked && <Lock size={9} className="absolute -top-1 -right-1 text-amber-500" />}
                </span>
                <span className="text-[9px] font-bold leading-tight text-center truncate w-full">{item.label}</span>
                {active && !inMore && (
                    <span className="w-1 h-1 rounded-full bg-indigo-500 mt-0.5" />
                )}
            </>
        );

        if (isBlocked) {
            return (
                <button key={item.path} onClick={() => { navigate('/admin/settings?tab=stock'); setMoreOpen(false); }}
                    className={baseClass} title="Stock désactivé">
                    {content}
                </button>
            );
        }

        return (
            <Link key={item.path} to={item.path} className={baseClass}
                onClick={() => setMoreOpen(false)}>
                {content}
            </Link>
        );
    };

    return (
        <>
            {/* Overlay menu "Plus" */}
            {moreOpen && (
                <div className="fixed inset-0 z-[160]" onClick={() => setMoreOpen(false)}>
                    <div
                        className={`absolute bottom-[72px] left-3 right-3 rounded-3xl border shadow-2xl p-3 space-y-1 ${
                            isDark
                                ? 'bg-[#111421] border-white/10'
                                : 'bg-white border-gray-200'
                        }`}
                        onClick={e => e.stopPropagation()}
                    >
                        <p className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 ${isDark ? 'text-gray-600' : 'text-slate-400'}`}>
                            Plus d'options
                        </p>

                        {/* Items supplémentaires */}
                        {extraItems.map(item => renderItem(item, true))}

                        {/* Séparateur */}
                        <div className={`my-2 border-t ${isDark ? 'border-white/5' : 'border-gray-100'}`} />

                        {/* Retour boutique */}
                        <Link to="/" onClick={() => setMoreOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all bg-indigo-600/15 text-indigo-400 hover:bg-indigo-600 hover:text-white border border-indigo-500/20`}>
                            <Globe size={16} className="shrink-0" />
                            <span>Retour à la boutique</span>
                        </Link>

                        {/* Déconnexion */}
                        <button onClick={logout}
                            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold w-full text-red-400 hover:bg-red-500/10 transition-all">
                            <LogOut size={16} className="shrink-0" />
                            <span>Déconnexion</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Barre fixée en bas */}
            <nav className={`fixed bottom-0 left-0 right-0 z-[150] border-t safe-area-bottom ${
                isDark
                    ? 'bg-[#0f121d]/95 border-white/5 backdrop-blur-xl'
                    : 'bg-white/95 border-gray-200 backdrop-blur-xl'
            }`} style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
                <div className="flex items-stretch h-16 px-2 max-w-screen-sm mx-auto">
                    {mainItems.map(item => renderItem(item, false))}

                    {/* Bouton « Plus » */}
                    <button
                        onClick={(e) => { e.stopPropagation(); setMoreOpen(p => !p); }}
                        className={`flex flex-col items-center justify-center gap-1 py-1 px-2 rounded-2xl transition-all min-w-[56px] flex-1 ${
                            moreOpen
                                ? 'text-indigo-500'
                                : isDark
                                    ? 'text-gray-500 hover:text-gray-300'
                                    : 'text-slate-400 hover:text-slate-700'
                        }`}
                    >
                        <MoreHorizontal size={20} />
                        <span className="text-[9px] font-bold leading-tight">Plus</span>
                        {moreOpen && <span className="w-1 h-1 rounded-full bg-indigo-500 mt-0.5" />}
                    </button>
                </div>
            </nav>
        </>
    );
};

// ─── SIDEBAR VERTICALE (MODE CLASSIQUE) ───────────────────────────
const AdminSidebar = ({ width, setWidth, isMobileOpen, setIsMobileOpen }) => {
    const { theme, toggleTheme } = useTheme();
    const { logout, user } = useAuth();
    const { stockConfig } = useStockConfig();
    const location = useLocation();
    const navigate = useNavigate();
    const isCollapsed = width < 140;
    const isDark = theme === 'dark';

    const isAdmin = user?.role === 'ADMIN' || user?.role === 'ROLE_ADMIN';
    const isSavAgent = user?.role === 'SAV_AGENT' || user?.role === 'ROLE_SAV_AGENT';

    const toggleCollapse = () => setWidth(isCollapsed ? 260 : 80);

    const sidebarClasses = `
        fixed lg:relative z-[150] h-full transition-all duration-300 border-r flex flex-col
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isDark ? 'bg-[#0f121d] border-white/5' : 'bg-white border-gray-200'}
    `;

    return (
        <>
            {isMobileOpen && (
                <div onClick={() => setIsMobileOpen(false)}
                    className="fixed inset-0 bg-black/60 z-[140] lg:hidden backdrop-blur-sm animate-in fade-in duration-300" />
            )}

            <aside style={{ width: `${width}px` }} className={sidebarClasses}>

                <button onClick={toggleCollapse}
                    className="hidden lg:flex absolute -right-3 top-20 bg-indigo-600 text-white rounded-full p-1 shadow-lg z-50 hover:scale-110 transition-transform">
                    {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>

                {/* ── LOGO ── */}
                <div className={`px-4 py-5 flex items-center justify-between border-b ${isDark ? 'border-white/5' : 'border-gray-100'} shrink-0`}>
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center bg-white/5 border border-white/10 p-0.5 shadow-lg shadow-indigo-500/20 shrink-0">
                            <img src={logoImg} alt="DAKORA BUSINESS" className="w-full h-full object-contain rounded-lg"
                                onError={e => { e.target.src = '/logo.png'; }} />
                        </div>
                        {(!isCollapsed || isMobileOpen) && (
                            <div className="flex flex-col min-w-0">
                                <span className={`text-sm font-black tracking-tighter leading-none truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                    DAKORA BUSINESS
                                </span>
                                <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest leading-none mt-1">
                                    Administration
                                </span>
                            </div>
                        )}
                    </div>
                    <button onClick={() => setIsMobileOpen(false)} className="lg:hidden p-1 opacity-50">
                        <X size={18} />
                    </button>
                </div>

                {/* ── NAVIGATION ── */}
                <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6 custom-scrollbar">
                    {filterGroupsByRole(user?.role).map((group, groupIdx) => (
                        <div key={groupIdx} className="space-y-1">
                            {(!isCollapsed || isMobileOpen) && (
                                <p className={`px-3 text-[10px] font-black uppercase tracking-wider mb-2 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                                    {group.label}
                                </p>
                            )}

                            {group.items.map((item, itemIdx) => {
                                const isActive = location.pathname === item.path ||
                                    (item.path !== '/admin' && location.pathname.startsWith(item.path));

                                const isBlocked = item.isBlockedKey && stockConfig.requiresConfig && !stockConfig.isConfigured;

                                if (isBlocked) {
                                    return (
                                        <div
                                            key={itemIdx}
                                            onClick={() => navigate('/admin/settings?tab=stock')}
                                            title="Stock désactivé : Cliquez pour configurer"
                                            className={`
                                                w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer opacity-50
                                                ${isDark ? 'hover:bg-white/5 text-gray-500' : 'hover:bg-gray-100 text-slate-400'}
                                                ${isCollapsed && !isMobileOpen ? 'justify-center px-0' : ''}
                                            `}
                                        >
                                            <div className="relative shrink-0">
                                                {item.icon}
                                                <Lock size={10} className="absolute -top-1 -right-1 text-amber-500" />
                                            </div>
                                            {(!isCollapsed || isMobileOpen) && (
                                                <span className="truncate flex-1 text-left">{item.label}</span>
                                            )}
                                        </div>
                                    );
                                }

                                return (
                                    <Link
                                        key={itemIdx}
                                        to={item.path}
                                        title={isCollapsed ? item.label : undefined}
                                        className={`
                                            w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all relative
                                            ${isActive
                                                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                                                : isDark
                                                    ? 'text-gray-400 hover:text-white hover:bg-white/5'
                                                    : 'text-slate-600 hover:text-slate-900 hover:bg-gray-100'
                                            }
                                            ${isCollapsed && !isMobileOpen ? 'justify-center px-0' : ''}
                                        `}
                                    >
                                        <span className={`shrink-0 ${item.iconClass || ''}`}>
                                            {item.icon}
                                        </span>
                                        {(!isCollapsed || isMobileOpen) && (
                                            <span className="truncate">{item.label}</span>
                                        )}
                                        {isActive && !isCollapsed && (
                                            <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </div>

                {/* ── FOOTER / UTILISATEUR ── */}
                <div className={`p-3 border-t ${isDark ? 'border-white/5 bg-[#0b0e14]/50' : 'border-gray-100 bg-gray-50'} shrink-0 space-y-2`}>
                    {/* Retour à la boutique */}
                    <Link
                        to="/"
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold transition-all bg-indigo-600/15 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 ${isCollapsed && !isMobileOpen ? 'justify-center px-0' : ''}`}
                        title="Retour à la boutique"
                    >
                        <Globe size={18} className="shrink-0" />
                        {(!isCollapsed || isMobileOpen) && <span>Retour à la boutique</span>}
                    </Link>

                    {/* Bascule Mode Sombre */}
                    <button
                        onClick={toggleTheme}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold transition-all ${
                            isDark ? 'hover:bg-white/5 text-gray-400' : 'hover:bg-gray-200 text-slate-600'
                        } ${isCollapsed && !isMobileOpen ? 'justify-center px-0' : ''}`}
                    >
                        {isDark ? <Sun size={18} className="text-amber-400 shrink-0" /> : <Moon size={18} className="text-indigo-600 shrink-0" />}
                        {(!isCollapsed || isMobileOpen) && <span>{isDark ? 'Mode Clair' : 'Mode Sombre'}</span>}
                    </button>

                    {/* Carte Utilisateur */}
                    <div className={`flex items-center gap-2.5 p-2 rounded-2xl ${isDark ? 'bg-white/5 border border-white/5' : 'bg-white border border-gray-100'} ${isCollapsed && !isMobileOpen ? 'justify-center p-1' : ''}`}>
                        <UserAvatar user={user} isAdmin={isAdmin} size={28} />
                        {(!isCollapsed || isMobileOpen) && (
                            <div className="flex-1 min-w-0">
                                <p className={`text-xs font-black truncate leading-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                    {user?.username || user?.name || 'Admin'}
                                </p>
                                <p className="text-[10px] text-gray-500 truncate leading-tight mt-0.5">
                                    {isAdmin ? 'Administrateur' : isSavAgent ? 'Agent SAV' : 'Gestionnaire'}
                                </p>
                            </div>
                        )}
                        {(!isCollapsed || isMobileOpen) && (
                            <button
                                onClick={logout}
                                title="Se déconnecter"
                                className="p-1.5 rounded-xl hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
                            >
                                <LogOut size={14} />
                            </button>
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
};

// ─── EXPORT : choisit automatiquement le bon mode ─────────────────
export { AdminBottomBar };
export default AdminSidebar;
