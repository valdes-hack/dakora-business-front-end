import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Heart, ShoppingBag } from 'lucide-react';
import { useFavorites } from '../../hooks/useFavorites';
import { useTheme } from '../../context/ThemeContext';
import { getFullImageUrl } from '../../utils/imageUtils';

/**
 * Section « Nos produits favoris » de la page d'accueil.
 * Sept présentations pilotées par l'administration :
 * circular (3 cartes, centre agrandi, rotation continue), horizontal, autoscroll (temps réel continu),
 * coverflow, grid, rotation3d, none (aucune animation).
 * Respecte prefers-reduced-motion : les animations basculent en présentation fixe.
 */

const priceOf = (p) => (p.discountPrice != null ? p.discountPrice : p.basePrice);

export const FavoriteProductCard = ({ product, scale = 100, dim = false, compact = false, mini = false }) => {
    const { theme } = useTheme();
    const { isFavorite, toggleFavorite } = useFavorites();
    const isDark = theme === 'dark';
    const fav = isFavorite(product.id);
    const img = product.images?.[0]?.url || null;

    return (
        <div
            style={{ width: `${scale}%`, opacity: dim ? 0.65 : 1 }}
            className={`shrink-0 mx-auto rounded-2xl sm:rounded-3xl border overflow-hidden transition-all duration-500 ${
                mini ? 'max-w-[140px] sm:max-w-[260px]' : compact ? 'max-w-[200px] sm:max-w-[260px]' : 'max-w-[210px] sm:max-w-[340px]'
            } ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-lg shadow-slate-200/60'}`}
        >
            <Link to={`/product/${product.slug}`} className="block relative aspect-square overflow-hidden bg-gray-100 dark:bg-[#111421]">
                {img
                    ? <img src={getFullImageUrl(img)} alt={product.name} loading="lazy" decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    : <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={22} className="opacity-20" /></div>}
                <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(product, product.name); }}
                    title={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                    className={`absolute top-2 right-2 sm:top-3 sm:right-3 p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl backdrop-blur-md border transition-all active:scale-90 ${
                        fav ? 'bg-red-500/20 border-red-500/40' : 'bg-white/70 dark:bg-black/40 border-white/30 dark:border-white/10'
                    }`}
                >
                    <Heart size={mini ? 12 : 15} className={fav ? 'fill-red-500 text-red-500' : 'text-slate-600 dark:text-gray-300'} />
                </button>
            </Link>
            <div className={mini ? 'p-2 sm:p-4 space-y-0.5 sm:space-y-1.5' : 'p-3 sm:p-4 space-y-1 sm:space-y-1.5'}>
                <Link to={`/product/${product.slug}`} className={`block font-black truncate text-slate-900 dark:text-white ${mini ? 'text-[11px] sm:text-sm' : 'text-xs sm:text-sm'}`}>
                    {product.name}
                </Link>
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    {product.discountPrice != null && !mini && (
                        <span className="text-[10px] font-bold line-through text-slate-400">
                            {Number(product.basePrice || 0).toLocaleString('fr-FR')} F
                        </span>
                    )}
                    <span className={`text-indigo-500 font-black ${mini ? 'text-[11px] sm:text-sm' : 'text-xs sm:text-sm'}`}>
                        {Number(priceOf(product) || 0).toLocaleString('fr-FR')} F
                    </span>
                </div>
                {!mini && (
                    <p className={`text-[9px] sm:text-[10px] font-black uppercase tracking-wider ${product.stockQty > 0 ? 'text-emerald-500' : 'text-red-400'}`}>
                        {product.stockQty > 0 ? `En stock (${product.stockQty})` : 'Rupture de stock'}
                    </p>
                )}
            </div>
        </div>
    );
};

