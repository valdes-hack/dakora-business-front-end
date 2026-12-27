import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import AdminService from '../../services/admin.service';
import { getFullImageUrl } from '../../utils/imageUtils';
import {
    RefreshCw, Search, Send, Eye, CheckCircle2, Package, Hash, Megaphone,
    ArrowLeft, ArrowRight, Share2, Smartphone, Monitor, Download, Copy,
    Image as ImageIcon, Sparkles, Tag, Check
} from 'lucide-react';

/* ── Icônes de marque ───────────────────────────────────────────── */
const FacebookIcon = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="#1877F2"><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z"/></svg>
);
const InstagramIcon = () => (
    <svg viewBox="0 0 24 24" width="20" height="20"><defs><linearGradient id="ig2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75"/><stop offset="0.5" stopColor="#D62976"/><stop offset="1" stopColor="#4F5BD5"/></linearGradient></defs>
    <path fill="url(#ig2)" d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.96.24 2.42.4.6.24 1.04.51 1.5.97.46.46.73.9.97 1.5.17.46.35 1.25.4 2.42.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.24 1.96-.4 2.42-.24.6-.51 1.04-.97 1.5-.46.46-.9.73-1.5.97-.46.17-1.25.35-2.42.4-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.96-.24-2.42-.4a4.1 4.1 0 0 1-1.5-.97 4.1 4.1 0 0 1-.97-1.5c-.17-.46-.35-1.25-.4-2.42C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.24-1.96.4-2.42.24-.6.51-1.04.97-1.5.46-.46.9-.73 1.5-.97.46-.17 1.25-.35 2.42-.4C8.42 2.17 8.8 2.16 12 2.16Zm0 3.68a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32Zm0 10.16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-10.4a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z"/></svg>
);
const TikTokIcon = () => (
    <svg viewBox="0 0 24 24" width="20" height="20"><path fill="#25F4EE" d="M9.6 14.4a4.8 4.8 0 1 0 4.8 4.8V4.2c.4 2.8 2.6 5 5.4 5.4v-3.6A7.2 7.2 0 0 1 13.5 0h-3.3v9.6c-.6-.4-1.4-.6-2.1-.6"/><path fill="#FE2C55" d="M9.6 19.2a4.8 4.8 0 1 1 4.8-4.8"/><path fill="#fff" d="M9.6 14.4a4.8 4.8 0 1 1 4.8 4.8v-3a1.8 1.8 0 0 0-4.8 1.2"/></svg>
);
const WhatsAppIcon = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="#25D366"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.13-.42-2.15-1.33-.8-.71-1.33-1.59-1.48-1.89-.15-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.06 2.89 1.21 3.09.15.2 2.09 3.2 5.07 4.37 2.98 1.16 2.98.77 3.52.72.54-.05 1.74-.71 1.99-1.4.25-.68.25-1.26.17-1.38-.07-.12-.27-.2-.57-.35ZM12 22a10 10 0 0 1-5.1-1.4L2 22l1.42-4.86A10 10 0 1 1 12 22Z"/></svg>
);
const MessengerIcon = () => (
    <svg viewBox="0 0 24 24" width="20" height="20"><defs><linearGradient id="msg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#00B2FF"/><stop offset="1" stopColor="#006AFF"/></linearGradient></defs>
    <path fill="url(#msg2)" d="M12 2C6.3 2 2 6.2 2 11.7c0 2.9 1.2 5.4 3.2 7.2.2.2.3.4.3.7l.1 2.3c0 .4.4.7.8.5l2.5-1.1c.2-.1.5-.1.7 0 1 .3 2.1.4 3.2.4 5.7 0 10-4.2 10-9.7C22 6.2 17.7 2 12 2Zm6 7.6-2.9 4.6c-.5.7-1.4.9-2.1.4l-2.3-1.7c-.2-.2-.5-.2-.7 0l-3.1 2.4c-.4.3-.9-.2-.6-.6l2.9-4.6c.5-.7 1.4-.9 2.1-.4l2.3 1.7c.2.2.5.2.7 0l3.1-2.4c.4-.3.9.2.6.6Z"/></svg>
);

const PRICE = (p) => {
    const v = p.discountPrice != null ? p.discountPrice : p.basePrice;
    return v != null ? `${Number(v).toLocaleString('fr-FR')} F` : 'Prix sur demande';
};

