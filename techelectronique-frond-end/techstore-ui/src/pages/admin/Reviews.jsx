import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import AdminService from '../../services/admin.service';
import { Star, Trash2, Eye, Check, X, Filter } from 'lucide-react';

/**
 * Page de gestion des avis et commentaires clients
 */
const Reviews = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, approved, rejected

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        setLoading(true);
        try {
            // TODO: Implémenter l'endpoint backend
            // const response = await AdminService.getReviews();
            // setReviews(response.data || []);
            setReviews([]); // Mock vide pour l'instant
        } catch (error) {
            console.error('Failed to fetch reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredReviews = reviews.filter(review => {
        if (filter === 'all') return true;
        return review.status === filter;
    });

    return (
        <div className="w-full space-y-6 p-6">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className={`text-4xl sm:text-5xl font-black italic tracking-tighter ${
                        isDark ? 'text-white' : 'text-slate-800'
                    }`}>
                        Avis & Commentaires<span className="text-yellow-500">.</span>
                    </h1>
                    <p className="text-xs text-slate-400 font-bold mt-1">
                        Gérez les évaluations et retours clients
                    </p>
                </div>
            </div>

            {/* FILTERS */}
            <div className="flex gap-3 flex-wrap">
                <FilterButton 
                    active={filter === 'all'} 
                    onClick={() => setFilter('all')}
                    theme={theme}
                >
                    Tous
                </FilterButton>
                <FilterButton 
                    active={filter === 'pending'} 
                    onClick={() => setFilter('pending')}
                    theme={theme}
                >
                    En attente
                </FilterButton>
                <FilterButton 
                    active={filter === 'approved'} 
                    onClick={() => setFilter('approved')}
                    theme={theme}
                >
                    Approuvés
                </FilterButton>
                <FilterButton 
                    active={filter === 'rejected'} 
                    onClick={() => setFilter('rejected')}
                    theme={theme}
                >
                    Rejetés
                </FilterButton>
            </div>

            {/* REVIEWS LIST */}
            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin text-indigo-500">
                        <Star size={40} />
                    </div>
                </div>
            ) : filteredReviews.length === 0 ? (
                <div className={`p-16 rounded-[2.5rem] border text-center ${
                    isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100'
                }`}>
                    <Star className="mx-auto mb-4 text-yellow-500" size={48} />
                    <h3 className={`text-2xl font-black italic mb-2 ${
                        isDark ? 'text-white' : 'text-slate-800'
                    }`}>
                        Aucun avis pour le moment
                    </h3>
                    <p className="text-slate-400 text-sm">
                        Les avis clients apparaîtront ici une fois qu'ils auront évalué vos produits
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredReviews.map(review => (
                        <ReviewCard key={review.id} review={review} theme={theme} />
                    ))}
                </div>
            )}
        </div>
    );
};

const FilterButton = ({ active, onClick, children, theme }) => (
    <button
        onClick={onClick}
        className={`px-6 py-2.5 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all ${
            active 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                : theme === 'dark'
                    ? 'bg-white/5 text-gray-400 hover:bg-white/10'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
        }`}
    >
        {children}
    </button>
);

const ReviewCard = ({ review, theme }) => {
    const isDark = theme === 'dark';
    
    return (
        <div className={`p-6 rounded-[2rem] border ${
            isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100'
        }`}>
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    size={16}
                                    className={i < review.rating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-600'}
                                />
                            ))}
                        </div>
                        <span className={`font-bold text-sm ${isDark ? 'text-white' : 'text-slate-800'}`}>
                            {review.userName}
                        </span>
                        <span className="text-xs text-slate-400">
                            {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                    </div>
                    <p className={`text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                        {review.comment}
                    </p>
                    <p className="text-xs text-slate-400">
                        Produit : <span className="font-bold">{review.productName}</span>
                    </p>
                </div>
                
                <div className="flex gap-2">
                    <button 
                        className="p-2.5 bg-green-500/10 text-green-500 rounded-xl hover:bg-green-500 hover:text-white transition-all"
                        title="Approuver"
                    >
                        <Check size={18} />
                    </button>
                    <button 
                        className="p-2.5 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                        title="Rejeter"
                    >
                        <X size={18} />
                    </button>
                    <button 
                        className="p-2.5 bg-gray-500/10 text-gray-500 rounded-xl hover:bg-gray-500 hover:text-white transition-all"
                        title="Supprimer"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Reviews;