export const FavoritesCarousel = ({ products = [], config = {} }) => {
    const mode = config.animationType || 'circular';
    const speedMs = Math.max(500, Number(config.speedMs) || 3000);
    const transitionMs = Math.max(0, Number(config.transitionMs) || 700);
    const centerSize = Math.min(160, Math.max(30, Number(config.centerSize) || 100));
    const sideSize = Math.min(140, Math.max(10, Number(config.sideSize) || 70));
    const gap = Math.max(0, Number(config.gap) ?? 40);
    const autoScroll = config.autoScroll !== false;
    const direction = config.direction === 'right' ? 'right' : 'left';

    const reducedMotion = useMemo(
        () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        []
    );
    const effectiveMode = reducedMotion ? 'none' : mode;

    const [center, setCenter] = useState(0);
    const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 640 : false));
    const count = products.length;
    const timerRef = useRef(null);

    const step = direction === 'right' ? -1 : 1;

    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const onResize = () => setIsMobile(window.innerWidth < 640);
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    useEffect(() => {
        if (center >= count && count > 0) setCenter(0);
    }, [count, center]);

    useEffect(() => {
        if (!autoScroll || effectiveMode === 'none' || effectiveMode === 'autoscroll' || count < 2) return;
        timerRef.current = setInterval(() => setCenter(c => (c + step + count) % count), speedMs);
        return () => clearInterval(timerRef.current);
    }, [autoScroll, effectiveMode, count, speedMs, step]);

    if (!count) return null;

    // ── Présentation classique (aucune animation / reduced motion) ──
    if (effectiveMode === 'none' || effectiveMode === 'grid') {
        return (
            <div
                className={effectiveMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6' : 'flex flex-wrap justify-center gap-3 sm:gap-6'}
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

    // ── Carrousel circulaire : 3 visibles sur mobile ET desktop, centre agrandi, mouvement réel ──
    if (effectiveMode === 'circular') {
        const prev = (center - 1 + count) % count;
        const next = (center + 1) % count;
        const slide = (idx) => setCenter((idx + count) % count);
        const animName = direction === 'right' ? 'fav-slide-right' : 'fav-slide-left';
        const slideAnim = { animation: `${animName} ${Math.min(transitionMs, 650)}ms cubic-bezier(.22,.61,.36,1)` };

        return (
            <div>
                <div className="relative flex items-center justify-center py-4 sm:py-6 overflow-hidden">
                    {count > 1 && (
                        <button
                            type="button"
                            onClick={() => slide(prev)}
                            aria-label="Produit précédent"
                            className="absolute left-1 sm:left-3 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-indigo-600/90 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-500/40 flex items-center justify-center transition-transform active:scale-90"
                        >
                            <ChevronLeft size={18} />
                        </button>
                    )}

                    <div
                        key={center}
                        style={{ gap: `${isMobile ? Math.min(gap, 12) : gap}px`, ...slideAnim }}
                        className="flex items-center justify-center w-full px-6 sm:px-12"
                    >
                        {count >= 2 && (
                            <button type="button" onClick={() => slide(prev)} aria-label="Produit précédent" className="w-[24%] sm:w-auto shrink-0">
                                <div style={!isMobile ? { width: `${sideSize}%`, maxWidth: `${sideSize * 3}px` } : undefined} className="transition-all duration-500 scale-95 sm:scale-100">
                                    <FavoriteProductCard product={products[prev]} scale={100} dim compact mini />
                                </div>
                            </button>
                        )}
                        <div style={!isMobile ? { width: `${centerSize}%`, maxWidth: `${centerSize * 3.4}px` } : undefined} className="w-[46%] sm:w-auto shrink-0 transition-all duration-500 z-10">
                            <FavoriteProductCard product={products[center]} scale={100} />
                        </div>
                        {count >= 2 && (
                            <button type="button" onClick={() => slide(next)} aria-label="Produit suivant" className="w-[24%] sm:w-auto shrink-0">
                                <div style={!isMobile ? { width: `${sideSize}%`, maxWidth: `${sideSize * 3}px` } : undefined} className="transition-all duration-500 scale-95 sm:scale-100">
                                    <FavoriteProductCard product={products[next]} scale={100} dim compact mini />
                                </div>
                            </button>
                        )}
                    </div>

                    {count > 1 && (
                        <button
                            type="button"
                            onClick={() => slide(next)}
                            aria-label="Produit suivant"
                            className="absolute right-1 sm:right-3 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-indigo-600/90 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-500/40 flex items-center justify-center transition-transform active:scale-90"
                        >
                            <ChevronRight size={18} />
                        </button>
                    )}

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
        const cardW = isMobile ? 210 : Math.min(340, Math.max(200, centerSize * 3));
        const activeGap = isMobile ? Math.min(gap, 16) : gap;
        return (
            <div className="overflow-hidden py-4">
                <div className="flex items-center" style={{ gap: `${activeGap}px`, transform: `translateX(calc(50% - ${cardW / 2}px - ${center * (cardW + activeGap)}px))`, transition: `transform ${transitionMs}ms ease` }}>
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

    // ── Défilement continu (temps réel) : bande fluide infinie sur mobile et desktop ──
    if (effectiveMode === 'autoscroll') {
        const activeGap = isMobile ? Math.min(gap, 16) : gap;
        const unitCopies = Math.max(1, Math.ceil(6 / count));
        const half = Array.from({ length: unitCopies }, () => products).flat();
        const loop = [...half, ...half];
        const durationMs = Math.max(6000, half.length * Math.max(1400, speedMs));
        return (
            <div className="overflow-hidden py-4">
                <div
                    className="flex w-max will-change-transform"
                    style={{
                        gap: `${activeGap}px`,
                        paddingRight: `${activeGap}px`,
                        animationName: 'fav-marquee',
                        animationDuration: `${durationMs}ms`,
                        animationTimingFunction: 'linear',
                        animationIterationCount: 'infinite',
                        animationDirection: direction === 'right' ? 'reverse' : 'normal',
                        animationPlayState: autoScroll ? 'running' : 'paused',
                    }}
                >
                    {loop.map((p, i) => (
                        <div key={`${p.id}-${i}`} className="w-[175px] sm:w-[250px] shrink-0">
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
                <div className="flex items-center justify-center" style={{ perspective: '1200px', gap: `${isMobile ? Math.min(gap, 12) : gap}px` }}>
                    {products.map((p, i) => {
                        const offset = i - center;
                        const abs = Math.abs(offset);
                        if (abs > (isMobile ? 1 : 2)) return null;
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
                                className="shrink-0 cursor-pointer w-[170px] sm:w-[260px]">
                                <FavoriteProductCard product={p} scale={100} compact={offset !== 0} />
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    // ── Rotation 3D : cylindre tournant ──
    const angle = 360 / Math.max(count, 1);
    const radius = isMobile ? 210 : 320;
    return (
        <div className="overflow-hidden py-10">
            <div className="flex items-center justify-center scale-90 sm:scale-100" style={{ perspective: '1400px' }}>
                <div style={{
                    transformStyle: 'preserve-3d',
                    transform: `rotateY(${-(center) * angle}deg)`,
                    transition: `transform ${transitionMs}ms cubic-bezier(.22,.61,.36,1)`,
                    position: 'relative',
                    width: isMobile ? '190px' : '240px',
                    height: isMobile ? '260px' : '300px',
                }}>
                    {products.map((p, i) => {
                        const isActive = i === center;
                        return (
                            <div key={p.id}
                                style={{
                                    position: 'absolute',
                                    left: 0, top: 0,
                                    width: '100%',
                                    transform: `rotateY(${i * angle}deg) translateZ(${radius}px)`,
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
