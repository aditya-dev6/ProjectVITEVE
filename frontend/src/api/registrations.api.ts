import {apiClient} from './client';
import type {EventResponse} from '../types_dto/event';
import type {CreateEventRegistrationRequest, EventRegistrationResponse,} from '../types_dto/event_registration.ts';

export const registrationsApi = {
    findRegistrationsForEvent: async (
        eventId: number
    ): Promise<EventRegistrationResponse[]> => {
        const res = await apiClient.get<EventRegistrationResponse[]>(
            '/registrations/all',
            {params: {eventId}}
        );
        return res.data;
    },

    getRegisteredEventsForUser: async (
        userCode: string
    ): Promise<EventResponse[]> => {
        const res = await apiClient.get<EventResponse[]>(
            '/registrations/all/events',
            {params: {userCode}}
        );
        return res.data;
    },

    register: async (
        payload: CreateEventRegistrationRequest
    ): Promise<EventRegistrationResponse> => {
        const res = await apiClient.post<EventRegistrationResponse>(
            '/registrations',
            payload
        );
        return res.data;
    },

    cancel: async (userCode: string, eventId: number): Promise<void> => {
        await apiClient.delete('/registrations', {
            params: {userCode, eventId},
        });
        return;
    },
};
