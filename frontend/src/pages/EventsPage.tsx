import {useCallback, useEffect, useMemo, useState} from 'react';
import {
    Calendar,
    Check,
    Clock,
    Edit2,
    IndianRupee,
    MapPin,
    Plus,
    RefreshCw,
    Search,
    Trash2,
    Users,
    X
} from 'lucide-react';
import axios from 'axios';

import {eventsApi} from '../api/events.api';
import {registrationsApi} from '../api/registrations.api';
import type {
    CreateEventRequest,
    EventCategory,
    EventResponse,
    EventStatus,
    UpdateEventRequest
} from '../types_dto/event';

import {formatEventDateTime} from '../utils/date';
import {useAuth} from '../context/AuthContext';
import {useNavigate} from "react-router-dom";

const CATEGORIES: EventCategory[] = ['WORKSHOP', 'SEMINAR', 'HACKATHON', 'CULTURAL', 'SPORTS'];

const STATUSES: EventStatus[] = ['DRAFT', 'PUBLISHED', 'CLOSED', 'CANCELLED'];

type EventForm = {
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

const emptyForm: EventForm = {
    title: '',
    description: '',
    category: 'WORKSHOP',
    venue: '',
    startAt: '',
    endAt: '',
    registrationDeadline: '',
    totalCapacity: '100',
    entryFees: '0',
    status: 'DRAFT'
};

const toLocalInput = (value: string) => {
    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000)
        .toISOString().slice(0, 16);
};

const extractError = (err: unknown, fallback: string) => {
    if (axios.isAxiosError(err)) {
        return err.response?.data?.detail || err.response?.data?.message || fallback;
    }
    return fallback;
};

