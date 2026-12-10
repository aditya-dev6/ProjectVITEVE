import {type FormEvent, useState} from 'react';
import {X} from 'lucide-react';
import axios from 'axios';
import {eventsApi} from '../api/events.api';
import type {EventCategory, EventResponse, EventStatus} from '../types_dto/event';
import {toSpringLocalDateTime} from '../utils/date';

interface CreateEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated: (created: EventResponse) => void;
}

export default function CreateEventModal({
                                             isOpen,
                                             onClose,
                                             onCreated,
                                         }: CreateEventModalProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('cultural');
    const [venue, setVenue] = useState('');
    const [startAt, setStartAt] = useState('');
    const [endAt, setEndAt] = useState('');
    const [registrationDeadline, setRegistrationDeadline] = useState('');
    const [totalCapacity, setTotalCapacity] = useState<number>(100);
    const [entryFees, setEntryFees] = useState<number>(0);
    const [status, setStatus] = useState<'Draft' | 'Published'>('Draft');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    const extractError = (err: unknown): string => {
        if (axios.isAxiosError(err)) {
            return (
                err.response?.data?.detail ||
                err.response?.data?.message ||
                'Failed to create event.'
            );
        }
        return 'Something went wrong.';
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!startAt || !endAt || !registrationDeadline) {
            setError('Please select start time, end time, and registration deadline.');
            return;
        }

        if (new Date(endAt) <= new Date(startAt)) {
            setError('End time must be after start time.');
            return;
        }

        setSubmitting(true);
        try {
            const created = await eventsApi.create({
                title: title.trim(),
                description: description.trim(),
                category: category.trim(),
                venue: venue.trim(),
                startAt: toSpringLocalDateTime(startAt),
                endAt: toSpringLocalDateTime(endAt),
                registrationDeadline: toSpringLocalDateTime(registrationDeadline),
                totalCapacity: Number(totalCapacity),
                entryFees: Number(entryFees),
                status,
            });
            onCreated(created);
            onClose();
        } catch (err) {
            setError(extractError(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-[1px] flex items-center justify-center p-4">
            <div
                className="w-full max-w-xl bg-white border border-zinc-200 rounded-2xl p-6 shadow-lg max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
                    <div>
                        <h2 className="text-lg font-semibold text-zinc-900">Create Event</h2>
                        <p className="text-xs text-zinc-500 mt-0.5">
                            Schedule a campus session or cultural activity.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition"
                    >
                        <X className="w-4 h-4"/>
                    </button>
                </div>

                {error && (
                    <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1">
                                Title
                            </label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Garba Night"
                                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1">
                                Category
                            </label>
                            <input
                                type="text"
                                required
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                placeholder="cultural"
                                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1">
                            Description
                        </label>
                        <textarea
                            rows={2}
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Gujarat festival is here. Enjoy."
                            className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900 resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1">
                                Venue
                            </label>
                            <input
                                type="text"
                                required
                                value={venue}
                                onChange={(e) => setVenue(e.target.value)}
                                placeholder="AB1 Audi 1"
                                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1">
                                Status
                            </label>
                            <select
                                value={status}
                                onChange={(e) =>
                                    setStatus(e.target.value as 'Draft' | 'Published')
                                }
                                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm bg-white outline-none focus:border-zinc-900"
                            >
                                <option value="Draft">Draft</option>
                                <option value="Published">Published</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1">
                                Starts At
                            </label>
                            <input
                                type="datetime-local"
                                required
                                value={startAt}
                                onChange={(e) => setStartAt(e.target.value)}
                                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1">
                                Ends At
                            </label>
                            <input
                                type="datetime-local"
                                required
                                value={endAt}
                                onChange={(e) => setEndAt(e.target.value)}
                                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1">
                                Registration Deadline
                            </label>
                            <input
                                type="datetime-local"
                                required
                                value={registrationDeadline}
                                onChange={(e) => setRegistrationDeadline(e.target.value)}
                                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1">
                                Total Capacity
                            </label>
                            <input
                                type="number"
                                min={1}
                                required
                                value={totalCapacity}
                                onChange={(e) => setTotalCapacity(Number(e.target.value))}
                                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-700 mb-1">
                                Entry Fees (INR)
                            </label>
                            <input
                                type="number"
                                min={0}
                                required
                                value={entryFees}
                                onChange={(e) => setEntryFees(Number(e.target.value))}
                                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-600 hover:bg-zinc-100 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-4 py-2 rounded-xl text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-50 transition cursor-pointer"
                        >
                            {submitting ? 'Creating...' : 'Create Event'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// @ts-ignore
const EVENT_CATEGORIES: EventCategory[] = [
    'WORKSHOP',
    'SEMINAR',
    'HACKATHON',
    'CULTURAL',
    'SPORTS',
];

// @ts-ignore
const EVENT_STATUSES: EventStatus[] = [
    'DRAFT',
    'PUBLISHED',
    'CLOSED',
    'CANCELLED',
];
