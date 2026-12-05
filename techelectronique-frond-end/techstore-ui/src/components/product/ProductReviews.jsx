import React, { useState, useEffect } from 'react';
import { Star, MessageCircle, ThumbsUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import ReviewService from '../../services/review.service';

/**
 * Composant pour afficher et soumettre des avis sur un produit
 */
const ProductReviews = ({ productId }) => {
    const { user } = useAuth();
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchReviews();
    }, [productId]);

    const fetchReviews = async () => {
        setLoading(true);
        try {
            const response = await ReviewService.getProductReviews(productId);
            if (response.status === 'success') {
                setReviews(response.data || []);
            }
        } catch (error) {
            console.error('Failed to fetch reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!user) {
            alert('Veuillez vous connecter pour laisser un avis');
            return;
        }
        
        if (rating === 0) {
            alert('Veuillez sélectionner une note');
            return;
        }

        setSubmitting(true);
        try {
            await ReviewService.createReview({
                productId,
                rating,
                comment
            });
            
            // Réinitialiser le formulaire
            setRating(0);
            setComment('');
            
            // Recharger les avis
            await fetchReviews();
            
            alert('Merci pour votre avis ! Il sera publié après modération.');
        } catch (error) {
            console.error('Failed to submit review:', error);
            alert('Erreur lors de l\'envoi de votre avis');
        } finally {
            setSubmitting(false);
        }
    };

    const averageRating = reviews.length > 0 
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : 0;

    return (
        <div className="space-y-8">
            {/* RÉSUMÉ DES NOTES */}
            <div className={`p-6 rounded-[2rem] border ${
                isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100'
            }`}>
                <div className="flex items-center gap-6">
                    <div className="text-center">
                        <div className={`text-5xl font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>
                            {averageRating}
                        </div>
                        <div className="flex gap-1 mt-2 justify-center">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    size={20}
                                    className={i < Math.round(averageRating) ? 'fill-yellow-500 text-yellow-500' : 'text-gray-600'}
                                />
                            ))}
                        </div>
                        <p className="text-xs text-slate-400 mt-2">
                            {reviews.length} avis
                        </p>
                    </div>
                    
                    <div className="flex-1 space-y-2">
                        {[5, 4, 3, 2, 1].map(star => {
                            const count = reviews.filter(r => r.rating === star).length;
                            const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                            
                            return (
                                <div key={star} className="flex items-center gap-3">
                                    <span className="text-xs font-bold w-8">{star} ★</span>
                                    <div className={`flex-1 h-2 rounded-full overflow-hidden ${
                                        isDark ? 'bg-white/5' : 'bg-slate-100'
                                    }`}>
                                        <div 
                                            className="h-full bg-yellow-500 rounded-full transition-all"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                    <span className="text-xs text-slate-400 w-12">{count}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* FORMULAIRE D'AVIS */}
            {user && (
                <div className={`p-6 rounded-[2rem] border ${
                    isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100'
                }`}>
                    <h3 className={`text-xl font-black italic mb-4 ${
                        isDark ? 'text-white' : 'text-slate-800'
                    }`}>
                        <MessageCircle className="inline mr-2" size={20} />
                        Donnez votre avis
                    </h3>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* SÉLECTION DES ÉTOILES */}
                        <div>
                            <label className="block text-sm font-bold mb-2 text-slate-400">
                                Votre note *
                            </label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        className="transition-transform hover:scale-125"
                                    >
                                        <Star
                                            size={32}
                                            className={
                                                star <= (hoverRating || rating)
                                                    ? 'fill-yellow-500 text-yellow-500'
                                                    : 'text-gray-600'
                                            }
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* COMMENTAIRE */}
                        <div>
                            <label className="block text-sm font-bold mb-2 text-slate-400">
                                Votre commentaire
                            </label>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                rows={4}
                                placeholder="Partagez votre expérience avec ce produit..."
                                className={`w-full px-4 py-3 rounded-2xl border outline-none transition-all ${
                                    isDark 
                                        ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-indigo-500' 
                                        : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-indigo-500'
                                }`}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting || rating === 0}
                            className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-600 text-white rounded-2xl font-bold transition-all"
                        >
                            {submitting ? 'Envoi en cours...' : 'Publier mon avis'}
                        </button>
                    </form>
                </div>
            )}

            {/* LISTE DES AVIS */}
            <div className="space-y-4">
                <h3 className={`text-2xl font-black italic ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    Avis clients ({reviews.length})
                </h3>
                
                {loading ? (
                    <div className="text-center py-8">
                        <div className="animate-spin text-indigo-500 mx-auto">
                            <Star size={32} />
                        </div>
                    </div>
                ) : reviews.length === 0 ? (
                    <div className={`p-12 rounded-[2rem] border text-center ${
                        isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100'
                    }`}>
                        <Star className="mx-auto mb-3 text-slate-400" size={48} />
                        <p className="text-slate-400">Aucun avis pour le moment</p>
                        <p className="text-xs text-slate-500 mt-2">
                            Soyez le premier à partager votre expérience !
                        </p>
                    </div>
                ) : (
                    reviews.map(review => (
                        <ReviewCard key={review.id} review={review} theme={theme} />
                    ))
                )}
            </div>
        </div>
    );
};

const ReviewCard = ({ review, theme }) => {
    const isDark = theme === 'dark';
    
    return (
        <div className={`p-6 rounded-[2rem] border ${
            isDark ? 'bg-[#161926] border-white/5' : 'bg-white border-slate-100'
        }`}>
            <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                            isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'
                        }`}>
                            {review.userName?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                            <p className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                {review.userName || 'Utilisateur'}
                            </p>
                            <p className="text-xs text-slate-400">
                                {new Date(review.createdAt).toLocaleDateString('fr-FR', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                            <Star
                                key={i}
                                size={16}
                                className={i < review.rating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-600'}
                            />
                        ))}
                    </div>
                </div>
            </div>
            
            {review.comment && (
                <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                    {review.comment}
                </p>
            )}
            
            {review.verified && (
                <div className="mt-3 flex items-center gap-2 text-xs text-emerald-500">
                    <ThumbsUp size={14} />
                    <span>Achat vérifié</span>
                </div>
            )}
        </div>
    );
};

export default ProductReviews;
