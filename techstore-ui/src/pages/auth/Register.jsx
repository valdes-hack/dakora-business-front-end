import React, { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, AlertCircle, CheckCircle2, ArrowRight, Shield, Truck, Star, Users } from "lucide-react";
import AuthService from "../../services/auth.service";
import logoImg from "../../assets/logos.png";

// Calcul force du mot de passe
const getPasswordStrength = (password) => {
    if (!password) return { score: 0, label: "", color: "" };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (score <= 1) return { score, label: "Faible", color: "#ef4444" };
    if (score <= 3) return { score, label: "Moyen", color: "#f59e0b" };
    return { score, label: "Fort", color: "#10b981" };
};

const Register = () => {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [acceptCGU, setAcceptCGU] = useState(false);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const strength = useMemo(() => getPasswordStrength(formData.password), [formData.password]);
    const passwordsMatch = formData.confirmPassword && formData.password === formData.confirmPassword;
    const passwordsMismatch = formData.confirmPassword && formData.password !== formData.confirmPassword;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccessMsg("");
        if (formData.password !== formData.confirmPassword) {
            return setError("Les mots de passe ne sont pas identiques.");
        }
        if (formData.password.length < 6) {
            return setError("Le mot de passe doit comporter au moins 6 caracteres.");
        }
        if (!acceptCGU) {
            return setError("Vous devez accepter les conditions generales d utilisation.");
        }
        setLoading(true);
        try {
            const { confirmPassword, ...registerPayload } = formData;
            await AuthService.register(registerPayload);
            setSuccessMsg("Compte cree avec succes ! Redirection vers la connexion...");
            setTimeout(() => navigate("/login"), 1500);
        } catch (err) {
            const msg =
                (typeof err === "string" && err) ||
                err?.message ||
                err?.data?.message ||
                err?.response?.data?.message ||
                "Erreur lors de l inscription.";
            setError(String(msg));
        } finally {
            setLoading(false);
        }
    };

    const perks = [
        { icon: Shield, label: "Compte protege", desc: "Donnees securisees et cryptees" },
        { icon: Truck, label: "Suivi en temps reel", desc: "Vos commandes a portee de main" },
        { icon: Star, label: "Avantages exclusifs", desc: "Points fidelite et promos" },
        { icon: Users, label: "Service client dedie", desc: "Assistance 7j/7 sur WhatsApp" },
    ];

    const FieldInput = ({ label, name, type = "text", placeholder, required, right }) => (
        <div>
            <label className="block text-xs font-black uppercase tracking-widest mb-2 text-slate-500 dark:text-gray-400">
                {label}
            </label>
            <div className="relative">
                <input
                    type={type}
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    required={required}
                    autoComplete={name}
                    className="w-full px-4 py-3.5 rounded-2xl border text-sm font-medium transition-all outline-none
                        bg-gray-50 dark:bg-white/5
                        border-gray-200 dark:border-white/10
                        text-slate-900 dark:text-white
                        placeholder-gray-400 dark:placeholder-gray-600
                        focus:border-indigo-500 dark:focus:border-indigo-500
                        focus:ring-2 focus:ring-indigo-500/20"
                />
                {right && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">{right}</div>
                )}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex bg-white dark:bg-[#0b0e14]">
            {/* ── PANNEAU GAUCHE ── */}
            <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden flex-col justify-between p-12"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 60%, #3730a3 100%)" }}>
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
                            <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-0.5">Rejoignez-nous</p>
                        </div>
                    </div>
                    <h1 className="text-4xl font-black text-white leading-tight mb-4">
                        Creez votre<br />
                        <span className="text-white/80">compte gratuit.</span>
                    </h1>
                    <p className="text-white/60 text-sm leading-relaxed">
                        Rejoignez des milliers de clients satisfaits. Profitez d un acces complet a tous nos services.
                    </p>
                </div>

                <div className="relative z-10 space-y-4">
                    {perks.map((p, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 rounded-2xl"
                            style={{ background: "rgba(255,255,255,0.08)", backdropFilter: "blur(10px)" }}>
                            <div className="p-2.5 rounded-xl" style={{ background: "rgba(255,255,255,0.15)" }}>
                                <p.icon size={16} className="text-white" />
                            </div>
                            <div>
                                <p className="text-white text-xs font-black">{p.label}</p>
                                <p className="text-white/50 text-[10px]">{p.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── PANNEAU DROIT ── */}
            <div className="flex-1 flex items-center justify-center px-6 py-10 lg:py-0">
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="w-full max-w-md"
                >
                    <div className="hidden lg:block mb-8">
                        <h2 className="text-3xl font-black italic tracking-tighter text-slate-900 dark:text-white">
                            Inscription.
                        </h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                            Creer votre compte DAKORA BUSINESS gratuitement.
                        </p>
                    </div>

                    {/* Logo mobile */}
                    <div className="flex flex-col items-center mb-8 lg:hidden">
                        <div className="w-14 h-14 rounded-2xl overflow-hidden border border-gray-100 dark:border-white/10 p-1 shadow-lg mb-3">
                            <img src={logoImg} alt="DAKORA" className="w-full h-full object-contain rounded-xl"
                                onError={e => { e.target.src = "/logo.png"; }} />
                        </div>
                        <h2 className="text-2xl font-black italic tracking-tighter text-slate-900 dark:text-white">Inscription.</h2>
                    </div>

                    {/* Messages */}
                    {error && (
                        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                            className="mb-5 flex items-start gap-3 p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400">
                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                            <p className="text-sm font-medium">{error}</p>
                        </motion.div>
                    )}
                    {successMsg && (
                        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                            className="mb-5 flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                            <p className="text-sm font-medium">{successMsg}</p>
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <FieldInput label="Prenom" name="firstName" placeholder="Jean" required />
                            <FieldInput label="Nom" name="lastName" placeholder="Dupont" required />
                        </div>
                        <FieldInput label="Adresse e-mail" name="email" type="email" placeholder="vous@exemple.com" required />
                        <FieldInput label="Telephone" name="phone" type="tel" placeholder="+237 6xx xxx xxx" required />

                        {/* Mot de passe + indicateur force */}
                        <div>
                            <label className="block text-xs font-black uppercase tracking-widest mb-2 text-slate-500 dark:text-gray-400">
                                Mot de passe
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Minimum 6 caracteres"
                                    required
                                    autoComplete="new-password"
                                    className="w-full px-4 py-3.5 pr-12 rounded-2xl border text-sm font-medium transition-all outline-none
                                        bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10
                                        text-slate-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600
                                        focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                                />
                                <button type="button" tabIndex={-1}
                                    onClick={() => setShowPassword(p => !p)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500 transition-colors">
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {/* Jauge force */}
                            {formData.password && (
                                <div className="mt-2 flex items-center gap-2">
                                    <div className="flex-1 h-1.5 rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden">
                                        <div className="h-full rounded-full transition-all duration-500"
                                            style={{ width: `${(strength.score / 5) * 100}%`, background: strength.color }} />
                                    </div>
                                    <span className="text-[10px] font-black" style={{ color: strength.color }}>
                                        {strength.label}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Confirmation */}
                        <div>
                            <label className="block text-xs font-black uppercase tracking-widest mb-2 text-slate-500 dark:text-gray-400">
                                Confirmer le mot de passe
                            </label>
                            <div className="relative">
                                <input
                                    type={showConfirm ? "text" : "password"}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Repeter le mot de passe"
                                    required
                                    autoComplete="new-password"
                                    className={`w-full px-4 py-3.5 pr-12 rounded-2xl border text-sm font-medium transition-all outline-none
                                        bg-gray-50 dark:bg-white/5
                                        text-slate-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600
                                        focus:ring-2 focus:ring-indigo-500/20
                                        ${passwordsMismatch
                                            ? "border-red-400 dark:border-red-500 focus:border-red-400"
                                            : passwordsMatch
                                                ? "border-emerald-400 dark:border-emerald-500 focus:border-emerald-400"
                                                : "border-gray-200 dark:border-white/10 focus:border-indigo-500"
                                        }`}
                                />
                                <button type="button" tabIndex={-1}
                                    onClick={() => setShowConfirm(p => !p)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500 transition-colors">
                                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                                {passwordsMatch && (
                                    <CheckCircle2 size={14} className="absolute right-11 top-1/2 -translate-y-1/2 text-emerald-500" />
                                )}
                            </div>
                            {passwordsMismatch && (
                                <p className="mt-1 text-xs text-red-500 font-medium">Les mots de passe ne correspondent pas.</p>
                            )}
                        </div>

                        {/* CGU */}
                        <label className="flex items-start gap-3 cursor-pointer group">
                            <div className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                                acceptCGU ? "bg-indigo-600 border-indigo-600" : "border-gray-300 dark:border-white/20"
                            }`}
                                onClick={() => setAcceptCGU(p => !p)}>
                                {acceptCGU && <CheckCircle2 size={12} className="text-white" />}
                            </div>
                            <span className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                J accepte les{" "}
                                <Link to="/terms" className="text-indigo-500 font-bold hover:underline">
                                    conditions generales d utilisation
                                </Link>{" "}
                                et la{" "}
                                <Link to="/privacy" className="text-indigo-500 font-bold hover:underline">
                                    politique de confidentialite
                                </Link>
                                .
                            </span>
                        </label>

                        {/* Bouton */}
                        <button
                            type="submit"
                            disabled={loading || !acceptCGU}
                            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-black uppercase tracking-widest text-white transition-all
                                bg-indigo-600 hover:bg-indigo-700
                                shadow-lg shadow-indigo-500/30
                                disabled:opacity-50 disabled:cursor-not-allowed
                                active:scale-[0.98]"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                    </svg>
                                    Creation en cours...
                                </>
                            ) : (
                                <>
                                    Creer mon compte
                                    <ArrowRight size={16} strokeWidth={3} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
                        Deja un compte ?{" "}
                        <Link to="/login" className="font-black text-indigo-500 hover:text-indigo-600 transition-colors">
                            Se connecter
                        </Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default Register;