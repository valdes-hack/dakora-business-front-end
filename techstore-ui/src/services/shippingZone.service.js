import api from '../api/axiosConfig';

const ShippingZoneService = {
    // Public — zones actives pour le checkout client
    getActiveZones: () => api.get('/shipping-zones'),

    // Admin
    getAllZones:  ()         => api.get('/admin/shipping-zones'),
    createZone:  (data)      => api.post('/admin/shipping-zones', data),
    updateZone:  (id, data)  => api.put(`/admin/shipping-zones/${id}`, data),
    deleteZone:  (id)        => api.delete(`/admin/shipping-zones/${id}`),
    toggleZone:  (id)        => api.patch(`/admin/shipping-zones/${id}/toggle`),
};

export default ShippingZoneService;
