import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Store, Home, LayoutGrid, Info } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Barre de navigation fixe en bas – espace client uniquement.
 * Quatre entrées : Boutique (catalogue), Accueil, Collections, À propos.
 * L'onglet actif est mis en évidence par un fond indigo et une élévation visuelle,
 * conforme à la maquette fournie.
 * Respecte env(safe-area-inset-bottom) pour les écrans avec notch iOS/Android.
 */
const NAV_ITEMS = [
    { icon: Store,      label: 'Boutique',    path: '/catalog' },
    { icon: Home,       label: 'Accueil',     path: '/',       exact: true },
    { icon: LayoutGrid, label: 'Collections', path: '/collections' },
    { icon: Info,       label: 'À propos',    path: '/a-propos' },
];

const BottomNav = () => {
    const { theme } = useTheme();
    const { pathname } = useLocation();
    const isDark = theme === 'dark';

    const isActive = (item) =>
        item.exact ? pathname === item.path : (pathname === item.path || pathname.startsWith(item.path + '/'));

    return (
        <>
            {/* Spacer pour que le contenu ne soit jamais caché sous la barre */}
            <div className="h-20 md:h-0 pointer-events-none" aria-hidden="true" />

            <nav
                className={`fixed bottom-0 left-0 right-0 z-[120] border-t transition-colors duration-300 md:hidden ${
                    isDark
                        ? 'bg-[#111827]/95 border-white/8 backdrop-blur-xl'
                        : 'bg-white/97 border-slate-200 backdrop-blur-xl'
                }`}
                style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)', boxShadow: isDark ? '0 -1px 20px rgba(0,0,0,0.5)' : '0 -1px 20px rgba(99,102,241,0.08)' }}
                aria-label="Navigation principale"
            >
                <div className="flex items-stretch h-16 max-w-lg mx-auto px-2">
                    {NAV_ITEMS.map((item) => {
                        const active = isActive(item);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                aria-current={active ? 'page' : undefined}
                                className={`flex-1 flex flex-col items-center justify-center gap-0.5 px-1 rounded-none transition-all duration-200 select-none ${
                                    active ? '' : 'opacity-55 hover:opacity-100'
                                }`}
                            >
                                <span className={`relative flex items-center justify-center rounded-2xl transition-all duration-200 ${
                                    active
                                        ? 'bg-indigo-600 text-white px-5 py-2.5 shadow-lg shadow-indigo-500/40 -translate-y-2'
                                        : isDark
                                            ? 'text-gray-400 p-2'
                                            : 'text-slate-500 p-2'
                                }`}>
                                    <Icon size={active ? 22 : 20} strokeWidth={active ? 2.4 : 1.8} />
                                </span>
                                <span className={`text-[10px] font-black tracking-tight leading-none transition-colors duration-200 ${
                                    active
                                        ? 'text-indigo-600 dark:text-indigo-400'
                                        : isDark ? 'text-gray-500' : 'text-slate-400'
                                }`}>
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </>
    );
};

export default BottomNav;
