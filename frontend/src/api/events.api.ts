import {apiClient} from './client';
import type {CreateEventRequest, EventResponse, EventStatus, UpdateEventRequest,} from '../types_dto/event';

export const eventsApi = {
    getById: async (id: number): Promise<EventResponse> => {
        const res = await apiClient.get<EventResponse>(`/events/${id}`);
        return res.data;
    },

    searchByTitle: async (title: string): Promise<EventResponse[]> => {
        const res = await apiClient.get<EventResponse[]>('/events/search', {
            params: {title},
        });
        return res.data;
    },

    getByCategory: async (category: string): Promise<EventResponse[]> => {
        const res = await apiClient.get<EventResponse[]>('/events/by-category', {
            params: {category},
        });
        return res.data;
    },

    getByDate: async (startDate: string): Promise<EventResponse[]> => {
        const res = await apiClient.get<EventResponse[]>('/events/by-date', {
            params: {startDate},
        });
        return res.data;
    },

    getByStatus: async (status: string): Promise<EventResponse[]> => {
        const res = await apiClient.get<EventResponse[]>('/events/by-status', {
            params: {status},
        });
        return res.data;
    },

    getByEntryFees: async (fees: number): Promise<EventResponse[]> => {
        const res = await apiClient.get<EventResponse[]>('/events/by-fees', {
            params: {fees},
        });
        return res.data;
    },

    // Fetches Published + Draft events by combining /by-status calls
    getAllForAdmin: async (): Promise<EventResponse[]> => {
        const statuses: EventStatus[] = ['PUBLISHED', 'DRAFT', 'CLOSED', 'CANCELLED'];
        const results = await Promise.all(statuses.map((st) => eventsApi.getByStatus(st).catch(() => [])));
        const map = new Map<number, EventResponse>();
        results.flat().forEach((ev) => map.set(ev.id, ev));
        return Array.from(map.values());
    },

    create: async (payload: CreateEventRequest): Promise<EventResponse> => {
        const res = await apiClient.post<EventResponse>('/events', payload);
        return res.data;
    },

    update: async (id: number, payload: UpdateEventRequest): Promise<EventResponse> => {
        const res = await apiClient.patch<EventResponse>(`/events/${id}`, payload);
        return res.data;
    },

    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/events/${id}`);
    },
};
