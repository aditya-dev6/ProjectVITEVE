import type {UserResponse} from './user';

export interface PasswordLoginRequest {
    usercode: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    user: UserResponse;
}
