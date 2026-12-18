import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft, ShoppingBag, Star, ShieldCheck,
    Truck, RotateCcw, Cpu, MessageCircle, Minus, Plus, Check, Loader2, AlertCircle, Heart
} from 'lucide-react';
import ProductService from '../../services/product.service';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../hooks/useFavorites';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import ProductCard from '../../components/product/ProductCard';
import ReviewService from '../../services/review.service';
import { getFullImageUrl } from '../../utils/imageUtils';
import ProductReviews from '../../components/product/ProductReviews';

const ProductDetail = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { addToCart, cart } = useCart();
    const { isFavorite, toggleFavorite } = useFavorites();
    const cartItems = Array.isArray(cart) ? cart : (cart?.items || []);
    const { theme } = useTheme();
    const { notifySuccess, notifyError } = useToast();
    const isDark = theme === 'dark';

    const [product, setProduct] = useState(null);
    const [similarProducts, setSimilarProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeImg, setActiveImg] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [selectedAttributes, setSelectedAttributes] = useState({});
    const [currentVariant, setCurrentVariant] = useState(null);
    const [addingToCart, setAddingToCart] = useState(false);
    const [addedToCart, setAddedToCart] = useState(false);
    const [missingAttrs, setMissingAttrs] = useState([]);

    const parseJSON = useCallback((str) => { if (!str) return {}; if (typeof str === "object" && !Array.isArray(str)) return str; try { const p = JSON.parse(str); return p && typeof p === "object" && !Array.isArray(p) ? p : {}; } catch (e) { return {}; } }, []);

    useEffect(() => {
        const fetchAllInfo = async () => {
            setLoading(true);
            try {
                const res = await ProductService.getBySlug(slug);
                if (res && res.status === 'success') {
                    const data = res.data;
                    setProduct(data);

                    if (data.variants && data.variants.length > 0) {
                        const firstVariant = data.variants[0];
                        setCurrentVariant(firstVariant);
                        setSelectedAttributes(parseJSON(firstVariant.attributes));
                    }

                    // Charger produits similaires (même catégorie, chargement non-bloquant)
                    if (data.categoryName || data.category?.slug) {
                        const catSlug = data.category?.slug || data.categoryName?.toLowerCase().replace(/\s+/g, '-');
                        ProductService.getByCategory(catSlug, 0, 8).then(catRes => {
                            if (catRes && catRes.status === 'success') {
                                const list = catRes.data?.content || catRes.data || [];
                                setSimilarProducts(list.filter(p => p.id !== data.id).slice(0, 4));
                            }
                        }).catch(() => {});
                    }
                }
            } catch (err) { console.error(err); } 
            finally { setLoading(false); }
        };
        fetchAllInfo();
        window.scrollTo(0, 0);
    }, [slug]);

    // Extraction dynamique des options (Gigas, Couleurs...)
    const optionsMap = useMemo(() => {
        if (!product?.variants) return {};
        const map = {};
        product.variants.forEach(v => {
            const attrs = parseJSON(v.attributes);
            Object.entries(attrs).forEach(([key, value]) => {
                if (!map[key]) map[key] = new Set();
                map[key].add(value);
            });
        });
        Object.keys(map).forEach(key => map[key] = Array.from(map[key]));
        return map;
    }, [product]);

    const handleSelectAttribute = (key, value) => {
        const newSelected = { ...selectedAttributes, [key]: value };
        setSelectedAttributes(newSelected);
        const match = product.variants.find(v => {
            const vAttrs = parseJSON(v.attributes);
            return Object.entries(newSelected).every(([k, val]) => vAttrs[k] === val);
        });
        if (match) setCurrentVariant(match);
    };

    const isFav = !!product && isFavorite(product.id);
    const unitPrice = currentVariant ? currentVariant.price : (product?.discountPrice || product?.basePrice || 0);
    const totalPrice = unitPrice * quantity;

    const availableStock = currentVariant 
        ? (currentVariant.stockQty ?? 0) 
        : (product?.stockQty ?? 0);
    const isOutOfStock = availableStock <= 0;

    const openWhatsApp = () => {
        const variantDetails = currentVariant && currentVariant.attributes 
            ? ` (${Object.entries(parseJSON(currentVariant.attributes)).map(([k, v]) => `${k}: ${v}`).join(', ')})`
            : '';
        const msg = encodeURIComponent(`Bonjour DAKORA BUSINESS ! Je souhaite commander : ${product.name}${variantDetails} (${quantity} unité(s)).`);
        window.open(`https://wa.me/237686669222?text=${msg}`, '_blank');
    };


    // Images display array
    const displayImages = useMemo(() => {
        if (!product) return [];
        let imgs = [];
        if (product.images && product.images.length > 0) {
            imgs = product.images.map(img => getFullImageUrl(img.url));
        } else if (product.imageUrl) {
            imgs = [getFullImageUrl(product.imageUrl)];
        } else {
            imgs = [getFullImageUrl(null)];
        }
        return imgs;
    }, [product]);

    if (loading) return (
        <div className={`min-h-screen flex items-center justify-center font-bold animate-pulse ${isDark ? 'bg-[#0b0e14] text-indigo-400' : 'bg-white text-indigo-600'}`}>
            DAKORA BUSINESS...
        </div>
    );
    
    if (!product) return (
        <div className={`min-h-screen pt-40 text-center text-xl font-bold uppercase opacity-20 ${isDark ? 'bg-[#0b0e14] text-white' : 'bg-white text-black'}`}>
            Produit introuvable 🍎
        </div>
    );

    return (
        <div className={`min-h-screen relative pt-24 md:pt-32 pb-20 transition-colors duration-500 ${isDark ? 'bg-[#0b0e14] text-white' : 'bg-[#F5F5F7] text-slate-900'}`}>
            <div className="max-w-7xl mx-auto px-6">
                
                {/* Back button */}
                <button onClick={() => navigate(-1)} className={`flex items-center hover:text-indigo-600 font-black text-[10px] uppercase tracking-widest mb-8 transition-all ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    <ChevronLeft size={16} /> Retour au catalogue
                </button>

                <div className="flex flex-col lg:flex-row gap-12 lg:gap-24">
                    
                    {/* GAUCHE : VISUELS */}
                    <div className="w-full lg:w-1/2">
                        <div className="sticky top-32 z-0">
                            <div className={`rounded-[3rem] p-8 md:p-12 flex items-center justify-center h-[400px] md:h-[550px] overflow-hidden transition-colors ${isDark ? 'bg-[#161926] border border-white/5 shadow-2xl shadow-black/50' : 'bg-white border border-slate-100 shadow-xl shadow-slate-200/50'}`}>
                                <AnimatePresence mode="wait">
                                    <motion.img 
                                        key={activeImg}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 1.1 }}
                                        transition={{ duration: 0.4 }}
                                        src={displayImages[activeImg]} 
                                        className="w-full h-full object-contain hover:scale-[2] cursor-zoom-in transition-transform duration-200 ease-out"
                                        onMouseMove={(e) => {
                                            const { left, top, width, height } = e.target.getBoundingClientRect();
                                            const x = ((e.clientX - left) / width) * 100;
                                            const y = ((e.clientY - top) / height) * 100;
                                            e.target.style.transformOrigin = `${x}% ${y}%`;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.transformOrigin = "center center";
                                        }}
                                        onError={(e) => { 
                                            e.target.onerror = null; 
                                            e.target.src = "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=600&q=80"; 
                                        }}
                                    />
                                </AnimatePresence>
                            </div>
                            
                            {/* Thumbnails */}
                            {displayImages.length > 1 && (
                                <div className="flex justify-center space-x-4 mt-8 overflow-x-auto pb-4 custom-scrollbar">
                                    {displayImages.map((img, i) => (
                                        <button 
                                            key={i} 
                                            onClick={() => setActiveImg(i)} 
                                            className={`w-20 h-20 rounded-2xl p-2 transition-all flex-shrink-0 border-2 overflow-hidden ${
                                                activeImg === i 
                                                ? 'border-indigo-600 shadow-lg shadow-indigo-500/20 scale-110' 
                                                : isDark ? 'border-white/5 bg-[#161926] opacity-50 hover:opacity-100' : 'border-slate-200 bg-white opacity-60 hover:opacity-100'
                                            }`}
                                        >
                                            <img src={img} className="w-full h-full object-contain" alt={`Miniature ${i}`} />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* DROITE : CONFIGURATION */}
                    <div className="w-full lg:w-1/2 flex flex-col pt-4">
                        <div className={`border-b pb-8 mb-8 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-indigo-500 font-black uppercase tracking-widest text-[10px]">{product.brand || 'Premium'}</span>
                                <div className="flex items-center space-x-1 bg-yellow-400/10 text-yellow-500 px-3 py-1 rounded-full text-xs font-bold">
                                    <Star size={14} fill="currentColor" /> <span>{Number(product.ratingAvg || 5).toFixed(1)}</span>
                                </div>
                            </div>
                            <div className="flex items-start justify-between gap-4 mt-2 mb-4">
                                <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">{product.name}</h1>
                                <button
                                    type="button"
                                    onClick={() => toggleFavorite(product, product.name)}
                                    title={isFav ? 'Retirer de mes favoris' : 'Ajouter à mes favoris'}
                                    className={`shrink-0 p-3 rounded-2xl border transition-all active:scale-90 ${
                                        isFav
                                            ? 'border-red-500/40 bg-red-500/10'
                                            : isDark ? 'border-white/10 bg-white/5 hover:bg-white/10' : 'border-slate-200 bg-white hover:bg-slate-50'
                                    }`}
                                >
                                    <Heart size={22} className={isFav ? 'fill-red-500 text-red-500 animate-pulse' : 'text-slate-400'} />
                                </button>
                            </div>
                            
                            <p className={`text-sm font-bold mt-4 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                {product.description || "Équipement agricole robuste et performant, conçu pour optimiser votre productivité sur le terrain."}
                            </p>
                        </div>

                        {/* SÉLECTEUR DE VARIANTES / DÉCLINAISONS */}
                        {product.variants && product.variants.length > 0 && (
                            <div id="product-attributes" className="space-y-3 mb-10">
                                <div className="flex items-center justify-between">
                                    <h3 className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                        Choisissez votre variante ({product.variants.length})
                                    </h3>
                                    {currentVariant && (
                                        <span className="text-[11px] font-bold text-indigo-500">
                                            {Number(currentVariant.price || 0).toLocaleString('fr-FR')} FCFA
                                        </span>
                                    )}
                                </div>
                                <div className="space-y-2.5">
                                    {product.variants.map((v) => {
                                        const isSelected = currentVariant?.id === v.id;
                                        const vAttrs = parseJSON(v.attributes);
                                        const attrLabel = Object.entries(vAttrs)
                                            .map(([k, val]) => `${k}: ${val}`)
                                            .join(' • ') || v.sku || `Variante #${v.id}`;
                                        const vStock = v.stockQty ?? 0;
                                        const inCart = (cartItems || []).some(
                                            (ci) => ci.variantId === v.id || (ci.productId === product.id && ci.variant?.id === v.id)
                                        );

                                        return (
                                            <button
                                                key={v.id}
                                                type="button"
                                                onClick={() => {
                                                    setCurrentVariant(v);
                                                    setSelectedAttributes(vAttrs);
                                                    setMissingAttrs([]);
                                                    if (quantity > vStock && vStock > 0) setQuantity(vStock);
                                                }}
                                                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                                                    isSelected
                                                        ? (isDark ? 'border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10' : 'border-indigo-600 bg-indigo-50 shadow-md')
                                                        : (isDark ? 'border-white/10 hover:border-white/25 bg-white/[0.02]' : 'border-slate-200 hover:border-slate-300 bg-white')
                                                }`}
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                                        isSelected
                                                            ? 'border-indigo-500 bg-indigo-500'
                                                            : (isDark ? 'border-slate-600' : 'border-slate-300')
                                                    }`}>
                                                        {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className={`text-xs font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                                            {attrLabel}
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className={`text-[10px] font-bold ${vStock > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                                                {vStock > 0 ? `${vStock} en stock` : 'Rupture de stock'}
                                                            </span>
                                                            {inCart && (
                                                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">
                                                                    Dans le panier
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className={`text-sm font-black shrink-0 ${isSelected ? 'text-indigo-500' : (isDark ? 'text-white' : 'text-slate-900')}`}>
                                                    {Number(v.price || 0).toLocaleString('fr-FR')} FCFA
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* QUANTITÉ */}
                        <div className={`mb-10 p-6 rounded-[2rem] flex items-center justify-between border ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
                            <div>
                                <span className={`text-xs font-black uppercase tracking-widest block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Quantité</span>
                                {availableStock > 0 && (
                                    <span className="text-[10px] text-gray-400 font-bold">Max: {availableStock}</span>
                                )}
                            </div>
                            <div className="flex items-center space-x-6">
                                <button 
                                    onClick={() => quantity > 1 && setQuantity(quantity - 1)} 
                                    disabled={quantity <= 1 || isOutOfStock}
                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors disabled:opacity-30 ${isDark ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-slate-50 hover:bg-slate-200 text-slate-900'}`}
                                >
                                    <Minus size={16}/>
                                </button>
                                <span className="text-2xl font-black">{isOutOfStock ? 0 : quantity}</span>
                                <button 
                                    onClick={() => quantity < availableStock && setQuantity(quantity + 1)} 
                                    disabled={quantity >= availableStock || isOutOfStock}
                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors disabled:opacity-30 ${isDark ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-slate-50 hover:bg-slate-200 text-slate-900'}`}
                                >
                                    <Plus size={16}/>
                                </button>
                            </div>
                        </div>

                        {/* PRIX ET ACTIONS */}
                        <div className={`mt-auto p-8 rounded-[2.5rem] border ${isDark ? 'bg-indigo-600/10 border-indigo-500/20' : 'bg-indigo-50/50 border-indigo-100'} space-y-6`}>
                            <div className="flex justify-between items-center">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">Prix Total</span>
                                    <span className="text-4xl md:text-5xl font-black tracking-tighter leading-none">{totalPrice.toLocaleString()} F</span>
                                </div>
                                <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${
                                    !isOutOfStock
                                        ? (isDark ? "bg-emerald-500/20 text-emerald-400" : "bg-emerald-100 text-emerald-600")
                                        : "bg-red-500/20 text-red-400"
                                }`}>
                                    {!isOutOfStock ? `En Stock (${availableStock})` : "Rupture de stock"}
                                </span>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                <Button 
                                    disabled={isOutOfStock || addingToCart}
                                    onClick={async () => {
                                        if (addingToCart || isOutOfStock) return;

                                        // Validation : vérifier que toutes les variantes requises sont sélectionnées
                                        const allAttrs = Object.keys(optionsMap);
                                        const missing = allAttrs.filter(attr => !selectedAttributes[attr]);
                                        if (missing.length > 0) {
                                            setMissingAttrs(missing);
                                            notifyError(`Sélectionnez : ${missing.join(', ')}`, 'Configuration incomplète');
                                            // Scroll vers les attributs
                                            document.getElementById('product-attributes')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                            return;
                                        }
                                        setMissingAttrs([]);

                                        setAddingToCart(true);
                                        const result = await addToCart(product.id, currentVariant?.id, quantity);
                                        setAddingToCart(false);
                                        if (result?.success) {
                                            setAddedToCart(true);
                                            notifySuccess(`${product.name} ajouté au panier`, 'Panier');
                                            setTimeout(() => setAddedToCart(false), 2000);
                                        } else if (result?.error) {
                                            notifyError(result.error, 'Stock insuffisant');
                                        }
                                    }} 
                                    className={`flex-1 py-5 text-sm uppercase tracking-widest shadow-2xl transition-all flex items-center justify-center gap-2 ${
                                        isOutOfStock 
                                            ? 'opacity-40 cursor-not-allowed bg-gray-500' 
                                            : addedToCart
                                            ? 'bg-emerald-600 shadow-emerald-500/30'
                                            : 'shadow-indigo-500/30'
                                    }`}
                                >
                                    {addingToCart 
                                        ? <><Loader2 size={16} className="animate-spin" /> Ajout...</>
                                        : addedToCart
                                        ? <><Check size={16} /> Ajouté !</>
                                        : isOutOfStock ? "Rupture de stock" : "Ajouter au panier"
                                    }
                                </Button>
                                <button onClick={openWhatsApp} className={`p-5 rounded-2xl flex items-center justify-center transition-transform hover:scale-105 shadow-xl ${isDark ? 'bg-[#161926] text-green-400 border border-white/5' : 'bg-white text-green-500 border border-slate-100'}`}>
                                    <MessageCircle size={24} />
                                </button>
                            </div>
                        </div>

                        {/* RÉASSURANCE */}
                        <div className="grid grid-cols-2 gap-4 mt-8">
                            <div className={`flex items-center p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest ${isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-50 text-slate-500'}`}>
                                <Truck size={16} className="mr-3 text-indigo-500" /> Livraison Express
                            </div>
                            <div className={`flex items-center p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest ${isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-50 text-slate-500'}`}>
                                <ShieldCheck size={16} className="mr-3 text-indigo-500" /> Garantie 1 an
                            </div>
                        </div>

                    </div>
                </div>

                {/* BAS DE PAGE : SPECIFICATIONS */}
                {product.specifications && Object.keys(parseJSON(product.specifications)).length > 0 && (
                    <div className={`mt-24 pt-20 border-t ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                        <div className="mb-12">
                            <h2 className="text-4xl font-black italic tracking-tighter">Fiche technique<span className="text-indigo-500">.</span></h2>
                            <p className={`text-xs font-bold uppercase tracking-widest mt-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Les détails qui comptent.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 md:gap-12">
                            {Object.entries(parseJSON(product.specifications)).map(([key, val]) => (
                                <div key={key} className={`p-6 rounded-[2rem] border ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500 mb-3">{key}</p>
                                    <p className="text-lg font-bold leading-snug">{val}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* AVIS & COMMENTAIRES CLIENTS */}
                {product && (
                    <div className="mt-16 pt-16 border-t" style={{ borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.1)' }}>
                        <ProductReviews productId={product.id} />
                    </div>
                )}

                {/* PRODUITS SIMILAIRES */}
                {similarProducts.length > 0 && (
                    <div className={`mt-24 pt-20 border-t ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                        <div className="mb-12 flex justify-between items-end">
                            <div>
                                <h3 className="text-4xl font-black tracking-tighter italic">Pour aller plus loin<span className="text-indigo-500">.</span></h3>
                                <p className={`text-xs font-bold uppercase tracking-widest mt-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Même marque, même excellence.</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {similarProducts.map(p => <ProductCard key={p.id} product={p} />)}
                        </div>
                    </div>
                )}
            </div>

            {/* BARRE FIXE MOBILE */}
            {!loading && product && (
                <div className={`lg:hidden fixed bottom-0 left-0 right-0 z-50 p-4 border-t flex items-center gap-3 ${isDark ? 'bg-[#0b0e14]/95 border-white/10 backdrop-blur-xl' : 'bg-white/95 border-slate-200 backdrop-blur-xl'}`}>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-black truncate">{product.name}</p>
                        <p className="text-indigo-500 font-black text-sm">{totalPrice.toLocaleString()} F</p>
                    </div>
                    <button
                        disabled={isOutOfStock || addingToCart}
                        onClick={async () => {
                            if (addingToCart || isOutOfStock) return;
                            const allAttrs = Object.keys(optionsMap);
                            const missing = allAttrs.filter(attr => !selectedAttributes[attr]);
                            if (missing.length > 0) {
                                setMissingAttrs(missing);
                                notifyError(`Sélectionnez : ${missing.join(', ')}`, 'Configuration incomplète');
                                document.getElementById('product-attributes')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                return;
                            }
                            setMissingAttrs([]);
                            setAddingToCart(true);
                            const result = await addToCart(product.id, currentVariant?.id, quantity);
                            setAddingToCart(false);
                            if (result?.success) {
                                setAddedToCart(true);
                                notifySuccess(`${product.name} ajouté au panier`, 'Panier');
                                setTimeout(() => setAddedToCart(false), 2000);
                            } else if (result?.error) {
                                notifyError(result.error, 'Stock insuffisant');
                            }
                        }}
                        className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                            isOutOfStock ? 'bg-gray-500 opacity-40 cursor-not-allowed text-white'
                            : addedToCart ? 'bg-emerald-600 text-white'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                        }`}
                    >
                        {addingToCart ? <Loader2 size={14} className="animate-spin" /> : addedToCart ? <Check size={14} /> : <ShoppingBag size={14} />}
                        <span>{addingToCart ? 'Ajout...' : addedToCart ? 'Ajouté !' : isOutOfStock ? 'Rupture' : 'Ajouter'}</span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default ProductDetail;