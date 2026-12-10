export type EventCategory =
    | 'WORKSHOP'
    | 'SEMINAR'
    | 'HACKATHON'
    | 'CULTURAL'
    | 'SPORTS';

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'CANCELLED';

export interface CreateEventRequest {
    title: string;
    description: string;
    category: EventCategory | string;
    venue: string;
    startAt: string;
    endAt: string;
    totalCapacity: number;
    status: EventStatus | string;
    registrationDeadline: string;
    entryFees: number;
}

export interface UpdateEventRequest {
    title?: string | null;
    description?: string | null;
    category?: EventCategory | string | null;
    venue?: string | null;
    startAt?: string | null;
    endAt?: string | null;
    totalCapacity?: number | null;
    status?: EventStatus | string | null;
    registrationDeadline?: string | null;
    entryFees?: number | null;
}

export interface EventResponse {
    id: number;
    title: string;
    description: string;
    category: EventCategory | string;
    venue: string;
    startAt: string;
    endAt: string;
    totalCapacity: number;
    status: EventStatus | string;
    registrationDeadline: string;
    entryFees: number;
    createdAt: string;
    updatedAt: string;
}
