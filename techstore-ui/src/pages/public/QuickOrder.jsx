/**
 * QuickOrder.jsx — Commande rapide via WhatsApp
 *
 * L'URL attendue : /quick-order?productId=X&productName=Y&price=Z&phone=W
 * Le client remplit ses infos, clique "Commander via WhatsApp" et
 * est redirigé vers wa.me avec un message pré-rempli.
 */
import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAppContext } from '../../context/AppContext';
import { MessageCircle, ChevronLeft, CheckCircle2, User, Phone, MapPin, Package } from 'lucide-react';

const QuickOrder = () => {
    const { theme } = useTheme();
    const { settings } = useAppContext();
    const isDark = theme === 'dark';
    const [params] = useSearchParams();

    const productName = params.get('productName') || 'Produit';
    const productId   = params.get('productId')   || '';
    const price       = params.get('price')        || '';
    const productImg  = params.get('img')          || '';
    const shopPhone   = (settings?.contactPhone || '+237686669222').replace(/\s/g, '');

    const [form, setForm] = useState({ name: '', phone: '', city: '', qty: '1', note: '' });
    const [sent, setSent] = useState(false);
    const [errors, setErrors] = useState({});

    const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

    const validate = () => {
        const e = {};
        if (!form.name.trim())  e.name  = 'Ton prénom est requis';
        if (!form.phone.trim()) e.phone = 'Ton numéro est requis';
        if (!form.city.trim())  e.city  = 'Ta ville est requise';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;

        const qty = Math.max(1, parseInt(form.qty) || 1);
        const totalLabel = price
            ? `${(parseInt(price.replace(/\D/g, '')) * qty).toLocaleString('fr-FR')} F`
            : 'à confirmer';

        const msg = [
            `🛒 *Commande DAKORA BUSINESS*`,
            ``,
            `*Produit :* ${productName}${productId ? ` (réf. ${productId})` : ''}`,
            price ? `*Prix unitaire :* ${price} F` : '',
            `*Quantité :* ${qty}`,
            price ? `*Total :* ${totalLabel}` : '',
            ``,
            `*Client :* ${form.name}`,
            `*Téléphone :* ${form.phone}`,
            `*Ville / Quartier :* ${form.city}`,
            form.note ? `*Note :* ${form.note}` : '',
            ``,
            `_Message envoyé depuis DAKORA BUSINESS_`,
        ].filter(l => l !== '').join('\n');

        const url = `https://wa.me/${shopPhone}?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank', 'noopener');
        setSent(true);
    };

    const inputCls = `w-full px-4 py-3 rounded-2xl text-sm font-bold outline-none border transition-all ${
        isDark
            ? 'bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-indigo-500'
            : 'bg-gray-50 border-gray-200 text-slate-800 placeholder:text-slate-400 focus:border-indigo-400'
    }`;

    return (
        <div className={`min-h-screen ${isDark ? 'bg-[#0b0e14]' : 'bg-gray-50'} py-10 px-4`}>
            <div className="max-w-lg mx-auto">
                {/* Retour */}
                <Link to="/catalog" className={`flex items-center gap-2 text-xs font-black uppercase tracking-wider mb-6 ${isDark ? 'text-gray-400 hover:text-white' : 'text-slate-400 hover:text-slate-800'} transition-colors`}>
                    <ChevronLeft size={14} /> Retour à la boutique
                </Link>

                {/* Card */}
                <div className={`rounded-[2rem] border p-6 sm:p-8 ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                    <div className="flex items-start gap-4 mb-6">
                        {productImg && (
                            <img src={productImg} alt={productName}
                                className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-white/10" />
                        )}
                        <div>
                            <p className="text-indigo-500 text-[10px] font-black uppercase tracking-widest mb-1">Commander maintenant</p>
                            <h1 className={`text-lg font-black leading-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>{productName}</h1>
                            {price && (
                                <p className="text-indigo-400 font-black text-sm mt-0.5">{price} F</p>
                            )}
                        </div>
                    </div>

                    {sent ? (
                        <div className="text-center py-8 space-y-4">
                            <CheckCircle2 size={48} className="text-emerald-500 mx-auto" />
                            <h2 className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                WhatsApp s'est ouvert !
                            </h2>
                            <p className={`text-sm font-bold ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                                Ton message est prêt. Envoie-le pour confirmer ta commande.
                            </p>
                            <button onClick={() => setSent(false)}
                                className="px-6 py-3 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-wider hover:bg-indigo-500 transition-all">
                                Modifier ma commande
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Quantité */}
                            <div>
                                <label className={`text-[10px] font-black uppercase tracking-widest mb-1.5 flex items-center gap-1.5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                                    <Package size={11} /> Quantité
                                </label>
                                <div className="flex items-center gap-3">
                                    <button type="button" onClick={() => set('qty', String(Math.max(1, parseInt(form.qty || 1) - 1)))}
                                        className={`w-10 h-10 rounded-xl font-black text-lg flex items-center justify-center border transition-all ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-200 hover:bg-gray-50'}`}>−</button>
                                    <span className={`text-xl font-black w-8 text-center ${isDark ? 'text-white' : 'text-slate-800'}`}>{form.qty}</span>
                                    <button type="button" onClick={() => set('qty', String(parseInt(form.qty || 1) + 1))}
                                        className={`w-10 h-10 rounded-xl font-black text-lg flex items-center justify-center border transition-all ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-200 hover:bg-gray-50'}`}>+</button>
                                    {price && (
                                        <span className="ml-auto text-indigo-500 font-black text-sm">
                                            = {(parseInt(price.replace(/\D/g, '')) * parseInt(form.qty || 1)).toLocaleString('fr-FR')} F
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Nom */}
                            <div>
                                <label className={`text-[10px] font-black uppercase tracking-widest mb-1.5 flex items-center gap-1.5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                                    <User size={11} /> Ton prénom & nom
                                </label>
                                <input value={form.name} onChange={e => set('name', e.target.value)}
                                    placeholder="Jean Dupont" className={inputCls} />
                                {errors.name && <p className="text-red-500 text-[10px] font-bold mt-1">{errors.name}</p>}
                            </div>

                            {/* Téléphone */}
                            <div>
                                <label className={`text-[10px] font-black uppercase tracking-widest mb-1.5 flex items-center gap-1.5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                                    <Phone size={11} /> Ton numéro WhatsApp
                                </label>
                                <input value={form.phone} onChange={e => set('phone', e.target.value)}
                                    placeholder="+237 6XX XXX XXX" className={inputCls} type="tel" />
                                {errors.phone && <p className="text-red-500 text-[10px] font-bold mt-1">{errors.phone}</p>}
                            </div>

                            {/* Ville */}
                            <div>
                                <label className={`text-[10px] font-black uppercase tracking-widest mb-1.5 flex items-center gap-1.5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                                    <MapPin size={11} /> Ville / Quartier de livraison
                                </label>
                                <input value={form.city} onChange={e => set('city', e.target.value)}
                                    placeholder="Douala, Akwa" className={inputCls} />
                                {errors.city && <p className="text-red-500 text-[10px] font-bold mt-1">{errors.city}</p>}
                            </div>

                            {/* Note optionnelle */}
                            <div>
                                <label className={`text-[10px] font-black uppercase tracking-widest mb-1.5 ${isDark ? 'text-gray-500' : 'text-slate-400'} block`}>
                                    Note (optionnel)
                                </label>
                                <textarea value={form.note} onChange={e => set('note', e.target.value)}
                                    placeholder="Couleur, taille, variante souhaitée..."
                                    rows={2} className={`${inputCls} resize-none`} />
                            </div>

                            <button type="submit"
                                className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-[#25D366] text-white font-black text-sm uppercase tracking-wider hover:bg-[#20bc59] shadow-xl shadow-green-500/20 transition-all active:scale-95">
                                <MessageCircle size={18} />
                                Commander via WhatsApp
                            </button>

                            <p className={`text-center text-[10px] font-bold ${isDark ? 'text-gray-600' : 'text-slate-400'}`}>
                                Tu seras redirigé vers WhatsApp avec ton message prêt à envoyer.
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default QuickOrder;
