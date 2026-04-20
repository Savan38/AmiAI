import { api } from './api';

export const financeService = {
  async getMyFees() {
    const { data } = await api.get('/fees/my');
    return data.data || [];
  },

  async getMyFeeById(id) {
    const { data } = await api.get(`/fees/my/${id}`);
    return data.data;
  },

  async payMyFee(payload) {
    const { data } = await api.post('/fees/pay', payload);
    return data.data;
  },

  async getMyPayroll() {
    const { data } = await api.get('/payroll/my');
    return data.data || [];
  },

  async getAdminOverview() {
    const { data } = await api.get('/admin/finance/overview');
    return data.data;
  },

  async getAdminFees(params = {}) {
    const { data } = await api.get('/admin/fees', { params });
    return data.data || [];
  },

  async createAdminFee(payload) {
    const { data } = await api.post('/admin/fees', payload);
    return data.data;
  },

  async markAdminFeePaid(id) {
    const { data } = await api.patch(`/admin/fees/${id}/pay`);
    return data.data;
  },

  async applyLateFine(id, fineAmount) {
    const { data } = await api.patch(`/admin/fees/${id}/late-fine`, { fineAmount });
    return data.data;
  },

  async getAdminTransactions(params = {}) {
    const { data } = await api.get('/admin/transactions', { params });
    return data.data || [];
  },

  async getRevenueAnalytics() {
    const { data } = await api.get('/superadmin/analytics/revenue');
    return data.data;
  },

  async getDepartmentRevenue() {
    const { data } = await api.get('/superadmin/analytics/departments');
    return data.data || [];
  },

  async getKpis() {
    const { data } = await api.get('/superadmin/analytics/kpis');
    return data.data;
  }
};
