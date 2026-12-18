import api from '../api/axiosConfig';

/**
 * FavoriteService — favoris clients branchés sur le backend Spring Boot.
 * Endpoints réels : GET /favorites, POST /favorites/{id},
 * DELETE /favorites/{id}, POST /favorites/sync, GET /favorites/top.
 */
const FavoriteService = {

    getMyFavorites: async () => {
        const response = await api.get('/favorites');
        return response.data;
    },

    addFavorite: async (productId) => {
        const response = await api.post(`/favorites/${productId}`);
        return response.data;
    },

    removeFavorite: async (productId) => {
        const response = await api.delete(`/favorites/${productId}`);
        return response.data;
    },

    syncFavorites: async (productIds) => {
        const response = await api.post('/favorites/sync', { productIds });
        return response.data;
    },

    getTopFavorites: async (limit = 12) => {
        const response = await api.get(`/favorites/top`, { params: { limit } });
        return response.data;
    },
};

export default FavoriteService;
