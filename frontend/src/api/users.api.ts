import {apiClient} from './client';
import type {
    ChangePasswordRequest,
    CreateAdminRequest,
    CreateUserRequest,
    UpdateAdminRequest,
    UpdateUserRequest,
    UserResponse
} from '../types_dto/user';

export const usersApi = {
    findAllUsers: async (): Promise<UserResponse[]> => {
        const res = await apiClient.get<UserResponse[]>('/users/user/all');
        return res.data;
    },

    findAllAdmins: async (): Promise<UserResponse[]> => {
        const res = await apiClient.get<UserResponse[]>('/users/admin/all');
        return res.data;
    },

    findUserByCode: async (usercode: string): Promise<UserResponse> => {
        const res = await apiClient.get<UserResponse>(`/users/${usercode}`);
        return res.data;
    },

    findByName: async (name: string): Promise<UserResponse[]> => {
        const res = await apiClient.get<UserResponse[]>('/users/search', {
            params: {name},
        });
        return res.data;
    },

    createUser: async (data: CreateUserRequest): Promise<UserResponse> => {
        const res = await apiClient.post<UserResponse>('/users', data);
        return res.data;
    },

    updateUser: async (
        usercode: string,
        payload: UpdateUserRequest
    ): Promise<UserResponse> => {
        const res = await apiClient.patch<UserResponse>(
            `/users/${usercode}`,
            payload
        );
        return res.data;
    },

    updatePasswordUser: async (
        usercode: string,
        payload: ChangePasswordRequest
    ): Promise<UserResponse> => {
        const res = await apiClient.patch<UserResponse>(
            `/users/update-password/${usercode}`,
            payload
        );
        return res.data;
    },

    updateUserByAdmin: async (
        usercode: string,
        payload: UpdateUserRequest
    ): Promise<UserResponse> => {
        const res = await apiClient.patch<UserResponse>(
            `/users/admin/user/${usercode}`,
            payload
        );
        return res.data;
    },

    createAdmin: async (payload: CreateAdminRequest): Promise<UserResponse> => {
        const res = await apiClient.post<UserResponse>('/users/admin', payload);
        return res.data;
    },

    updateAdmin: async (usercode: string, payload: UpdateAdminRequest): Promise<UserResponse> => {
        const res = await apiClient.post<UserResponse>(`/users/admin/${usercode}`, payload);
        return res.data;
    },

    deleteUser: async (usercode: string): Promise<void> => {
        await apiClient.delete(`/users/${usercode}`);
    },

    deleteAdmin: async (usercode: string): Promise<void> => {
        await apiClient.delete(`/users/admin/${usercode}`);
    },
};
