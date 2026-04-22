import api from './api.service';

export interface TravelPlan {
    id?: string;
    title: string;
    destination: string;
    startDate: string;
    endDate: string;
    budget: number;
    activities: any[];
    status?: 'draft' | 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
}

export const PlansService = {
    /**
     * Get all plans for the logged-in user
     */
    async getUserPlans() {
        const response = await api.get('plans');
        return response.data.data;
    },

    /**
     * Create a new plan
     */
    async createPlan(planData: TravelPlan) {
        const response = await api.post('plans', planData);
        return response.data.data;
    },

    /**
     * Get a single plan by ID
     */
    async getPlanById(id: string) {
        const response = await api.get(`plans/${id}`);
        return response.data.data;
    },

    /**
     * Search for travel routes (Discovery)
     */
    async searchRoutes(params: { from: string; to: string; date?: string; type?: string }) {
        const response = await api.get('discovery/search', { params });
        return response.data.data;
    },

    /**
     * Create a new booking for a route
     */
    async createBooking(planId: string, bookingData: any) {
        const response = await api.post(`plans/${planId}/bookings`, bookingData);
        return response.data.data;
    },

    /**
     * Get all bookings for the logged-in user
     */
    async getBookings() {
        const response = await api.get('bookings');
        return response.data.data;
    },

    /**
     * Place a direct booking (no planId needed — backend handles plan creation)
     */
    async placeBooking(data: {
        type: string;
        operator?: string;
        from: string;
        to: string;
        price?: string | number;
        departureTime?: string;
        duration?: string;
        travelClass?: string;
        seatNumber?: string;
    }) {
        const response = await api.post('bookings', data);
        return response.data.data;
    },

    /**
     * Cancel a booking
     */
    async cancelBooking(bookingId: string) {
        const response = await api.put(`bookings/${bookingId}`, { status: 'cancelled' });
        return response.data.data;
    }
};
