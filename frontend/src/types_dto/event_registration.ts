export interface CreateEventRegistrationRequest {
    eventId: number;
    userCode: string;
}

export interface EventRegistrationResponse {
    id: number;
    eventId: number;
    userCode: string;
    registeredAt: string;
}
