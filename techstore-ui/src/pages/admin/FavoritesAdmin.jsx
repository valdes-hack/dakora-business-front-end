import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import AdminService from '../../services/admin.service';
import FavoritesCarousel from '../../components/home/FavoritesCarousel';
import {
    RefreshCw, Save, RotateCcw, Eye, EyeOff, Heart, PlayCircle,
    Package, Search, CheckCircle2, X, Star
} from 'lucide-react';

/**
 * Administration « Favoris & animations »
 *
 * Section 1 : Produits vitrine — l'admin choisit manuellement les produits
 *             qui apparaissent dans la section "Nos produits favoris" de l'accueil.
 * Section 2 : Animation & paramètres — style et vitesse du carrousel.
 */

const ANIMATIONS = [
    { id: 'circular',   label: 'Carrousel circulaire', desc: '3 produits : centre agrandi, rotation continue en boucle (mobile & PC).' },
    { id: 'autoscroll', label: 'Défilement continu (temps réel)', desc: 'Les cartes bougent en continu en temps réel sur mobile et ordinateur.' },
    { id: 'horizontal', label: 'Carrousel horizontal', desc: 'Défilement latéral doux, une vedette mise en avant.' },
    { id: 'coverflow',  label: 'Effet Coverflow',       desc: 'Centre en grand, latérales inclinées en perspective.' },
    { id: 'grid',       label: 'Grille animée',         desc: 'Grille avec apparitions décalées et discrètes.' },
    { id: 'rotation3d', label: 'Rotation 3D',           desc: 'Cylindre 3D qui tourne entre les produits.' },
    { id: 'none',       label: 'Aucune animation',       desc: 'Présentation classique, sans aucun mouvement.' },
];

const DEFAULTS = {
    favoritesAnimationType: 'circular',
    favoritesSpeedMs: 3000,
    favoritesTransitionMs: 700,
    favoritesCenterSize: 100,
    favoritesSideSize: 70,
    favoritesGap: 40,
    favoritesAutoScroll: true,
    favoritesDirection: 'left',
    favoritesVisibleCount: 3,
    favoritesEnabled: true,
    favoritesTitle: 'Nos produits favoris',
    featuredProductIds: [],
};

