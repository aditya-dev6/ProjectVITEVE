import {Calendar, Check, Clock, Edit2, MapPin, Trash2, Users} from 'lucide-react';
import type {EventResponse, EventStatus} from '../../types_dto/event';
import {formatEventDateTime} from '../../utils/date';
import {STATUS_STYLES, STATUSES} from '../../utils/eventForm';

type EventCardProps = {
    event: EventResponse;
    isAdmin: boolean;
    isRegistered: boolean;
    isBusy: boolean;
    isSaving: boolean;
    registeredCount?: number | null;
    onStatusChange: (id: number, status: EventStatus) => void;
    onEdit: (id: number) => void;
    onDelete: (id: number) => void;
    onViewRegistered: (event: EventResponse) => void;
    onRegister: (id: number) => void;
    onCancelRegistration: (id: number) => void;
};

export function EventCard({
                              event,
                              isAdmin,
                              isRegistered,
                              isBusy,
                              isSaving,
                              registeredCount,
                              onStatusChange,
                              onEdit,
                              onDelete,
                              onViewRegistered,
                              onRegister,
                              onCancelRegistration,
                          }: EventCardProps) {
    const deadlinePassed = Date.now() > new Date(event.registrationDeadline).getTime();
    const availableSeats =
        registeredCount == null ? null : Math.max(0, event.totalCapacity - registeredCount);
    const occupancy =
        registeredCount == null || event.totalCapacity <= 0
            ? 0
            : Math.min(100, (registeredCount / event.totalCapacity) * 100);
    const isFull = availableSeats === 0;

    return (
        <article
            className="group rounded-2xl border bg-white p-5 flex flex-col hover:border-zinc-400 hover:shadow-sm transition">
            <div className="flex items-center justify-between mb-4">
                <span className="rounded-lg bg-zinc-100 px-3 py-1 text-xs font-medium">
                    {event.category}
                </span>

                <span
                    className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        STATUS_STYLES[event.status] || 'bg-zinc-100'
                    }`}
                >
                    {event.status}
                </span>
            </div>

            <h3 className="text-lg font-bold tracking-tight">{event.title}</h3>

            <p className="mt-2 text-sm text-zinc-500 line-clamp-3">{event.description}</p>

            <div className="mt-5 space-y-3 text-xs text-zinc-600">
                <div className="flex gap-2">
                    <MapPin size={15} className="shrink-0 text-zinc-400"/>
                    {event.venue}
                </div>
                <div className="flex gap-2">
                    <Calendar size={15} className="shrink-0 text-zinc-400"/>
                    {formatEventDateTime(event.startAt)}
                </div>
                <div className="flex gap-2">
                    <Clock size={15} className="shrink-0 text-zinc-400"/>
                    Deadline: {formatEventDateTime(event.registrationDeadline)}
                </div>

                <div className="border-t border-zinc-200 pt-4 space-y-3">
                    <div className="flex justify-between items-center text-xs">
                        <span className="flex items-center gap-2 text-zinc-500">
                            <Users size={14}/>
                            Total Capacity
                        </span>
                        <span className="font-semibold text-zinc-900">
                            {event.totalCapacity} seats
                        </span>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500">Registered</span>
                        <span className="font-semibold text-zinc-900">
                            {registeredCount ?? 'Not available'}
                        </span>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500">Available Seats</span>
                        <span className="font-semibold text-zinc-900">
                            {availableSeats === null
                                ? 'Not available'
                                : availableSeats === 0
                                    ? 'Full'
                                    : availableSeats}
                        </span>
                    </div>

                    {registeredCount != null && (
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                            <div
                                className="h-full rounded-full bg-emerald-500 transition-all"
                                style={{width: `${occupancy}%`}}
                            />
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-auto pt-5">
                {isAdmin ? (
                    <div className="space-y-3">
                        <select
                            value={event.status}
                            disabled={isBusy}
                            onChange={(e) => onStatusChange(event.id, e.target.value as EventStatus)}
                            className="w-full rounded-xl border bg-zinc-50 px-3 py-2 text-sm"
                        >
                            {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {s}
                                </option>
                            ))}
                        </select>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                disabled={isSaving || isBusy}
                                onClick={() => onEdit(event.id)}
                                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-zinc-900 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
                            >
                                <Edit2 size={15}/> Edit
                            </button>

                            <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onDelete(event.id)}
                                className="flex items-center justify-center rounded-xl border border-red-200 px-4 text-red-600 hover:bg-red-50 disabled:opacity-50"
                                aria-label="Delete event"
                            >
                                <Trash2 size={16}/>
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => onViewRegistered(event)}
                            className="w-full rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 transition"
                        >
                            View Registered
                        </button>
                    </div>
                ) : (
                    event.status === 'PUBLISHED' &&
                    (isRegistered ? (
                        <div className="flex gap-2">
                            <div
                                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-2.5 text-sm font-medium text-emerald-700">
                                <Check size={16}/> Registered
                            </div>
                            <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onCancelRegistration(event.id)}
                                className="rounded-xl border px-4 text-sm hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            disabled={isBusy || deadlinePassed || isFull}
                            onClick={() => onRegister(event.id)}
                            className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {isBusy
                                ? 'Registering...'
                                : isFull
                                    ? 'Event Full'
                                    : deadlinePassed
                                        ? 'Registration Closed'
                                        : 'Register Now'}
                        </button>
                    ))
                )}
            </div>
        </article>
    );
}
