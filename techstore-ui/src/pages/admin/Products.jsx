import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import AdminFilter from '../../components/admin/AdminFilter';
import ProductService from '../../services/product.service';
import AdminService from '../../services/admin.service';
import ProductForm from './ProductForm';
import {
    Plus, Edit2, Trash2, Box, AlertTriangle, 
    Wallet, RefreshCw, ChevronRight, Truck, Eye, EyeOff,
    X, Layers, Tag, ListFilter
} from 'lucide-react';
import { getFullImageUrl } from '../../utils/imageUtils';
import { getFastCache, setFastCache } from '../../utils/fastCache';

const AdminProducts = () => {
    // 1. ÉTATS DES DONNÉES (0ms instant cache)
    const cachedProducts = getFastCache('admin_products', []);
    const [products, setProducts] = useState(cachedProducts);
    const [filteredList, setFilteredList] = useState(cachedProducts);
    const [loading, setLoading] = useState(cachedProducts.length === 0);
    
    // 2. ÉTAT DU THÈME & NOTIFICATIONS
    const { theme, toggleTheme } = useTheme();
    const { notifyAction, notifyError } = useToast();
    
    // 3. ÉTAT DES FILTRES
    const [filters, setFilters] = useState({
        searchTerm: "", 
        selCat: "Toutes", 
        minPrice: "", 
        maxPrice: "", 
        dispo: "Tous"
    });

    const [imgIdxMap, setImgIdxMap] = useState({});
    const [showForm, setShowForm] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedVariantProduct, setSelectedVariantProduct] = useState(null);
    const [selectedIds, setSelectedIds] = useState([]);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const isDark = theme === 'dark';

    const parseAttributes = (raw) => {
        if (!raw) return {};
        if (typeof raw === 'object') return raw;
        try {
            return JSON.parse(raw);
        } catch {
            return { "Détail": String(raw) };
        }
    };

    const [previewProduct, setPreviewProduct] = useState(null);
    const [pageSize, setPageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

    // FONCTION DE CHARGEMENT RÉACTIVE (0ms + Revalidation silencieuse)
    const loadData = async (isBackground = false) => {
        if (!isBackground && products.length === 0) {
            setLoading(true);
        }
        try {
            const res = await AdminService.getAdminProducts();
            if (res.status === 'success') {
                // Gestion de la pagination (Page.content)
                const data = res.data.content || res.data || [];
                setProducts(data);
                setFastCache('admin_products', data, 3600);
                
                // Init pour le changement d'image au clic
                const idxs = {}; 
                data.forEach(p => idxs[p.id] = 0);
                setImgIdxMap(idxs);
            }
        } catch (e) { 
            console.warn("Erreur serveur produits (conservation du cache) :", e); 
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => { loadData(cachedProducts.length > 0); }, []);

    // LOGIQUE DE FILTRAGE
    useEffect(() => {
        const filtered = products.filter(p => {
            const search = filters.searchTerm.toLowerCase();
            const nameMatch = (p.name || "").toLowerCase().includes(search) || 
                             (p.sku || "").toLowerCase().includes(search);
            
            const categoryMatch = filters.selCat === "Toutes" || p.categoryName === filters.selCat;
            
            const price = p.basePrice || 0;
            const minP = filters.minPrice === "" ? 0 : parseFloat(filters.minPrice);
            const maxP = filters.maxPrice === "" ? Infinity : parseFloat(filters.maxPrice);
            const priceMatch = price >= minP && price <= maxP;
            
            const dispoMatch = filters.dispo === "Tous" 
                || (filters.dispo === "En stock" ? p.stockQty > 0 : false)
                || (filters.dispo === "Rupture" ? p.stockQty <= 0 : false)
                || (filters.dispo === "En ligne" ? p.isActive !== false : false)
                || (filters.dispo === "Hors ligne" ? p.isActive === false : false);
            
            return nameMatch && categoryMatch && priceMatch && dispoMatch;
        });
        setFilteredList(filtered);
    }, [products, filters]);

    const categoriesList = ["Toutes", ...new Set(products.map(p => p.categoryName).filter(c => c))];

    const handleToggleStatus = async (product) => {
        const isCurrentlyActive = product.isActive !== false;
        const nextStatus = !isCurrentlyActive;
        
        // Mise à jour optimiste immédiate dans l'UI
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, isActive: nextStatus } : p));
        
        try {
            await AdminService.toggleProductStatus(product.id);
            notifyAction('update', product.name, nextStatus ? 'Produit mis en ligne' : 'Produit retiré de la ligne (hors ligne)');
        } catch (err) {
            console.error(err);
            // Rollback en cas d'erreur
            setProducts(prev => prev.map(p => p.id === product.id ? { ...p, isActive: isCurrentlyActive } : p));
            notifyError("Erreur lors de la modification de visibilité", "Erreur");
        }
    };

    // GESTION DE LA SÉLECTION MULTIPLE
    const handleToggleSelect = (id) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const handleSelectAll = () => {
        if (selectedIds.length === filteredList.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredList.map(p => p.id));
        }
    };

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return;
        if (!window.confirm(`⚠️ Confirmer la suppression DÉFINITIVE de ces ${selectedIds.length} produit(s) ?\nCette action est irréversible.`)) return;

        const count = selectedIds.length;
        const idsToDelete = [...selectedIds];
        setProducts(prev => prev.filter(p => !idsToDelete.includes(p.id)));
        setSelectedIds([]);

        try {
            await AdminService.bulkDeleteProducts(idsToDelete);
            notifyAction('delete', `${count} produit(s)`, 'Supprimé(s) définitivement du catalogue');
            loadData(true);
        } catch (err) {
            console.error("Erreur suppression groupée :", err);
            notifyError("Erreur lors de la suppression multiple", "Erreur");
            loadData(true);
        }
    };

    const handleBulkStatus = async (active) => {
        if (selectedIds.length === 0) return;
        const count = selectedIds.length;
        const idsToUpdate = [...selectedIds];
        setProducts(prev => prev.map(p => idsToUpdate.includes(p.id) ? { ...p, isActive: active } : p));

        try {
            await AdminService.bulkToggleProductStatus(idsToUpdate, active);
            notifyAction('update', `${count} produit(s)`, active ? 'Mis en ligne' : 'Mis hors ligne');
            loadData(true);
        } catch (err) {
            console.error("Erreur statut groupé :", err);
            notifyError("Erreur lors de la mise à jour des statuts", "Erreur");
            loadData(true);
        }
    };

    const handleDelete = async (id) => {
        const productToDelete = products.find(p => p.id === id);
        if (window.confirm(`Confirmer la suppression DÉFINITIVE de "${productToDelete?.name || 'ce produit'}" ?`)) {
            // Mise à jour réactive immédiate dans l'UI
            setProducts(prev => prev.filter(p => p.id !== id));
            setSelectedIds(prev => prev.filter(x => x !== id));
            try {
                await AdminService.hardDeleteProduct(id);
                notifyAction('delete', productToDelete?.name || 'Produit', 'Supprimé définitivement du catalogue');
                loadData(true);
            } catch (err) {
                console.error("Erreur suppression produit :", err);
                notifyError("Erreur lors de la suppression définitive du produit", "Erreur");
                loadData(true);
            }
        }
    };

    const handlePurgeAll = async () => {
        if (products.length === 0) {
            alert("Le catalogue est déjà vide.");
            return;
        }
        if (window.confirm(`⚠️ ATTENTION : Voulez-vous supprimer DÉFINITIVEMENT tous les ${products.length} produits du catalogue ?\nCette action est irréversible.`)) {
            setProducts([]);
            setSelectedIds([]);
            try {
                await AdminService.purgeProducts();
                await loadData(true);
                notifyAction('delete', 'Catalogue', 'Tous les produits ont été supprimés définitivement');
            } catch (e) {
                console.error("Erreur purge globale :", e);
                notifyError("Erreur lors de la purge du catalogue", "Erreur");
                loadData(true);
            }
        }
    };

    return (
        <>
            <div className="flex flex-col gap-8 h-full">
                {/* HEADER */}
                <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-2">
                    <div>
                        <h2 className={`text-4xl font-black italic tracking-tighter ${isDark ? 'text-white' : 'text-slate-800'}`}>
                            Produits<span className="text-indigo-500">.</span>
                        </h2>
                        <p className="text-xs text-gray-500 mt-1">Gérez l'inventaire, le stock et les prix du catalogue PEOC.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                        {/* BOUTON POUR OUVRIR LES FILTRES */}
                        <button 
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className={`flex items-center space-x-2 px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 ${
                                isFilterOpen 
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                                : 'bg-indigo-600/10 text-indigo-500 hover:bg-indigo-600/20'
                            }`}
                        >
                            <ListFilter size={16} />
                            <span>{isFilterOpen ? 'Fermer' : 'Filtres'}</span>
                        </button>

                        {products.length > 0 && (
                            <button
                                onClick={handlePurgeAll}
                                className="px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 active:scale-95 flex items-center gap-2"
                                title="Supprimer tous les produits existants"
                            >
                                <Trash2 size={16} />
                                <span>Vider le catalogue</span>
                            </button>
                        )}
                        <button 
                            onClick={() => { setSelectedProduct(null); setShowForm(true); }} 
                            className="bg-[#10b981] text-[#0b0e14] px-8 py-3 rounded-2xl font-black hover:scale-105 transition-all shadow-lg text-xs uppercase whitespace-nowrap"
                        >
                            + Ajouter au catalogue
                        </button>
                    </div>
                </header>

                {/* STATS RESPONSIVE */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                    <StatCard theme={theme} title="TOTAL" value={filteredList.length} sub="Catalogue" icon={<Box size={22}/>} color="#818cf8"/>
                    <StatCard theme={theme} title="VALEUR" value={(filteredList.reduce((a,b)=>a+(b.basePrice*(b.stockQty||0)),0)).toLocaleString()} unit="F" sub="Prix vente" icon={<Wallet size={22}/>} color="#fbbf24" />
                    <StatCard theme={theme} title="RUPTURE" value={filteredList.filter(x => x.stockQty <= 0).length} sub="Alertes stock" icon={<AlertTriangle size={22}/>} color="#f43f5e"/>
                    <StatCard theme={theme} title="SOURCES" value={new Set(products.map(p => p.defaultSupplierId)).size} sub="Fournisseurs" icon={<Truck size={22}/>} color="#10b981"/>
                </div>

                {/* BANDEAU D'ACTIONS GROUPÉES (SI SÉLECTION) */}
                {selectedIds.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-[2rem] bg-indigo-600/10 border border-indigo-500/30 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-300 shadow-2xl">
                        <div className="flex items-center gap-3">
                            <span className="w-9 h-9 rounded-2xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-lg shadow-indigo-600/40">
                                {selectedIds.length}
                            </span>
                            <div>
                                <span className={`text-xs font-black uppercase tracking-wider block ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                    {selectedIds.length} produit(s) sélectionné(s)
                                </span>
                                <span className="text-[10px] text-gray-500">Actions groupées applicables à toute la sélection</span>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => handleBulkStatus(true)}
                                className="px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-all border border-emerald-500/30 active:scale-95 flex items-center gap-1.5"
                            >
                                <Eye size={14} />
                                <span>Mettre en ligne</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleBulkStatus(false)}
                                className="px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-slate-500/20 text-slate-300 hover:bg-slate-500/30 transition-all border border-slate-500/30 active:scale-95 flex items-center gap-1.5"
                            >
                                <EyeOff size={14} />
                                <span>Mettre hors ligne</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleBulkDelete}
                                className="px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 transition-all border border-rose-500/30 active:scale-95 flex items-center gap-1.5"
                            >
                                <Trash2 size={14} />
                                <span>Supprimer ({selectedIds.length})</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setSelectedIds([])}
                                className="px-3 py-2 rounded-xl text-xs font-black text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                                title="Tout désélectionner"
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                )}

                {/* TABLEAU AVEC SCROLLBAR */}
                <div className={`w-full max-w-full rounded-[2.5rem] border flex flex-col ${isDark ? 'bg-[#161926] border-white/5 shadow-2xl' : 'bg-white border-slate-200 shadow-xl'}`}>
                    <div className="overflow-x-auto w-full custom-scrollbar rounded-[2.5rem]">
                        <table className="w-full text-left min-w-[1000px] border-collapse">
                            <thead className={`sticky top-0 z-20 ${isDark ? 'bg-[#1a1e2e]' : 'bg-slate-50'} text-[11px] font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                <tr>
                                    <th className="p-6 w-14 text-center">
                                        <input 
                                            type="checkbox"
                                            checked={filteredList.length > 0 && selectedIds.length === filteredList.length}
                                            onChange={handleSelectAll}
                                            className="w-4 h-4 rounded cursor-pointer accent-indigo-500"
                                            title="Tout sélectionner / Tout désélectionner"
                                        />
                                    </th>
                                    <th className="p-6">RÉFÉRENCE</th>
                                    <th className="p-6 text-center">VISUEL</th>
                                    <th className="p-6">NOM DU PRODUIT</th>
                                    <th className="p-6 text-center">CATÉGORIE</th>
                                    <th className="p-6 text-center">PRIX</th>
                                    <th className="p-6 text-center">STOCK</th>
                                    <th className="p-6 text-center">STATUT (EN LIGNE)</th>
                                    <th className="p-6 text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                                {filteredList.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((p) => {
                                    const isSelected = selectedIds.includes(p.id);
                                    return (
                                    <tr 
                                        key={p.id} 
                                        className={`${isSelected ? (isDark ? 'bg-indigo-600/10' : 'bg-indigo-50/60') : ''} ${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'} transition-all group`}
                                    >
                                        <td className="p-6 text-center">
                                            <input 
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => handleToggleSelect(p.id)}
                                                className="w-4 h-4 rounded cursor-pointer accent-indigo-500"
                                            />
                                        </td>
                                        <td className="p-6 font-mono text-xs text-indigo-400 font-bold">#{p.sku || p.id}</td>
                                        <td className="p-6">
                                            <div onClick={() => setImgIdxMap({...imgIdxMap, [p.id]: (imgIdxMap[p.id] + 1) % (p.images?.length || 1)})}
                                                className="w-14 h-14 mx-auto bg-black/10 rounded-2xl p-1 relative border border-white/5 cursor-pointer overflow-hidden group-hover:scale-110 transition-transform">
                                                <img 
                                                    src={getFullImageUrl(p.images?.[imgIdxMap[p.id]]?.url)} 
                                                    className="w-full h-full object-contain" 
                                                    alt={p.name} 
                                                />
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <p className={`font-black text-lg ${isDark ? 'text-white' : 'text-slate-800'}`}>{p.name}</p>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase">{p.brand}</p>
                                        </td>
                                        <td className="p-6 text-center">
                                            <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase ${isDark ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                                {p.categoryName}
                                            </span>
                                        </td>
                                        <td className={`p-6 text-center font-black ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>
                                            {p.variants && p.variants.length > 0 ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedVariantProduct(p)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/30 transition-all hover:scale-105 shadow-sm"
                                                    title="Cliquer pour voir les prix par déclinaison"
                                                >
                                                    <Tag size={13} />
                                                    <span>{p.basePrice?.toLocaleString()} F</span>
                                                    <span className="text-[10px] opacity-75">({p.variants.length} var.) ▾</span>
                                                </button>
                                            ) : (
                                                <span>{p.basePrice?.toLocaleString()} F</span>
                                            )}
                                        </td>
                                        <td className="p-6 text-center">
                                            {p.variants && p.variants.length > 0 ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedVariantProduct(p)}
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all hover:scale-105 border shadow-sm ${
                                                        p.stockQty > 0 
                                                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/20' 
                                                            : 'bg-red-500/10 text-red-500 border-red-500/30 hover:bg-red-500/20'
                                                    }`}
                                                    title="Cliquer pour voir le stock par déclinaison"
                                                >
                                                    <Box size={13} />
                                                    <span>{p.stockQty || 0} UNITÉS</span>
                                                    <span className="text-[9px] opacity-75">▾</span>
                                                </button>
                                            ) : (
                                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase ${p.stockQty > 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                                                    {p.stockQty || 0} UNITÉS
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-6 text-center">
                                            <button 
                                                type="button"
                                                onClick={() => handleToggleStatus(p)}
                                                title={p.isActive !== false ? "Cliquer pour masquer (retirer de la ligne)" : "Cliquer pour publier (mettre en ligne)"}
                                                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all transform active:scale-95 shadow-sm border ${
                                                    p.isActive !== false 
                                                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/20' 
                                                        : 'bg-slate-500/10 text-slate-400 border-slate-500/30 hover:bg-slate-500/20'
                                                }`}
                                            >
                                                <span className={`w-2 h-2 rounded-full ${p.isActive !== false ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                                                {p.isActive !== false ? 'En ligne' : 'Hors ligne'}
                                            </button>
                                        </td>
                                        <td className="p-6 text-right space-x-2 whitespace-nowrap">
                                            <button 
                                                type="button"
                                                onClick={() => setPreviewProduct(p)} 
                                                title="Aperçu complet du produit"
                                                className={`p-2.5 rounded-xl border transition-all ${
                                                    isDark ? 'border-white/5 text-emerald-400 hover:border-emerald-400 hover:bg-emerald-500/10' : 'border-slate-200 text-emerald-600 hover:bg-emerald-50'
                                                }`}
                                            >
                                                <Eye size={16}/>
                                            </button>
                                            <button onClick={() => { setSelectedProduct(p); setShowForm(true); }} className={`p-2.5 rounded-xl border transition-all ${isDark ? 'border-white/5 text-indigo-400 hover:border-indigo-400' : 'border-slate-200 text-indigo-600 hover:bg-indigo-50'}`}><Edit2 size={16}/></button>
                                            <button onClick={() => handleDelete(p.id)} className={`p-2.5 rounded-xl border transition-all ${isDark ? 'border-white/5 text-red-400 hover:border-red-400' : 'border-slate-200 text-red-600 hover:bg-red-50'}`}><Trash2 size={16}/></button>
                                        </td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* BARRE COMPTEUR & PAGINATION */}
                    <div className={`px-6 py-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${
                        isDark ? 'border-white/5 text-slate-400' : 'border-slate-100 text-slate-500'
                    }`}>
                        <div className="flex items-center gap-2">
                            <span>Affichage de</span>
                            <select
                                value={pageSize}
                                onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                                className={`px-2.5 py-1.5 rounded-xl border font-bold focus:outline-none ${
                                    isDark ? 'bg-[#0b0e14] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                                }`}
                            >
                                {[10, 25, 50, 100].map(sz => (
                                    <option key={sz} value={sz}>{sz}</option>
                                ))}
                            </select>
                            <span>produits par page</span>
                        </div>

                        <div className="font-bold">
                            Affichage de {filteredList.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} à {Math.min(currentPage * pageSize, filteredList.length)} sur {filteredList.length} produits
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={currentPage <= 1}
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                className={`px-3 py-1.5 rounded-xl border font-bold disabled:opacity-30 ${
                                    isDark ? 'border-white/10 hover:bg-white/5 text-white' : 'border-slate-200 hover:bg-slate-100 text-slate-800'
                                }`}
                            >
                                ‹
                            </button>
                            <span className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-black">
                                {currentPage} / {Math.max(1, Math.ceil(filteredList.length / pageSize))}
                            </span>
                            <button
                                type="button"
                                disabled={currentPage >= Math.ceil(filteredList.length / pageSize)}
                                onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredList.length / pageSize), p + 1))}
                                className={`px-3 py-1.5 rounded-xl border font-bold disabled:opacity-30 ${
                                    isDark ? 'border-white/10 hover:bg-white/5 text-white' : 'border-slate-200 hover:bg-slate-100 text-slate-800'
                                }`}
                            >
                                ›
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL APERÇU COMPLET DU PRODUIT (OEIL) */}
            {previewProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
                    <div className={`relative w-full max-w-3xl rounded-3xl p-6 sm:p-8 border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col ${
                        isDark ? 'bg-[#161926] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}>
                        <div className="flex items-start justify-between pb-4 border-b border-white/10">
                            <div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">
                                    {previewProduct.categoryName || 'Sans catégorie'} • {previewProduct.sku || `#${previewProduct.id}`}
                                </span>
                                <h3 className="text-xl font-black mt-1">{previewProduct.name}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPreviewProduct(null)}
                                className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="overflow-y-auto py-5 space-y-5 flex-1">
                            {previewProduct.images && previewProduct.images.length > 0 && (
                                <div className="flex gap-3 overflow-x-auto pb-2">
                                    {previewProduct.images.map((img, i) => (
                                        <img
                                            key={i}
                                            src={getFullImageUrl(img.url)}
                                            alt={previewProduct.name}
                                            className="w-24 h-24 rounded-2xl object-cover border border-white/10 shrink-0"
                                        />
                                    ))}
                                </div>
                            )}

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-white/[0.03] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                                    <p className="text-[10px] font-bold uppercase text-slate-400">Prix de base</p>
                                    <p className="text-base font-black text-indigo-400 mt-0.5">{Number(previewProduct.basePrice || 0).toLocaleString('fr-FR')} F</p>
                                </div>
                                <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-white/[0.03] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                                    <p className="text-[10px] font-bold uppercase text-slate-400">Stock total</p>
                                    <p className="text-base font-black text-emerald-400 mt-0.5">{previewProduct.stockQty ?? 0} unités</p>
                                </div>
                                <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-white/[0.03] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                                    <p className="text-[10px] font-bold uppercase text-slate-400">Statut</p>
                                    <p className={`text-base font-black mt-0.5 ${previewProduct.isActive !== false ? 'text-emerald-400' : 'text-slate-400'}`}>
                                        {previewProduct.isActive !== false ? 'En ligne' : 'Hors ligne'}
                                    </p>
                                </div>
                            </div>

                            {previewProduct.description && (
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">Description</p>
                                    <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                                        {previewProduct.description}
                                    </p>
                                </div>
                            )}

                            {previewProduct.variants && previewProduct.variants.length > 0 && (
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                                        Déclinaisons ({previewProduct.variants.length})
                                    </p>
                                    <div className="space-y-2">
                                        {previewProduct.variants.map((v, idx) => (
                                            <div key={v.id || idx} className={`flex items-center justify-between p-3 rounded-xl border text-xs ${
                                                isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'
                                            }`}>
                                                <span className="font-bold truncate pr-3">
                                                    {Object.entries(parseAttributes(v.attributes)).map(([k, val]) => `${k}: ${val}`).join(' • ') || v.skuVariant}
                                                </span>
                                                <div className="flex items-center gap-3 shrink-0">
                                                    <span className="text-emerald-400 font-bold">{v.stockQty ?? 0} en stock</span>
                                                    <span className="font-black text-indigo-400">{Number(v.price || 0).toLocaleString('fr-FR')} F</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    handleToggleStatus(previewProduct);
                                    setPreviewProduct(prev => prev ? { ...prev, isActive: prev.isActive === false } : null);
                                }}
                                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all ${
                                    previewProduct.isActive !== false
                                        ? 'bg-amber-500/15 text-amber-400 hover:bg-amber-500/25'
                                        : 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                                }`}
                            >
                                {previewProduct.isActive !== false ? <><EyeOff size={15} /> Désactiver (Hors ligne)</> : <><Eye size={15} /> Activer (En ligne)</>}
                            </button>
                            <button
                                type="button"
                                onClick={() => setPreviewProduct(null)}
                                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL APERÇU DES DÉCLINAISONS / VARIANTES */}
            {selectedVariantProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
                    <div className={`relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col ${
                        isDark ? 'bg-[#161926] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}>
                        {/* Header */}
                        <div className="flex items-start justify-between pb-4 border-b border-white/10">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 flex-shrink-0">
                                    <Layers size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black italic tracking-tight">{selectedVariantProduct.name}</h3>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        Réf: <span className="font-mono text-indigo-400 font-bold">#{selectedVariantProduct.sku || selectedVariantProduct.id}</span>
                                        {selectedVariantProduct.categoryName && ` • Catégorie: ${selectedVariantProduct.categoryName}`}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedVariantProduct(null)}
                                className={`p-2 rounded-xl transition-all ${
                                    isDark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-800'
                                }`}
                                title="Fermer"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Total recap */}
                        <div className="grid grid-cols-2 gap-3 my-4">
                            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Prix de base</p>
                                <p className="text-xl font-black text-indigo-400">{selectedVariantProduct.basePrice?.toLocaleString()} F</p>
                            </div>
                            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Stock total cumulé</p>
                                <p className="text-xl font-black text-emerald-400">{selectedVariantProduct.stockQty || 0} Unités</p>
                            </div>
                        </div>

                        {/* Variants table */}
                        <div className="overflow-y-auto custom-scrollbar flex-1 -mx-2 px-2">
                            <div className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2 flex items-center justify-between">
                                <span>Déclinaisons & Prix spécifiques ({selectedVariantProduct.variants?.length || 0})</span>
                            </div>
                            <div className={`rounded-2xl border overflow-hidden ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead className={isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-50 text-slate-500'}>
                                        <tr className="text-[10px] uppercase font-bold border-b border-white/5">
                                            <th className="py-3 px-4">Attribut / Variable</th>
                                            <th className="py-3 px-4">SKU Déclinaison</th>
                                            <th className="py-3 px-4 text-right">Prix</th>
                                            <th className="py-3 px-4 text-center">Stock</th>
                                        </tr>
                                    </thead>
                                    <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                                        {selectedVariantProduct.variants?.map((v, idx) => {
                                            const attrs = parseAttributes(v.attributes);
                                            const attrEntries = Object.entries(attrs);
                                            return (
                                                <tr key={v.id || idx} className={`${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'} transition-colors`}>
                                                    <td className="py-3 px-4">
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {attrEntries.length > 0 ? (
                                                                attrEntries.map(([k, val]) => (
                                                                    <span key={k} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                                                        <span className="opacity-70">{k}:</span>
                                                                        <span>{String(val)}</span>
                                                                    </span>
                                                                ))
                                                            ) : (
                                                                <span className="text-slate-400 italic">Standard</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                                                        {v.skuVariant || '-'}
                                                    </td>
                                                    <td className="py-3 px-4 text-right font-black text-indigo-400">
                                                        {(v.price != null ? Number(v.price) : selectedVariantProduct.basePrice)?.toLocaleString()} F
                                                    </td>
                                                    <td className="py-3 px-4 text-center">
                                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                                                            (v.stockQty || 0) > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                                                        }`}>
                                                            {v.stockQty || 0} en stock
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="pt-4 mt-4 border-t border-white/10 flex justify-end">
                            <button
                                onClick={() => setSelectedVariantProduct(null)}
                                className="px-6 py-2.5 rounded-xl font-black text-xs uppercase bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-lg active:scale-95"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showForm && (
                <ProductForm 
                    product={selectedProduct} 
                    theme={theme} 
                    onClose={() => { setShowForm(false); setSelectedProduct(null); }} 
                    onSave={async (payload, files) => {
                        try {
                            let res;
                            if (selectedProduct) {
                                // MODIFICATION : Multipart (JSON + Fichiers)
                                res = await AdminService.updateProduct(selectedProduct.id, payload, files);
                                notifyAction('update', payload.name || 'Produit', 'Informations et prix mis à jour');
                            } else {
                                // CRÉATION : Multipart (JSON + Fichiers)
                                res = await AdminService.createProduct(payload, files);
                                notifyAction('create', payload.name || 'Nouveau Produit', 'Ajouté au catalogue');
                            }
                            
                            // Mise à jour réactive immédiate de l'état local
                            const savedItem = res?.data || res;
                            if (savedItem && savedItem.id) {
                                setProducts(prev => {
                                    const exists = prev.some(p => p.id === savedItem.id);
                                    if (exists) return prev.map(p => p.id === savedItem.id ? { ...p, ...savedItem } : p);
                                    return [savedItem, ...prev];
                                });
                            }
                            
                            await loadData(true);
                            setShowForm(false);
                            setSelectedProduct(null);
                        } catch (err) {
                            console.error("Détail erreur enregistrement :", err);
                            const serverMsg = err.response?.data?.message || err.response?.data?.error;
                            console.error("🔴 Message backend:", serverMsg, "| Réponse complète:", err.response?.data);
                            const errMsg = serverMsg || err.message || "Erreur lors de l'enregistrement.";
                            notifyError(errMsg, `Erreur ${err.response?.status || 'Serveur'}`);
                        }
                    }} 
                />
            )}

            {/* PANNEAU DE FILTRES (SLIDE-IN DEPUIS LA DROITE) */}
            {isFilterOpen && (
                <div className="fixed inset-0 z-50 flex items-start justify-end">
                    {/* Overlay */}
                    <div 
                        onClick={() => setIsFilterOpen(false)} 
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
                    />
                    
                    {/* Panneau de filtres */}
                    <div className={`relative w-full max-w-sm h-screen p-8 shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-300 ${
                        isDark ? 'bg-[#0b0e14]' : 'bg-white'
                    }`}>
                        <AdminFilter 
                            theme={theme}
                            onClose={() => setIsFilterOpen(false)}
                            categories={categoriesList}
                            filters={filters}
                            setFilters={setFilters}
                            onReset={() => setFilters({ searchTerm: "", selCat: "Toutes", minPrice: "", maxPrice: "", dispo: "Tous" })}
                            context="products"
                        />
                    </div>
                </div>
            )}
        </>
    );
};

// COMPOSANT STATCARD UNIFIÉ
const StatCard = ({ title, value, sub, icon, color, unit="", theme }) => {
    const isDark = theme === 'dark';
    return (
        <div className={`p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2.2rem] border transition-all shadow-xl flex flex-col justify-between ${isDark ? 'bg-[#161926] border-white/5 shadow-black/40' : 'bg-white border-slate-200 shadow-slate-100'}`}>
            <div className="flex justify-between items-start w-full">
                <div className="min-w-0">
                    <p className={`text-[9px] sm:text-[10px] font-black uppercase opacity-30 tracking-widest mb-1.5 ${isDark ? 'text-white' : 'text-slate-500'}`}>{title}</p>
                    <div className={`text-xl sm:text-2xl md:text-3xl font-black tracking-tighter truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        {value}<span className="text-[10px] sm:text-sm ml-1 opacity-20">{unit}</span>
                    </div>
                </div>
                <div className={`hidden sm:flex flex-shrink-0 p-3 sm:p-4 rounded-2xl ml-2 sm:ml-4 items-center justify-center shadow-inner ${isDark ? 'bg-white/5' : 'bg-slate-50'}`} style={{color}}>
                    {icon}
                </div>
            </div>
            <p className="text-[9px] sm:text-[10px] font-bold opacity-30 mt-3 sm:mt-4 flex items-center uppercase tracking-tight">
                <ChevronRight size={14} className="mr-1 text-indigo-500 flex-shrink-0 hidden sm:block" /> {sub}
            </p>
        </div>
    );
};

export default AdminProducts;
