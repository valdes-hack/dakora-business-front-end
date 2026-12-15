import React, { createContext, useContext, useState, useEffect } from 'react';

const AdminLayoutContext = createContext();

const STORAGE_KEY = 'dakora_admin_sidebar_position';

/**
 * Deux positions possibles :
 *  - 'vertical'   → sidebar classique à gauche
 *  - 'horizontal' → barre de navigation fixée en bas de l'écran
 */
export const AdminLayoutProvider = ({ children }) => {
    const [sidebarPosition, setSidebarPosition] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved === 'horizontal' || saved === 'vertical') return saved;
        } catch {}
        return 'vertical';
    });

    const updateSidebarPosition = (position) => {
        if (position !== 'vertical' && position !== 'horizontal') return;
        setSidebarPosition(position);
        try {
            localStorage.setItem(STORAGE_KEY, position);
            window.dispatchEvent(
                new CustomEvent('dakora_sidebar_position_changed', { detail: position })
            );
        } catch (e) {
            console.error('Erreur sauvegarde position sidebar:', e);
        }
    };

    useEffect(() => {
        const handleSync = (e) => {
            if (e.type === 'dakora_sidebar_position_changed') {
                setSidebarPosition(e.detail);
            } else if (e.key === STORAGE_KEY && e.newValue) {
                if (e.newValue === 'horizontal' || e.newValue === 'vertical') {
                    setSidebarPosition(e.newValue);
                }
            }
        };
        window.addEventListener('dakora_sidebar_position_changed', handleSync);
        window.addEventListener('storage', handleSync);
        return () => {
            window.removeEventListener('dakora_sidebar_position_changed', handleSync);
            window.removeEventListener('storage', handleSync);
        };
    }, []);

    return (
        <AdminLayoutContext.Provider value={{ sidebarPosition, updateSidebarPosition }}>
            {children}
        </AdminLayoutContext.Provider>
    );
};

export const useAdminLayout = () => {
    const ctx = useContext(AdminLayoutContext);
    if (!ctx) {
        return {
            sidebarPosition: 'vertical',
            updateSidebarPosition: () => {},
        };
    }
    return ctx;
};
