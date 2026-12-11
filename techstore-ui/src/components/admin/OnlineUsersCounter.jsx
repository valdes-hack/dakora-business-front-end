import React, { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import AdminService from '../../services/admin.service';

/**
 * Compteur d'utilisateurs en ligne en temps réel
 * - Rafraîchit toutes les 30 secondes
 * - Affiche le nombre d'utilisateurs actifs dans les 5 dernières minutes
 */
const OnlineUsersCounter = () => {
    const [onlineCount, setOnlineCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const fetchOnlineUsers = async () => {
        try {
            const response = await AdminService.getOnlineUsers();
            if (response.status === 'success' && response.data) {
                setOnlineCount(response.data.onlineUsers || 0);
            }
            setLoading(false);
        } catch (error) {
            console.warn('Failed to fetch online users:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        // Premier chargement
        fetchOnlineUsers();
        
        // Rafraîchir toutes les 30 secondes
        const interval = setInterval(fetchOnlineUsers, 30000);
        
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${
                isDark 
                    ? 'bg-white/5 border-white/10' 
                    : 'bg-slate-100 border-slate-200'
            }`}>
                <Users size={16} className="text-gray-400 animate-pulse" />
                <span className="text-xs font-bold text-gray-400">...</span>
            </div>
        );
    }

    return (
        <div 
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
                isDark 
                    ? 'bg-white/5 border-white/10 hover:bg-white/10' 
                    : 'bg-slate-100 border-slate-200 hover:bg-slate-200'
            }`}
            title={`${onlineCount} utilisateur${onlineCount > 1 ? 's' : ''} en ligne (activité dans les 5 dernières minutes)`}
        >
            <div className="relative">
                <Users size={16} className="text-emerald-500" />
                {onlineCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_6px_#10b981]" />
                )}
            </div>
            <span className={`text-xs font-bold ${
                onlineCount > 0 
                    ? 'text-emerald-500' 
                    : isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
                {onlineCount}
            </span>
        </div>
    );
};

export default OnlineUsersCounter;
