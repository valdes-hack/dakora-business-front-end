import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, AlertCircle, ArrowRight, ShieldCheck, Zap, Package, Star } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthService from "../../services/auth.service";
import logoImg from "../../assets/logos.png";

const Login = () => {
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login: saveAuth } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const res = await AuthService.login(formData);
            if (res && res.data) {
                const { user, token } = res.data;
                saveAuth(user, token);
                setTimeout(() => {
                    if (["ADMIN", "ROLE_ADMIN", "SAV_AGENT", "ROLE_SAV_AGENT"].includes(user.role)) {
                        navigate("/admin");
                    } else {
                        navigate("/profile");
                    }
                }, 50);
            }
        } catch (err) {
            const isNet = !err.response || err.code === "ECONNABORTED";
            const msg = isNet
                ? "Le serveur demarre ou ne repond pas. Patientez quelques secondes."
                : err.response?.data?.message || "Email ou mot de passe incorrect.";
            setError(String(msg));
        } finally {
            setLoading(false);
        }
    };

    const features = [
        { icon: ShieldCheck, label: "Compte securise", desc: "Vos donnees sont protegees" },
        { icon: Zap, label: "Acces instantane", desc: "Tableau de bord en un clic" },
        { icon: Package, label: "Suivi commandes", desc: "Historique complet" },
        { icon: Star, label: "Points fidelite", desc: "Recompenses exclusives" },
    ];

    return (
        <div className="min-h-screen flex bg-white dark:bg-[#0b0e14]">
            {/* ── PANNEAU GAUCHE (desktop uniquement) ── */}
            <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden flex-col justify-between p-12"
                style={{ background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #6d28d9 100%)" }}>
                {/* Cercles decoratifs */}
                <div className="absolute top-[-80px] right-[-80px] w-80 h-80 rounded-full opacity-10"
                    style={{ background: "radial-gradient(circle, #fff 0%, transparent 70%)" }} />
                <div className="absolute bottom-[-100px] left-[-60px] w-96 h-96 rounded-full opacity-10"
                    style={{ background: "radial-gradient(circle, #fff 0%, transparent 70%)" }} />

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-12">
                        <div className="w-11 h-11 rounded-2xl overflow-hidden bg-white/20 border border-white/30 p-1 shadow-xl">
                            <img src={logoImg} alt="logo" className="w-full h-full object-contain rounded-xl"
                                onError={e => { e.target.src = "/logo.png"; }} />
                        </div>
                        <div>
                            <p className="text-white font-black text-sm tracking-tighter leading-none">DAKORA BUSINESS</p>
                            <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-0.5">Administration</p>
                        </div>
                    </div>

                    <h1 className="text-4xl font-black text-white leading-tight mb-4">
                        Bienvenue sur<br />
                        <span className="text-white/80">votre espace.</span>
                    </h1>
                    <p className="text-white/60 text-sm leading-relaxed">
                        Gerez votre boutique, suivez vos commandes et analysez vos performances depuis un seul endroit.
                    </p>
                </div>

                <div className="relative z-10 space-y-4">
                    {features.map((f, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 rounded-2xl"
                            style={{ background: "rgba(255,255,255,0.08)", backdropFilter: "blur(10px)" }}>
                            <div className="p-2.5 rounded-xl" style={{ background: "rgba(255,255,255,0.15)" }}>
                                <f.icon size={16} className="text-white" />
                            </div>
                            <div>
                                <p className="text-white text-xs font-black">{f.label}</p>
                                <p className="text-white/50 text-[10px]">{f.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── PANNEAU DROIT — FORMULAIRE ── */}
            <div className="flex-1 flex items-center justify-center px-6 py-12 lg:py-0">
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="w-full max-w-md"
                >
                    {/* Logo mobile */}
                    <div className="flex flex-col items-center mb-10 lg:hidden">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden border border-gray-100 dark:border-white/10 shadow-lg p-1 mb-4">
                            <img src={logoImg} alt="DAKORA BUSINESS" className="w-full h-full object-contain rounded-xl"
                                onError={e => { e.target.src = "/logo.png"; }} />
                        </div>
                        <h2 className="text-3xl font-black italic tracking-tighter text-slate-900 dark:text-white leading-none text-center">
                            DAKORA BUSINESS
                        </h2>
                    </div>

                    {/* Titre formulaire */}
                    <div className="mb-8">
                        <h2 className="text-3xl font-black italic tracking-tighter text-slate-900 dark:text-white leading-tight">
                            Connectez-vous.
                        </h2>
                        <p className="mt-2 text-sm text-slate-500 dark:text-gray-400">
                            Acces a votre espace personnel DAKORA BUSINESS.
                        </p>
                    </div>

                    {/* Erreur */}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400"
                        >
                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                            <p className="text-sm font-medium">{error}</p>
                        </motion.div>
                    )}

                    {/* Formulaire */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email */}
                        <div>
                            <label className="block text-xs font-black uppercase tracking-widest mb-2 text-slate-500 dark:text-gray-400">
                                Adresse e-mail
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="vous@exemple.com"
                                required
                                autoComplete="email"
                                className="w-full px-4 py-3.5 rounded-2xl border text-sm font-medium transition-all outline-none
                                    bg-gray-50 dark:bg-white/5
                                    border-gray-200 dark:border-white/10
                                    text-slate-900 dark:text-white
                                    placeholder-gray-400 dark:placeholder-gray-600
                                    focus:border-indigo-500 dark:focus:border-indigo-500
                                    focus:ring-2 focus:ring-indigo-500/20"
                            />
                        </div>

                        {/* Mot de passe */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400">
                                    Mot de passe
                                </label>
                                <Link to="/forgot-password"
                                    className="text-xs font-bold text-indigo-500 hover:text-indigo-600 transition-colors">
                                    Mot de passe oublie ?
                                </Link>
                            </div>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Votre mot de passe"
                                    required
                                    autoComplete="current-password"
                                    className="w-full px-4 py-3.5 pr-12 rounded-2xl border text-sm font-medium transition-all outline-none
                                        bg-gray-50 dark:bg-white/5
                                        border-gray-200 dark:border-white/10
                                        text-slate-900 dark:text-white
                                        placeholder-gray-400 dark:placeholder-gray-600
                                        focus:border-indigo-500 dark:focus:border-indigo-500
                                        focus:ring-2 focus:ring-indigo-500/20"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(p => !p)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500 transition-colors"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Bouton connexion */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-black uppercase tracking-widest text-white transition-all
                                bg-indigo-600 hover:bg-indigo-700
                                shadow-lg shadow-indigo-500/30
                                disabled:opacity-60 disabled:cursor-not-allowed
                                active:scale-[0.98]"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                    </svg>
                                    Connexion en cours...
                                </>
                            ) : (
                                <>
                                    Se connecter
                                    <ArrowRight size={16} strokeWidth={3} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Lien inscription */}
                    <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
                        Pas encore de compte ?{" "}
                        <Link to="/register" className="font-black text-indigo-500 hover:text-indigo-600 transition-colors">
                            Creer un compte gratuit
                        </Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;