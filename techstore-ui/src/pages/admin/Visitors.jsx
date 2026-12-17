import React, { useState, useEffect, useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import AdminService from '../../services/admin.service';
import {
    Users, Eye, Activity, RefreshCw, Globe, Monitor,
    MapPin, Clock, Wifi
} from 'lucide-react';

/**
 * Page Analytics des visiteurs — 100 % données réelles du backend :
 * - /admin/analytics (compteurs du jour, sources de trafic)
 * - /admin/analytics/online-users (utilisateurs connectés actifs)
 * - /admin/analytics/visitor-sessions (sessions actives : page, appareil, IP anonymisée)
 */
const Visitors = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const [analytics, setAnalytics] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState(0);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(new Date());
    const [sessionsError, setSessionsError] = useState(false);

    const fetchData = async () => {
        try {
            const [analyticsRes, onlineRes, sessionsRes] = await Promise.all([
                AdminService.getAnalytics(),
                AdminService.getOnlineUsers(),
                AdminService.getVisitorSessions().catch(() => null),
            ]);

            if (analyticsRes?.status === 'success') setAnalytics(analyticsRes.data);
            if (onlineRes?.status === 'success') setOnlineUsers(onlineRes.data?.onlineUsers || 0);

            if (sessionsRes?.status === 'success' && Array.isArray(sessionsRes.data)) {
                setSessions(sessionsRes.data);
                setSessionsError(false);
            } else if (sessionsRes === null || sessionsRes === undefined) {
                setSessionsError(true);
            }
            setLastUpdate(new Date());
        } catch (error) {
            console.error('Erreur analytics :', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    // Répartition par appareil calculée depuis les vrais user-agents des sessions
    const deviceSplit = useMemo(() => {
        if (!sessions.length) return null;
        const detect = (ua = '') => {
            const s = ua.toLowerCase();
            if (/ipad|tablet|(android(?!.*mobile))/.test(s)) return 'tablette';
            if (/mobi|iphone|android|windows phone/.test(s)) return 'mobile';
            return 'desktop';
        };
        const counts = { desktop: 0, mobile: 0, tablette: 0 };
        sessions.forEach(s => { counts[detect(s.userAgent)] += 1; });
        const total = sessions.length;
        return Object.entries(counts).map(([k, v]) => ({ label: k, count: v, pct: Math.round((v / total) * 100) }));
    }, [sessions]);

    const deviceIcon = (label) =>
        label === 'mobile' ? 'Mobile' : label === 'tablette' ? 'Tablette' : 'Ordinateur';

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[70vh]">
                <RefreshCw className="animate-spin text-indigo-500" size={40} />
            </div>
        );
    }

    return (
        <div className="w-full space-y-8 p-6 max-w-7xl mx-auto">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className={`text-3xl sm:text-5xl font-black italic tracking-tighter ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        Analytics Visiteurs<span className="text-indigo-500">.</span>
                    </h1>
                    <p className="text-xs text-slate-400 font-bold mt-1">
                        Temps réel · mise à jour automatique toutes les 30 s · dernier relevé {lastUpdate.toLocaleTimeString('fr-FR')}
                    </p>
                </div>

                <button
                    onClick={fetchData}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/30"
                >
                    <RefreshCw size={16} />
                    <span>Actualiser</span>
                </button>
            </div>

            {/* STATS CARDS (champs réels du backend) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Comptes en ligne" value={onlineUsers} subtitle="Actifs (5 dernières minutes)" icon={<Users size={24} />} color="#10b981" theme={theme} pulse={onlineUsers > 0} />
                <StatCard title="Sessions actives" value={analytics?.activeVisitors ?? 0} subtitle={`dont ${analytics?.authenticatedUsers ?? 0} client(s) connecté(s)`} icon={<Activity size={24} />} color="#f59e0b" theme={theme} />
                <StatCard title="Sessions aujourd'hui" value={analytics?.totalSessionsToday ?? 0} subtitle={`${analytics?.totalPageViewsToday ?? 0} pages vues`} icon={<Eye size={24} />} color="#8b5cf6" theme={theme} />
                <StatCard title="Pages / session" value={(analytics?.avgPageViewsPerSession ?? 0).toFixed(1)} subtitle={`${analytics?.newVisitorsToday ?? 0} nouveau(x) · ${analytics?.returningVisitorsToday ?? 0} récurrent(s)`} icon={<Clock size={24} />} color="#06b6d4" theme={theme} />
            </div>

            {/* SESSIONS ACTIVES : qui est sur le site maintenant */}
            <div className={`p-6 sm:p-8 rounded-[2.5rem] border ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
                <h2 className={`text-xl sm:text-2xl font-black italic mb-1 flex items-center gap-3 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    <Wifi className="text-indigo-500" size={26} />
                    Présence en direct
                </h2>
                <p className="text-[11px] text-slate-400 font-bold mb-6">
                    Sessions des 30 dernières minutes · IP anonymisée (dernier octet masqué) · aucune donnée personnelle
                </p>

                {sessionsError ? (
                    <p className="text-xs font-bold text-slate-400 py-6 text-center">
                        Détail des sessions indisponible (backend à réveiller ou version backend non déployée).
                    </p>
                ) : sessions.length === 0 ? (
                    <p className="text-xs font-bold text-slate-400 py-6 text-center">Aucun visiteur actif pour le moment.</p>
                ) : (
                    <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full text-left min-w-[820px]">
                            <thead className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                                <tr className={`border-b ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
                                    <th className="p-3">Visiteur</th>
                                    <th className="p-3">Type</th>
                                    <th className="p-3">Page en cours</th>
                                    <th className="p-3 text-center">Pages vues</th>
                                    <th className="p-3">Appareil</th>
                                    <th className="p-3">Source</th>
                                    <th className="p-3">IP</th>
                                    <th className="p-3 text-center">Dernière activité</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y text-xs ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                                {sessions.map(s => (
                                    <tr key={s.id || s.sessionId}>
                                        <td className="p-3 font-mono opacity-60">{s.userId ? `Compte #${s.userId}` : s.sessionId}</td>
                                        <td className="p-3">
                                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase border ${
                                                s.type === 'ADMIN' ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                                                : s.type === 'AUTHENTICATED' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                                                : 'bg-slate-500/10 text-slate-400 border-slate-500/30'
                                            }`}>
                                                {s.type === 'ADMIN' ? 'Admin' : s.type === 'AUTHENTICATED' ? 'Connecté' : 'Anonyme'}
                                            </span>
                                        </td>
                                        <td className="p-3 max-w-[220px] truncate opacity-70">{s.lastPageUrl || '—'}</td>
                                        <td className="p-3 text-center font-black text-indigo-500">{s.pageViews ?? 0}</td>
                                        <td className="p-3 opacity-70">{deviceFromAgent(s.userAgent)}</td>
                                        <td className="p-3 opacity-70 capitalize">{s.trafficSource || 'direct'}</td>
                                        <td className="p-3 font-mono opacity-50">{s.ipAnonymized || '—'}</td>
                                        <td className="p-3 text-center opacity-70">
                                            {s.lastActivityAt ? new Date(s.lastActivityAt).toLocaleTimeString('fr-FR') : '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* SOURCES DE TRAFIC */}
                <div className={`p-6 sm:p-8 rounded-[2.5rem] border ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
                    <h3 className={`text-xl font-black italic mb-6 flex items-center gap-3 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        <Globe className="text-indigo-500" size={24} />
                        Sources de trafic (aujourd'hui)
                    </h3>
                    {analytics?.trafficSources && Object.keys(analytics.trafficSources).length > 0 ? (
                        <div className="space-y-3">
                            {Object.entries(analytics.trafficSources)
                                .sort((a, b) => b[1] - a[1])
                                .map(([source, count]) => {
                                    const total = Object.values(analytics.trafficSources).reduce((a, b) => a + b, 0) || 1;
                                    return (
                                        <DeviceBar key={source} label={source} value={Math.round((count / total) * 100)} count={count} color="#6366f1" theme={theme} />
                                    );
                                })}
                        </div>
                    ) : (
                        <p className="text-xs font-bold text-slate-400 py-6 text-center">Aucune donnée de trafic disponible</p>
                    )}
                </div>

                {/* APPAREILS (calculés depuis les sessions réelles) */}
                <div className={`p-6 sm:p-8 rounded-[2.5rem] border ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
                    <h3 className={`text-xl font-black italic mb-6 flex items-center gap-3 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        <Monitor className="text-emerald-500" size={24} />
                        Par appareil (sessions actives)
                    </h3>
                    {deviceSplit ? (
                        <div className="space-y-4">
                            {deviceSplit.map(d => (
                                <DeviceBar key={d.label} label={d.label} value={d.pct} count={d.count} color={d.label === 'desktop' ? '#10b981' : d.label === 'mobile' ? '#f59e0b' : '#8b5cf6'} theme={theme} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs font-bold text-slate-400 py-6 text-center">Aucune session active à analyser</p>
                    )}
                </div>
            </div>

            {/* TOP PAGES */}
            <div className={`p-6 sm:p-8 rounded-[2.5rem] border ${isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
                <h3 className={`text-xl font-black italic mb-6 flex items-center gap-3 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    <MapPin className="text-indigo-500" size={24} />
                    Pages visitées aujourd'hui
                </h3>
                {analytics?.topPages && Object.keys(analytics.topPages).length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {Object.entries(analytics.topPages).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([page, count]) => (
                            <div key={page} className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                                <span className="text-[11px] font-bold truncate opacity-70">{page}</span>
                                <span className="text-lg font-black italic text-indigo-500 shrink-0">{count}</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-xs font-bold text-slate-400 py-6 text-center">Aucune page enregistrée aujourd'hui</p>
                )}
            </div>
        </div>
    );
};

const deviceFromAgent = (ua = '') => {
    const s = ua.toLowerCase();
    if (/ipad|tablet|(android(?!.*mobile))/.test(s)) return 'Tablette';
    if (/mobi|iphone|android|windows phone/.test(s)) return 'Mobile';
    if (s) return 'Ordinateur';
    return '—';
};

const StatCard = ({ title, value, subtitle, icon, color, theme, pulse = false }) => {
    const isDark = theme === 'dark';
    return (
        <div className={`p-6 rounded-[2rem] border transition-all ${isDark ? 'bg-[#161926] border-white/5 shadow-lg' : 'bg-white border-slate-100 shadow-sm'}`}>
            <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-xl bg-white/5 relative" style={{ color }}>
                    {icon}
                    {pulse && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-pulse"
                            style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }} />
                    )}
                </div>
            </div>
            <div className={`text-3xl font-black italic mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>{value}</div>
            <p className={`text-xs font-bold mb-1 ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>{title}</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black truncate">{subtitle}</p>
        </div>
    );
};

const DeviceBar = ({ label, value, count, color, theme }) => {
    const isDark = theme === 'dark';
    return (
        <div>
            <div className="flex justify-between mb-2">
                <span className={`text-xs font-bold capitalize ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>{label}</span>
                <span className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    {value}%{count !== undefined ? ` (${count})` : ''}
                </span>
            </div>
            <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${value}%`, backgroundColor: color }} />
            </div>
        </div>
    );
};

export default Visitors;
