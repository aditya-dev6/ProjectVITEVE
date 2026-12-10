export type SecurityRole = 'USER' | 'ADMIN' | 'SUPERADMIN';

export interface UserResponse {
    usercode: string;
    fullname: string;
    role: SecurityRole;
    email: string;
    createdAt: string;
    updatedAt: string;
    lastLoginAt?: string;
}

export interface CreateUserRequest {
    usercode: string;
    fullname: string;
    email: string;
    password: string;
}

export interface UpdateUserRequest {
    usercode?: string;
    fullname?: string;
    email?: string;
}

export interface CreateAdminRequest {
    usercode: string;
    fullname: string;
    email: string;
    password: string;
}

export interface UpdateAdminRequest {
    usercode?: string;
    fullName?: string;
    email?: string;
}

export interface ChangePasswordRequest {
    currentPassword?: string,
    mewPassword?: string
}
