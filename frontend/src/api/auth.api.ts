import {apiClient} from './client';
import type {LoginResponse, PasswordLoginRequest} from '../types_dto/auth';

export const authApi = {
    login: async (payload: PasswordLoginRequest): Promise<LoginResponse> => {
        const res = await apiClient.post<LoginResponse>('/auth/login', payload);
        return res.data;
    },
};
