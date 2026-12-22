import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Store, Home, LayoutGrid, Info } from 'lucide-react';

const NAV_ITEMS = [
    { label: 'Boutique',    path: '/catalog',     icon: Store },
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
            className="fixed bottom-3 left-3 right-3 z-50 md:hidden"
        >
            <div className="mx-auto max-w-md flex items-center justify-between gap-1 rounded-[2rem] bg-[#1e1b4b]/95 dark:bg-[#14172b]/95 backdrop-blur-xl border border-white/15 px-2 py-2 shadow-2xl shadow-indigo-950/50">
                {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
                    const active = isActive(path);
                    return (
                        <Link
                            key={path}
                            to={path}
                            className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-[1.5rem] transition-all duration-200 active:scale-95 ${
                                active
                                    ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/40'
                                    : 'text-indigo-100/75 hover:text-white'
                            }`}
                        >
                            <Icon size={20} strokeWidth={active ? 2.4 : 2} />
                            <span className="text-[10px] font-black tracking-tight leading-none whitespace-nowrap">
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
