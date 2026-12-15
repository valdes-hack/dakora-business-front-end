import React, { useState, useEffect, useCallback } from "react";
import {
    Truck, Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight,
    X, Loader2, CheckCircle2, AlertCircle
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import ShippingZoneService from "../../services/shippingZone.service";

const EMPTY_FORM = {
    zoneName: "", city: "", neighborhood: "", region: "",
    country: "Cameroun", description: "", deliveryFee: "", estimatedDays: "", isActive: true,
};

const ShippingZones = () => {
    const { theme } = useTheme();
    const isDark = theme === "dark";

    const [zones, setZones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    const [modalOpen, setModalOpen] = useState(false);
    const [editZone, setEditZone] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);

    const showToast = (type, msg) => {
        setToast({ type, msg });
        setTimeout(() => setToast(null), 3500);
    };

    const loadZones = useCallback(async () => {
        setLoading(true);
        try {
            const res = await ShippingZoneService.getAllZones();
            setZones(res.data?.data || res.data || []);
        } catch {
            showToast("error", "Impossible de charger les zones.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadZones(); }, [loadZones]);

    const filtered = zones.filter(z => {
        const q = search.toLowerCase();
        const matchSearch = !search ||
            (z.zoneName || "").toLowerCase().includes(q) ||
            (z.city || "").toLowerCase().includes(q) ||
            (z.neighborhood || "").toLowerCase().includes(q) ||
            (z.region || "").toLowerCase().includes(q);
        const matchFilter = filter === "all" ||
            (filter === "active" && z.isActive) ||
            (filter === "inactive" && !z.isActive);
        return matchSearch && matchFilter;
    });

    const openCreate = () => { setEditZone(null); setForm(EMPTY_FORM); setModalOpen(true); };
    const openEdit = (z) => {
        setEditZone(z);
        setForm({
            zoneName: z.zoneName || "", city: z.city || "", neighborhood: z.neighborhood || "",
            region: z.region || "", country: z.country || "Cameroun", description: z.description || "",
            deliveryFee: z.deliveryFee || "", estimatedDays: z.estimatedDays || "", isActive: z.isActive,
        });
        setModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                deliveryFee: form.deliveryFee ? parseFloat(form.deliveryFee) : null,
                estimatedDays: form.estimatedDays ? parseInt(form.estimatedDays) : null,
            };
            if (editZone) {
                await ShippingZoneService.updateZone(editZone.id, payload);
                showToast("success", "Zone mise a jour !");
            } else {
                await ShippingZoneService.createZone(payload);
                showToast("success", "Zone creee !");
            }
            setModalOpen(false);
            await loadZones();
        } catch (err) {
            showToast("error", err?.response?.data?.message || "Erreur lors de la sauvegarde.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = async (z) => {
        try {
            await ShippingZoneService.toggleZone(z.id);
            showToast("success", z.isActive ? "Zone desactivee." : "Zone activee.");
            await loadZones();
        } catch {
            showToast("error", "Erreur lors du changement de statut.");
        }
    };

    const handleDelete = async (id) => {
        try {
            await ShippingZoneService.deleteZone(id);
            showToast("success", "Zone supprimee.");
            setConfirmDeleteId(null);
            await loadZones();
        } catch {
            showToast("error", "Erreur lors de la suppression.");
        }
    };

    // Champ de formulaire réutilisable
    const Field = ({ label, name, type = "text", placeholder, required }) => (
        <div>
            <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-slate-500 dark:text-slate-400">
                {label}
            </label>
            <input
                type={type}
                value={form[name]}
                onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))}
                placeholder={placeholder}
                required={required}
                className="w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-none
                    bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10
                    text-slate-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600
                    focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30"
            />
        </div>
    );

    return (
        <div className="relative">
            {/* Toast */}
            {toast && (
                <div className={`fixed top-20 right-6 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold
                    ${toast.type === "success"
                        ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-500"
                        : "bg-red-500/10 border border-red-500/30 text-red-500"}`}>
                    {toast.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    {toast.msg}
                </div>
            )}

            {/* Confirm delete */}
            {confirmDeleteId && (
                <div className="fixed inset-0 bg-black/60 z-[180] flex items-center justify-center p-4"
                    onClick={() => setConfirmDeleteId(null)}>
                    <div className="bg-white dark:bg-[#161926] rounded-3xl p-6 w-full max-w-sm border border-gray-200 dark:border-white/10 shadow-2xl"
                        onClick={e => e.stopPropagation()}>
                        <div className="text-center mb-5">
                            <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center mx-auto mb-3">
                                <Trash2 size={22} className="text-red-500" />
                            </div>
                            <h3 className="text-base font-black text-slate-900 dark:text-white mb-1">Supprimer la zone ?</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Cette action est irreversible.</p>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setConfirmDeleteId(null)}
                                className="flex-1 py-2.5 rounded-xl border text-xs font-black uppercase tracking-wider border-gray-200 dark:border-white/10 text-slate-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-all">
                                Annuler
                            </button>
                            <button onClick={() => handleDelete(confirmDeleteId)}
                                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-black uppercase tracking-wider transition-all">
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modale creation/edition */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black/60 z-[170] flex items-center justify-center p-4"
                    onClick={() => setModalOpen(false)}>
                    <div className="bg-white dark:bg-[#161926] rounded-3xl w-full max-w-lg border border-gray-200 dark:border-white/10 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                        onClick={e => e.stopPropagation()}>
                        {/* Header modale */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/5 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-cyan-500/10">
                                    <Truck size={16} className="text-cyan-500" />
                                </div>
                                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                                    {editZone ? "Modifier la zone" : "Ajouter une zone"}
                                </h3>
                            </div>
                            <button onClick={() => setModalOpen(false)}
                                className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 transition-colors">
                                <X size={16} />
                            </button>
                        </div>

                        {/* Corps modale */}
                        <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Nom de la zone *" name="zoneName" placeholder="Ex: Akwa Nord" required />
                                <Field label="Ville *" name="city" placeholder="Ex: Douala" required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Quartier / Localite" name="neighborhood" placeholder="Ex: Bonamoussadi" />
                                <Field label="Region" name="region" placeholder="Ex: Littoral" />
                            </div>
                            <Field label="Pays" name="country" placeholder="Cameroun" />
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-slate-500 dark:text-slate-400">
                                    Description
                                </label>
                                <textarea
                                    value={form.description}
                                    onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                                    placeholder="Indications complementaires..."
                                    rows={2}
                                    className="w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-none resize-none
                                        bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10
                                        text-slate-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600
                                        focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Frais livraison (FCFA)" name="deliveryFee" type="number" placeholder="Ex: 1500" />
                                <Field label="Delai estime (jours)" name="estimatedDays" type="number" placeholder="Ex: 2" />
                            </div>

                            {/* Toggle active */}
                            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-white/3 border border-gray-200 dark:border-white/5">
                                <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">Zone active</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Disponible pour les commandes</p>
                                </div>
                                <button type="button"
                                    onClick={() => setForm(p => ({ ...p, isActive: !p.isActive }))}
                                    className={`relative w-11 h-6 rounded-full transition-colors ${form.isActive ? "bg-indigo-600" : "bg-gray-300 dark:bg-white/20"}`}>
                                    <span className="absolute top-0.5 left-0 w-5 h-5 bg-white rounded-full shadow transition-transform"
                                        style={{ transform: form.isActive ? "translateX(22px)" : "translateX(2px)" }} />
                                </button>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setModalOpen(false)}
                                    className="flex-1 py-3 rounded-2xl border text-xs font-black uppercase tracking-wider border-gray-200 dark:border-white/10 text-slate-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-all">
                                    Annuler
                                </button>
                                <button type="submit" disabled={saving}
                                    className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider transition-all disabled:opacity-60">
                                    {saving ? "Enregistrement..." : editZone ? "Mettre a jour" : "Creer la zone"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* En-tête page */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black italic tracking-tighter text-slate-900 dark:text-white">
                        Zones de livraison.
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Gerez les villes et localites desservies.
                    </p>
                </div>
                <button onClick={openCreate}
                    className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-indigo-500/30 active:scale-95">
                    <Plus size={16} />
                    Ajouter une zone
                </button>
            </div>

            {/* Barre recherche + filtres */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                    <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Rechercher par ville, zone, quartier..."
                        className="w-full pl-11 pr-4 py-3 rounded-2xl border text-sm transition-all outline-none
                            bg-white dark:bg-[#161926] border-gray-200 dark:border-white/10
                            text-slate-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600
                            focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                    />
                </div>
                <div className="flex gap-2">
                    {["all", "active", "inactive"].map(f => (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`px-4 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all ${
                                filter === f
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                                    : "bg-white dark:bg-[#161926] border border-gray-200 dark:border-white/10 text-slate-600 dark:text-gray-300 hover:border-indigo-500/50"
                            }`}>
                            {f === "all" ? "Toutes" : f === "active" ? "Actives" : "Inactives"}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tableau */}
            <div className={`rounded-3xl border overflow-hidden ${isDark ? "bg-[#111421] border-white/5" : "bg-white border-gray-200 shadow-sm"}`}>
                {loading ? (
                    <div className="flex items-center justify-center py-20 gap-3 text-gray-400">
                        <Loader2 size={20} className="animate-spin" />
                        <span className="text-sm font-medium">Chargement des zones...</span>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-20">
                        <Truck size={36} className="mx-auto mb-3 text-gray-400 dark:text-gray-600" />
                        <p className="font-black text-lg text-slate-900 dark:text-white">Aucune zone</p>
                        <p className="text-sm text-gray-500 mt-1">
                            {search || filter !== "all"
                                ? "Modifier vos filtres"
                                : "Ajoutez votre premiere zone de livraison"}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className={`border-b ${isDark ? "border-white/5" : "border-gray-100"}`}>
                                    {["Zone / Nom", "Ville", "Quartier", "Region", "Frais", "Delai", "Statut", "Actions"].map(h => (
                                        <th key={h} className="text-left px-5 py-3.5 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-gray-500">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((z, i) => (
                                    <tr key={z.id}
                                        className={`border-b transition-colors ${
                                            isDark ? "border-white/5 hover:bg-white/3" : "border-gray-50 hover:bg-gray-50"
                                        } ${i === filtered.length - 1 ? "border-0" : ""}`}>
                                        <td className="px-5 py-4">
                                            <span className="font-bold text-slate-900 dark:text-white">{z.zoneName || "—"}</span>
                                        </td>
                                        <td className="px-5 py-4 text-slate-600 dark:text-gray-300">{z.city || "—"}</td>
                                        <td className="px-5 py-4 text-slate-500 dark:text-gray-400 text-xs">{z.neighborhood || "—"}</td>
                                        <td className="px-5 py-4 text-slate-500 dark:text-gray-400 text-xs">{z.region || "—"}</td>
                                        <td className="px-5 py-4 font-bold text-slate-800 dark:text-white">
                                            {z.deliveryFee != null ? `${Number(z.deliveryFee).toLocaleString("fr-FR")} FCFA` : "—"}
                                        </td>
                                        <td className="px-5 py-4 text-xs text-slate-500 dark:text-gray-400">
                                            {z.estimatedDays != null ? `${z.estimatedDays} j` : "—"}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                z.isActive
                                                    ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                                                    : "bg-gray-500/10 text-gray-500 border border-gray-500/20"
                                            }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${z.isActive ? "bg-emerald-500" : "bg-gray-400"}`} />
                                                {z.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-1.5">
                                                <button onClick={() => openEdit(z)} title="Modifier"
                                                    className="p-2 rounded-xl hover:bg-indigo-500/10 text-gray-400 hover:text-indigo-500 transition-colors">
                                                    <Edit2 size={14} />
                                                </button>
                                                <button onClick={() => handleToggle(z)}
                                                    title={z.isActive ? "Desactiver" : "Activer"}
                                                    className={`p-2 rounded-xl transition-colors ${z.isActive
                                                        ? "hover:bg-amber-500/10 text-gray-400 hover:text-amber-500"
                                                        : "hover:bg-emerald-500/10 text-gray-400 hover:text-emerald-500"}`}>
                                                    {z.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                                                </button>
                                                <button onClick={() => setConfirmDeleteId(z.id)} title="Supprimer"
                                                    className="p-2 rounded-xl hover:bg-red-500/10 text-gray-400 hover:text-red-500 transition-colors">
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {!loading && zones.length > 0 && (
                <p className="text-xs text-gray-400 mt-3 text-center">
                    {filtered.length} zone{filtered.length > 1 ? "s" : ""} sur {zones.length} —{" "}
                    {zones.filter(z => z.isActive).length} active{zones.filter(z => z.isActive).length > 1 ? "s" : ""}
                </p>
            )}
        </div>
    );
};

export default ShippingZones;