/** Formate les spécifications (JSON ou texte) en lignes lisibles */
const formatSpecs = (raw) => {
    if (!raw || !String(raw).trim()) return '';
    const str = String(raw).trim();
    if (str.startsWith('{') || str.startsWith('[')) {
        try {
            const parsed = JSON.parse(str);
            if (Array.isArray(parsed)) {
                return parsed.map(item => {
                    if (typeof item === 'object' && item !== null) {
                        const k = item.key || item.name || item.label || '';
                        const v = item.value || '';
                        return k && v ? `  - ${k} : ${v}` : `  - ${JSON.stringify(item)}`;
                    }
                    return `  - ${item}`;
                }).join('\n');
            }
            if (typeof parsed === 'object' && parsed !== null) {
                return Object.entries(parsed)
                    .filter(([, v]) => v !== null && v !== '')
                    .map(([k, v]) => `  - ${k} : ${v}`)
                    .join('\n');
            }
        } catch { /* fallback texte */ }
    }
    return str.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => `  - ${l}`).join('\n');
};

/** Génère le texte complet du partage avec toutes les caractéristiques des produits */
const buildShareMessage = ({
    intro,
    hashtags,
    callToAction,
    promoPrice,
    customLink,
    includeSpecs,
    includeDesc,
    includeStock,
    includeLink,
}, products) => {
    const parts = [];
    if (intro && intro.trim()) parts.push(intro.trim());

    products.forEach((p, idx) => {
        const block = [];
        const hasDiscount = p.discountPrice != null && p.basePrice != null && Number(p.discountPrice) < Number(p.basePrice);
        const priceStr = promoPrice && promoPrice.trim()
            ? promoPrice.trim()
            : hasDiscount
                ? `${Number(p.discountPrice).toLocaleString('fr-FR')} F (au lieu de ${Number(p.basePrice).toLocaleString('fr-FR')} F)`
                : PRICE(p);

        block.push(`${products.length > 1 ? `${idx + 1}. ` : ''}📦 *${p.name}*`);
        block.push(`💰 Prix : ${priceStr}`);
        if (p.brand) block.push(`🏷️ Marque : ${p.brand}`);
        if (p.categoryName) block.push(`📂 Catégorie : ${p.categoryName}`);
        if (p.sku) block.push(`🔖 Réf : ${p.sku}`);
        if (includeStock) {
            block.push(p.stockQty > 0 ? `✅ En stock (${p.stockQty} dispo)` : '⚠️ Stock limité / sur commande');
        }
        if (includeDesc && p.description && p.description.trim()) {
            const cleanDesc = p.description.trim().slice(0, 260);
            block.push(`📝 ${cleanDesc}${p.description.trim().length > 260 ? '…' : ''}`);
        }
        if (includeSpecs && p.specifications) {
            const specs = formatSpecs(p.specifications);
            if (specs) block.push(`⚙️ Caractéristiques :\n${specs}`);
        }
        if (includeLink && typeof window !== 'undefined') {
            const url = (customLink && customLink.trim()) || (p.slug ? `${window.location.origin}/product/${p.slug}` : '');
            if (url) block.push(`🔗 Commander : ${url}`);
        }
        parts.push(block.join('\n'));
    });

    if (callToAction && callToAction.trim()) parts.push(callToAction.trim());
    if (hashtags && hashtags.trim()) parts.push(hashtags.trim());
    return parts.join('\n\n');
};

/** Force une URL Cloudinary en JPEG pour compatibilité maximale avec WhatsApp / Statut */
const toJpegShareUrl = (rawUrl) => {
    const full = getFullImageUrl(rawUrl, 'high');
    if (full.includes('res.cloudinary.com') && full.includes('f_auto')) {
        return full.replace('f_auto', 'f_jpg');
    }
    return full;
};

