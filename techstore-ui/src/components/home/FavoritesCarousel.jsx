import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useFavorites } from '../../hooks/useFavorites';
import { useTheme } from '../../context/ThemeContext';
import { getFullImageUrl } from '../../utils/imageUtils';

/**
 * Section « Nos produits favoris » de la page d'accueil.
 * Sept présentations pilotées par l'administration :
 * circular (3 cartes, centre agrandi, rotation continue), horizontal, autoscroll,
 * coverflow, grid, rotation3d, none (aucune animation).
 * Respecte prefers-reduced-motion : les animations basculent en présentation fixe.
 */

const priceOf = (p) => (p.discountPrice != null ? p.discountPrice : p.basePrice);

export const FavoriteProductCard = ({ product, scale = 100, dim = false, compact = false }) => {
    const { theme } = useTheme();
    const { isFavorite, toggleFavorite } = useFavorites();
    const isDark = theme === 'dark';
    const fav = isFavorite(product.id);
    const img = product.images?.[0]?.url || null;

    return (
        <div
            style={{ width: `${scale}%`, opacity: dim ? 0.55 : 1 }}
            className={`shrink-0 mx-auto rounded-3xl border overflow-hidden transition-all duration-500 ${
                compact ? 'max-w-[260px]' : 'max-w-[340px]'
            } ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-lg shadow-slate-200/60'}`}
        >
            <Link to={`/product/${product.slug}`} className="block relative aspect-square overflow-hidden bg-gray-100 dark:bg-[#111421]">
                {img
                    ? <img src={getFullImageUrl(img)} alt={product.name} loading="lazy" decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    : <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={26} className="opacity-20" /></div>}
                <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(product, product.name); }}
                    title={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                    className={`absolute top-3 right-3 p-2.5 rounded-2xl backdrop-blur-md border transition-all active:scale-90 ${
                        fav ? 'bg-red-500/20 border-red-500/40' : 'bg-white/70 dark:bg-black/40 border-white/30 dark:border-white/10'
                    }`}
                >
                    <Heart size={16} className={fav ? 'fill-red-500 text-red-500' : 'text-slate-600 dark:text-gray-300'} />
                </button>
            </Link>
            <div className="p-4 space-y-1.5">
                <Link to={`/product/${product.slug}`} className="block text-sm font-black truncate text-slate-900 dark:text-white">
                    {product.name}
                </Link>
                <div className="flex items-center gap-2">
                    {product.discountPrice != null && (
                        <span className="text-[10px] font-bold line-through text-slate-400">
                            {Number(product.basePrice || 0).toLocaleString('fr-FR')} F
                        </span>
                    )}
                    <span className="text-indigo-500 font-black text-sm">
                        {Number(priceOf(product) || 0).toLocaleString('fr-FR')} F
                    </span>
                </div>
                <p className={`text-[10px] font-black uppercase tracking-wider ${product.stockQty > 0 ? 'text-emerald-500' : 'text-red-400'}`}>
                    {product.stockQty > 0 ? `En stock (${product.stockQty})` : 'Rupture de stock'}
                </p>
            </div>
        </div>
    );
};

