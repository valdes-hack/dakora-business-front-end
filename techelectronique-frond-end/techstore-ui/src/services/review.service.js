import api from '../api/axiosConfig';

/**
 * Service pour la gestion des avis et commentaires
 */
const ReviewService = {
    
    /**
     * Récupérer les avis d'un produit
     */
    getProductReviews: async (productId) => {
        const response = await api.get(`/products/${productId}/reviews`);
        return response.data;
    },

    /**
     * Créer un nouvel avis (nécessite authentification)
     */
    createReview: async (reviewData) => {
        const response = await api.post('/reviews', reviewData);
        return response.data;
    },

    /**
     * Modifier un avis existant
     */
    updateReview: async (reviewId, reviewData) => {
        const response = await api.put(`/reviews/${reviewId}`, reviewData);
        return response.data;
    },

    /**
     * Supprimer un avis
     */
    deleteReview: async (reviewId) => {
        const response = await api.delete(`/reviews/${reviewId}`);
        return response.data;
    },

    /**
     * Admin: Récupérer tous les avis
     */
    getAllReviews: async (status = null) => {
        const params = status ? { status } : {};
        const response = await api.get('/admin/reviews', { params });
        return response.data;
    },

    /**
     * Admin: Approuver un avis
     */
    approveReview: async (reviewId) => {
        const response = await api.patch(`/admin/reviews/${reviewId}/approve`);
        return response.data;
    },

    /**
     * Admin: Rejeter un avis
     */
    rejectReview: async (reviewId) => {
        const response = await api.patch(`/admin/reviews/${reviewId}/reject`);
        return response.data;
    },

    /**
     * Admin: Supprimer un avis
     */
    adminDeleteReview: async (reviewId) => {
        const response = await api.delete(`/admin/reviews/${reviewId}`);
        return response.data;
    }
};

export default ReviewService;