/** Convertit une image distante en fichier JPEG (avec repli canvas si format WebP/AVIF) */
const fetchImageAsJpegFile = async (rawUrl, filenameBase) => {
    const url = toJpegShareUrl(rawUrl);
    const resp = await fetch(url, { mode: 'cors', cache: 'force-cache' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const blob = await resp.blob();

    if (blob.type === 'image/jpeg' || blob.type === 'image/png') {
        const ext = blob.type === 'image/png' ? 'png' : 'jpg';
        return new File([blob], `${filenameBase}.${ext}`, { type: blob.type });
    }

    // Conversion WebP / AVIF -> JPEG via canvas pour que WhatsApp Status l'accepte toujours
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const jpegBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    return new File([jpegBlob || blob], `${filenameBase}.jpg`, { type: 'image/jpeg' });
};

const AutoPublish = () => {
    const { theme } = useTheme();
    const { notifyAction, notifyError } = useToast();
    const isDark = theme === 'dark';

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [step, setStep] = useState(0); // 0: Produits, 1: Caractéristiques & Photos, 2: Partager

    // Numéro WhatsApp de l'admin
    const [adminPhone, setAdminPhone] = useState('');

    // Étape 0 : sélection des produits
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('Toutes');

    // Étape 1 : caractéristiques & message
    const [intro, setIntro] = useState('🔥 NOUVEL ARRIVAGE CHEZ DAKORA BUSINESS !');
    const [hashtags, setHashtags] = useState('#DakoraBusiness #EquipementsPro #BonneAffaire');
    const [callToAction, setCallToAction] = useState('📲 Commandez maintenant ou écrivez-nous sur WhatsApp !');
    const [promoPrice, setPromoPrice] = useState('');
    const [customLink, setCustomLink] = useState('');
    const [includeSpecs, setIncludeSpecs] = useState(true);
    const [includeDesc, setIncludeDesc] = useState(true);
    const [includeStock, setIncludeStock] = useState(true);
    const [includeLink, setIncludeLink] = useState(true);

    // Photos pré-chargées en mémoire pour un partage instantané sans perte du geste utilisateur
    const [preparedFiles, setPreparedFiles] = useState([]);
    const [preparingPhotos, setPreparingPhotos] = useState(false);

    const isMobileDevice = useMemo(() => {
        if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
        return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
            || (navigator.maxTouchPoints > 1 && window.innerWidth < 1024);
    }, []);
    const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const [prodRes, settRes, accRes] = await Promise.all([
                AdminService.getAdminProducts(),
                AdminService.getPublicSettings().catch(() => null),
                AdminService.getSocialAccounts().catch(() => null),
            ]);
            const raw = prodRes?.data;
            setProducts(Array.isArray(raw) ? raw : (raw?.content || []));

            const waAcc = (accRes?.data || []).find(a => a.platform === 'WHATSAPP_STATUS');
            const phone = waAcc?.accountName || settRes?.data?.whatsappNumber || settRes?.data?.contactPhone || '';
            setAdminPhone(phone);
        } catch {
            notifyError('Chargement des produits impossible.', 'Partage');
        } finally {
            setLoading(false);
        }
    }, []); // eslint-disable-line

    useEffect(() => { loadAll(); }, []); // eslint-disable-line

    const categories = useMemo(
        () => ['Toutes', ...Array.from(new Set(products.map(p => p.categoryName).filter(Boolean)))],
        [products]
    );

    const filteredProducts = useMemo(() => {
        const s = search.trim().toLowerCase();
        return products.filter(p => {
            if (categoryFilter !== 'Toutes' && p.categoryName !== categoryFilter) return false;
            if (!s) return true;
            return `${p.name || ''} ${p.sku || ''} ${p.brand || ''}`.toLowerCase().includes(s);
        });
    }, [products, search, categoryFilter]);

    const selectedProducts = useMemo(
        () => products.filter(p => selectedIds.includes(p.id)),
        [products, selectedIds]
    );

    // Collecte toutes les URLs d'images des produits sélectionnés (jusqu'à 8 photos)
    const selectedImageUrls = useMemo(() => {
        const urls = [];
        selectedProducts.forEach(p => {
            (p.images || []).forEach((img, idx) => {
                if (img?.url && urls.length < 8) {
                    urls.push({
                        raw: img.url,
                        full: toJpegShareUrl(img.url),
                        name: `${(p.slug || p.name || `produit-${p.id}`).replace(/[^a-zA-Z0-9_-]/g, '_')}-${idx + 1}`,
                        productName: p.name,
                    });
                }
            });
        });
        return urls;
    }, [selectedProducts]);

    // Pré-charge les photos en File[] dès que la sélection change
    useEffect(() => {
        let cancelled = false;
        if (selectedImageUrls.length === 0) {
            setPreparedFiles([]);
            return;
        }
        setPreparingPhotos(true);
        Promise.all(
            selectedImageUrls.map(item =>
                fetchImageAsJpegFile(item.raw, item.name).catch(() => null)
            )
        ).then(results => {
            if (cancelled) return;
            setPreparedFiles(results.filter(Boolean));
            setPreparingPhotos(false);
        });
        return () => { cancelled = true; };
    }, [selectedImageUrls]);

    const generatedText = useMemo(
        () => buildShareMessage({
            intro, hashtags, callToAction, promoPrice, customLink,
            includeSpecs, includeDesc, includeStock, includeLink,
        }, selectedProducts),
        [intro, hashtags, callToAction, promoPrice, customLink, includeSpecs, includeDesc, includeStock, includeLink, selectedProducts]
    );

    const toggleProduct = (id) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const selectAllFiltered = () => {
        const ids = filteredProducts.map(p => p.id);
        const allIn = ids.every(id => selectedIds.includes(id));
        setSelectedIds(allIn ? selectedIds.filter(id => !ids.includes(id)) : Array.from(new Set([...selectedIds, ...ids])));
    };

    const getAdminDigits = () => (adminPhone || '').replace(/[^0-9]/g, '');

    const copyText = async () => {
        try {
            await navigator.clipboard.writeText(generatedText);
            notifyAction('update', 'Texte', 'Texte et caractéristiques copiés !');
        } catch {
            notifyError('Copie automatique bloquée par le navigateur.', 'Copie');
        }
    };

    const downloadPhotos = () => {
        if (!preparedFiles.length && !selectedImageUrls.length) {
            notifyError('Aucune photo disponible pour ces produits.', 'Photos');
            return;
        }
        if (preparedFiles.length) {
            preparedFiles.forEach((file, idx) => {
                setTimeout(() => {
                    const url = URL.createObjectURL(file);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = file.name;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    setTimeout(() => URL.revokeObjectURL(url), 4000);
                }, idx * 180);
            });
            notifyAction('update', 'Photos', `${preparedFiles.length} photo(s) téléchargée(s)`);
        } else {
            selectedImageUrls.forEach((img, idx) => {
                setTimeout(() => window.open(img.full, '_blank', 'noopener'), idx * 200);
            });
        }
    };

    /** Partage natif mobile (photos + texte avec caractéristiques) */
    const shareNativeWithPhotos = async () => {
        try { await navigator.clipboard.writeText(generatedText); } catch { /* ignore */ }

        if (!canNativeShare) {
            openPlatformUrl('WHATSAPP');
            return;
        }

        const primary = selectedProducts[0];
        const filesToShare = preparedFiles.slice(0, 6);
        const canShareFiles = filesToShare.length > 0 && navigator.canShare && navigator.canShare({ files: filesToShare });

        try {
            if (canShareFiles) {
                // Important : sur Android / WhatsApp Status, envoyer files + text (sans champ url séparé) garantit que la photo part bien
                await navigator.share({
                    title: primary?.name || 'DAKORA BUSINESS',
                    text: generatedText,
                    files: filesToShare,
                });
            } else {
                await navigator.share({
                    title: primary?.name || 'DAKORA BUSINESS',
                    text: generatedText,
                });
            }
            notifyAction('update', 'Partage', 'Partage lancé avec succès !');
        } catch (err) {
            if (err?.name === 'AbortError') return;
            openPlatformUrl('WHATSAPP');
        }
    };

    const openPlatformUrl = async (platform) => {
        try { await navigator.clipboard.writeText(generatedText); } catch { /* ignore */ }

        if (isMobileDevice && canNativeShare && platform === 'WHATSAPP') {
            await shareNativeWithPhotos();
            return;
        }

        if (platform === 'WHATSAPP') {
            const digits = getAdminDigits();
            const waUrl = digits.length >= 6
                ? `https://wa.me/${digits}?text=${encodeURIComponent(generatedText)}`
                : `https://wa.me/?text=${encodeURIComponent(generatedText)}`;
            notifyAction('update', 'WhatsApp', 'Texte copié ! Ouverture de WhatsApp (n° admin).');
            window.open(waUrl, '_blank', 'noopener');
        } else if (platform === 'FACEBOOK') {
            notifyAction('update', 'Facebook', 'Texte copié ! Colle-le et ajoute les photos.');
            window.open('https://www.facebook.com/', '_blank', 'noopener');
        } else if (platform === 'INSTAGRAM') {
            notifyAction('update', 'Instagram', 'Texte copié ! Colle-le et ajoute les photos.');
            window.open('https://www.instagram.com/', '_blank', 'noopener');
        } else if (platform === 'TIKTOK') {
            notifyAction('update', 'TikTok', 'Texte copié ! Colle-le et ajoute les photos.');
            window.open('https://www.tiktok.com/upload', '_blank', 'noopener');
        } else if (platform === 'MESSENGER') {
            notifyAction('update', 'Messenger', 'Texte copié ! Colle-le dans Messenger.');
            window.open('https://www.messenger.com/', '_blank', 'noopener');
        }
    };

    if (loading) return (
        <div className={`h-screen flex items-center justify-center ${isDark ? 'bg-[#0b0e14]' : 'bg-white'}`}>
            <RefreshCw className="animate-spin text-indigo-500 mr-3" />
            <span className="font-bold opacity-30 italic">CHARGEMENT DES PRODUITS...</span>
        </div>
    );

    const STEPS = ['1. Produits', '2. Caractéristiques & Photos', '3. Partager'];

    return (
        <div className="space-y-8">
            {/* ── EN-TÊTE ── */}
            <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div>
                    <h2 className={`text-3xl sm:text-4xl font-black italic tracking-tighter ${isDark ? 'text-white' : 'text-[#1e293b]'}`}>
                        Partage de produits<span className="text-indigo-500">.</span>
                    </h2>
                    <p className={`text-xs font-bold mt-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                        Sélectionne tes produits, prépare leurs photos et caractéristiques, puis partage sur WhatsApp ou tes réseaux
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl text-[11px] font-black border ${isDark ? 'bg-white/5 border-white/10 text-gray-300' : 'bg-white border-gray-200 text-slate-600'}`}>
                        {isMobileDevice ? <Smartphone size={14} className="text-emerald-500" /> : <Monitor size={14} className="text-indigo-500" />}
                        {isMobileDevice ? 'Mobile (partage natif)' : `PC${getAdminDigits() ? ` · WhatsApp +${getAdminDigits()}` : ''}`}
                    </span>
                    <button onClick={loadAll}
                        className={`p-2.5 rounded-2xl border transition-all ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                        title="Rafraîchir les produits">
                        <RefreshCw size={15} className="text-indigo-500" />
                    </button>
                </div>
            </header>

            {/* ── STEPPER SIMPLE EN 3 ÉTAPES ── */}
            <div className={`p-4 rounded-3xl border ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                <div className="flex items-center justify-between gap-2">
                    {STEPS.map((label, idx) => {
                        const done = idx < step;
                        const active = idx === step;
                        const clickable = idx === 0 || (selectedIds.length > 0 && idx <= 2);
                        return (
                            <React.Fragment key={label}>
                                <button
                                    type="button"
                                    disabled={!clickable}
                                    onClick={() => clickable && setStep(idx)}
                                    className="flex flex-col items-center gap-1.5 flex-1 min-w-0 disabled:opacity-40 cursor-pointer"
                                >
                                    <span className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all ${
                                        active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 scale-105'
                                        : done ? 'bg-emerald-500 text-white'
                                        : isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-100 text-slate-400'
                                    }`}>
                                        {done ? <CheckCircle2 size={15} /> : idx + 1}
                                    </span>
                                    <span className={`text-[10px] font-black uppercase tracking-wider truncate max-w-full ${
                                        active ? 'text-indigo-500' : isDark ? 'text-gray-400' : 'text-slate-600'
                                    }`}>
                                        {label}
                                    </span>
                                </button>
                                {idx < STEPS.length - 1 && (
                                    <div className={`h-0.5 flex-1 rounded-full ${idx < step ? 'bg-emerald-500' : isDark ? 'bg-white/10' : 'bg-gray-200'}`} />
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>

            {/* ══ ÉTAPE 0 : SÉLECTION DES PRODUITS ══ */}
            {step === 0 && (
                <div className={`space-y-4 ${selectedIds.length > 0 ? 'pb-24' : ''}`}>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border flex-1 min-w-[220px] ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'}`}>
                            <Search size={15} className="text-indigo-500 shrink-0" />
                            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un produit (nom, marque, référence)..."
                                className={`bg-transparent outline-none text-xs font-bold w-full ${isDark ? 'placeholder:text-gray-500' : 'placeholder:text-slate-400'}`} />
                        </div>
                        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
                            className={`px-4 py-2.5 rounded-2xl text-xs font-bold border outline-none ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'}`}>
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <button onClick={selectAllFiltered}
                            className="px-4 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-wider bg-indigo-600/10 text-indigo-500 hover:bg-indigo-600 hover:text-white transition-all">
                            Tout ({filteredProducts.length})
                        </button>
                        <span className={`text-[10px] font-black uppercase px-3 py-2 rounded-xl border ${isDark ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' : 'bg-indigo-50 border-indigo-200 text-indigo-600'}`}>
                            {selectedIds.length} sélectionné(s)
                        </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                        {filteredProducts.map(p => {
                            const active = selectedIds.includes(p.id);
                            const rawImg = p.images?.[0]?.url || null;
                            const img = rawImg ? getFullImageUrl(rawImg) : null;
                            const photoCount = (p.images || []).length;
                            return (
                                <div key={p.id} onClick={() => toggleProduct(p.id)}
                                    className={`relative p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                                        active ? 'border-indigo-600 bg-indigo-600/10 shadow-md shadow-indigo-500/10' : isDark ? 'border-white/5 bg-[#161926] hover:border-indigo-500/40' : 'border-gray-100 bg-white hover:border-indigo-300'
                                    }`}>
                                    {active && (
                                        <span className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow">
                                            <Check size={13} />
                                        </span>
                                    )}
                                    <div className={`relative aspect-square rounded-xl overflow-hidden mb-2 flex items-center justify-center ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
                                        {img ? <img src={img} alt={p.name} className="w-full h-full object-cover" /> : <Package size={20} className="opacity-20" />}
                                        {photoCount > 0 && (
                                            <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-lg bg-black/65 text-white text-[9px] font-black flex items-center gap-1">
                                                <ImageIcon size={10} /> {photoCount}
                                            </span>
                                        )}
                                    </div>
                                    <p className={`text-[11px] font-black truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>{p.name}</p>
                                    <p className="text-[10px] text-indigo-500 font-bold">{PRICE(p)}</p>
                                    <div className="flex items-center justify-between mt-1">
                                        <span className={`text-[9px] font-bold truncate ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>{p.categoryName || '—'}</span>
                                        <span className={`text-[9px] font-black ${p.stockQty > 0 ? 'text-emerald-500' : 'text-red-400'}`}>
                                            {p.stockQty > 0 ? `×${p.stockQty}` : 'Rupture'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                        {filteredProducts.length === 0 && (
                            <p className={`col-span-full text-center text-xs font-bold py-8 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>Aucun produit pour ce filtre.</p>
                        )}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        <p className={`text-xs font-bold ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                            {selectedIds.length === 0 ? 'Sélectionne au moins un produit à partager.' : `${selectedIds.length} produit(s) sélectionné(s) · ${selectedImageUrls.length} photo(s)`}
                        </p>
                        <button
                            onClick={() => setStep(1)}
                            disabled={selectedIds.length === 0}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-30 shadow-lg shadow-indigo-500/20 transition-all">
                            Continuer <ArrowRight size={14} />
                        </button>
                    </div>

                    {/* Barre flottante visible dès le 1er produit sélectionné (sans avoir à scroller en bas) */}
                    {selectedIds.length > 0 && (
                        <div className="fixed bottom-4 left-3 right-3 sm:left-auto sm:right-6 sm:w-auto z-40">
                            <div className={`flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3 px-4 py-3 rounded-3xl border backdrop-blur-xl shadow-2xl ${
                                isDark ? 'bg-[#14172b]/95 border-indigo-500/30 shadow-black/60' : 'bg-white/95 border-indigo-200 shadow-indigo-900/20'
                            }`}>
                                <div className="text-left pr-2">
                                    <p className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                        {selectedIds.length} produit{selectedIds.length > 1 ? 's' : ''}
                                    </p>
                                    <p className={`text-[10px] font-bold ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                                        {preparingPhotos
                                            ? 'Préparation photos...'
                                            : `${preparedFiles.length} photo${preparedFiles.length > 1 ? 's' : ''} prête${preparedFiles.length > 1 ? 's' : ''}`}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className={`px-3.5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-wider border transition-all ${
                                        isDark ? 'border-white/15 text-gray-200 hover:bg-white/10' : 'border-gray-200 text-slate-700 hover:bg-gray-100'
                                    }`}
                                >
                                    Modifier texte
                                </button>

                                {canNativeShare && (
                                    <button
                                        type="button"
                                        disabled={preparingPhotos}
                                        onClick={shareNativeWithPhotos}
                                        className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-emerald-500/30 hover:opacity-95 disabled:opacity-50 transition-all active:scale-95"
                                    >
                                        {preparingPhotos ? <RefreshCw size={14} className="animate-spin" /> : <Share2 size={14} />}
                                        Partager ({preparedFiles.length})
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setStep(2)}
                                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-indigo-600 text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all active:scale-95"
                                >
                                    Partager <ArrowRight size={14} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ══ ÉTAPE 1 : CARACTÉRISTIQUES & PHOTOS ══ */}
            {step === 1 && (
                <div className="space-y-6">
                    {/* Photos prêtes à partager */}
                    <div className={`p-5 rounded-3xl border space-y-3 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className={`text-sm font-black flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                <ImageIcon size={16} className="text-indigo-500" />
                                Photos qui seront partagées ({preparedFiles.length}/{selectedImageUrls.length})
                            </h3>
                            <div className="flex items-center gap-2">
                                {preparingPhotos && (
                                    <span className="text-[10px] font-black text-amber-500 flex items-center gap-1">
                                        <RefreshCw size={11} className="animate-spin" /> Préparation des photos...
                                    </span>
                                )}
                                {!preparingPhotos && preparedFiles.length > 0 && (
                                    <span className="text-[10px] font-black text-emerald-500 flex items-center gap-1">
                                        <CheckCircle2 size={12} /> Prêtes pour le partage
                                    </span>
                                )}
                                <button type="button" onClick={downloadPhotos}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase bg-indigo-600/10 text-indigo-500 hover:bg-indigo-600 hover:text-white transition-all">
                                    <Download size={12} /> Télécharger
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            {selectedImageUrls.map((img, i) => (
                                <div key={i} className="w-20 h-20 rounded-2xl overflow-hidden border border-white/10 bg-black/10 relative">
                                    <img src={img.full} alt={img.productName} className="w-full h-full object-cover" />
                                </div>
                            ))}
                            {selectedImageUrls.length === 0 && (
                                <p className="text-xs font-bold opacity-50">Ces produits n'ont pas de photo enregistrée.</p>
                            )}
                        </div>
                    </div>

                    {/* Caractéristiques & message */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <Field label="Accroche / Titre" isDark={isDark} icon={<Megaphone size={12} />}>
                                <input value={intro} onChange={(e) => setIntro(e.target.value)}
                                    className={`w-full p-3.5 rounded-2xl text-xs font-bold outline-none border ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                            </Field>

                            <div className={`p-4 rounded-2xl border space-y-2.5 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-200'}`}>
                                <p className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                                    <Sparkles size={12} className="text-indigo-500" /> Caractéristiques incluses automatiquement
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { label: 'Description produit', val: includeDesc, set: setIncludeDesc },
                                        { label: 'Fiche technique', val: includeSpecs, set: setIncludeSpecs },
                                        { label: 'Stock disponible', val: includeStock, set: setIncludeStock },
                                        { label: 'Lien boutique', val: includeLink, set: setIncludeLink },
                                    ].map(opt => (
                                        <label key={opt.label} className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                                            <input type="checkbox" checked={opt.val} onChange={(e) => opt.set(e.target.checked)}
                                                className="accent-indigo-600 w-4 h-4 rounded" />
                                            <span>{opt.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <Field label="Prix promotionnel spécial (optionnel)" isDark={isDark} icon={<Tag size={12} />}>
                                <input value={promoPrice} onChange={(e) => setPromoPrice(e.target.value)} placeholder="ex : 89 000 F au lieu de 99 000 F"
                                    className={`w-full p-3.5 rounded-2xl text-xs font-bold outline-none border ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                            </Field>
                            <Field label="Lien personnalisé (optionnel)" isDark={isDark} icon={<Eye size={12} />}>
                                <input value={customLink} onChange={(e) => setCustomLink(e.target.value)} placeholder="Laisse vide pour le lien automatique de chaque produit"
                                    className={`w-full p-3.5 rounded-2xl text-xs font-bold outline-none border ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                            </Field>
                            <Field label="Appel à l'action" isDark={isDark} icon={<Send size={12} />}>
                                <input value={callToAction} onChange={(e) => setCallToAction(e.target.value)}
                                    className={`w-full p-3.5 rounded-2xl text-xs font-bold outline-none border ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                            </Field>
                            <Field label="Hashtags" isDark={isDark} icon={<Hash size={12} />}>
                                <input value={hashtags} onChange={(e) => setHashtags(e.target.value)}
                                    className={`w-full p-3.5 rounded-2xl text-xs font-bold outline-none border ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                            </Field>
                        </div>

                        {/* Aperçu texte complet généré */}
                        <div className={`p-5 rounded-3xl border space-y-3 h-fit ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                            <div className="flex items-center justify-between">
                                <h3 className={`text-xs font-black uppercase tracking-widest ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                                    Aperçu du message (caractéristiques)
                                </h3>
                                <button type="button" onClick={copyText}
                                    className="flex items-center gap-1 text-[10px] font-black text-indigo-500 hover:underline">
                                    <Copy size={12} /> Copier
                                </button>
                            </div>
                            <pre className={`whitespace-pre-wrap font-sans text-xs leading-relaxed p-4 rounded-2xl border max-h-[420px] overflow-y-auto ${isDark ? 'bg-black/30 border-white/5 text-gray-200' : 'bg-gray-50 border-gray-200 text-slate-700'}`}>
                                {generatedText}
                            </pre>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        <button onClick={() => setStep(0)}
                            className={`flex items-center gap-2 px-5 py-3 rounded-2xl border font-black text-xs uppercase tracking-widest transition-all ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-200 hover:bg-gray-50'}`}>
                            <ArrowLeft size={14} /> Retour aux produits
                        </button>
                        <button onClick={() => setStep(2)}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all">
                            Aller au partage <ArrowRight size={14} />
                        </button>
                    </div>
                </div>
            )}

            {/* ══ ÉTAPE 2 : PARTAGER (MOBILE & PC) ══ */}
            {step === 2 && (
                <div className="space-y-6">
                    {/* Récapitulatif rapide */}
                    <div className={`p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-black uppercase tracking-widest text-indigo-500">
                                Prêt à partager : {selectedProducts.length} produit(s) · {preparedFiles.length} photo(s)
                            </p>
                            <button type="button" onClick={copyText}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase bg-indigo-600/10 text-indigo-500 hover:bg-indigo-600 hover:text-white transition-all">
                                <Copy size={12} /> Copier texte + caractéristiques
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            {selectedImageUrls.map((img, i) => (
                                <div key={i} className="w-16 h-16 rounded-xl overflow-hidden border border-white/10">
                                    <img src={img.full} alt={img.productName} className="w-full h-full object-cover" />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bouton principal Mobile (Web Share API avec photos) */}
                    {canNativeShare && (
                        <button
                            type="button"
                            disabled={preparingPhotos}
                            onClick={shareNativeWithPhotos}
                            className="w-full flex flex-col sm:flex-row items-center justify-center gap-3 px-6 py-5 rounded-3xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black text-sm uppercase tracking-wider hover:opacity-95 disabled:opacity-50 shadow-xl shadow-emerald-500/30 transition-all active:scale-[0.99]"
                        >
                            {preparingPhotos ? <RefreshCw size={20} className="animate-spin" /> : <Share2 size={20} />}
                            <span>
                                {preparingPhotos
                                    ? 'Préparation des photos en cours...'
                                    : `Partager sur Statut WhatsApp / Réseaux (${preparedFiles.length} photo${preparedFiles.length > 1 ? 's' : ''} + texte)`}
                            </span>
                        </button>
                    )}

                    {/* Raccourcis directs (PC & Mobile) */}
                    <div className={`p-5 rounded-3xl border space-y-4 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                Partage direct par réseau {getAdminDigits() ? `(WhatsApp Admin : +${getAdminDigits()})` : ''}
                            </p>
                            <button type="button" onClick={downloadPhotos}
                                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase bg-indigo-600 text-white hover:bg-indigo-700 transition-all">
                                <Download size={13} /> Télécharger les {preparedFiles.length || selectedImageUrls.length} photo(s)
                            </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                            {[
                                { id: 'WHATSAPP', label: 'WhatsApp / Statut', icon: <WhatsAppIcon /> },
                                { id: 'FACEBOOK', label: 'Facebook', icon: <FacebookIcon /> },
                                { id: 'INSTAGRAM', label: 'Instagram', icon: <InstagramIcon /> },
                                { id: 'TIKTOK', label: 'TikTok', icon: <TikTokIcon /> },
                                { id: 'MESSENGER', label: 'Messenger', icon: <MessengerIcon /> },
                            ].map(net => (
                                <button key={net.id} type="button" onClick={() => openPlatformUrl(net.id)}
                                    className={`flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-2xl border font-black text-xs transition-all hover:scale-[1.02] active:scale-95 ${
                                        isDark ? 'bg-white/5 border-white/10 text-white hover:border-indigo-500/50' : 'bg-gray-50 border-gray-200 text-slate-800 hover:border-indigo-300'
                                    }`}>
                                    {net.icon}
                                    <span>{net.label}</span>
                                </button>
                            ))}
                        </div>

                        <p className={`text-[11px] font-bold ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                            {isMobileDevice
                                ? 'Astuce Mobile : clique sur le gros bouton vert ci-dessus pour ouvrir le menu du téléphone avec les photos déjà jointes, puis choisis Statut WhatsApp et colle le texte copié si besoin.'
                                : 'Astuce PC : le texte complet avec caractéristiques est copié automatiquement. Télécharge les photos ci-dessus puis glisse-les sur WhatsApp Web ou ton réseau.'}
                        </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        <button onClick={() => setStep(1)}
                            className={`flex items-center gap-2 px-5 py-3 rounded-2xl border font-black text-xs uppercase tracking-widest transition-all ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-200 hover:bg-gray-50'}`}>
                            <ArrowLeft size={14} /> Modifier texte / caractéristiques
                        </button>
                        <button onClick={() => { setSelectedIds([]); setStep(0); }}
                            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600/10 text-indigo-500 border border-indigo-500/30 font-black text-xs uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">
                            <RefreshCw size={14} /> Nouveau partage
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const Field = ({ label, icon, isDark, children }) => (
    <label className="block">
        <span className={`text-[10px] font-black uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
            {icon} {label}
        </span>
        {children}
    </label>
);

export default AutoPublish;