const FavoritesAdmin = () => {
    const { theme } = useTheme();
    const { notifyAction, notifyError } = useToast();
    const isDark = theme === 'dark';

    // ── Settings animation ──
    const [saved, setSaved] = useState({ ...DEFAULTS });
    const [draft, setDraft] = useState({ ...DEFAULTS });
    const [loading, setLoading] = useState(true);
    const [previewOn, setPreviewOn] = useState(true);
    const [saving, setSaving] = useState(false);

    // ── Catalogue & sélection vitrine ──
    const [allProducts, setAllProducts] = useState([]);
    const [vitrine, setVitrine] = useState([]); // IDs sélectionnés comme vitrine
    const [savedVitrine, setSavedVitrine] = useState([]);
    const [savingVitrine, setSavingVitrine] = useState(false);
    const [searchVitrine, setSearchVitrine] = useState('');
    const [catFilter, setCatFilter] = useState('Toutes');

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const [settRes, prodRes] = await Promise.all([
                AdminService.getPublicSettings(),
                AdminService.getAdminProducts(),
            ]);
            if (settRes?.status === 'success') {
                const s = settRes.data || {};
                const merged = { ...DEFAULTS };
                Object.keys(DEFAULTS).forEach(k => { if (s[k] !== undefined && s[k] !== null) merged[k] = s[k]; });
                setSaved(merged);
                setDraft(merged);
                const ids = Array.isArray(s.featuredProductIds) ? s.featuredProductIds.map(String) : [];
                setVitrine(ids);
                setSavedVitrine(ids);
            }
            const raw = prodRes?.data;
            const list = Array.isArray(raw) ? raw : (raw?.content || []);
            setAllProducts(list);
        } catch {
            notifyError('Paramètres introuvables : backend en cours de réveil.', 'Favoris');
        } finally {
            setLoading(false);
        }
    }, []); // eslint-disable-line

    useEffect(() => { loadAll(); }, []); // eslint-disable-line

    const set = (k, v) => setDraft(d => ({ ...d, [k]: v }));

    const dirty = useMemo(
        () => Object.keys(DEFAULTS).filter(k => k !== 'featuredProductIds').some(k => String(draft[k]) !== String(saved[k])),
        [draft, saved]
    );

    const vitrineDirty = useMemo(
        () => JSON.stringify([...vitrine].sort()) !== JSON.stringify([...savedVitrine].sort()),
        [vitrine, savedVitrine]
    );

    // ── Produits filtrés pour la sélection vitrine ──
    const categories = useMemo(
        () => ['Toutes', ...Array.from(new Set(allProducts.map(p => p.categoryName).filter(Boolean)))],
        [allProducts]
    );

    const filteredProducts = useMemo(() => {
        const s = searchVitrine.trim().toLowerCase();
        return allProducts.filter(p => {
            if (catFilter !== 'Toutes' && p.categoryName !== catFilter) return false;
            if (!s) return true;
            return `${p.name || ''} ${p.sku || ''} ${p.brand || ''}`.toLowerCase().includes(s);
        });
    }, [allProducts, searchVitrine, catFilter]);

    const toggleVitrine = (id) => {
        const key = String(id);
        setVitrine(prev => prev.includes(key) ? prev.filter(x => x !== key) : [...prev, key]);
    };

    const selectAllFiltered = () => {
        const ids = filteredProducts.map(p => String(p.id));
        const allIn = ids.every(id => vitrine.includes(id));
        setVitrine(allIn ? vitrine.filter(id => !ids.includes(id)) : Array.from(new Set([...vitrine, ...ids])));
    };

    const saveVitrine = async () => {
        setSavingVitrine(true);
        try {
            const payloadIds = vitrine.map(String);
            await AdminService.updateSettings({ featuredProductIds: payloadIds });
            setSavedVitrine([...payloadIds]);
            notifyAction('update', `${payloadIds.length} produit(s) vitrine`, 'Vitrine mise à jour');
        } catch (e) {
            notifyError(e.response?.data?.message || 'Sauvegarde impossible.', 'Vitrine');
        } finally {
            setSavingVitrine(false);
        }
    };

    // ── Produits vitrine réels pour l'aperçu ──
    const vitrineProducts = useMemo(
        () => allProducts.filter(p => vitrine.includes(String(p.id))),
        [allProducts, vitrine]
    );

    const save = async () => {
        setSaving(true);
        try {
            const payload = {
                favoritesAnimationType: draft.favoritesAnimationType,
                favoritesSpeedMs: Number(draft.favoritesSpeedMs),
                favoritesTransitionMs: Number(draft.favoritesTransitionMs),
                favoritesCenterSize: Number(draft.favoritesCenterSize),
                favoritesSideSize: Number(draft.favoritesSideSize),
                favoritesGap: Number(draft.favoritesGap),
                favoritesAutoScroll: draft.favoritesAutoScroll,
                favoritesDirection: draft.favoritesDirection,
                favoritesVisibleCount: draft.favoritesAnimationType === 'circular'
                    ? 3 : Number(draft.favoritesVisibleCount),
                favoritesEnabled: draft.favoritesEnabled,
                favoritesTitle: draft.favoritesTitle,
            };
            const res = await AdminService.updateSettings(payload);
            if (res?.status === 'success') {
                setSaved({ ...draft });
                notifyAction('update', 'Favoris & animations', 'Réglages appliqués à la page d\'accueil');
            }
        } catch (e) {
            notifyError(e.response?.data?.message || 'Sauvegarde impossible.', 'Favoris');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className={`h-screen flex items-center justify-center ${isDark ? 'bg-[#0b0e14]' : 'bg-white'}`}>
            <RefreshCw className="animate-spin text-indigo-500 mr-3" />
            <span className="font-bold opacity-30 italic">CHARGEMENT DES FAVORIS...</span>
        </div>
    );

    return (
        <div className="space-y-8">
            {/* ── EN-TÊTE ── */}
            <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div>
                    <h2 className={`text-3xl sm:text-4xl font-black italic tracking-tighter ${isDark ? 'text-white' : 'text-[#1e293b]'}`}>
                        Favoris & animations<span className="text-indigo-500">.</span>
                    </h2>
                    <p className={`text-xs font-bold mt-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                        Choisissez vos produits vitrine et leur animation sur la page d'accueil
                    </p>
                </div>
                <button onClick={loadAll}
                    className={`p-2.5 rounded-2xl border transition-all ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                    title="Rafraîchir">
                    <RefreshCw size={15} className="text-indigo-500" />
                </button>
            </header>

            {/* ── SECTION 1 : PRODUITS VITRINE ── */}
            <section className={`p-6 rounded-3xl border space-y-5 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h3 className={`text-sm font-black flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                            <Star size={16} className="text-indigo-500" />
                            Produits vitrine
                        </h3>
                        <p className={`text-[11px] font-bold mt-0.5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                            Ces produits apparaissent dans la section « {draft.favoritesTitle} » de la page d'accueil.
                            C'est toi qui les choisis.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[10px] font-black uppercase px-3 py-2 rounded-xl border ${isDark ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' : 'bg-indigo-50 border-indigo-200 text-indigo-600'}`}>
                            {vitrine.length} sélectionné(s)
                        </span>
                        <button onClick={saveVitrine} disabled={savingVitrine || !vitrineDirty}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 text-white font-black text-[11px] uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-40 shadow-lg shadow-indigo-500/30 transition-all">
                            {savingVitrine ? <RefreshCw size={13} className="animate-spin" /> : <Save size={13} />}
                            Enregistrer la vitrine
                        </button>
                    </div>
                </div>

                {/* Produits sélectionnés (chips) */}
                {vitrine.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {vitrineProducts.map(p => (
                            <span key={p.id} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black border ${isDark ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300' : 'bg-indigo-50 border-indigo-200 text-indigo-700'}`}>
                                {p.name}
                                <button type="button" onClick={() => toggleVitrine(p.id)} className="hover:text-red-400 transition-colors">
                                    <X size={11} />
                                </button>
                            </span>
                        ))}
                    </div>
                )}

                {/* Filtres */}
                <div className="flex flex-wrap items-center gap-2">
                    <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border flex-1 min-w-[200px] ${isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'}`}>
                        <Search size={14} className="text-indigo-500 shrink-0" />
                        <input value={searchVitrine} onChange={e => setSearchVitrine(e.target.value)}
                            placeholder="Nom, référence, marque…"
                            className={`bg-transparent outline-none text-xs font-bold w-full ${isDark ? 'placeholder:text-gray-500' : 'placeholder:text-slate-400'}`} />
                    </div>
                    <select value={catFilter} onChange={e => setCatFilter(e.target.value)}
                        className={`px-4 py-2.5 rounded-2xl text-xs font-bold border outline-none ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'}`}>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button onClick={selectAllFiltered}
                        className="px-4 py-2.5 rounded-2xl text-[11px] font-black uppercase bg-indigo-600/10 text-indigo-500 hover:bg-indigo-600 hover:text-white transition-all">
                        Tout sélectionner ({filteredProducts.length})
                    </button>
                </div>

                {/* Grille produits */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
                    {filteredProducts.map(p => {
                        const active = vitrine.includes(String(p.id));
                        const img = p.images && p.images.length ? p.images[0]?.url : null;
                        return (
                            <button key={p.id} type="button" onClick={() => toggleVitrine(p.id)}
                                className={`text-left p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                                    active ? 'border-indigo-600 bg-indigo-600/10 shadow shadow-indigo-500/20'
                                           : isDark ? 'border-white/5 bg-[#111421] hover:border-indigo-500/40' : 'border-gray-100 bg-white hover:border-indigo-300'
                                }`}>
                                <div className={`relative aspect-square rounded-xl overflow-hidden mb-2 flex items-center justify-center ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
                                    {img
                                        ? <img src={img} alt={p.name} className="w-full h-full object-cover" />
                                        : <Package size={18} className="opacity-20" />}
                                    {active && (
                                        <div className="absolute inset-0 bg-indigo-600/20 flex items-center justify-center">
                                            <CheckCircle2 size={22} className="text-indigo-400" />
                                        </div>
                                    )}
                                </div>
                                <p className={`text-[11px] font-black truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>{p.name}</p>
                                <p className="text-[10px] text-indigo-500 font-bold">
                                    {p.discountPrice != null
                                        ? `${Number(p.discountPrice).toLocaleString('fr-FR')} F`
                                        : p.basePrice != null
                                            ? `${Number(p.basePrice).toLocaleString('fr-FR')} F`
                                            : '—'}
                                </p>
                                <div className="flex items-center justify-between mt-0.5">
                                    <span className={`text-[9px] font-bold truncate ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>{p.categoryName || '—'}</span>
                                    <span className={`text-[9px] font-black ${p.stockQty > 0 ? 'text-emerald-500' : 'text-red-400'}`}>
                                        {p.stockQty > 0 ? `×${p.stockQty}` : '0'}
                                    </span>
                                </div>
                                <span className="text-[9px] opacity-30 font-mono block mt-0.5 truncate">{p.sku || p.id}</span>
                            </button>
                        );
                    })}
                    {filteredProducts.length === 0 && (
                        <p className={`col-span-full text-center text-xs font-bold py-8 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                            Aucun produit pour ce filtre.
                        </p>
                    )}
                </div>
            </section>

            {/* ── SECTION 2 : ANIMATION & TITRE ── */}
            <section className={`p-6 rounded-3xl border grid grid-cols-1 md:grid-cols-3 gap-4 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                <label className="flex items-center justify-between gap-3">
                    <span className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>Section activée</span>
                    <input type="checkbox" checked={draft.favoritesEnabled}
                        onChange={(e) => set('favoritesEnabled', e.target.checked)}
                        className="w-11 h-6 rounded-full accent-indigo-600 cursor-pointer" />
                </label>
                <label className="md:col-span-2">
                    <span className={`text-[10px] font-black uppercase tracking-widest block mb-2 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>Titre de la section</span>
                    <input value={draft.favoritesTitle} onChange={(e) => set('favoritesTitle', e.target.value)}
                        className={`w-full p-3 rounded-2xl text-xs font-bold border outline-none ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                </label>
            </section>

            {/* Boutons d'action animation */}
            <div className="flex flex-wrap gap-2 justify-end">
                <button onClick={() => setPreviewOn(p => !p)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 font-black text-[11px] uppercase tracking-widest transition-all ${
                        previewOn ? 'border-indigo-500 text-indigo-500' : `border-white/10 text-gray-400 ${isDark ? '' : 'border-gray-200'}`
                    }`}>
                    {previewOn ? <EyeOff size={14} /> : <Eye size={14} />} {previewOn ? 'Masquer l\'aperçu' : 'Prévisualiser'}
                </button>
                <button onClick={() => setDraft({ ...saved })}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black text-[11px] uppercase tracking-widest border border-gray-300 dark:border-white/10 text-gray-500 hover:text-slate-800 dark:hover:text-white transition-all">
                    <RotateCcw size={14} /> Réinitialiser
                </button>
                <button onClick={save} disabled={saving || !dirty}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-indigo-600 text-white font-black text-[11px] uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-40 shadow-lg shadow-indigo-500/30 transition-all">
                    {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />} Enregistrer l'animation
                </button>
            </div>

            {/* Choix de l'animation */}
            <section className="space-y-3">
                <h3 className={`text-sm font-black uppercase tracking-[0.15em] ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                    Style d'animation des produits vitrine
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {ANIMATIONS.map(a => {
                        const active = draft.favoritesAnimationType === a.id;
                        return (
                            <button key={a.id} type="button" onClick={() => set('favoritesAnimationType', a.id)}
                                className={`text-left p-5 rounded-3xl border-2 transition-all ${
                                    active ? 'border-indigo-600 bg-indigo-600/10 shadow-lg shadow-indigo-500/20'
                                           : isDark ? 'border-white/5 bg-[#161926] hover:border-indigo-500/40' : 'border-gray-100 bg-white hover:border-indigo-300'
                                }`}>
                                <div className="flex items-center justify-between mb-3">
                                    <span className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>{a.label}</span>
                                    {active && <PlayCircle size={16} className="text-indigo-500" />}
                                </div>
                                <div className="flex items-center justify-center gap-2 h-16">
                                    {a.id === 'none' || a.id === 'grid'
                                        ? [0, 1, 2].map(i => <span key={i} className="w-8 h-8 rounded-lg bg-indigo-500/30 border border-indigo-500/40" />)
                                        : <><span className="w-7 h-10 rounded-lg bg-indigo-500/25 border border-indigo-500/30" />
                                           <span className="w-10 h-14 rounded-xl bg-indigo-500/50 border border-indigo-500/60" />
                                           <span className="w-7 h-10 rounded-lg bg-indigo-500/25 border border-indigo-500/30" /></>}
                                </div>
                                <p className={`mt-3 text-[10px] leading-relaxed ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>{a.desc}</p>
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Paramètres */}
            <section className={`p-6 rounded-3xl border grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                <Range label="Vitesse (ms / étape)" min={500} max={10000} step={100} value={draft.favoritesSpeedMs} onChange={v => set('favoritesSpeedMs', v)} />
                <Range label="Durée de transition (ms)" min={0} max={3000} step={50} value={draft.favoritesTransitionMs} onChange={v => set('favoritesTransitionMs', v)} />
                <Range label="Taille produit central (%)" min={30} max={160} step={5} value={draft.favoritesCenterSize} onChange={v => set('favoritesCenterSize', v)} />
                <Range label="Taille produits latéraux (%)" min={10} max={140} step={5} value={draft.favoritesSideSize} onChange={v => set('favoritesSideSize', v)} />
                <Range label="Espacement entre produits (px)" min={0} max={120} step={4} value={draft.favoritesGap} onChange={v => set('favoritesGap', v)} />
                <Range label="Produits visibles" min={2} max={6} step={1} value={draft.favoritesVisibleCount}
                    onChange={v => set('favoritesVisibleCount', v)}
                    disabled={draft.favoritesAnimationType === 'circular'}
                    hint={draft.favoritesAnimationType === 'circular' ? 'Fixé à 3 pour le carrousel circulaire' : undefined} />
                <label className="flex items-center justify-between gap-3">
                    <span className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>Défilement automatique</span>
                    <input type="checkbox" checked={draft.favoritesAutoScroll}
                        onChange={(e) => set('favoritesAutoScroll', e.target.checked)}
                        className="w-11 h-6 rounded-full accent-indigo-600 cursor-pointer" />
                </label>
                <label>
                    <span className={`text-[10px] font-black uppercase tracking-widest block mb-2 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>Sens</span>
                    <select value={draft.favoritesDirection} onChange={(e) => set('favoritesDirection', e.target.value)}
                        className={`w-full p-3 rounded-2xl text-xs font-bold border outline-none ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`}>
                        <option value="left">Vers la gauche</option>
                        <option value="right">Vers la droite</option>
                    </select>
                </label>
            </section>

            {/* Aperçu réel */}
            {previewOn && (
                <section className="space-y-3">
                    <h3 className={`text-sm font-black uppercase tracking-[0.15em] flex items-center gap-2 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                        <Heart size={13} className="text-red-500" /> Aperçu avec tes produits vitrine sélectionnés
                    </h3>
                    {vitrineProducts.length > 0 ? (
                        <FavoritesCarousel products={vitrineProducts} config={draft} />
                    ) : (
                        <p className={`text-xs font-bold p-6 rounded-3xl border text-center ${isDark ? 'bg-[#161926] border-white/5 text-gray-500' : 'bg-white border-gray-100 text-slate-400'}`}>
                            Sélectionne des produits vitrine ci-dessus pour voir l'aperçu.
                        </p>
                    )}
                    <p className={`text-[10px] font-bold ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                        L'aperçu reflète déjà tes réglages non enregistrés. Les appareils avec réduction des animations verront automatiquement la présentation fixe.
                    </p>
                </section>
            )}
        </div>
    );
};

const Range = ({ label, min, max, step, value, onChange, disabled, hint }) => (
    <label className={disabled ? 'opacity-40' : ''}>
        <span className="text-[10px] font-black uppercase tracking-widest block mb-2">
            {label} — {value}
        </span>
        <input type="range" min={min} max={max} step={step} value={value} disabled={disabled}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer" />
        {hint && <span className="text-[9px] font-bold text-amber-500">{hint}</span>}
    </label>
);

export default FavoritesAdmin;
