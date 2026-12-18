import React, { useEffect, useMemo, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import AdminService from '../../services/admin.service';
import FavoriteService from '../../services/favorite.service';
import FavoritesCarousel from '../../components/home/FavoritesCarousel';
import {
    RefreshCw, Save, RotateCcw, Eye, EyeOff, Heart, PlayCircle
} from 'lucide-react';

/**
 * Administration « Favoris & animations » :
 * choisit la présentation de la section « Nos produits favoris » de l'accueil,
 * règle ses paramètres, prévisualise avec de vrais produits favoris,
 * puis sauvegarde dans les paramètres centraux (persistants).
 */

const ANIMATIONS = [
    { id: 'circular',   label: 'Carrousel circulaire', desc: '3 produits : centre agrandi, rotation continue en boucle.' },
    { id: 'horizontal', label: 'Carrousel horizontal', desc: 'Défilement latéral doux, une vedette mise en avant.' },
    { id: 'autoscroll', label: 'Défilement automatique', desc: 'Bande continue de droite à gauche, en boucle.' },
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
};

const FavoritesAdmin = () => {
    const { theme } = useTheme();
    const { notifyAction, notifyError } = useToast();
    const isDark = theme === 'dark';

    const [saved, setSaved] = useState({ ...DEFAULTS });
    const [draft, setDraft] = useState({ ...DEFAULTS });
    const [sample, setSample] = useState([]);
    const [loading, setLoading] = useState(true);
    const [previewOn, setPreviewOn] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const res = await AdminService.getPublicSettings();
                const s = res?.status === 'success' ? res.data || {} : {};
                const merged = { ...DEFAULTS };
                Object.keys(DEFAULTS).forEach(k => { if (s[k] !== undefined && s[k] !== null) merged[k] = s[k]; });
                setSaved(merged);
                setDraft(merged);
            } catch {
                notifyError('Paramètres introuvables : backend en cours de réveil.', 'Favoris');
            } finally {
                setLoading(false);
            }
        })();
        FavoriteService.getTopFavorites(12)
            .then(res => { if (res?.status === 'success') setSample(res.data || []); })
            .catch(() => setSample([]));
    }, []); // eslint-disable-line

    const set = (k, v) => setDraft(d => ({ ...d, [k]: v }));

    const dirty = useMemo(
        () => Object.keys(DEFAULTS).some(k => String(draft[k]) !== String(saved[k])),
        [draft, saved]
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
            <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div>
                    <h2 className={`text-3xl sm:text-4xl font-black italic tracking-tighter ${isDark ? 'text-white' : 'text-[#1e293b]'}`}>
                        Favoris & animations<span className="text-indigo-500">.</span>
                    </h2>
                    <p className={`text-xs font-bold mt-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                        Présentation de la section « Nos produits favoris » sur la page d'accueil
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button onClick={() => setPreviewOn(p => !p)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 font-black text-[11px] uppercase tracking-widest transition-all ${
                            previewOn ? 'border-indigo-500 text-indigo-500' : `border-white/10 text-gray-400 ${isDark ? '' : 'border-gray-200'}`
                        }`}>
                        {previewOn ? <EyeOff size={14} /> : <Eye size={14} />} {previewOn ? 'Masquer l\'aperçu' : 'Prévisualiser'}
                    </button>
                    <button onClick={() => setDraft({ ...DEFAULTS })}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black text-[11px] uppercase tracking-widest border border-gray-300 dark:border-white/10 text-gray-500 hover:text-slate-800 dark:hover:text-white transition-all">
                        <RotateCcw size={14} /> Réinitialiser
                    </button>
                    <button onClick={save} disabled={saving || !dirty}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-indigo-600 text-white font-black text-[11px] uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-40 shadow-lg shadow-indigo-500/30 transition-all">
                        {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />} Enregistrer
                    </button>
                </div>
            </header>

            {/* Activation & titre */}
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

            {/* Choix de l'animation */}
            <section className="space-y-3">
                <h3 className={`text-sm font-black uppercase tracking-[0.15em] ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                    Style d'animation des produits favoris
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
                                {/* Vignette illustrant la disposition */}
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
                <Range label="Taille du produit central (%)" min={30} max={160} step={5} value={draft.favoritesCenterSize} onChange={v => set('favoritesCenterSize', v)} />
                <Range label="Taille des produits latéraux (%)" min={10} max={140} step={5} value={draft.favoritesSideSize} onChange={v => set('favoritesSideSize', v)} />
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
                        <Heart size={13} className="text-red-500" /> Aperçu avec vos vrais produits favoris
                    </h3>
                    {sample.length > 0 ? (
                        <FavoritesCarousel products={sample} config={draft} />
                    ) : (
                        <p className={`text-xs font-bold p-6 rounded-3xl border text-center ${isDark ? 'bg-[#161926] border-white/5 text-gray-500' : 'bg-white border-gray-100 text-slate-400'}`}>
                            Aucun favori client encore enregistré : l'aperçu apparaîtra dès le premier cœur activé par un client.
                        </p>
                    )}
                    <p className={`text-[10px] font-bold ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                        L'aperçu reflète déjà vos réglages non enregistrés. Les appareils demandant une réduction des animations verront automatiquement la présentation fixe.
                    </p>
                </section>
            )}
        </div>
    );
};

const Range = ({ label, min, max, step, value, onChange, disabled, hint }) => (
    <label className={disabled ? 'opacity-40' : ''}>
        <span className="text-[10px] font-black uppercase tracking-widest block mb-2">
            {label} — {value}{hint ? '' : ''}
        </span>
        <input type="range" min={min} max={max} step={step} value={value} disabled={disabled}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer" />
        {hint && <span className="text-[9px] font-bold text-amber-500">{hint}</span>}
    </label>
);

export default FavoritesAdmin;
