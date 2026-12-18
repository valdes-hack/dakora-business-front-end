import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import FavoriteService from '../services/favorite.service';

const GUEST_KEY = 'dakora_guest_favorites';
const EVT = 'dakora_favorites_changed';

const readGuest = () => {
    try { return JSON.parse(localStorage.getItem(GUEST_KEY) || '[]').filter(Number.isFinite); }
    catch { return []; }
};

const writeGuest = (ids) => {
    localStorage.setItem(GUEST_KEY, JSON.stringify(Array.from(new Set(ids))));
    window.dispatchEvent(new CustomEvent(EVT, { detail: Array.from(new Set(ids)) }));
};

/**
 * Favoris partagés par toute l'application :
 * - client connecté : stockage serveur (compte personnel) ;
 * - visiteur : stockage local temporaire, synchronisé au moment de la connexion.
 */
export const useFavorites = () => {
    const { isAuthenticated, token, loading } = useAuth();
    const { notifyAction, notifyError } = useToast() || {};

    const [ids, setIds] = useState(() => readGuest());

    // (Re)charge les favoris dès que l'état d'authentification est connu
    useEffect(() => {
        if (loading) return;
        let cancelled = false;

        const load = async () => {
            if (isAuthenticated) {
                try {
                    const res = await FavoriteService.getMyFavorites();
                    const list = res?.status === 'success' ? res.data || [] : [];
                    if (!cancelled) setIds(list.map(p => p.id));

                    // Synchronisation des favoris locaux du visiteur devenu client
                    const guest = readGuest();
                    if (guest.length) {
                        const serverIds = new Set(list.map(p => p.id));
                        const toSync = guest.filter(id => !serverIds.has(id));
                        if (toSync.length) {
                            const merged = await FavoriteService.syncFavorites(toSync);
                            const mergedList = merged?.status === 'success' ? merged.data || [] : list;
                            if (!cancelled) setIds(mergedList.map(p => p.id));
                        }
                        localStorage.removeItem(GUEST_KEY);
                    }
                } catch {
                    // backend en sommeil : on garde l'état local, sans faux état
                }
            } else {
                setIds(readGuest());
            }
        };
        load();

        const onStorage = (e) => { if (e.key === GUEST_KEY) setIds(readGuest()); };
        const onLocal = () => setIds(readGuest());
        window.addEventListener('storage', onStorage);
        window.addEventListener(EVT, onLocal);
        return () => {
            cancelled = true;
            window.removeEventListener('storage', onStorage);
            window.removeEventListener(EVT, onLocal);
        };
    }, [isAuthenticated, token, loading]);

    const isFavorite = useCallback((productId) => ids.includes(productId), [ids]);

    const toggleFavorite = useCallback(async (product, productName) => {
        if (!product?.id) return;
        const wasFavorite = ids.includes(product.id);
        // Mise à jour optimiste de l'interface
        setIds(prev => wasFavorite ? prev.filter(x => x !== product.id) : [...prev, product.id]);

        const name = productName || product.name || 'Produit';
        if (isAuthenticated) {
            try {
                if (wasFavorite) {
                    await FavoriteService.removeFavorite(product.id);
                    notifyAction?.('delete', name, 'Retiré de vos favoris');
                } else {
                    await FavoriteService.addFavorite(product.id);
                    notifyAction?.('create', name, 'Ajouté à vos favoris ❤️');
                }
            } catch (e) {
                setIds(prev => wasFavorite ? [...prev, product.id] : prev.filter(x => x !== product.id));
                notifyError?.(e.response?.data?.message || 'Favori non enregistré, réessayez.', 'Favoris');
            }
        } else {
            const next = wasFavorite ? ids.filter(x => x !== product.id) : [...ids, product.id];
            writeGuest(next);
            notifyAction?.('update', name, wasFavorite ? 'Retiré de vos favoris (local)' : 'Ajouté à vos favoris (local) — synchronisé à la connexion');
        }
    }, [ids, isAuthenticated, notifyAction, notifyError]);

    return { favoriteIds: ids, isFavorite, toggleFavorite };
};
