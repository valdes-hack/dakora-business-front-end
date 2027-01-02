import React, { useState, useEffect, useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AdminService from '../../services/admin.service';
import UserForm from './UserForm';
import {
    ShieldAlert, UserPlus, RefreshCw, ChevronRight, Search,
    Trash2, Edit2, UserMinus, Clock, Users as UsersIcon, Mail,
    Wifi, Globe, Monitor, Eye as EyeIcon
} from 'lucide-react';
import { getFastCache, setFastCache } from '../../utils/fastCache';

// ── Helpers ──────────────────────────────────────────────────────
const ONLINE_WINDOW_MS = 5 * 60 * 1000;

const isOnline = (u) => !!u.lastActivityAt && (Date.now() - new Date(u.lastActivityAt).getTime()) < ONLINE_WINDOW_MS;

const roleOf = (u) => (u?.role || '').replace('ROLE_', '') || 'CLIENT';

const relativeTime = (iso) => {
    if (!iso) return 'Jamais';
    const diff = Date.now() - new Date(iso).getTime();
    const min = Math.floor(diff / 60000);
    if (min < 1) return "À l'instant";
    if (min < 60) return `il y a ${min} min`;
    const h = Math.floor(min / 60);
    if (h < 24) return `il y a ${h} h`;
    const d = Math.floor(h / 24);
    return `il y a ${d} j`;
};

const ROLE_BADGES = {
    ADMIN: { label: 'Administrateur', cls: 'bg-purple-500/15 text-purple-500 border-purple-500/30' },
    SAV_AGENT: { label: 'Agent SAV', cls: 'bg-amber-500/15 text-amber-500 border-amber-500/30' },
    CLIENT: { label: 'Client', cls: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/30' },
};

const statusOf = (u) => {
    if (u.isDeleted) return { label: 'Désactivé', cls: 'bg-gray-500/10 text-gray-400 border-gray-500/30', dot: 'bg-gray-400' };
    if (u.isGuest) return { label: 'Invité', cls: 'bg-sky-500/10 text-sky-500 border-sky-500/30', dot: 'bg-sky-400' };
    if (!u.isVerified) return { label: 'Bloqué', cls: 'bg-red-500/10 text-red-500 border-red-500/30', dot: 'bg-red-500' };
    return { label: 'Actif', cls: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30', dot: 'bg-emerald-500' };
};

const AdminUsers = () => {
    const { theme } = useTheme();
    const { role: myRole } = useAuth();
    const { notifyAction, notifyError } = useToast();
    const isDark = theme === 'dark';
    const canManage = myRole === 'ADMIN';

    const cachedUsers = getFastCache('admin_users', []);
    const [users, setUsers] = useState(cachedUsers);
    const [loading, setLoading] = useState(cachedUsers.length === 0);

    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('CLIENT'); // CLIENT | ADMIN | SAV_AGENT | GUEST | DELETED
    const [statusFilter, setStatusFilter] = useState('Tous');

    const [showForm, setShowForm] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    // Sessions visiteurs anonymes (onglet Visiteurs)
    const [visitorSessions, setVisitorSessions] = useState([]);
    const [loadingVisitors, setLoadingVisitors] = useState(false);

    const loadVisitorSessions = async () => {
        setLoadingVisitors(true);
        try {
            const res = await AdminService.getVisitorSessions();
            if (res?.status === 'success') setVisitorSessions(res.data || []);
        } catch (e) {
            console.warn('Sessions visiteurs indisponibles :', e);
        } finally {
            setLoadingVisitors(false);
        }
    };

    const loadUsers = async (isBackground = false) => {
        if (!isBackground && users.length === 0) setLoading(true);
        try {
            const res = await AdminService.getUsers();
            if (res && res.status === 'success') {
                const list = res.data || [];
                setUsers(list);
                setFastCache('admin_users', list, 300);
            }
        } catch (e) {
            console.warn('Erreur chargement utilisateurs (cache conservé) :', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadUsers(cachedUsers.length > 0); }, []);

    // Charger les sessions visiteurs quand l'onglet est actif
    useEffect(() => {
        if (activeTab === 'VISITORS') loadVisitorSessions();
    }, [activeTab]);

    // Rafraîchit régulièrement la présence "en ligne" sans recharger toute la page
    useEffect(() => {
        const t = setInterval(() => setUsers(prev => [...prev]), ONLINE_WINDOW_MS);
        return () => clearInterval(t);
    }, []);

    const counts = useMemo(() => ({
        CLIENT: users.filter(u => roleOf(u) === 'CLIENT' && !u.isDeleted).length,
        ADMIN: users.filter(u => roleOf(u) === 'ADMIN' && !u.isDeleted).length,
        SAV_AGENT: users.filter(u => roleOf(u) === 'SAV_AGENT' && !u.isDeleted).length,
        GUEST: users.filter(u => !!u.isGuest && !u.isDeleted).length,
        DELETED: users.filter(u => !!u.isDeleted).length,
    }), [users]);

    const stats = useMemo(() => ({
        total: users.filter(u => !u.isDeleted).length,
        online: users.filter(isOnline).length,
        blocked: users.filter(u => !u.isVerified && !u.isDeleted).length,
        new30d: users.filter(u => u.createdAt && (Date.now() - new Date(u.createdAt).getTime()) < 30 * 24 * 3600 * 1000).length,
    }), [users]);

    const filtered = useMemo(() => {
        const s = (search || '').trim().toLowerCase();
        return users.filter(u => {
            if (activeTab === 'GUEST' && !(u.isGuest && !u.isDeleted)) return false;
            if (activeTab === 'DELETED' && !u.isDeleted) return false;
            if (!['GUEST', 'DELETED'].includes(activeTab)) {
                if (u.isDeleted) return false;
                if (roleOf(u) !== activeTab) return false;
            }
            if (s) {
                const hay = `${u.firstName || ''} ${u.lastName || ''} ${u.email || ''} ${u.phone || ''}`.toLowerCase();
                if (!hay.includes(s)) return false;
            }
            if (statusFilter !== 'Tous') {
                if (statusFilter === 'En ligne' && !isOnline(u)) return false;
                if (statusFilter === 'Actifs' && statusOf(u).label !== 'Actif') return false;
                if (statusFilter === 'Bloqués' && statusOf(u).label !== 'Bloqué') return false;
            }
            return true;
        });
    }, [users, search, activeTab, statusFilter]);

    const handleToggleStatus = async (userId) => {
        if (!window.confirm('Changer le statut d\'accès de ce compte ?')) return;
        try {
            await AdminService.toggleUserStatus(userId);
            notifyAction('update', 'Statut du compte', 'Accès modifié');
            loadUsers(true);
        } catch (err) {
            notifyError(err.response?.data?.message || 'Erreur lors de la modification de l\'accès.', 'Erreur');
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Désactiver ce compte ? Il ne pourra plus se connecter.')) return;
        try {
            await AdminService.deleteUser(userId);
            notifyAction('delete', 'Utilisateur', 'Compte désactivé');
            loadUsers(true);
        } catch (err) {
            notifyError(err.response?.data?.message || 'Erreur lors de la désactivation.', 'Erreur');
        }
    };

    const handleSaveUser = async ({ id, ...data }) => {
        try {
            const payload = {
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                role: data.role,
            };
            await AdminService.updateUser(id, payload);
            if (data.newPassword) {
                await AdminService.resetUserPassword(id, data.newPassword);
            }
            notifyAction('update', 'Utilisateur', 'Modifications enregistrées');
            setShowForm(false);
            loadUsers(true);
        } catch (err) {
            const msg = err.response?.data?.message || 'Erreur de mise à jour.';
            notifyError(msg, 'Erreur');
        }
    };

    if (loading) return (
        <div className={`h-screen flex items-center justify-center ${isDark ? 'bg-[#0b0e14]' : 'bg-white'}`}>
            <RefreshCw className="animate-spin text-indigo-500 mr-3" />
            <span className="font-bold opacity-30 italic">CHARGEMENT DES UTILISATEURS...</span>
        </div>
    );

    const TABS = [
        { id: 'CLIENT', label: 'Clients', count: counts.CLIENT },
        { id: 'ADMIN', label: 'Admins', count: counts.ADMIN },
        { id: 'SAV_AGENT', label: 'Agents SAV', count: counts.SAV_AGENT },
        { id: 'GUEST', label: 'Invités', count: counts.GUEST },
        { id: 'DELETED', label: 'Désactivés', count: counts.DELETED },
        { id: 'VISITORS', label: 'Visiteurs', count: visitorSessions.length || '?' },
    ];

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div>
                    <h2 className={`text-3xl sm:text-4xl font-black italic tracking-tighter ${isDark ? 'text-white' : 'text-[#1e293b]'}`}>
                        Utilisateurs<span className="text-indigo-500">.</span>
                    </h2>
                    <p className={`text-xs font-bold mt-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                        Comptes, rôles et accès de toutes les personnes qui utilisent le site
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'}`}>
                        <Search size={15} className="text-indigo-500 shrink-0" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Nom, email, téléphone..."
                            className={`bg-transparent outline-none text-xs font-bold w-48 ${isDark ? 'placeholder:text-gray-500' : 'placeholder:text-slate-400'}`}
                        />
                    </div>
                    <button
                        onClick={() => loadUsers(true)}
                        className={`p-2.5 rounded-2xl border transition-all ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                        title="Rafraîchir"
                    >
                        <RefreshCw size={15} className="text-indigo-500" />
                    </button>
                </div>
            </header>

            {/* Onglets par rôle */}
            <div className={`flex gap-1.5 p-1.5 rounded-2xl overflow-x-auto custom-scrollbar ${isDark ? 'bg-black/40 border border-white/5' : 'bg-gray-100'}`}>
                {TABS.map(t => (
                    <button
                        key={t.id}
                        onClick={() => setActiveTab(t.id)}
                        className={`shrink-0 py-2.5 px-4 text-[11px] font-black rounded-xl transition-all flex items-center gap-2 ${
                            activeTab === t.id
                                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/40'
                                : `opacity-50 hover:opacity-100 ${isDark ? 'hover:bg-white/5' : 'hover:bg-white'}`
                        }`}
                    >
                        <span>{t.label}</span>
                        <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeTab === t.id ? 'bg-white/20' : isDark ? 'bg-white/10' : 'bg-gray-200'}`}>{t.count}</span>
                    </button>
                ))}
            </div>

            {/* Statistiques globales */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-6">
                <StatCard theme={theme} title="UTILISATEURS" value={stats.total} sub="Comptes actifs (hors désactivés)" icon={<UsersIcon />} color="#818cf8" />
                <StatCard theme={theme} title="EN LIGNE" value={stats.online} sub="Actifs les 5 dernières minutes" icon={<Clock />} color="#10b981" />
                <StatCard theme={theme} title="NOUVEAUX" value={stats.new30d} sub="Inscriptions (30 derniers jours)" icon={<UserPlus />} color="#6366f1" />
                <StatCard theme={theme} title="BLOQUÉS" value={stats.blocked} sub="Comptes suspendus par l'administration" icon={<ShieldAlert />} color="#f43f5e" />
            </div>

            {/* Filtres de statut */}
            <div className="flex flex-wrap items-center gap-2">
                {['Tous', 'En ligne', 'Actifs', 'Bloqués'].map(f => (
                    <button
                        key={f}
                        onClick={() => setStatusFilter(f)}
                        className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all border ${
                            statusFilter === f
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : isDark
                                    ? 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                                    : 'bg-white border-gray-200 text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        {f}
                    </button>
                ))}
                <span className="text-[10px] text-gray-500 font-bold ml-auto">{filtered.length} résultat(s)</span>
            </div>

            {/* Tableau utilisateurs */}
            <div className={`rounded-3xl border overflow-hidden shadow-2xl ${
                isDark ? 'bg-[#161926] border-white/5 shadow-black/40' : 'bg-white border-gray-100 shadow-slate-200'
            }`}>
                {activeTab === 'VISITORS' ? (
                    /* ── TABLEAU VISITEURS ANONYMES ── */
                    <div className="overflow-x-auto custom-scrollbar">
                        <div className="p-5 flex items-center justify-between border-b border-inherit">
                            <p className={`text-xs font-black uppercase tracking-widest ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                                Sessions actives (30 dernières minutes)
                            </p>
                            <button onClick={loadVisitorSessions}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-[10px] font-black uppercase hover:bg-indigo-500 transition-all">
                                <RefreshCw size={11} /> Actualiser
                            </button>
                        </div>
                        {loadingVisitors ? (
                            <div className="p-12 text-center">
                                <RefreshCw className="animate-spin text-indigo-500 mx-auto" size={28} />
                            </div>
                        ) : (
                        <table className="w-full text-left min-w-[800px]">
                            <thead className={`${isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-50 text-slate-400'} text-[11px] font-black uppercase tracking-widest`}>
                                <tr className="border-b border-inherit">
                                    <th className="p-5">Session</th>
                                    <th className="p-5 text-center">Type</th>
                                    <th className="p-5 text-center">Page actuelle</th>
                                    <th className="p-5 text-center">Source</th>
                                    <th className="p-5 text-center">Pages vues</th>
                                    <th className="p-5 text-center">Appareil</th>
                                    <th className="p-5 text-center">IP</th>
                                    <th className="p-5 text-center">Dernière activité</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-gray-100'}`}>
                                {visitorSessions.map(s => {
                                    const ua = (s.userAgent || '').toLowerCase();
                                    const device = /mobi|iphone|android/.test(ua) ? '📱 Mobile'
                                        : /ipad|tablet/.test(ua) ? '🗂 Tablette'
                                        : '🖥 Ordinateur';
                                    const typeCls = s.type === 'AUTHENTICATED'
                                        ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/30'
                                        : s.type === 'ADMIN'
                                            ? 'bg-purple-500/10 text-purple-500 border-purple-500/30'
                                            : 'bg-sky-500/10 text-sky-500 border-sky-500/30';
                                    const typeLabel = s.type === 'AUTHENTICATED' ? 'Connecté'
                                        : s.type === 'ADMIN' ? 'Admin'
                                        : 'Anonyme';
                                    return (
                                        <tr key={s.id || s.sessionId} className={`transition-all ${isDark ? 'hover:bg-[#6366f1]/5' : 'hover:bg-indigo-50/40'}`}>
                                            <td className="p-5">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
                                                        <EyeIcon size={14} className="text-indigo-500" />
                                                    </div>
                                                    <div>
                                                        <p className={`font-mono text-[10px] font-bold ${isDark ? 'text-white' : 'text-slate-700'}`}>
                                                            {s.sessionId || '—'}
                                                        </p>
                                                        <p className={`text-[9px] opacity-40`}>
                                                            {s.firstVisit ? '🆕 Nouveau visiteur' : '🔁 Récurrent'}
                                                            {s.userId ? ` · UID ${s.userId}` : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5 text-center">
                                                <span className={`inline-block px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${typeCls}`}>
                                                    {typeLabel}
                                                </span>
                                            </td>
                                            <td className="p-5 text-center">
                                                <span className={`text-[10px] font-mono ${isDark ? 'text-gray-300' : 'text-slate-600'} max-w-[160px] truncate block`}>
                                                    {s.lastPageUrl || '—'}
                                                </span>
                                            </td>
                                            <td className="p-5 text-center">
                                                <span className={`text-[10px] font-bold ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                                                    {s.trafficSource || 'Direct'}
                                                </span>
                                            </td>
                                            <td className="p-5 text-center font-black text-indigo-500 font-mono">
                                                {s.pageViews ?? 0}
                                            </td>
                                            <td className="p-5 text-center text-[10px] font-bold opacity-70">
                                                {device}
                                            </td>
                                            <td className="p-5 text-center font-mono text-[10px] opacity-50">
                                                {s.ipAnonymized || '—'}
                                            </td>
                                            <td className="p-5 text-center text-[11px] font-bold opacity-70">
                                                {s.lastActivityAt ? relativeTime(s.lastActivityAt) : '—'}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {visitorSessions.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="p-12 text-center">
                                            <Wifi size={28} className="mx-auto mb-3 opacity-20" />
                                            <p className="text-xs font-black opacity-40 uppercase tracking-widest">Aucune session active en ce moment</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                        )}
                    </div>
                ) : (
                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left min-w-[900px]">
                        <thead className={`${isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-50 text-slate-400'} text-[11px] font-black uppercase tracking-widest`}>
                            <tr className="border-b border-inherit">
                                <th className="p-5">Utilisateur</th>
                                <th className="p-5 text-center">Rôle</th>
                                <th className="p-5 text-center">Statut</th>
                                <th className="p-5 text-center">Dernière activité</th>
                                <th className="p-5 text-center">Inscrit le</th>
                                <th className="p-5 text-center">Points</th>
                                {canManage && <th className="p-5 text-center">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-gray-100'}`}>
                            {filtered.map(u => {
                                const badge = ROLE_BADGES[roleOf(u)] || ROLE_BADGES.CLIENT;
                                const status = statusOf(u);
                                const online = isOnline(u);
                                return (
                                    <tr key={u.id} className={`transition-all ${isDark ? 'hover:bg-[#6366f1]/5' : 'hover:bg-indigo-50/40'}`}>
                                        <td className="p-5">
                                            <div className="flex items-center gap-3">
                                                <div className="relative shrink-0">
                                                    <div className="w-11 h-11 rounded-2xl bg-indigo-500 text-white flex items-center justify-center font-black overflow-hidden shadow-xl shadow-indigo-500/20">
                                                        {u.profilePictureUrl
                                                            ? <img src={u.profilePictureUrl} alt={u.firstName || 'avatar'} className="w-full h-full object-cover" />
                                                            : (u.firstName || u.email || 'U').charAt(0).toUpperCase()}
                                                    </div>
                                                    {online && <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#161926] animate-pulse" />}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className={`font-black text-sm truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                                        {u.firstName || ''} {u.lastName || ''}
                                                    </p>
                                                    <p className={`text-[10px] opacity-40 truncate ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>{u.email}</p>
                                                    {u.phone && <p className="text-[10px] opacity-30 truncate">{u.phone}</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5 text-center">
                                            <span className={`inline-block px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${badge.cls}`}>
                                                {badge.label}
                                            </span>
                                        </td>
                                        <td className="p-5 text-center">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-black uppercase ${status.cls}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                                                {status.label}
                                            </span>
                                        </td>
                                        <td className="p-5 text-center text-[11px] font-bold opacity-70">
                                            {online ? <span className="text-emerald-500">En ligne</span> : relativeTime(u.lastActivityAt)}
                                        </td>
                                        <td className="p-5 text-center text-[11px] opacity-60 font-mono">
                                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-FR') : '—'}
                                        </td>
                                        <td className="p-5 text-center font-mono font-black text-indigo-500">
                                            {u.loyaltyPoints || 0}
                                        </td>
                                        {canManage && (
                                            <td className="p-5 text-center">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <button
                                                        onClick={() => { setSelectedUser(u); setShowForm(true); }}
                                                        className={`p-2.5 rounded-xl border transition-all ${isDark ? 'border-white/5 text-indigo-400 hover:border-indigo-400' : 'border-gray-200 bg-gray-50 text-indigo-500 hover:border-indigo-400'}`}
                                                        title="Modifier / réinitialiser le mot de passe"
                                                    >
                                                        <Edit2 size={15} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleToggleStatus(u.id)}
                                                        disabled={u.isDeleted}
                                                        className={`p-2.5 rounded-xl border transition-all disabled:opacity-30 ${isDark ? 'border-white/5' : 'border-gray-200 bg-gray-50'} ${u.isVerified ? 'text-amber-500 hover:bg-amber-500/10' : 'text-emerald-500 hover:bg-emerald-500/10'}`}
                                                        title={u.isVerified ? 'Bloquer l\'accès' : 'Débloquer l\'accès'}
                                                    >
                                                        {u.isVerified ? <UserMinus size={15} /> : <UserPlus size={15} />}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteUser(u.id)}
                                                        disabled={u.isDeleted}
                                                        className={`p-2.5 rounded-xl border transition-all disabled:opacity-30 ${isDark ? 'border-white/5' : 'border-gray-200 bg-gray-50'} text-rose-400 hover:bg-rose-500 hover:text-white`}
                                                        title="Désactiver le compte"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                );
                            })}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={canManage ? 7 : 6} className="p-12 text-center">
                                        <Mail size={28} className="mx-auto mb-3 opacity-20" />
                                        <p className="text-xs font-black opacity-40 uppercase tracking-widest">Aucun utilisateur pour ce filtre</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                )}
            </div>

            {showForm && selectedUser && (
                <UserForm
                    user={selectedUser}
                    onClose={() => setShowForm(false)}
                    onSave={handleSaveUser}
                    theme={theme}
                />
            )}
        </div>
    );
};

const StatCard = ({ title, value, sub, icon, color, theme }) => {
    const isDark = theme === 'dark';
    return (
        <div className={`p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border transition-all shadow-lg flex flex-col justify-between ${
            isDark ? 'bg-[#161926] border-white/5 shadow-black/40' : 'bg-white border-gray-100 shadow-sm'
        }`}>
            <div className="flex justify-between items-start w-full gap-2">
                <div className="min-w-0 flex-1">
                    <p className="text-[9px] sm:text-[10px] font-black uppercase opacity-40 tracking-widest mb-1 truncate">{title}</p>
                    <div className={`text-base sm:text-2xl md:text-3xl font-black tracking-tight truncate leading-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        {value}
                    </div>
                </div>
                <div className="flex-shrink-0 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-white/5 ml-2 flex items-center justify-center shadow-inner [&>svg]:w-4 [&>svg]:h-4 sm:[&>svg]:w-5 sm:[&>svg]:h-5" style={{ color }}>
                    {icon}
                </div>
            </div>
            <p className="text-[9px] sm:text-[10px] font-bold opacity-40 mt-3 sm:mt-4 flex items-center uppercase tracking-tight truncate">
                <ChevronRight size={12} className="mr-0.5 text-indigo-500 flex-shrink-0" /> {sub}
            </p>
        </div>
    );
};

export default AdminUsers;
