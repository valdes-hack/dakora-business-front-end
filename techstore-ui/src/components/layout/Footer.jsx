import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, Headphones, Mail, MapPin, Phone, MessageCircle, Wrench, Zap, Droplets, Sun } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

const Footer = () => {
    const { settings } = useAppContext();
    const name    = settings?.siteName || 'DAKORA BUSINESS';
    const phone   = settings?.contactPhone || '+237 686 669 222';
    const email   = settings?.contactEmail || 'contact@dakorabusiness.com';
    const address = settings?.contactAddress || 'Cameroun';
    const year    = new Date().getFullYear();

    return (
        <footer className="bg-apple-gray dark:bg-[#050505] pt-20 pb-10 px-6 border-t border-apple-border dark:border-white/5">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

                    {/* Colonne 1 — Identité */}
                    <div className="col-span-1">
                        <Link to="/" className="flex items-center gap-2.5 mb-4 group">
                            <img
                                src={settings?.logoUrl || '/logo.png'}
                                alt={`${name} Logo`}
                                className="w-9 h-9 object-contain rounded-xl p-0.5 bg-white/10"
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                            <div>
                                <span className="text-xl font-black text-apple-dark dark:text-white uppercase tracking-tight block leading-none">
                                    {name}
                                </span>
                                <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-wider block mt-1">
                                    {settings?.siteSubtitle || 'Outils & Machines Agricoles'}
                                </span>
                            </div>
                        </Link>
                        <p className="text-sm text-apple-dark/50 dark:text-white/40 leading-relaxed mb-6">
                            Motopompes, motoculteurs, groupes électrogènes, systèmes d'irrigation et énergie solaire. Votre équipementier agricole de confiance au Cameroun.
                        </p>
                        <div className="space-y-3">
                            <a href={`tel:${phone.replace(/\s/g, '')}`}
                                className="text-xs text-apple-dark/60 dark:text-white/50 flex items-center gap-2 hover:text-indigo-500 transition-colors">
                                <Phone size={14} className="text-indigo-500 shrink-0" /> {phone}
                            </a>
                            <a href={`mailto:${email}`}
                                className="text-xs text-apple-dark/60 dark:text-white/50 flex items-center gap-2 hover:text-indigo-500 transition-colors">
                                <Mail size={14} className="text-indigo-500 shrink-0" /> {email}
                            </a>
                            <p className="text-xs text-apple-dark/60 dark:text-white/50 flex items-center gap-2">
                                <MapPin size={14} className="text-indigo-500 shrink-0" /> {address}
                            </p>
                            {/* WhatsApp rapide */}
                            <a href={`https://wa.me/${phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366]/10 text-[#25D366] text-xs font-black uppercase tracking-wider hover:bg-[#25D366] hover:text-white transition-all border border-[#25D366]/30">
                                <MessageCircle size={13} /> Commander sur WhatsApp
                            </a>
                        </div>
                    </div>

                    {/* Colonne 2 — Catalogue */}
                    <div>
                        <h4 className="text-xs font-black uppercase text-apple-dark dark:text-white mb-6 tracking-widest">Catalogue</h4>
                        <ul className="space-y-4 text-sm text-apple-dark/60 dark:text-white/50 font-medium">
                            <li><Link to="/catalog" className="hover:text-indigo-500 transition-colors flex items-center gap-1.5"><Wrench size={12} /> Tous les produits</Link></li>
                            <li><Link to="/collections" className="hover:text-indigo-500 transition-colors flex items-center gap-1.5"><Zap size={12} /> Collections</Link></li>
                            <li><Link to="/catalog?q=motopompe" className="hover:text-indigo-500 transition-colors flex items-center gap-1.5"><Droplets size={12} /> Motopompes & Irrigation</Link></li>
                            <li><Link to="/catalog?q=motoculteur" className="hover:text-indigo-500 transition-colors flex items-center gap-1.5"><Wrench size={12} /> Motoculteurs</Link></li>
                            <li><Link to="/catalog?q=solaire" className="hover:text-indigo-500 transition-colors flex items-center gap-1.5"><Sun size={12} /> Énergie solaire</Link></li>
                            <li><Link to="/catalog?q=groupe" className="hover:text-indigo-500 transition-colors flex items-center gap-1.5"><Zap size={12} /> Groupes électrogènes</Link></li>
                        </ul>
                    </div>

                    {/* Colonne 3 — Aide & Services */}
                    <div>
                        <h4 className="text-xs font-black uppercase text-apple-dark dark:text-white mb-6 tracking-widest">Aide & Services</h4>
                        <ul className="space-y-4 text-sm text-apple-dark/60 dark:text-white/50 font-medium">
                            <li>
                                <Link to="/checkout" className="hover:text-indigo-500 transition-colors flex items-center gap-1.5">
                                    <ShieldCheck size={12} /> Commander en ligne
                                </Link>
                            </li>
                            <li>
                                <Link to="/track" className="hover:text-indigo-500 transition-colors flex items-center gap-1.5">
                                    <Truck size={12} /> Suivre ma commande
                                </Link>
                            </li>
                            <li>
                                <a href={`https://wa.me/${phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                                    className="hover:text-indigo-500 transition-colors flex items-center gap-1.5">
                                    <Headphones size={12} /> SAV & Assistance
                                </a>
                            </li>
                            <li>
                                <Link to="/about" className="hover:text-indigo-500 transition-colors flex items-center gap-1.5">
                                    À propos de nous
                                </Link>
                            </li>
                        </ul>

                        {/* Garanties */}
                        <div className="mt-8 space-y-2">
                            {[
                                { icon: <ShieldCheck size={12} />, text: 'Garantie officielle' },
                                { icon: <Truck size={12} />, text: 'Livraison partout au Cameroun' },
                                { icon: <Headphones size={12} />, text: 'SAV disponible 7j/7' },
                            ].map(({ icon, text }) => (
                                <div key={text} className="flex items-center gap-2 text-[11px] text-apple-dark/50 dark:text-white/30 font-bold">
                                    <span className="text-indigo-500">{icon}</span> {text}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Colonne 4 — Newsletter */}
                    <div className="bg-white/50 dark:bg-white/5 p-6 rounded-3xl border border-white/20">
                        <h4 className="text-xs font-black uppercase text-apple-dark dark:text-white mb-4 tracking-widest">Restez informé</h4>
                        <p className="text-[11px] text-apple-dark/40 dark:text-white/30 mb-4 font-bold uppercase">
                            Arrivages, promotions, conseils agricoles
                        </p>
                        <form className="flex gap-2" onSubmit={e => e.preventDefault()}>
                            <input
                                type="email"
                                placeholder="Votre email"
                                className="flex-1 bg-white dark:bg-black/20 border border-gray-200 dark:border-white/5 rounded-2xl px-4 py-2.5 text-xs outline-none focus:border-indigo-400 transition-colors"
                            />
                            <button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-2xl px-4 text-[10px] font-bold transition-colors">
                                OK
                            </button>
                        </form>
                        <p className="text-[9px] text-apple-dark/30 dark:text-white/20 mt-3 font-medium">
                            Pas de spam. Désabonnement en 1 clic.
                        </p>
                    </div>
                </div>

                {/* Bas de page */}
                <div className="border-t border-apple-dark/5 dark:border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-[11px] text-apple-dark/40 dark:text-white/30 font-medium italic">
                        © {year} {name} — {address}. Tous droits réservés.
                    </p>
                    <div className="flex space-x-6 text-[11px] text-apple-dark/40 dark:text-white/30 font-bold uppercase tracking-widest">
                        <Link to="/terms" className="hover:text-indigo-500 transition-colors">Mentions légales</Link>
                        <Link to="/privacy" className="hover:text-indigo-500 transition-colors">Confidentialité</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
