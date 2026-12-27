import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import AdminService from '../../services/admin.service';
import { getFullImageUrl } from '../../utils/imageUtils';
import {
    RefreshCw, Search, ChevronRight, Send, Eye, X, ExternalLink,
    RotateCw, CheckCircle2, AlertTriangle, Info, Package, Hash, Megaphone,
    ArrowLeft, ArrowRight, Save, Share2, Smartphone, Monitor
} from 'lucide-react';

/* ── Icônes de marque ───────────────────────────────────────────── */
const FacebookIcon = () => (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="#1877F2"><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z"/></svg>
);
const InstagramIcon = () => (
    <svg viewBox="0 0 24 24" width="22" height="22"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75"/><stop offset="0.5" stopColor="#D62976"/><stop offset="1" stopColor="#4F5BD5"/></linearGradient></defs>
    <path fill="url(#ig)" d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.96.24 2.42.4.6.24 1.04.51 1.5.97.46.46.73.9.97 1.5.17.46.35 1.25.4 2.42.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.24 1.96-.4 2.42-.24.6-.51 1.04-.97 1.5-.46.46-.9.73-1.5.97-.46.17-1.25.35-2.42.4-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.96-.24-2.42-.4a4.1 4.1 0 0 1-1.5-.97 4.1 4.1 0 0 1-.97-1.5c-.17-.46-.35-1.25-.4-2.42C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.24-1.96.4-2.42.24-.6.51-1.04.97-1.5.46-.46.9-.73 1.5-.97.46-.17 1.25-.35 2.42-.4C8.42 2.17 8.8 2.16 12 2.16Zm0 3.68a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32Zm0 10.16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-10.4a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z"/></svg>
);
const TikTokIcon = () => (
    <svg viewBox="0 0 24 24" width="22" height="22"><path fill="#25F4EE" d="M9.6 14.4a4.8 4.8 0 1 0 4.8 4.8V4.2c.4 2.8 2.6 5 5.4 5.4v-3.6A7.2 7.2 0 0 1 13.5 0h-3.3v9.6c-.6-.4-1.4-.6-2.1-.6"/><path fill="#FE2C55" d="M9.6 19.2a4.8 4.8 0 1 1 4.8-4.8"/><path fill="#fff" d="M9.6 14.4a4.8 4.8 0 1 1 4.8 4.8v-3a1.8 1.8 0 0 0-4.8 1.2"/></svg>
);
const WhatsAppIcon = () => (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="#25D366"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.13-.42-2.15-1.33-.8-.71-1.33-1.59-1.48-1.89-.15-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.06 2.89 1.21 3.09.15.2 2.09 3.2 5.07 4.37 2.98 1.16 2.98.77 3.52.72.54-.05 1.74-.71 1.99-1.4.25-.68.25-1.26.17-1.38-.07-.12-.27-.2-.57-.35ZM12 22a10 10 0 0 1-5.1-1.4L2 22l1.42-4.86A10 10 0 1 1 12 22Z"/></svg>
);
const MessengerIcon = () => (
    <svg viewBox="0 0 24 24" width="22" height="22"><defs><linearGradient id="msg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#00B2FF"/><stop offset="1" stopColor="#006AFF"/></linearGradient></defs>
    <path fill="url(#msg)" d="M12 2C6.3 2 2 6.2 2 11.7c0 2.9 1.2 5.4 3.2 7.2.2.2.3.4.3.7l.1 2.3c0 .4.4.7.8.5l2.5-1.1c.2-.1.5-.1.7 0 1 .3 2.1.4 3.2.4 5.7 0 10-4.2 10-9.7C22 6.2 17.7 2 12 2Zm6 7.6-2.9 4.6c-.5.7-1.4.9-2.1.4l-2.3-1.7c-.2-.2-.5-.2-.7 0l-3.1 2.4c-.4.3-.9-.2-.6-.6l2.9-4.6c.5-.7 1.4-.9 2.1-.4l2.3 1.7c.2.2.5.2.7 0l3.1-2.4c.4-.3.9.2.6.6Z"/></svg>
);

const PLATFORM_ICONS = {
    FACEBOOK: <FacebookIcon />,
    INSTAGRAM: <InstagramIcon />,
    TIKTOK: <TikTokIcon />,
    WHATSAPP_STATUS: <WhatsAppIcon />,
    MESSENGER: <MessengerIcon />,
};

const PRICE = (p) => {
    const v = p.discountPrice != null ? p.discountPrice : p.basePrice;
    return v != null ? `${Number(v).toLocaleString('fr-FR')} F` : 'prix sur demande';
};

const composeText = ({ description, hashtags, callToAction, promoPrice, productLink }, products, platform, override) => {
    if (override && override.trim()) return override;
    let txt = (description || '').trim();
    const priceLabel = promoPrice && promoPrice.trim() ? promoPrice : null;
    const lines = products.map(p => {
        const price = priceLabel
            || `${Number(p.discountPrice != null ? p.discountPrice : p.basePrice || 0).toLocaleString('fr-FR')} F`;
        return `• ${p.name} — ${price}${platform === 'FACEBOOK' ? ` (réf. ${p.sku || p.id})` : ''}`;
    });
    txt += lines.length ? `\n\n${lines.join('\n')}` : '';
    if (priceLabel) txt += `\nOffre spéciale : ${priceLabel}`;
    if (productLink && productLink.trim()) txt += `\nLien : ${productLink.trim()}`;
    if (callToAction) txt += `\n\n${callToAction}`;
    if (hashtags) txt += `\n\n${hashtags}`;
    if (platform === 'INSTAGRAM' && txt.length > 2000) return txt.slice(0, 1997) + '...';
    if (platform === 'FACEBOOK' && txt.length > 4000) return txt.slice(0, 3997) + '...';
    return txt;
};

/* ── Stepper indicator ─────────────────────────────────────────── */
const STEPS = [
    { label: 'Réseaux' },
    { label: 'Produits' },
    { label: 'Commentaire' },
    { label: 'Publier' },
];

const StepIndicator = ({ step, isDark }) => (
    <div className="flex items-center gap-0 mb-8">
        {STEPS.map((s, i) => (
            <React.Fragment key={i}>
                <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all ${
                        i < step ? 'bg-emerald-500 border-emerald-500 text-white'
                        : i === step ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                        : isDark ? 'bg-white/5 border-white/10 text-gray-500' : 'bg-gray-100 border-gray-200 text-slate-400'
                    }`}>
                        {i < step ? <CheckCircle2 size={14} /> : i + 1}
                    </div>
                    <span className={`text-[9px] font-black uppercase tracking-wider mt-1 ${
                        i === step ? 'text-indigo-500' : isDark ? 'text-gray-600' : 'text-slate-400'
                    }`}>{s.label}</span>
                </div>
                {i < STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mb-5 mx-1 transition-all ${
                        i < step ? 'bg-emerald-500' : isDark ? 'bg-white/10' : 'bg-gray-200'
                    }`} />
                )}
            </React.Fragment>
        ))}
    </div>
);

