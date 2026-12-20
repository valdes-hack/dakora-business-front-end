import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Heart, RefreshCw, Trash2, ShoppingBag } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../hooks/useFavorites';
import ProductService from '../../services/product.service';
import { getFullImageUrl } from '../../utils/imageUtils';

/**
 * Favoris du client : serveur quand connecté, stockage local sinon.
 * Aucune carte fictive : la liste vient du backend ou du catalogue réel filtré.
 */
const Wishlist = () => {
    const { theme } = useTheme();
    const { isAuthenticated } = useAuth();
    const { addToCart } = useCart();
    const { favoriteIds, toggleFavorite } = useFavorites();
    const isDark = theme === 'dark';

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await ProductService.getAll();
            const list = Array.isArray(res?.data) ? res.data : (res?.data?.content || []);
            setProducts(list);
        } catch {
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const items = products.filter(p => favoriteIds.includes(p.id));

    return (
        <div className="min-h-screen bg-white dark:bg-[#0b0e14] py-10 px-4 sm:px-6 max-w-7xl mx-auto">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-black italic tracking-tighter text-slate-900 dark:text-white">
                        Mes favoris<span className="text-indigo-500">.</span>
                    </h1>
                    <p className="text-xs font-bold text-slate-500 dark:text-gray-400 mt-1">
                        {items.length} produit(s) enregistré(s) {isAuthenticated ? 'sur votre compte' : 'localement (synchronisés à la connexion)'}
                    </p>
                </div>
                <button onClick={load} className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-600/10 text-indigo-500 font-black text-xs uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">
                    <RefreshCw size={14} /> Rafraîchir
                </button>
            </header>

            {loading ? (
                <div className="flex items-center justify-center py-24">
                    <RefreshCw className="animate-spin text-indigo-500" size={32} />
                </div>
            ) : items.length === 0 ? (
                <div className={`rounded-3xl border p-12 text-center ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100'}`}>
                    <Heart size={40} className="mx-auto mb-4 text-slate-300 dark:text-gray-600" />
                    <p className="text-sm font-black text-slate-700 dark:text-white mb-1">Aucun favori pour l'instant</p>
                    <p className="text-xs font-bold text-slate-400 mb-6">Touchez le cœur d'un produit pour le retrouver ici.</p>
                    <Link to="/catalog" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-widest hover:bg-indigo-500">
                        Explorer le catalogue
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {items.map(p => {
                        const img = p.images?.[0]?.url || p.images?.[0];
                        const price = p.discountPrice != null ? p.discountPrice : p.basePrice;
                        const fav = favoriteIds.includes(p.id);
                        return (
                            <div key={p.id} className={`group rounded-3xl border overflow-hidden transition-all hover:shadow-2xl hover:shadow-indigo-500/10 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100'}`}>
                                <Link to={`/product/${p.slug}`} className="block aspect-square overflow-hidden bg-gray-100 dark:bg-[#111421]">
                                    {img
                                        ? <img src={getFullImageUrl(typeof img === 'string' ? img : img.url)} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                        : <div className="w-full h-full flex items-center justify-center"><ShoppingBag className="opacity-20" /></div>}
                                </Link>
                                <div className="p-4 space-y-2">
                                    <Link to={`/product/${p.slug}`} className="block text-sm font-black truncate text-slate-900 dark:text-white">{p.name}</Link>
                                    <p className="text-indigo-500 font-black text-sm">{Number(price || 0).toLocaleString('fr-FR')} F</p>
                                    <div className="flex items-center justify-between pt-1">
                                        <button onClick={() => addToCart(p)} className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-[10px] font-black uppercase tracking-wider hover:bg-indigo-500">
                                            Ajouter au panier
                                        </button>
                                        <button onClick={() => toggleFavorite(p, p.name)} title="Retirer des favoris"
                                            className="p-2.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10">
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Wishlist;
