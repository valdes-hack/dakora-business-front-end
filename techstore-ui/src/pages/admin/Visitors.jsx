import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import AdminService from '../../services/admin.service';
import { 
    Users, Eye, Clock, TrendingUp, Activity, RefreshCw, 
    Globe, Monitor, Smartphone, Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Page Analytics des visiteurs
 * - Statistiques en temps réel
 * - Visiteurs actifs, sessions totales
 * - Sources de trafic (direct, google, social, etc.)
 */
const Visitors = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    
    const [analytics, setAnalytics] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState(0);
    const [loading, setLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(new Date());

    const fetchData = async () => {
        try {
            const [analyticsRes, onlineRes] = await Promise.all([
                AdminService.getAnalytics(),
                AdminService.getOnlineUsers()
            ]);
            
            if (analyticsRes.status === 'success') {
                setAnalytics(analyticsRes.data);
            }
            
            if (onlineRes.status === 'success') {
                setOnlineUsers(onlineRes.data.onlineUsers || 0);
            }
            
            setLastUpdate(new Date());
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        
        // Rafraîchir toutes les 30 secondes
        const interval = setInterval(fetchData, 30000);
        
        return () => clearInterval(interval);
    }, []);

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
                    <h1 className={`text-4xl sm:text-5xl font-black italic tracking-tighter ${
                        isDark ? 'text-white' : 'text-slate-800'
                    }`}>
                        Analytics Visiteurs<span className="text-indigo-500">.</span>
                    </h1>
                    <p className="text-xs text-slate-400 font-bold mt-1">
                        Statistiques en temps réel • Dernière mise à jour : {lastUpdate.toLocaleTimeString()}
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

            {/* STATS CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Utilisateurs en ligne"
                    value={onlineUsers}
                    subtitle="Actifs (5 dernières min)"
                    icon={<Users size={24} />}
                    color="#10b981"
                    theme={theme}
                    pulse={onlineUsers > 0}
                />
                
                <StatCard
                    title="Sessions actives"
                    value={analytics?.activeVisitors || 0}
                    subtitle="Visiteurs actuels"
                    icon={<Activity size={24} />}
                    color="#f59e0b"
                    theme={theme}
                />
                
                <StatCard
                    title="Sessions totales"
                    value={analytics?.totalVisitors || 0}
                    subtitle="Toutes périodes"
                    icon={<Eye size={24} />}
                    color="#8b5cf6"
                    theme={theme}
                />
                
                <StatCard
                    title="Durée moyenne"
                    value={analytics?.avgSessionDuration ? `${analytics.avgSessionDuration}min` : 'N/A'}
                    subtitle="Par session"
                    icon={<Clock size={24} />}
                    color="#06b6d4"
                    theme={theme}
                />
            </div>

            {/* SOURCES DE TRAFIC */}
            <div className={`p-8 rounded-[2.5rem] border ${
                isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100 shadow-sm'
            }`}>
                <h2 className={`text-2xl font-black italic mb-6 flex items-center gap-3 ${
                    isDark ? 'text-white' : 'text-slate-800'
                }`}>
                    <Globe className="text-indigo-500" size={28} />
                    Sources de Trafic
                </h2>
                
                {analytics?.trafficSources && Object.keys(analytics.trafficSources).length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(analytics.trafficSources).map(([source, count]) => (
                            <motion.div
                                key={source}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`p-6 rounded-2xl border flex items-center justify-between ${
                                    isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'
                                }`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-indigo-500/10 rounded-xl">
                                        <TrendingUp className="text-indigo-500" size={20} />
                                    </div>
                                    <div>
                                        <p className={`text-sm font-bold capitalize ${
                                            isDark ? 'text-gray-300' : 'text-slate-600'
                                        }`}>
                                            {source}
                                        </p>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">
                                            Source
                                        </p>
                                    </div>
                                </div>
                                <div className={`text-3xl font-black italic ${
                                    isDark ? 'text-white' : 'text-slate-800'
                                }`}>
                                    {count}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <Globe className="mx-auto text-slate-400 mb-4" size={48} />
                        <p className="text-slate-400">Aucune donnée de trafic disponible</p>
                    </div>
                )}
            </div>

            {/* DISPOSITIFS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={`p-8 rounded-[2.5rem] border ${
                    isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100 shadow-sm'
                }`}>
                    <h3 className={`text-xl font-black italic mb-6 flex items-center gap-3 ${
                        isDark ? 'text-white' : 'text-slate-800'
                    }`}>
                        <Monitor className="text-emerald-500" size={24} />
                        Par Dispositif
                    </h3>
                    <div className="space-y-4">
                        <DeviceBar label="Desktop" value={65} color="#10b981" theme={theme} />
                        <DeviceBar label="Mobile" value={30} color="#f59e0b" theme={theme} />
                        <DeviceBar label="Tablette" value={5} color="#8b5cf6" theme={theme} />
                    </div>
                </div>

                <div className={`p-8 rounded-[2.5rem] border ${
                    isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100 shadow-sm'
                }`}>
                    <h3 className={`text-xl font-black italic mb-6 flex items-center gap-3 ${
                        isDark ? 'text-white' : 'text-slate-800'
                    }`}>
                        <Calendar className="text-indigo-500" size={24} />
                        Tendances
                    </h3>
                    <div className="space-y-4">
                        <TrendItem label="Aujourd'hui" value="+24%" positive theme={theme} />
                        <TrendItem label="Cette semaine" value="+12%" positive theme={theme} />
                        <TrendItem label="Ce mois" value="-3%" positive={false} theme={theme} />
                    </div>
                </div>
            </div>
        </div>
    );
};

// Composants auxiliaires
const StatCard = ({ title, value, subtitle, icon, color, theme, pulse = false }) => {
    const isDark = theme === 'dark';
    
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`p-6 rounded-[2rem] border transition-all ${
                isDark ? 'bg-[#161926] border-white/5 shadow-lg' : 'bg-white border-slate-100 shadow-sm'
            }`}
        >
            <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-xl bg-white/5 relative" style={{ color }}>
                    {icon}
                    {pulse && (
                        <span 
                            className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-pulse"
                            style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }}
                        />
                    )}
                </div>
            </div>
            <div className={`text-3xl font-black italic mb-2 ${
                isDark ? 'text-white' : 'text-slate-800'
            }`}>
                {value}
            </div>
            <p className={`text-xs font-bold mb-1 ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                {title}
            </p>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">
                {subtitle}
            </p>
        </motion.div>
    );
};

const DeviceBar = ({ label, value, color, theme }) => {
    const isDark = theme === 'dark';
    
    return (
        <div>
            <div className="flex justify-between mb-2">
                <span className={`text-xs font-bold ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                    {label}
                </span>
                <span className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    {value}%
                </span>
            </div>
            <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: color }}
                />
            </div>
        </div>
    );
};

const TrendItem = ({ label, value, positive, theme }) => {
    const isDark = theme === 'dark';
    
    return (
        <div className={`flex justify-between items-center p-4 rounded-xl ${
            isDark ? 'bg-white/5' : 'bg-slate-50'
        }`}>
            <span className={`text-sm font-bold ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                {label}
            </span>
            <span className={`text-sm font-black ${positive ? 'text-emerald-500' : 'text-red-500'}`}>
                {value}
            </span>
        </div>
    );
};

export default Visitors;