export const FavoritesCarousel = ({ products = [], config = {} }) => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const mode = config.animationType || 'circular';
    const speedMs = Math.max(500, Number(config.speedMs) || 3000);
    const transitionMs = Math.max(0, Number(config.transitionMs) || 700);
    const centerSize = Math.min(160, Math.max(30, Number(config.centerSize) || 100));
    const sideSize = Math.min(140, Math.max(10, Number(config.sideSize) || 70));
    const gap = Math.max(0, Number(config.gap) ?? 40);
    const autoScroll = config.autoScroll !== false;
    const direction = config.direction === 'right' ? 'right' : 'left';
    const visibleCount = mode === 'circular' ? 3 : Math.min(6, Math.max(2, Number(config.visibleCount) || 3));

    const reducedMotion = useMemo(
        () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        []
    );
    const effectiveMode = reducedMotion ? 'none' : mode;

    const [center, setCenter] = useState(0);
    const count = products.length;
    const timerRef = useRef(null);

    const step = direction === 'right' ? -1 : 1;

    useEffect(() => {
        if (!autoScroll || effectiveMode === 'none' || count < 2) return;
        timerRef.current = setInterval(() => setCenter(c => (c + step + count) % count), speedMs);
        return () => clearInterval(timerRef.current);
    }, [autoScroll, effectiveMode, count, speedMs, step]);

    if (!count) return null;

    // ── Présentation classique (aucune animation / reduced motion) ──
    if (effectiveMode === 'none' || effectiveMode === 'grid') {
        return (
            <div
                className={effectiveMode === 'grid' ? 'grid gap-4 sm:gap-6' : 'flex flex-wrap justify-center gap-4 sm:gap-6'}
                style={effectiveMode === 'grid'
                    ? { gridTemplateColumns: `repeat(auto-fit, minmax(220px, 1fr))` }
                    : undefined}
            >
                {products.map((p, i) => (
                    <div key={p.id} style={effectiveMode === 'grid' ? { animationDelay: `${i * 90}ms` } : undefined}
                        className={effectiveMode === 'grid' ? 'fav-pop' : ''}>
                        <FavoriteProductCard product={p} scale={100} compact />
                    </div>
                ))}
            </div>
        );
    }

    // ── Carrousel circulaire : 3 visibles, centre agrandi, rotation continue ──
    if (effectiveMode === 'circular') {
        const prev = (center - 1 + count) % count;
        const next = (center + 1) % count;
        const slide = (idx) => setCenter(idx);
        return (
            <div>
                <div className="relative flex items-center justify-center py-6 overflow-hidden">
                    <div className="flex items-center justify-center" style={{ gap: `${gap}px` }}>
                        <button type="button" onClick={() => slide(prev)} className="hidden sm:block" aria-label="Produit précédent">
                            <div style={{ width: `${sideSize}%`, maxWidth: `${sideSize * 3}px`, transitionDuration: `${transitionMs}ms` }} className="transition-all duration-500">
                                <FavoriteProductCard product={products[prev]} scale={100} dim compact />
                            </div>
                        </button>
                        <div style={{ width: `${centerSize}%`, maxWidth: `${centerSize * 3.4}px`, transitionDuration: `${transitionMs}ms` }} className="transition-all duration-500 z-10">
                            <FavoriteProductCard product={products[center]} scale={100} />
                        </div>
                        <button type="button" onClick={() => slide(next)} className="hidden sm:block" aria-label="Produit suivant">
                            <div style={{ width: `${sideSize}%`, maxWidth: `${sideSize * 3}px`, transitionDuration: `${transitionMs}ms` }} className="transition-all duration-500">
                                <FavoriteProductCard product={products[next]} scale={100} dim compact />
                            </div>
                        </button>
                    </div>
                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-[70%] h-10 rounded-[100%] bg-indigo-500/10 blur-2xl pointer-events-none" />
                </div>
                <div className="flex items-center justify-center gap-2 mt-2">
                    {products.slice(0, 12).map((p, i) => (
                        <button key={p.id} type="button" onClick={() => slide(i)}
                            className={`h-1.5 rounded-full transition-all ${i === center ? 'w-6 bg-indigo-500' : 'w-2 bg-slate-300 dark:bg-white/20'}`} />
                    ))}
                </div>
            </div>
        );
    }

    // ── Carrousel horizontal : une carte active, voisines partiellement visibles ──
    if (effectiveMode === 'horizontal') {
        const cardW = Math.min(340, Math.max(200, centerSize * 3));
        return (
            <div className="overflow-hidden py-4">
                <div className="flex items-center" style={{ gap: `${gap}px`, transform: `translateX(calc(50% - ${cardW / 2}px - ${(center) * (cardW + gap)}px))`, transition: `transform ${transitionMs}ms ease` }}>
                    {products.map((p, i) => (
                        <div key={p.id} style={{ width: `${cardW}px`, opacity: i === center ? 1 : 0.6 }}
                            className="transition-all duration-500 shrink-0">
                            <FavoriteProductCard product={p} scale={100} compact={i !== center} dim={i !== center} />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // ── Défilement automatique continu (marquee) ──
    if (effectiveMode === 'autoscroll') {
        const loop = [...products, ...products];
        return (
            <div className="overflow-hidden py-4">
                <div className="flex" style={{ gap: `${gap}px`, animation: `fav-marquee ${Math.max(speedMs * 2, 8000)}ms linear infinite` }}>
                    {loop.map((p, i) => (
                        <div key={`${p.id}-${i}`} style={{ width: '260px' }} className="shrink-0">
                            <FavoriteProductCard product={p} scale={100} compact />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // ── Coverflow : centre en grand, latérales inclinées en perspective ──
    if (effectiveMode === 'coverflow') {
        return (
            <div className="overflow-hidden py-8">
                <div className="flex items-center justify-center" style={{ perspective: '1200px', gap: `${gap}px` }}>
                    {products.map((p, i) => {
                        const offset = i - center;
                        const abs = Math.abs(offset);
                        if (abs > 2) return null;
                        const rot = offset * -45;
                        const scale = offset === 0 ? 1 : sideSize / 100;
                        return (
                            <div key={p.id} onClick={() => setCenter(i)}
                                style={{
                                    transform: `rotateY(${rot}deg) scale(${scale}) translateZ(${offset === 0 ? 60 : -60}px)`,
                                    opacity: offset === 0 ? 1 : 0.6,
                                    transition: `transform ${transitionMs}ms ease, opacity ${transitionMs}ms ease`,
                                    zIndex: 10 - abs,
                                }}
                                className="shrink-0 cursor-pointer">
                                <FavoriteProductCard product={p} scale={100} compact={offset !== 0} />
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    // ── Rotation 3D : cylindre tournant ──
    // rotation3d
    const angle = 360 / Math.max(count, 1);
    return (
        <div className="overflow-hidden py-10">
            <div className="flex items-center justify-center" style={{ perspective: '1400px' }}>
                <div style={{
                    transformStyle: 'preserve-3d',
                    transform: `rotateY(${-(center) * angle}deg)`,
                    transition: `transform ${transitionMs}ms cubic-bezier(.22,.61,.36,1)`,
                    position: 'relative',
                    width: '240px', height: '300px',
                }}>
                    {products.map((p, i) => {
                        const isActive = i === center;
                        return (
                            <div key={p.id}
                                style={{
                                    position: 'absolute',
                                    left: 0, top: 0,
                                    transform: `rotateY(${i * angle}deg) translateZ(320px)`,
                                    backfaceVisibility: 'hidden',
                                    opacity: isActive ? 1 : 0.5,
                                    transition: `opacity ${transitionMs}ms ease`,
                                }}>
                                <FavoriteProductCard product={p} scale={100} compact={!isActive} />
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default FavoritesCarousel;