/* ── Composant principal ────────────────────────────────────────── */
const AutoPublish = () => {
    const { theme } = useTheme();
    const { notifyAction, notifyError } = useToast();
    const isDark = theme === 'dark';

    // Données
    const [accounts, setAccounts] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [history, setHistory] = useState([]);
    const [histFilters, setHistFilters] = useState({ platform: '', status: '', from: '', to: '' });

    // Étape courante du stepper (0-3)
    const [step, setStep] = useState(0);

    // Étape 0 : réseaux sélectionnés
    const [selectedPlatforms, setSelectedPlatforms] = useState([]);
    // Configuration simple ouverte pour quelle plateforme + valeurs saisies
    const [openGuideFor, setOpenGuideFor] = useState(null);
    const [configInputs, setConfigInputs] = useState({});
    const [savingConfig, setSavingConfig] = useState(null);

    // Étape 1 : produits
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('Toutes');

    // Étape 2 : commentaire / rédaction
    const [description, setDescription] = useState('Découvrez nos nouveaux produits chez DAKORA BUSINESS ! Des produits de qualité à des prix intéressants. Commandez dès maintenant et profitez de nos offres.');
    const [hashtags, setHashtags] = useState('#DakoraBusiness #NouveauxProduits #BonneAffaire');
    const [callToAction, setCallToAction] = useState('Commandez dès maintenant sur notre boutique en ligne.');
    const [promoPrice, setPromoPrice] = useState('');
    const [productLink, setProductLink] = useState('');
    const [overrides, setOverrides] = useState({});
    const [previewOpen, setPreviewOpen] = useState(false);

    // Numéro WhatsApp de l'admin (issu des paramètres généraux du site)
    const [adminPhone, setAdminPhone] = useState('');

    // Étape 3 : résultat
    const [publishing, setPublishing] = useState(false);
    const [lastResult, setLastResult] = useState(null);

    const isMobileDevice = useMemo(() => {
        if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
        return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
            || (navigator.maxTouchPoints > 1 && window.innerWidth < 1024);
    }, []);
    const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const [accRes, prodRes, settRes] = await Promise.all([
                AdminService.getSocialAccounts(),
                AdminService.getAdminProducts(),
                AdminService.getPublicSettings().catch(() => null),
            ]);
            const fallbackAdminPhone = settRes?.data?.whatsappNumber || settRes?.data?.contactPhone || '';
            if (fallbackAdminPhone) setAdminPhone(fallbackAdminPhone);

            if (accRes?.status === 'success') {
                const list = accRes.data || [];
                setAccounts(list);
                setConfigInputs(prev => {
                    const next = { ...prev };
                    list.forEach(a => {
                        if (a.accountName && !next[a.platform]) next[a.platform] = a.accountName;
                    });
                    if (!next.WHATSAPP_STATUS && fallbackAdminPhone) {
                        next.WHATSAPP_STATUS = fallbackAdminPhone;
                    }
                    return next;
                });
            }
            const raw = prodRes?.data;
            setProducts(Array.isArray(raw) ? raw : (raw?.content || []));
        } catch (e) {
            notifyError('Chargement du module de publication impossible.', 'Erreur');
        } finally {
            setLoading(false);
        }
    }, []);

    const loadHistory = useCallback(async () => {
        try {
            const params = {};
            if (histFilters.platform) params.platform = histFilters.platform;
            if (histFilters.status) params.status = histFilters.status;
            if (histFilters.from) params.from = histFilters.from;
            if (histFilters.to) params.to = histFilters.to;
            const res = await AdminService.getSocialHistory(params);
            if (res?.status === 'success') setHistory(res.data || []);
        } catch (e) {
            console.warn('Historique social indisponible (backend à réveiller).');
        }
    }, [histFilters]);

    useEffect(() => { loadAll(); loadHistory(); }, []); // eslint-disable-line

    const categories = useMemo(
        () => ['Toutes', ...Array.from(new Set(products.map(p => p.categoryName).filter(Boolean)))],
        [products]
    );

    const filteredProducts = useMemo(() => {
        const s = (search || '').trim().toLowerCase();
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

    const togglePlatform = (name) => {
        setSelectedPlatforms(prev => prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]);
        setOpenGuideFor(null);
    };

    const toggleProduct = (id) =>
        setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

    const selectAllFiltered = () => {
        const ids = filteredProducts.map(p => p.id);
        const allIn = ids.every(id => selectedIds.includes(id));
        setSelectedIds(allIn ? selectedIds.filter(id => !ids.includes(id)) : Array.from(new Set([...selectedIds, ...ids])));
    };

    const connect = async (platform) => {
        try {
            const res = await AdminService.getSocialAuthorizeUrl(platform);
            if (res?.data?.url) window.open(res.data.url, '_blank', 'noopener');
        } catch (e) {
            notifyError(e.response?.data?.message || 'Connexion impossible : configuration applicative manquante.', 'Connexion');
        }
    };

    const testPlatform = async (platform) => {
        try {
            const res = await AdminService.testSocialConnection(platform);
            const data = res?.data || {};
            if (data.ok) notifyAction('update', data.platform, data.message || 'Connexion valide');
            else notifyError(data.message || 'Connexion non validée.', 'Test');
            loadAll();
        } catch (e) {
            notifyError(e.response?.data?.message || 'Test impossible : configuration manquante.', 'Test');
        }
    };

    const disconnectPlatform = async (platform) => {
        if (!window.confirm(`Déconnecter le compte ${platform} ?`)) return;
        try {
            await AdminService.disconnectSocial(platform);
            notifyAction('delete', platform, 'Compte déconnecté');
            loadAll();
        } catch (e) {
            notifyError(e.response?.data?.message || 'Déconnexion impossible.', 'Déconnexion');
        }
    };

    const saveSimpleConfig = async (platform) => {
        const value = (configInputs[platform] || '').trim();
        if (!value) {
            notifyError(
                platform === 'WHATSAPP_STATUS'
                    ? 'Saisis le numéro WhatsApp associé au compte.'
                    : 'Saisis ton numéro, email ou nom d’utilisateur.',
                'Configuration'
            );
            return;
        }
        setSavingConfig(platform);
        try {
            const res = await AdminService.configureSocialAccount(platform, value);
            if (res?.status === 'success') {
                notifyAction('update', platform, res.data?.statusMessage || 'Compte configuré');
                setOpenGuideFor(null);
                await loadAll();
            }
        } catch (e) {
            notifyError(e.response?.data?.message || 'Impossible d’enregistrer la configuration.', 'Configuration');
        } finally {
            setSavingConfig(null);
        }
    };

    const getAdminWhatsappDigits = () => {
        const waAcc = accounts.find(a => a.platform === 'WHATSAPP_STATUS');
        const raw = waAcc?.accountName || configInputs.WHATSAPP_STATUS || adminPhone || '';
        return raw.replace(/[^0-9]/g, '');
    };

    const buildShareFiles = async () => {
        const files = [];
        for (const p of selectedProducts.slice(0, 4)) {
            const rawImg = p.images?.[0]?.url;
            if (!rawImg) continue;
            try {
                const url = getFullImageUrl(rawImg);
                const resp = await fetch(url, { mode: 'cors' });
                if (!resp.ok) continue;
                const blob = await resp.blob();
                const ext = (blob.type && blob.type.split('/')[1]) || 'jpg';
                const safeName = (p.slug || p.name || `produit-${p.id}`).replace(/[^a-zA-Z0-9_-]/g, '_');
                files.push(new File([blob], `${safeName}.${ext}`, { type: blob.type || 'image/jpeg' }));
            } catch {
                // CORS ou image indisponible : on continue sans bloquer le partage texte
            }
        }
        return files;
    };

    const openPcOrWebFallback = (platform, txt) => {
        if (platform === 'WHATSAPP_STATUS') {
            const digits = getAdminWhatsappDigits();
            const waUrl = digits.length >= 6
                ? `https://wa.me/${digits}?text=${encodeURIComponent(txt)}`
                : `https://wa.me/?text=${encodeURIComponent(txt)}`;
            notifyAction('update', 'WhatsApp (PC)', 'Texte copié ! Ouverture de WhatsApp avec le numéro admin.');
            window.open(waUrl, '_blank', 'noopener');
            return;
        }
        notifyAction('update', platform, 'Texte copié dans le presse-papier');
        if (platform === 'TIKTOK') {
            window.open('https://www.tiktok.com/upload', '_blank', 'noopener');
        } else if (platform === 'MESSENGER') {
            window.open('https://www.messenger.com/', '_blank', 'noopener');
        } else if (platform === 'INSTAGRAM') {
            window.open('https://www.instagram.com/', '_blank', 'noopener');
        } else if (platform === 'FACEBOOK') {
            window.open('https://www.facebook.com/', '_blank', 'noopener');
        }
    };

    const shareViaNativeMenu = async (platform = 'WHATSAPP_STATUS') => {
        const txt = composeText({ description, hashtags, callToAction, promoPrice, productLink }, selectedProducts, platform === 'WHATSAPP_STATUS' ? 'FACEBOOK' : platform, overrides[platform]);
        try { await navigator.clipboard.writeText(txt); } catch { /* clipboard indisponible */ }

        if (!canNativeShare) {
            openPcOrWebFallback(platform, txt);
            return;
        }

        const primary = selectedProducts[0];
        const shareUrl = (productLink && productLink.trim())
            || (primary?.slug ? `${window.location.origin}/product/${primary.slug}` : window.location.origin);

        try {
            const files = await buildShareFiles();
            const shareData = {
                title: primary?.name || 'DAKORA BUSINESS',
                text: txt,
                url: shareUrl,
            };
            if (files.length && navigator.canShare && navigator.canShare({ files })) {
                shareData.files = files;
            }
            notifyAction('update', 'Partage mobile', 'Texte copié ! Choisis Statut WhatsApp ou un réseau dans le menu.');
            await navigator.share(shareData);
        } catch (err) {
            if (err?.name === 'AbortError') return;
            openPcOrWebFallback(platform, txt);
        }
    };

    const copyAssisted = async (platform) => {
        const txt = composeText({ description, hashtags, callToAction, promoPrice, productLink }, selectedProducts, platform === 'WHATSAPP_STATUS' ? 'FACEBOOK' : platform, overrides[platform]);
        try { await navigator.clipboard.writeText(txt); } catch { /* clipboard indisponible */ }

        if (isMobileDevice && canNativeShare) {
            await shareViaNativeMenu(platform);
            return;
        }
        openPcOrWebFallback(platform, txt);
    };

    const publishNow = async () => {
        setPublishing(true);
        try {
            const res = await AdminService.publishSocial({
                productIds: selectedIds,
                platforms: selectedPlatforms,
                description, hashtags, callToAction,
                promoPrice: promoPrice || null,
                productLink: productLink || null,
                platformOverrides: overrides,
            });
            if (res?.status === 'success') {
                setLastResult(res.data);
                const results = res.data?.results || [];
                const ok = results.filter(r => r.status === 'PUBLISHED');
                const ko = results.filter(r => r.status === 'FAILED');
                const assisted = results.filter(r => r.status === 'NOT_SUPPORTED');
                if (ok.length) notifyAction('update', `${ok.length} publication(s)`, 'Réussies');
                if (ko.length) notifyError(`${ko.length} publication(s) en échec : ${ko.map(r => r.platform).join(', ')}`, 'Publication');
                if (assisted.length) {
                    const first = assisted[0].platform;
                    await copyAssisted(first);
                }
                loadHistory();
            }
        } catch (e) {
            notifyError(e.response?.data?.message || 'Publication impossible.', 'Erreur');
        } finally {
            setPublishing(false);
        }
    };

    const retryPost = async (id) => {
        try {
            const res = await AdminService.retrySocialPost(id);
            if (res?.status === 'success') { setLastResult(res.data); loadHistory(); }
        } catch (e) {
            notifyError(e.response?.data?.message || 'Relance impossible.', 'Relance');
        }
    };

    // Vérifie si toutes les plateformes sélectionnées sont configurées (compte lié ou identifiant/numéro saisi)
    const allConfigured = selectedPlatforms.length > 0 && selectedPlatforms.every(pl => {
        const acc = accounts.find(a => a.platform === pl);
        return Boolean(acc && acc.connected);
    });

    // Réinitialise le stepper et revient à l'étape 0 (retour à la liste des réseaux)
    const resetFlow = () => {
        setStep(0);
        setSelectedPlatforms([]);
        setSelectedIds([]);
        setOpenGuideFor(null);
        setLastResult(null);
    };

    if (loading) return (
        <div className={`h-screen flex items-center justify-center ${isDark ? 'bg-[#0b0e14]' : 'bg-white'}`}>
            <RefreshCw className="animate-spin text-indigo-500 mr-3" />
            <span className="font-bold opacity-30 italic">CHARGEMENT DU CENTRE DE PUBLICATION...</span>
        </div>
    );

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* En-tête */}
            <header className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                <div>
                    <h2 className={`text-3xl sm:text-4xl font-black italic tracking-tighter ${isDark ? 'text-white' : 'text-[#1e293b]'}`}>
                        Publication automatique<span className="text-indigo-500">.</span>
                    </h2>
                    <p className={`text-xs font-bold mt-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                        Choisis un réseau · sélectionne tes produits · rédige · publie
                    </p>
                </div>
                <button onClick={() => { loadAll(); loadHistory(); }}
                    className={`p-2.5 rounded-2xl border transition-all self-start ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                    title="Rafraîchir">
                    <RefreshCw size={15} className="text-indigo-500" />
                </button>
            </header>

            {/* Stepper indicator */}
            <StepIndicator step={step} isDark={isDark} />

            {/* ══ ÉTAPE 0 : LISTE DES RÉSEAUX SOCIAUX ══ */}
            {step === 0 && (
                <div className="space-y-4" style={{ animation: 'fav-pop 0.3s ease-out both' }}>
                    <SectionTitle isDark={isDark}>Choisis un ou plusieurs réseaux de publication</SectionTitle>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                        {accounts.map(a => {
                            const active = selectedPlatforms.includes(a.platform);
                            const connectable = ['FACEBOOK', 'INSTAGRAM'].includes(a.platform);
                            const isConfigured = Boolean(a.connected);
                            const guideOpen = openGuideFor === a.platform;
                            const isWhatsApp = a.platform === 'WHATSAPP_STATUS';

                            return (
                                <div key={a.platform} className="flex flex-col gap-2">
                                    {/* Carte réseau */}
                                    <div
                                        onClick={() => togglePlatform(a.platform)}
                                        className={`p-5 rounded-3xl border-2 cursor-pointer transition-all ${
                                            active
                                                ? 'border-indigo-600 bg-indigo-600/10 shadow-lg shadow-indigo-500/20'
                                                : isDark ? 'border-white/5 bg-[#161926] hover:border-indigo-500/40' : 'border-gray-100 bg-white hover:border-indigo-300'
                                        }`}>
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                {PLATFORM_ICONS[a.platform]}
                                                <p className={`text-sm font-black truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>{a.label}</p>
                                            </div>
                                            {active && <CheckCircle2 size={16} className="text-indigo-500 shrink-0" />}
                                        </div>

                                        <div className="space-y-1.5 mb-3">
                                            <Badge ok={a.connected}>
                                                {a.connected ? `Lié : ${a.accountName || 'configuré'}` : 'Non configuré'}
                                            </Badge>
                                            <Badge ok={a.autoPublish}>
                                                {a.autoPublish ? 'Publication auto (API)' : isWhatsApp ? 'Statut / Partage WhatsApp' : 'Publication assistée'}
                                            </Badge>
                                        </div>

                                        <p className={`text-[10px] leading-relaxed mb-3 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                                            {isWhatsApp
                                                ? 'Configure uniquement le numéro associé à ton compte WhatsApp pour partager et mettre en statut.'
                                                : 'Configure simplement avec ton numéro, ton email ou ton nom d’utilisateur.'}
                                        </p>

                                        {a.statusMessage && (
                                            <p className="mb-2 text-[10px] font-bold text-indigo-400 leading-snug">
                                                {a.statusMessage}
                                            </p>
                                        )}

                                        {/* Boutons action */}
                                        <div className="grid grid-cols-2 gap-1.5">
                                            <button onClick={(e) => { e.stopPropagation(); setOpenGuideFor(guideOpen ? null : a.platform); }}
                                                className={`py-2 rounded-xl text-[9px] font-black uppercase tracking-wider border transition-all ${
                                                    guideOpen ? 'bg-indigo-600 text-white border-indigo-600' : 'border-indigo-500/40 text-indigo-500 hover:bg-indigo-600 hover:text-white'
                                                }`}>
                                                {guideOpen ? 'Fermer' : 'Configurer'}
                                            </button>
                                            <button onClick={(e) => { e.stopPropagation(); testPlatform(a.platform); }}
                                                className="py-2 rounded-xl text-[9px] font-black uppercase tracking-wider border border-emerald-500/40 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all">
                                                Tester
                                            </button>
                                            {connectable && a.configReady && (a.missingConfig || []).length === 0 && (
                                                <button onClick={(e) => { e.stopPropagation(); connect(a.platform); }}
                                                    className="py-2 rounded-xl text-[9px] font-black uppercase tracking-wider bg-indigo-600 text-white hover:bg-indigo-500 transition-all">
                                                    OAuth Meta
                                                </button>
                                            )}
                                            <button onClick={(e) => { e.stopPropagation(); disconnectPlatform(a.platform); }}
                                                disabled={!a.connected}
                                                className="py-2 rounded-xl text-[9px] font-black uppercase tracking-wider border border-red-500/40 text-red-500 hover:bg-red-500 hover:text-white disabled:opacity-30 transition-all">
                                                Déconnecter
                                            </button>
                                        </div>
                                    </div>

                                    {/* Panneau de configuration simple (numéro / email / nom d'utilisateur) */}
                                    {guideOpen && (
                                        <div onClick={(e) => e.stopPropagation()}
                                            className={`rounded-3xl border-2 border-dashed p-4 space-y-3 ${isDark ? 'border-indigo-500/30 bg-[#111421]' : 'border-indigo-300 bg-indigo-50/70'}`}
                                            style={{ animation: 'fav-pop 0.25s ease-out both' }}>
                                            <div className="flex items-center gap-2">
                                                {PLATFORM_ICONS[a.platform]}
                                                <span className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                                    Configurer {a.label}
                                                </span>
                                            </div>
                                            <div>
                                                <label className={`block text-[10px] font-black uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                                                    {isWhatsApp ? 'Numéro WhatsApp associé' : 'Numéro, email ou nom d’utilisateur'}
                                                </label>
                                                <input
                                                    type={isWhatsApp ? 'tel' : 'text'}
                                                    value={configInputs[a.platform] || ''}
                                                    onChange={(e) => setConfigInputs(prev => ({ ...prev, [a.platform]: e.target.value }))}
                                                    placeholder={isWhatsApp ? 'ex : +237 686 66 92 22' : 'ex : @dakorabusiness, email@..., +237...'}
                                                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold border outline-none ${
                                                        isDark ? 'bg-black/30 border-white/10 text-white placeholder:text-gray-500' : 'bg-white border-gray-200 text-slate-800'
                                                    }`}
                                                />
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    disabled={savingConfig === a.platform}
                                                    onClick={() => saveSimpleConfig(a.platform)}
                                                    className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5"
                                                >
                                                    <Save size={12} />
                                                    {savingConfig === a.platform ? 'Enregistrement...' : 'Enregistrer'}
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Si non configuré et sélectionné : invite directe */}
                                    {active && !isConfigured && !guideOpen && (
                                        <div className={`px-4 py-3 rounded-2xl border-2 border-dashed flex items-start gap-3 ${isDark ? 'border-amber-500/30 bg-amber-500/5' : 'border-amber-300 bg-amber-50'}`}>
                                            <Info size={15} className="text-amber-500 shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs font-black text-amber-500 mb-1">Identifiant requis</p>
                                                <p className={`text-[10px] font-bold leading-relaxed ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                                                    {isWhatsApp
                                                        ? 'Saisis le numéro WhatsApp associé à ton compte pour continuer.'
                                                        : 'Saisis ton numéro, email ou nom d’utilisateur pour ce réseau.'}
                                                </p>
                                                <button onClick={(e) => { e.stopPropagation(); setOpenGuideFor(a.platform); }}
                                                    className="mt-2 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider bg-amber-500 text-white hover:bg-amber-400 transition-all">
                                                    Configurer maintenant
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Bouton continuer / sortie */}
                    <div className="flex items-center justify-between pt-2">
                        <p className={`text-xs font-bold ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                            {selectedPlatforms.length === 0
                                ? 'Sélectionne au moins un réseau pour continuer.'
                                : !allConfigured
                                ? 'Un ou plusieurs réseaux sélectionnés ne sont pas encore configurés.'
                                : `${selectedPlatforms.length} réseau(x) prêt(s).`}
                        </p>
                        <button
                            onClick={() => setStep(1)}
                            disabled={selectedPlatforms.length === 0 || !allConfigured}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-30 shadow-lg shadow-indigo-500/20 transition-all">
                            Continuer <ArrowRight size={14} />
                        </button>
                    </div>
                </div>
            )}

            {/* ══ ÉTAPE 1 : SÉLECTION DES PRODUITS ══ */}
            {step === 1 && (
                <div className="space-y-4" style={{ animation: 'fav-pop 0.3s ease-out both' }}>
                    <SectionTitle isDark={isDark}>Sélectionne les produits à publier</SectionTitle>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border flex-1 min-w-[220px] ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'}`}>
                            <Search size={15} className="text-indigo-500 shrink-0" />
                            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nom, référence, marque..."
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
                            const rawImg = p.images && p.images.length ? p.images[0]?.url : null;
                            const img = rawImg ? getFullImageUrl(rawImg) : null;
                            return (
                                <div key={p.id} onClick={() => toggleProduct(p.id)}
                                    className={`p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                                        active ? 'border-indigo-600 bg-indigo-600/10' : isDark ? 'border-white/5 bg-[#161926] hover:border-indigo-500/40' : 'border-gray-100 bg-white hover:border-indigo-300'
                                    }`}>
                                    <div className={`aspect-square rounded-xl overflow-hidden mb-2 flex items-center justify-center ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
                                        {img ? <img src={img} alt={p.name} className="w-full h-full object-cover" /> : <Package size={20} className="opacity-20" />}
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
                        <button onClick={() => setStep(0)}
                            className={`flex items-center gap-2 px-5 py-3 rounded-2xl border font-black text-xs uppercase tracking-widest transition-all ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-200 hover:bg-gray-50'}`}>
                            <ArrowLeft size={14} /> Retour
                        </button>
                        <button onClick={() => setStep(2)} disabled={selectedIds.length === 0}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-30 shadow-lg shadow-indigo-500/20 transition-all">
                            Continuer <ArrowRight size={14} />
                        </button>
                    </div>
                </div>
            )}

            {/* ══ ÉTAPE 2 : COMMENTAIRE DE PUBLICATION ══ */}
            {step === 2 && (
                <div className="space-y-4" style={{ animation: 'fav-pop 0.3s ease-out both' }}>
                    <SectionTitle isDark={isDark}>Rédige le commentaire de publication</SectionTitle>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <Field label="Description" isDark={isDark} icon={<Megaphone size={12} />}>
                                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5}
                                    className={`w-full p-4 rounded-2xl text-xs font-bold outline-none border resize-none ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                            </Field>
                            <Field label="Hashtags" isDark={isDark} icon={<Hash size={12} />}>
                                <input value={hashtags} onChange={(e) => setHashtags(e.target.value)}
                                    className={`w-full p-4 rounded-2xl text-xs font-bold outline-none border ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                            </Field>
                            <Field label="Appel à l'action" isDark={isDark} icon={<Send size={12} />}>
                                <input value={callToAction} onChange={(e) => setCallToAction(e.target.value)}
                                    className={`w-full p-4 rounded-2xl text-xs font-bold outline-none border ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                            </Field>
                            <Field label="Prix promotionnel (optionnel)" isDark={isDark} icon={<Hash size={12} />}>
                                <input value={promoPrice} onChange={(e) => setPromoPrice(e.target.value)} placeholder="ex : 89 000 F au lieu de 99 000 F"
                                    className={`w-full p-4 rounded-2xl text-xs font-bold outline-none border ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                            </Field>
                            <Field label="Lien produit (optionnel)" isDark={isDark} icon={<Eye size={12} />}>
                                <input value={productLink} onChange={(e) => setProductLink(e.target.value)} placeholder="https://…"
                                    className={`w-full p-4 rounded-2xl text-xs font-bold outline-none border ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                            </Field>

                            {/* Texte personnalisé par plateforme */}
                            {selectedPlatforms.filter(pl => ['FACEBOOK', 'INSTAGRAM', 'TIKTOK'].includes(pl)).length > 0 && (
                                <div className="space-y-3">
                                    <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                                        Texte spécifique par plateforme (optionnel)
                                    </p>
                                    {selectedPlatforms.filter(pl => ['FACEBOOK', 'INSTAGRAM', 'TIKTOK'].includes(pl)).map(pl => (
                                        <Field key={pl} label={`${accounts.find(a => a.platform === pl)?.label || pl}`} isDark={isDark} icon={<Megaphone size={12} />}>
                                            <textarea rows={3} value={overrides[pl] || ''}
                                                onChange={(e) => setOverrides(o => ({ ...o, [pl]: e.target.value }))}
                                                placeholder="Vide = texte commun utilisé."
                                                className={`w-full p-4 rounded-2xl text-xs font-bold outline-none border resize-none ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                                        </Field>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Aperçu */}
                        <div className="space-y-3">
                            <SectionTitle isDark={isDark}>Aperçu</SectionTitle>
                            {selectedPlatforms.map(pl => (
                                <div key={pl} className={`p-5 rounded-3xl border ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                                    <div className="flex items-center gap-2 mb-3">
                                        {PLATFORM_ICONS[pl]}
                                        <span className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>{accounts.find(a => a.platform === pl)?.label || pl}</span>
                                        <span className="ml-auto text-[9px] font-black text-indigo-500 uppercase">
                                            {composeText({ description, hashtags, callToAction, promoPrice, productLink }, selectedProducts, pl, overrides[pl]).length} car.
                                        </span>
                                    </div>
                                    <pre className={`whitespace-pre-wrap text-[11px] font-bold leading-relaxed max-h-36 overflow-y-auto custom-scrollbar ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                                        {composeText({ description, hashtags, callToAction, promoPrice, productLink }, selectedProducts, pl, overrides[pl])}
                                    </pre>
                                </div>
                            ))}
                            <button onClick={() => setPreviewOpen(true)}
                                className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border-2 font-black text-xs uppercase tracking-widest transition-all ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-200 hover:bg-gray-50'}`}>
                                <Eye size={15} /> Aperçu plein écran
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        <button onClick={() => setStep(1)}
                            className={`flex items-center gap-2 px-5 py-3 rounded-2xl border font-black text-xs uppercase tracking-widest transition-all ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-200 hover:bg-gray-50'}`}>
                            <ArrowLeft size={14} /> Retour
                        </button>
                        <button onClick={() => setStep(3)}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all">
                            Continuer <ArrowRight size={14} />
                        </button>
                    </div>
                </div>
            )}

            {/* ══ ÉTAPE 3 : PUBLIER ══ */}
            {step === 3 && (
                <div className="space-y-6" style={{ animation: 'fav-pop 0.3s ease-out both' }}>
                    <SectionTitle isDark={isDark}>Prêt à publier</SectionTitle>

                    {/* Récapitulatif */}
                    <div className={`p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                        <div>
                            <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>Réseaux choisis</p>
                            <div className="flex flex-wrap gap-2">
                                {selectedPlatforms.map(pl => (
                                    <span key={pl} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/10 text-indigo-500 text-xs font-black border border-indigo-500/30">
                                        {PLATFORM_ICONS[pl]}
                                        {accounts.find(a => a.platform === pl)?.label || pl}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div>
                            <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>{selectedIds.length} produit(s)</p>
                            <div className="flex flex-wrap gap-2">
                                {selectedProducts.slice(0, 6).map(p => {
                                    const rawImg = p.images && p.images.length ? p.images[0]?.url : null;
                                    const img = rawImg ? getFullImageUrl(rawImg) : null;
                                    return (
                                        <div key={p.id} className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold"
                                            style={{ background: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc' }}>
                                            {img && <img src={img} alt={p.name} className="w-5 h-5 rounded-md object-cover" />}
                                            <span className="truncate max-w-[100px]">{p.name}</span>
                                        </div>
                                    );
                                })}
                                {selectedIds.length > 6 && <span className={`px-3 py-1.5 rounded-xl text-xs font-black ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>+{selectedIds.length - 6} autres</span>}
                            </div>
                        </div>
                        <div>
                            <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>Commentaire</p>
                            <p className={`text-xs font-bold line-clamp-2 ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>{description}</p>
                        </div>
                    </div>

                    {/* Bouton PUBLIER MAINTENANT */}
                    <button onClick={publishNow} disabled={publishing}
                        className="w-full flex items-center justify-center gap-3 px-6 py-5 rounded-3xl bg-indigo-600 text-white font-black text-sm uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-40 shadow-xl shadow-indigo-500/30 transition-all">
                        {publishing ? <RefreshCw size={18} className="animate-spin" /> : <Send size={18} />}
                        {publishing ? 'Publication en cours...' : 'PUBLIER MAINTENANT'}
                    </button>

                    {/* Publication assistée / partage rapide (adapté mobile & PC) */}
                    {selectedPlatforms.some(pl => !accounts.find(a => a.platform === pl)?.autoPublish) && (
                        <div className={`p-4 rounded-2xl border space-y-3 ${isDark ? 'border-amber-500/20 bg-amber-500/5' : 'border-amber-200 bg-amber-50'}`}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-black text-amber-500 flex items-center gap-1.5">
                                    {isMobileDevice ? <Smartphone size={14} /> : <Monitor size={14} />}
                                    Partage / publication rapide (texte copié automatiquement)
                                </p>
                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${isDark ? 'bg-white/5 text-gray-300' : 'bg-white text-slate-600 border border-amber-200'}`}>
                                    {isMobileDevice && canNativeShare
                                        ? 'Mode Mobile : menu de partage natif avec photo'
                                        : `Mode PC : redirection WhatsApp Admin${getAdminWhatsappDigits() ? ` (+${getAdminWhatsappDigits()})` : ''}`}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {canNativeShare && (
                                    <button type="button" onClick={() => shareViaNativeMenu(selectedPlatforms[0] || 'WHATSAPP_STATUS')}
                                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase bg-emerald-500 text-white shadow-md shadow-emerald-500/25 hover:bg-emerald-600 transition-all">
                                        <Share2 size={14} /> Partager via le menu du téléphone (Statut WhatsApp…)
                                    </button>
                                )}
                                {selectedPlatforms.filter(pl => !accounts.find(a => a.platform === pl)?.autoPublish).map(pl => {
                                    const acc = accounts.find(a => a.platform === pl);
                                    const displayNum = pl === 'WHATSAPP_STATUS' ? (acc?.accountName || adminPhone) : acc?.accountName;
                                    return (
                                        <button key={pl} onClick={() => copyAssisted(pl)}
                                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase bg-amber-500/10 text-amber-500 border border-amber-500/30 hover:bg-amber-500 hover:text-white transition-all">
                                            {PLATFORM_ICONS[pl]} {isMobileDevice && canNativeShare ? 'Partager' : 'Copier & ouvrir'} {acc?.label || pl}{displayNum ? ` (${displayNum})` : ''}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Résultat de la publication */}
                    {lastResult && (
                        <div className={`p-6 rounded-3xl border space-y-3 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                            <h3 className={`text-lg font-black italic flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                <CheckCircle2 className="text-indigo-500" size={20} /> Résultat #{lastResult.id}
                            </h3>
                            {(lastResult.results || []).map((r, i) => (
                                <div key={i} className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 rounded-2xl border ${
                                    r.status === 'PUBLISHED' ? 'border-emerald-500/30 bg-emerald-500/5'
                                    : r.status === 'FAILED' ? 'border-red-500/30 bg-red-500/5' : 'border-amber-500/30 bg-amber-500/5'}`}>
                                    <div className="flex items-center gap-2 min-w-0">
                                        {r.status === 'PUBLISHED' ? <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                                         : r.status === 'FAILED' ? <AlertTriangle size={15} className="text-red-500 shrink-0" />
                                         : <Info size={15} className="text-amber-500 shrink-0" />}
                                        <span className="text-xs font-black">{accounts.find(a => a.platform === r.platform)?.label || r.platform}</span>
                                    </div>
                                    <p className={`text-[11px] font-bold flex-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>{r.message || (r.status === 'PUBLISHED' ? 'Publication confirmée.' : '')}</p>
                                    {r.postUrl && (
                                        <a href={r.postUrl} target="_blank" rel="noopener noreferrer"
                                            className="text-[10px] font-black text-indigo-500 hover:underline flex items-center gap-1 shrink-0">
                                            Voir <ExternalLink size={11} />
                                        </a>
                                    )}
                                </div>
                            ))}
                            {/* Retour à la liste des réseaux (boucle du diagramme) */}
                            <button onClick={resetFlow}
                                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-indigo-600/10 text-indigo-500 font-black text-xs uppercase tracking-widest hover:bg-indigo-600 hover:text-white border border-indigo-500/30 transition-all mt-2">
                                <RefreshCw size={14} /> Nouvelle publication (retour aux réseaux)
                            </button>
                        </div>
                    )}

                    <div className="flex items-center justify-start pt-2">
                        <button onClick={() => setStep(2)}
                            className={`flex items-center gap-2 px-5 py-3 rounded-2xl border font-black text-xs uppercase tracking-widest transition-all ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-200 hover:bg-gray-50'}`}>
                            <ArrowLeft size={14} /> Modifier le commentaire
                        </button>
                    </div>
                </div>
            )}

            {/* ══ HISTORIQUE (toujours visible en bas) ══ */}
            <section className="space-y-3 pt-4">
                <SectionTitle isDark={isDark}>Historique des publications</SectionTitle>

                <div className="flex flex-wrap items-center gap-2">
                    <select value={histFilters.platform} onChange={(e) => setHistFilters(f => ({ ...f, platform: e.target.value }))}
                        className={`px-4 py-2 rounded-xl text-[11px] font-bold border outline-none ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'}`}>
                        <option value="">Toutes plateformes</option>
                        {accounts.map(a => <option key={a.platform} value={a.platform}>{a.label}</option>)}
                    </select>
                    <select value={histFilters.status} onChange={(e) => setHistFilters(f => ({ ...f, status: e.target.value }))}
                        className={`px-4 py-2 rounded-xl text-[11px] font-bold border outline-none ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'}`}>
                        <option value="">Tous statuts</option>
                        <option value="PUBLISHED">Publiées</option>
                        <option value="FAILED">En échec</option>
                        <option value="NOT_SUPPORTED">Assistées</option>
                    </select>
                    <input type="date" value={histFilters.from} onChange={(e) => setHistFilters(f => ({ ...f, from: e.target.value }))}
                        className={`px-3 py-2 rounded-xl text-[11px] font-bold border outline-none ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'}`} />
                    <input type="date" value={histFilters.to} onChange={(e) => setHistFilters(f => ({ ...f, to: e.target.value }))}
                        className={`px-3 py-2 rounded-xl text-[11px] font-bold border outline-none ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'}`} />
                    <button onClick={loadHistory}
                        className="px-4 py-2 rounded-xl text-[11px] font-black uppercase bg-indigo-600 text-white hover:bg-indigo-500">
                        Filtrer
                    </button>
                </div>

                <div className={`rounded-3xl border overflow-hidden ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                    {(history || []).map(h => (
                        <div key={h.id} className={`p-5 border-b last:border-0 ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
                            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                                <span className={`text-xs font-black italic ${isDark ? 'text-white' : 'text-slate-800'}`}>#{h.id}</span>
                                <span className="text-[10px] text-gray-500 font-bold">
                                    {h.createdAt ? new Date(h.createdAt).toLocaleString('fr-FR') : '—'}
                                </span>
                                <span className="text-[10px] text-gray-500 font-bold">{(h.productIds || []).length} produit(s)</span>
                                <div className="flex flex-wrap gap-1.5 md:ml-auto">
                                    {(h.results || []).map((r, i) => (
                                        <span key={i} className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black uppercase border ${
                                            r.status === 'PUBLISHED' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                                            : r.status === 'FAILED' ? 'bg-red-500/10 text-red-500 border-red-500/30'
                                            : 'bg-amber-500/10 text-amber-500 border-amber-500/30'}`}>
                                            {r.platform.replace('_', ' ')}
                                        </span>
                                    ))}
                                </div>
                                {(h.results || []).some(r => r.status === 'FAILED') && (
                                    <button onClick={() => retryPost(h.id)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase bg-indigo-600 text-white hover:bg-indigo-500 shrink-0">
                                        <RotateCw size={11} /> Relancer
                                    </button>
                                )}
                            </div>
                            <p className={`text-[10px] mt-2 truncate ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>{h.description}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {(h.results || []).filter(r => r.postUrl).map((r, i) => (
                                    <a key={i} href={r.postUrl} target="_blank" rel="noopener noreferrer"
                                        className="text-[10px] font-black text-indigo-500 hover:underline flex items-center gap-1">
                                        {r.platform.replace('_', ' ')} <ExternalLink size={10} />
                                    </a>
                                ))}
                            </div>
                        </div>
                    ))}
                    {(!history || history.length === 0) && (
                        <p className={`text-center text-xs font-bold py-8 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                            Aucune publication enregistrée pour ces filtres.
                        </p>
                    )}
                </div>
            </section>

            {/* Aperçu plein écran */}
            {previewOpen && (
                <div className="fixed inset-0 z-[250] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className={`w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[2.5rem] p-8 ${isDark ? 'bg-[#111421] text-white' : 'bg-white text-slate-800'}`}>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-black italic">Aperçu des publications</h3>
                            <button onClick={() => setPreviewOpen(false)} className="opacity-50 hover:opacity-100"><X size={22} /></button>
                        </div>
                        <div className="space-y-6">
                            {selectedPlatforms.map(pl => (
                                <div key={pl}>
                                    <div className="flex items-center gap-2 mb-2">{PLATFORM_ICONS[pl]}
                                        <span className="text-xs font-black">{accounts.find(a => a.platform === pl)?.label || pl}</span></div>
                                    <pre className={`whitespace-pre-wrap text-[11px] font-bold leading-relaxed p-4 rounded-2xl border ${isDark ? 'bg-black/20 border-white/5 text-gray-300' : 'bg-gray-50 border-gray-200 text-slate-600'}`}>
                                        {composeText({ description, hashtags, callToAction, promoPrice, productLink }, selectedProducts, pl, overrides[pl])}
                                    </pre>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

/* ── Composants utilitaires ─────────────────────────────────────── */
const SectionTitle = ({ children, isDark }) => (
    <h3 className={`text-sm font-black uppercase tracking-[0.15em] flex items-center gap-2 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
        <ChevronRight size={13} className="text-indigo-500" />{children}
    </h3>
);

const Badge = ({ ok, children }) => (
    <span className={`inline-block px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border ${
        ok ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' : 'bg-gray-500/10 text-gray-400 border-gray-500/30'
    }`}>
        {children}
    </span>
);

const Field = ({ label, isDark, icon, children }) => (
    <div>
        <label className={`text-[10px] font-black uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
            {icon} {label}
        </label>
        {children}
    </div>
);

/* ── Guide pas-à-pas par plateforme ─────────────────────────────── */
const PLATFORM_STEPS = {
    FACEBOOK: {
        color: '#1877F2',
        emoji: <FacebookIcon />,
        label: 'Facebook',
        publicNote: null,
        steps: [
            { title: 'Créer une application Meta', body: <>Va sur <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener noreferrer" className="text-indigo-500 font-black hover:underline">developers.facebook.com/apps</a> → "Créer une application" → choisir le type <b>Business</b>.</> },
            { title: 'Ajouter les produits API', body: <>Ajoute <b>Facebook Login</b> et <b>Pages API</b>. Permissions : <code className="bg-indigo-500/10 text-indigo-500 px-1 rounded">pages_manage_posts</code> <code className="bg-indigo-500/10 text-indigo-500 px-1 rounded">pages_show_list</code> <code className="bg-indigo-500/10 text-indigo-500 px-1 rounded">pages_read_engagement</code>.</> },
            { title: "Récupérer l'ID et le secret", body: <>Paramètres → Général → copie l'<b>ID de l'application</b> et la <b>Clé secrète</b>.</> },
            { title: "Déclarer l'URL de redirection", body: <>Facebook Login → Paramètres → colle : <code className="bg-indigo-500/10 text-indigo-500 px-1 rounded text-[9px]">https://TON-BACKEND.onrender.com/api/v1/social/oauth/meta/callback</code></> },
            { title: 'Coller les clés dans Render', body: <>Render → Environment → ajoute <b>META_APP_ID</b>, <b>META_APP_SECRET</b>, <b>META_REDIRECT_URI</b>, <b>SOCIAL_TOKEN_SECRET</b>, <b>APP_PUBLIC_BASE_URL</b>. Redéploie.</> },
            { title: 'Connecter le compte', body: <>Clique <b>Connecter</b> sur la carte Facebook. Autorise avec le compte admin de ta Page.</> },
        ],
    },
    INSTAGRAM: {
        color: '#D62976',
        emoji: <InstagramIcon />,
        label: 'Instagram',
        publicNote: null,
        steps: [
            { title: 'Compte Instagram professionnel', body: <>Passe ton Instagram en compte <b>Entreprise</b> ou <b>Créateur</b>.</> },
            { title: 'Lier à ta Page Facebook', body: <>Paramètres Instagram → Compte → <b>Page associée</b> → choisir ta Page Facebook.</> },
            { title: 'Activer Instagram Platform', body: <>Dans ton app Meta, ajoute <b>Instagram Platform</b>. Permissions : <code className="bg-pink-500/10 text-pink-500 px-1 rounded">instagram_content_publish</code> <code className="bg-pink-500/10 text-pink-500 px-1 rounded">instagram_basic</code>.</> },
            { title: 'Même config Render que Facebook', body: <>Si Facebook est déjà configuré, Instagram utilise la même app — pas de variable supplémentaire.</> },
            { title: 'Connecter (même bouton Meta)', body: <>Clique <b>Connecter</b> sur la carte Instagram. L'OAuth connecte Page ET compte Instagram en une fois.</> },
        ],
    },
    TIKTOK: {
        color: '#FE2C55',
        emoji: <TikTokIcon />,
        label: 'TikTok',
        publicNote: 'Publication assistée : TikTok exige un audit avant que les posts soient publics.',
        steps: [
            { title: 'Créer une app TikTok', body: <><a href="https://developers.tiktok.com" target="_blank" rel="noopener noreferrer" className="text-indigo-500 font-black hover:underline">developers.tiktok.com</a> → "Create App" → type <b>Web</b> → produit <b>Content Posting API</b>.</> },
            { title: 'Récupérer les identifiants', body: <><b>Client Key</b> et <b>Client Secret</b>. Redirect URI : <code className="text-[9px] bg-red-500/10 text-red-400 px-1 rounded">https://TON-BACKEND.onrender.com/api/v1/social/oauth/tiktok/callback</code></> },
            { title: 'Coller dans Render', body: <>Ajoute <b>TIKTOK_CLIENT_KEY</b>, <b>TIKTOK_CLIENT_SECRET</b>, <b>TIKTOK_REDIRECT_URI</b>. Redéploie.</> },
            { title: "Demander l'audit TikTok", body: <>Soumets une demande pour le scope "video.publish". Pendant l'audit (2-6 semaines), utilise la publication assistée.</> },
        ],
    },
    WHATSAPP_STATUS: {
        color: '#25D366',
        emoji: <WhatsAppIcon />,
        label: 'Statut WhatsApp',
        publicNote: "Assistée uniquement : aucune API officielle ne publie un statut WhatsApp.",
        steps: [
            { title: 'Aucune configuration requise', body: <>WhatsApp ne propose pas d'API de statut. Utilise le bouton <b>Publication assistée</b>.</> },
            { title: 'Utiliser le bouton assisté', body: <>Le bouton copie le texte et ouvre WhatsApp Web. Colle le texte et ajoute l'image du produit pour ton statut.</> },
        ],
    },
    MESSENGER: {
        color: '#006AFF',
        emoji: <MessengerIcon />,
        label: 'Messenger',
        publicNote: "Assistée uniquement : Messenger gère des messages privés, pas de publication publique.",
        steps: [
            { title: 'Aucune configuration requise', body: <>Messenger n'est pas une surface de publication publique. Utilise-le pour partager en message privé.</> },
            { title: 'Utiliser le bouton assisté', body: <>Clique <b>Publication assistée</b> : le texte est copié et Messenger s'ouvre.</> },
        ],
    },
};

const PlatformGuide = ({ platform, isDark }) => {
    const [step, setStep] = useState(0);
    const data = PLATFORM_STEPS[platform];
    if (!data) return null;
    const steps = data.steps;
    return (
        <div className={`rounded-3xl border-2 border-dashed overflow-hidden transition-all ${isDark ? 'border-indigo-500/30 bg-[#111421]' : 'border-indigo-300 bg-indigo-50/70'}`}
            style={{ animation: 'fav-pop 0.35s ease-out both' }}>
            <div className="p-5 pb-0">
                <div className="flex items-center gap-3 mb-3">
                    {data.emoji}
                    <span className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>Guide — {data.label}</span>
                </div>
                {data.publicNote && (
                    <p className="text-[10px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2 mb-3 leading-relaxed">
                        ⚠ {data.publicNote}
                    </p>
                )}
                <div className="flex items-center gap-1.5 mb-4">
                    {steps.map((_, i) => (
                        <button key={i} type="button" onClick={() => setStep(i)}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                                i === step ? 'bg-indigo-600 w-6' : i < step ? 'bg-emerald-500 w-3' : isDark ? 'bg-white/15 w-3' : 'bg-indigo-200 w-3'
                            }`} />
                    ))}
                </div>
            </div>
            <div className="px-5 pb-2" key={step} style={{ animation: 'fav-pop 0.25s ease-out both' }}>
                <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center shrink-0">{step + 1}</span>
                    <span className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>{steps[step].title}</span>
                </div>
                <div className={`text-[11px] leading-relaxed ml-8 ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                    {steps[step].body}
                </div>
            </div>
            <div className="px-5 pb-5 pt-3 flex gap-2">
                <button type="button" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
                    className="flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border border-white/10 disabled:opacity-30 hover:bg-white/5 transition-all">
                    ← Précédent
                </button>
                {step < steps.length - 1 ? (
                    <button type="button" onClick={() => setStep(s => s + 1)}
                        className="flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider bg-indigo-600 text-white hover:bg-indigo-500 transition-all">
                        Suivant →
                    </button>
                ) : (
                    <span className="flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider text-center bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                        ✓ Configuration terminée
                    </span>
                )}
            </div>
        </div>
    );
};

export default AutoPublish;
