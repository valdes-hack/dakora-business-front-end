import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Store, Flame, Home, LayoutGrid, Info } from 'lucide-react';

const NAV_ITEMS = [
    { label: 'Boutique',    path: '/catalog',     icon: Store },
    { label: 'Promos',      path: '/promotions',  icon: Flame },
    { label: 'Accueil',     path: '/',            icon: Home },
    { label: 'Collections', path: '/collections', icon: LayoutGrid },
    { label: 'À propos',    path: '/about',       icon: Info },
];

const BottomNav = () => {
    const location = useLocation();

    const isActive = (path) => {
        if (path === '/') return location.pathname === '/';
        return location.pathname.startsWith(path);
    };

    return (
        <nav
            aria-label="Navigation principale"
            className="fixed bottom-3 left-2.5 right-2.5 z-50 md:hidden"
        >
            <div className="mx-auto max-w-md flex items-center justify-between gap-0.5 rounded-[2rem] bg-[#1e1b4b]/95 dark:bg-[#14172b]/95 backdrop-blur-xl border border-white/15 px-1.5 py-1.5 shadow-2xl shadow-indigo-950/50">
                {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
                    const active = isActive(path);
                    return (
                        <Link
                            key={path}
                            to={path}
                            className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-[1.4rem] transition-all duration-200 active:scale-95 ${
                                active
                                    ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/40'
                                    : 'text-indigo-100/75 hover:text-white'
                            }`}
                        >
                            <Icon size={18} strokeWidth={active ? 2.4 : 2} />
                            <span className="text-[9.5px] font-black tracking-tight leading-none whitespace-nowrap truncate max-w-full">
                                {label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
};

export default BottomNav;
