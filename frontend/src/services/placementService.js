import { api } from './api';

export const placementService = {
  async getPlacements() {
    const { data } = await api.get('/placements');
    return data.data || [];
  },

  async applyToPlacement(placementId) {
    const { data } = await api.post('/placements/apply', { placementId });
    return data.data;
  },

  async getMyApplications() {
    const { data } = await api.get('/placements/my-applications');
    return data.data || [];
  },

  async getPlacementApplications(placementId) {
    const { data } = await api.get(`/placements/${placementId}/applications`);
    return data.data;
  }
};