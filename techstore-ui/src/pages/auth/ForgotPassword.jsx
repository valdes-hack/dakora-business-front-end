import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import api from "../../api/axiosConfig";
import logoImg from "../../assets/logos.png";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            await api.post("/auth/forgot-password", { email });
            setSent(true);
        } catch {
            // On affiche toujours le message de confirmation pour ne pas
            // divulguer si l email existe ou non (securite)
            setSent(true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-6 bg-white dark:bg-[#0b0e14]">
            <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="w-full max-w-md"
            >
                {/* Logo */}
                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border border-gray-100 dark:border-white/10 shadow-lg p-1 mb-4">
                        <img src={logoImg} alt="DAKORA BUSINESS" className="w-full h-full object-contain rounded-xl"
                            onError={e => { e.target.src = "/logo.png"; }} />
                    </div>
                    <h2 className="text-3xl font-black italic tracking-tighter text-slate-900 dark:text-white leading-none text-center">
                        Mot de passe oublie.
                    </h2>
                    <p className="mt-2 text-sm text-slate-500 dark:text-gray-400 text-center max-w-xs">
                        Renseignez votre adresse e-mail. Nous vous enverrons les instructions pour reinitialiser votre mot de passe.
                    </p>
                </div>

                {!sent ? (
                    <>
                        {error && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                className="mb-5 flex items-start gap-3 p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400">
                                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                <p className="text-sm font-medium">{error}</p>
                            </motion.div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest mb-2 text-slate-500 dark:text-gray-400">
                                    Adresse e-mail
                                </label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={e => { setEmail(e.target.value); setError(""); }}
                                        placeholder="vous@exemple.com"
                                        required
                                        autoComplete="email"
                                        className="w-full pl-11 pr-4 py-3.5 rounded-2xl border text-sm font-medium transition-all outline-none
                                            bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10
                                            text-slate-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600
                                            focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-black uppercase tracking-widest text-white transition-all
                                    bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30
                                    disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]"
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                        </svg>
                                        Envoi en cours...
                                    </>
                                ) : "Envoyer les instructions"}
                            </button>
                        </form>
                    </>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-8 rounded-3xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-center"
                    >
                        <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 size={28} className="text-emerald-500" />
                        </div>
                        <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">Email envoye !</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Si un compte est associe a <strong className="text-slate-700 dark:text-white">{email}</strong>,
                            vous recevrez les instructions dans quelques minutes.
                        </p>
                        <p className="text-xs text-gray-400 mt-3">
                            Pensez a verifier vos spams si vous ne voyez pas l email.
                        </p>
                    </motion.div>
                )}

                <div className="mt-8 text-center">
                    <Link to="/login"
                        className="inline-flex items-center gap-2 text-sm font-bold text-indigo-500 hover:text-indigo-600 transition-colors">
                        <ArrowLeft size={14} />
                        Retour a la connexion
                    </Link>
                </div>
            </motion.div>
        </div>
    );
};

export default ForgotPassword;