export default function EventsPage() {
    const {user, isAdmin, logout} = useAuth();
    const navigate = useNavigate()
    const [registrationCounts, setRegistrationCounts] = useState<Record<number, number | null>>({});

    const [events, setEvents] = useState<EventResponse[]>([]);
    const [registeredIds, setRegisteredIds] = useState<Set<number>>(new Set());

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [busyId, setBusyId] = useState<number | null>(null);

    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('ALL');
    const [status, setStatus] = useState('ALL');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<EventForm>(emptyForm);

    const loadRegistrationCounts = useCallback(async (eventList: EventResponse[]) => {
        const results = await Promise.all(eventList.map(async (event) => {
            try {
                const registrations = await registrationsApi.findRegistrationsForEvent(event.id);

                return [event.id, registrations.length] as const;
            } catch {
                return [event.id, null] as const;
            }
        }));

        setRegistrationCounts(Object.fromEntries(results));
    }, []);

    const loadEvents = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const data = isAdmin ? await eventsApi.getAllForAdmin() : await eventsApi.getByStatus('PUBLISHED');

            setEvents(data);

            // Fetch registration counts for all loaded events.
            await loadRegistrationCounts(data);

            // Fetch events registered by the current user.
            if (user?.usercode) {
                const registrations = await registrationsApi
                    .getRegisteredEventsForUser(user.usercode)
                    .catch(() => []);

                setRegisteredIds(new Set(registrations.map(event => event.id)));
            } else {
                setRegisteredIds(new Set());
            }
        } catch (err) {
            setError(extractError(err, 'Unable to load events.'));
        } finally {
            setLoading(false);
        }
    }, [isAdmin, user?.usercode, loadRegistrationCounts]);


    useEffect(() => {
        loadEvents();
    }, [loadEvents]);

    const filteredEvents = useMemo(() => {
        return events.filter(event => {
            const query = search.trim().toLowerCase();

            const matchesSearch = !query || event.title.toLowerCase().includes(query) || event.venue.toLowerCase().includes(query) || event.description.toLowerCase().includes(query);

            const matchesCategory = category === 'ALL' || event.category === category;

            const matchesStatus = !isAdmin || status === 'ALL' || event.status === status;

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [events, search, category, status, isAdmin]);

    const stats = useMemo(() => ({
        total: events.length,
        published: events.filter(e => e.status === 'PUBLISHED').length,
        draft: events.filter(e => e.status === 'DRAFT').length,
        closed: events.filter(e => e.status === 'CLOSED' || e.status === 'CANCELLED').length
    }), [events]);

    const openCreate = () => {
        setEditingId(null);
        setForm(emptyForm);
        setError('');
        setModalOpen(true);
    };

    const openEdit = async (id: number) => {
        setSaving(true);
        setError('');

        try {
            // Fetch the latest event before editing.
            const event = await eventsApi.getById(id);

            setEditingId(id);
            setForm({
                title: event.title,
                description: event.description,
                category: event.category as EventCategory,
                venue: event.venue,
                startAt: toLocalInput(event.startAt),
                endAt: toLocalInput(event.endAt),
                registrationDeadline: toLocalInput(event.registrationDeadline),
                totalCapacity: String(event.totalCapacity),
                entryFees: String(event.entryFees),
                status: event.status as EventStatus
            });

            setModalOpen(true);
        } catch (err) {
            setError(extractError(err, 'Could not load event.'));
        } finally {
            setSaving(false);
        }
    };

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        setNotice('');

        try {
            const payload: CreateEventRequest = {
                ...form,
                startAt: new Date(form.startAt).toISOString(),
                endAt: new Date(form.endAt).toISOString(),
                registrationDeadline: new Date(form.registrationDeadline).toISOString(),
                totalCapacity: Number(form.totalCapacity),
                entryFees: Number(form.entryFees)
            };

            if (editingId !== null) {
                const updatePayload: UpdateEventRequest = payload;
                await eventsApi.update(editingId, updatePayload);
                setNotice('Event updated successfully.');
            } else {
                await eventsApi.create(payload);
                setNotice('Event created successfully.');
            }

            setModalOpen(false);
            setEditingId(null);
            setForm(emptyForm);

            await loadEvents();
        } catch (err) {
            setError(extractError(err, 'Could not save event.'));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        const confirmed = window.confirm('Are you sure you want to permanently delete this event?');

        if (!confirmed) return;

        setBusyId(id);
        setError('');
        setNotice('');

        try {
            await eventsApi.delete(id);
            setEvents(prev => prev.filter(event => event.id !== id));
            setNotice('Event deleted successfully.');
        } catch (err) {
            setError(extractError(err, 'Could not delete event.'));
        } finally {
            setBusyId(null);
        }
    };

    const handleStatusChange = async (id: number, newStatus: EventStatus) => {
        setBusyId(id);
        setError('');

        try {
            const updated = await eventsApi.update(id, {
                status: newStatus
            });

            setEvents(prev => prev.map(event => event.id === id ? updated : event));

            setNotice('Event status updated.');
        } catch (err) {
            setError(extractError(err, 'Could not update status.'));
        } finally {
            setBusyId(null);
        }
    };

    const handleRegister = async (id: number) => {
        if (!user?.usercode) return;

        setBusyId(id);
        setError('');

        try {
            await registrationsApi.register({
                eventId: id, userCode: user.usercode
            });

            setRegisteredIds(prev => new Set(prev).add(id));
            setRegistrationCounts(prev => ({
                ...prev, [id]: prev[id] === null || prev[id] === undefined ? null : prev[id] + 1
            }));
            setNotice('Successfully registered for event.');
        } catch (err) {
            setError(extractError(err, 'Registration failed.'));
        } finally {
            setBusyId(null);
        }
    };

    const handleCancelRegistration = async (id: number) => {
        if (!user?.usercode) return;

        setBusyId(id);
        setError('');

        try {
            await registrationsApi.cancel(user.usercode, id);

            setRegisteredIds(prev => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });

            setRegistrationCounts(prev => ({
                ...prev, [id]: prev[id] == null ? null : Math.max(0, prev[id]! - 1)
            }));
            setNotice('Registration cancelled.');
        } catch (err) {
            setError(extractError(err, 'Could not cancel registration.'));
        } finally {
            setBusyId(null);
        }
    };

    const updateField = (key: keyof EventForm, value: string) => {
        setForm(prev => ({...prev, [key]: value}));
    };

    const statusStyle: Record<string, string> = {
        PUBLISHED: 'bg-emerald-50 text-emerald-700',
        DRAFT: 'bg-amber-50 text-amber-700',
        CLOSED: 'bg-zinc-100 text-zinc-600',
        CANCELLED: 'bg-red-50 text-red-700'
    };

    return (<div className="min-h-screen bg-black text-zinc-900">

        {/* HEADER */}
        <header className="sticky top-0 z-30 border-b bg-mist-800">
            <div className="max-w-7xl mx-auto h-16 px-5 flex items-center justify-between">
                <div>
                    <span className="font-bold tracking-tight !text-gray-200">
                        Campus Events | {isAdmin ? 'Event Management Console' : 'Discover campus events'}
                    </span>
                </div>

                <div className="flex items-center gap-3">
                        <span className="hidden sm:block text-xs text-zinc-200">
                            {user?.usercode.toUpperCase()} · {user?.role}
                        </span>

                    {isAdmin && (<button
                        onClick={openCreate}
                        className="flex items-center gap-2 rounded-xl bg-zinc-300 px-4 py-2.5 text-sm  text-black hover:bg-zinc-200"
                    >
                        <Plus size={16} color="black"/>
                        Create Event
                    </button>)}

                    <button
                        onClick={logout}
                        className="bg-zinc-300 rounded-xl border px-3 py-2 text-sm hover:bg-zinc-100"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        </header>

        <main className="max-w-7xl mx-auto px-5 py-8">

            {/* PAGE TITLE */}
            <div className="flex text-start flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                        {isAdmin ? `Administration` : 'Campus community'}
                    </p>
                    {isAdmin && (<button
                        type="button"
                        onClick={() => navigate('/admin')}
                        className="rounded-lg border border-zinc-600 px-3 py-1.5
                       text-xs font-medium text-zinc-200
                       hover:bg-zinc-800 hover:text-white transition"
                    >
                        Admin Console
                    </button>)}
                    <h2 className="text-3xl font-bold tracking-tight mt-1">
                        {isAdmin ? 'Event Management' : 'Explore Events'}
                    </h2>
                    <p className="text-sm text-zinc-500 mt-2">
                        {isAdmin ? 'Create, manage and monitor campus events.' : 'Find events, workshops and activities happening on campus.'}
                    </p>
                </div>

                <button
                    onClick={loadEvents}
                    disabled={loading}
                    className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200"
                >
                    <RefreshCw size={15}/>
                    Refresh
                </button>
            </div>

            {/* ADMIN STATISTICS */}
            {isAdmin && (<div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[{label: 'Total Events', value: stats.total, icon: Calendar}, {
                    label: 'Published', value: stats.published, icon: Check
                }, {label: 'Drafts', value: stats.draft, icon: Edit2}, {
                    label: 'Closed / Cancelled', value: stats.closed, icon: Clock
                }].map(item => (<div key={item.label} className="rounded-2xl border bg-white p-5">
                    <div className="flex justify-between items-center">
                        <span className="text-xs text-zinc-500">{item.label}</span>
                        <item.icon size={17} className="text-zinc-400"/>
                    </div>
                    <p className="text-3xl font-bold mt-3">{item.value}</p>
                </div>))}
            </div>)}

            {/* FILTERS */}
            <div className="border rounded-2xl p-4 mb-6 flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={17}/>
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search events, venues..."
                        className="w-full rounded-xl border bg-zinc-50 pl-10 pr-4 py-3 text-sm outline-none focus:border-zinc-900"
                    />
                </div>

                <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="rounded-xl border bg-white px-4 py-3 text-sm"
                >
                    <option value="ALL">All categories</option>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>

                {isAdmin && (<select
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                    className="rounded-xl border bg-white px-4 py-3 text-sm"
                >
                    <option value="ALL">All statuses</option>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>)}
            </div>

            {/* FEEDBACK */}
            {error && (<div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
            </div>)}

            {notice && (<div
                className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                {notice}
            </div>)}

            {/* EVENTS */}
            {loading ? (<div className="text-center py-20 text-sm text-zinc-400">
                Loading events...
            </div>) : filteredEvents.length === 0 ? (<div className="rounded-2xl border bg-white p-16 text-center">
                <Calendar className="mx-auto mb-4 text-zinc-300" size={35}/>
                <h3 className="font-semibold">No events found</h3>
                <p className="text-sm text-zinc-500 mt-2">
                    Try changing your filters or search.
                </p>
            </div>) : (<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredEvents.map(event => {
                    const registered = registeredIds.has(event.id);
                    const deadlinePassed = Date.now() > new Date(event.registrationDeadline).getTime();
                    const isBusy = busyId === event.id;
                    const registeredCount = registrationCounts[event.id];

                    const availableSeats = registeredCount == null ? null : Math.max(0, event.totalCapacity - registeredCount);

                    const occupancy = registeredCount == null || event.totalCapacity <= 0 ? 0 : Math.min(100, (registeredCount / event.totalCapacity) * 100);

                    const isFull = availableSeats === 0;

                    return (<article
                        key={event.id}
                        className="group rounded-2xl border bg-white p-5 flex flex-col hover:border-zinc-400 hover:shadow-sm transition"
                    >
                        <div className="flex items-center justify-between mb-4">
                                        <span className="rounded-lg bg-zinc-100 px-3 py-1 text-xs font-medium">
                                            {event.category}
                                        </span>

                            <span
                                className={`rounded-lg px-3 py-1 text-xs font-semibold ${statusStyle[event.status] || 'bg-zinc-100'}`}>
                                            {event.status}
                                        </span>
                        </div>

                        <h3 className="text-lg font-bold tracking-tight">
                            {event.title}
                        </h3>

                        <p className="mt-2 text-sm text-zinc-500 line-clamp-3">
                            {event.description}
                        </p>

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
                            <div className="border-t border-zinc-800 pt-4 space-y-3">

                                <div className="flex justify-between items-center text-xs">
        <span className="flex items-center gap-2 text-zinc-400">
            <Users size={14}/>
            Total Capacity
        </span>

                                    <span className="font-semibold text-zinc-200">
            {event.totalCapacity} seats
        </span>
                                </div>

                                <div className="flex justify-between items-center text-xs">
        <span className="text-zinc-400">
            Registered
        </span>

                                    <span className="font-semibold text-zinc-200">
            {registeredCount == null ? 'Unavailable' : registeredCount}
        </span>
                                </div>

                                <div className="flex justify-between items-center text-xs">
        <span className="text-zinc-400">
            Available Seats
        </span>

                                    <span
                                        className={`font-semibold ${availableSeats === null ? 'text-zinc-400' : availableSeats === 0 ? 'text-red-400' : availableSeats <= 10 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {availableSeats === null ? 'Unavailable' : availableSeats === 0 ? 'Full' : availableSeats}
        </span>
                                </div>

                                {registeredCount !== null && registeredCount !== undefined && (
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                                        <div
                                            className="h-full rounded-full bg-emerald-500 transition-all"
                                            style={{width: `${occupancy}%`}}
                                        />
                                    </div>)}

                                <div className="flex justify-between items-center pt-2 border-t border-zinc-800">
        <span className="text-xs text-zinc-400">
            Entry Fee
        </span>

                                    <span className="flex items-center gap-1 font-semibold text-zinc-200">
            <IndianRupee size={13}/>
                                        {event.entryFees === 0 ? 'Free' : event.entryFees}
        </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-auto pt-5">
                            {isAdmin ? (<div className="space-y-3">
                                <select
                                    value={event.status}
                                    disabled={isBusy}
                                    onChange={e => handleStatusChange(event.id, e.target.value as EventStatus)}
                                    className="w-full rounded-xl border bg-zinc-50 px-3 py-2 text-sm"
                                >
                                    {STATUSES.map(s => (<option key={s}>{s}</option>))}
                                </select>

                                <div className="flex gap-2">
                                    <button
                                        disabled={saving || isBusy}
                                        onClick={() => openEdit(event.id)}
                                        className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-zinc-900 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
                                    >
                                        <Edit2 size={15}/> Edit
                                    </button>

                                    <button
                                        disabled={isBusy}
                                        onClick={() => handleDelete(event.id)}
                                        className="flex items-center justify-center rounded-xl border border-red-200 px-4 text-red-600 hover:bg-red-50 disabled:opacity-50"
                                        aria-label="Delete event"
                                    >
                                        <Trash2 size={16}/>
                                    </button>
                                </div>
                            </div>) : (event.status === 'PUBLISHED' && (registered ? (<div className="flex gap-2">
                                <div
                                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-2.5 text-sm font-medium text-emerald-700">
                                    <Check size={16}/> Registered
                                </div>
                                <button
                                    disabled={isBusy}
                                    onClick={() => handleCancelRegistration(event.id)}
                                    className="rounded-xl border px-4 text-sm hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                            </div>) : (<button
                                disabled={isBusy || deadlinePassed || isFull || availableSeats === null}
                                onClick={() => handleRegister(event.id)}
                                className="w-full rounded-xl bg-zinc-100 py-3 text-sm font-semibold text-black hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {isFull ? 'Event Full' : deadlinePassed ? 'Registration Closed' : availableSeats === null ? 'Seats Unavailable' : isBusy ? 'Registering...' : 'Register Now'}
                            </button>)))}
                        </div>
                    </article>);
                })}
            </div>)}
        </main>

        {/* CREATE / EDIT MODAL */}
        {modalOpen && isAdmin && (
            <div className="fixed text-start inset-0 z-50 flex items-center justify-center bg-black p-4">
                <div
                    className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-black text-white shadow-2xl">
                    <div
                        className="sticky top-0 z-10 flex items-center justify-between border-b bg-mist-800 px-6 py-5">
                        <div>
                            <h2 className="text-xl font-bold !text-white">
                                {editingId !== null ? 'Edit Event' : 'Create Event'}
                            </h2>
                            <p className="text-xs text-zinc-400 mt-1">
                                Configure event information and registration.
                            </p>
                        </div>
                        <button
                            onClick={() => setModalOpen(false)}
                            className="rounded-lg p-2 hover:bg-zinc-200 bg-zinc-400 hover:text-black"
                            aria-label="Close modal"
                        >
                            <X size={20}/>
                        </button>
                    </div>

                    <form onSubmit={handleSave} className="p-6 space-y-5 text-start">
                        <div>
                            <label className="text-sm font-medium">Event Title</label>
                            <input
                                required
                                maxLength={150}
                                value={form.title}
                                onChange={e => updateField('title', e.target.value)}
                                className="mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-zinc-900"
                                placeholder="Enter event title"
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium">Description</label>
                            <textarea
                                required
                                rows={4}
                                value={form.description}
                                onChange={e => updateField('description', e.target.value)}
                                className="mt-2 w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none focus:border-zinc-900"
                                placeholder="Describe the event..."
                            />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium">Category</label>
                                <select
                                    value={form.category}
                                    onChange={e => updateField('category', e.target.value)}
                                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                                >
                                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="text-sm font-medium">Status</label>
                                <select
                                    value={form.status}
                                    onChange={e => updateField('status', e.target.value)}
                                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                                >
                                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium">Venue</label>
                            <input
                                required
                                value={form.venue}
                                onChange={e => updateField('venue', e.target.value)}
                                className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                                placeholder="Event location"
                            />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium">Start Date & Time</label>
                                <input
                                    type="datetime-local"
                                    required
                                    value={form.startAt}
                                    onChange={e => updateField('startAt', e.target.value)}
                                    className="mt-2 w-full rounded-xl border px-3 py-3 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">End Date & Time</label>
                                <input
                                    type="datetime-local"
                                    required
                                    value={form.endAt}
                                    onChange={e => updateField('endAt', e.target.value)}
                                    className="mt-2 w-full rounded-xl border px-3 py-3 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Registration Deadline</label>
                                <input
                                    type="datetime-local"
                                    required
                                    value={form.registrationDeadline}
                                    onChange={e => updateField('registrationDeadline', e.target.value)}
                                    className="mt-2 w-full rounded-xl border px-3 py-3 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Total Capacity</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    value={form.totalCapacity}
                                    onChange={e => updateField('totalCapacity', e.target.value)}
                                    className="mt-2 w-full rounded-xl border px-3 py-3 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Entry Fees (₹)</label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.01"
                                    value={form.entryFees}
                                    onChange={e => updateField('entryFees', e.target.value)}
                                    className="mt-2 w-full rounded-xl border px-3 py-3 text-sm"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 border-t pt-5">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="rounded-xl border px-5 py-2.5 text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : editingId !== null ? 'Save Changes' : 'Create Event'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>)}
    </div>);
}
