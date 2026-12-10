import axios from 'axios';
import type {EventCategory, EventResponse, EventStatus} from '../types_dto/event';

export const CATEGORIES: EventCategory[] = [
    'WORKSHOP',
    'SEMINAR',
    'HACKATHON',
    'CULTURAL',
    'SPORTS',
];

export const STATUSES: EventStatus[] = [
    'DRAFT',
    'PUBLISHED',
    'CLOSED',
    'CANCELLED',
];

export const STATUS_STYLES: Record<string, string> = {
    PUBLISHED: 'bg-emerald-50 text-emerald-700',
    DRAFT: 'bg-amber-50 text-amber-700',
    CLOSED: 'bg-zinc-100 text-zinc-600',
    CANCELLED: 'bg-red-50 text-red-700',
};

export type EventForm = {
    title: string;
    description: string;
    category: EventCategory;
    venue: string;
    startAt: string;
    endAt: string;
    registrationDeadline: string;
    totalCapacity: string;
    entryFees: string;
    status: EventStatus;
};

export const emptyForm: EventForm = {
    title: '',
    description: '',
    category: 'WORKSHOP',
    venue: '',
    startAt: '',
    endAt: '',
    registrationDeadline: '',
    totalCapacity: '100',
    entryFees: '0',
    status: 'DRAFT',
};

export const toLocalInput = (value: string): string => {
    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
};

export const mapEventToForm = (event: EventResponse): EventForm => ({
    title: event.title,
    description: event.description,
    category: event.category as EventCategory,
    venue: event.venue,
    startAt: toLocalInput(event.startAt),
    endAt: toLocalInput(event.endAt),
    registrationDeadline: toLocalInput(event.registrationDeadline),
    totalCapacity: String(event.totalCapacity),
    entryFees: String(event.entryFees),
    status: event.status as EventStatus,
});

export const extractError = (err: unknown, fallback: string): string => {
    if (axios.isAxiosError(err)) {
        return err.response?.data?.detail || err.response?.data?.message || fallback;
    }
    return fallback;
};
