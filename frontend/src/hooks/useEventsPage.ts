import {useCallback, useEffect, useMemo, useState} from 'react';
import {eventsApi} from '../api/events.api';
import {registrationsApi} from '../api/registrations.api';
import type {CreateEventRequest, EventResponse, EventStatus, UpdateEventRequest,} from '../types_dto/event';
import type {EventRegistrationResponse} from '../types_dto/event_registration';
import {emptyForm, type EventForm, extractError, mapEventToForm} from '../utils/eventForm';

type UseEventsPageArgs = {
    isAdmin: boolean;
    usercode?: string;
};

export function useEventsPage({isAdmin, usercode}: UseEventsPageArgs) {
    const [events, setEvents] = useState<EventResponse[]>([]);
    const [registrationCounts, setRegistrationCounts] = useState<Record<number, number | null>>({});
    const [registeredIds, setRegisteredIds] = useState<Set<number>>(new Set());

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [busyId, setBusyId] = useState<number | null>(null);

    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    // Filters
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('ALL');
    const [status, setStatus] = useState('ALL');

    // Create / Edit modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<EventForm>(emptyForm);

    // Registered students modal state (moved inside hook)
    const [registeredStudents, setRegisteredStudents] = useState<EventRegistrationResponse[]>([]);
    const [viewingRegistrations, setViewingRegistrations] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<EventResponse | null>(null);
    const [registrationsLoading, setRegistrationsLoading] = useState(false);

    const loadRegistrationCounts = useCallback(async (eventList: EventResponse[]) => {
        const results = await Promise.all(
            eventList.map(async (event) => {
                try {
                    const registrations = await registrationsApi.findRegistrationsForEvent(event.id);
                    return [event.id, registrations.length] as const;
                } catch {
                    return [event.id, null] as const;
                }
            })
        );
        setRegistrationCounts(Object.fromEntries(results));
    }, []);

    const loadEvents = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const data = isAdmin
                ? await eventsApi.getAllForAdmin()
                : await eventsApi.getByStatus('PUBLISHED');

            setEvents(data);
            await loadRegistrationCounts(data);

            if (usercode) {
                const registrations = await registrationsApi
                    .getRegisteredEventsForUser(usercode)
                    .catch(() => []);
                setRegisteredIds(new Set(registrations.map((event) => event.id)));
            } else {
                setRegisteredIds(new Set());
            }
        } catch (err) {
            setError(extractError(err, 'Unable to load events.'));
        } finally {
            setLoading(false);
        }
    }, [isAdmin, usercode, loadRegistrationCounts]);

    useEffect(() => {
        loadEvents();
    }, [loadEvents]);

    const filteredEvents = useMemo(() => {
        const query = search.trim().toLowerCase();
        return events.filter((event) => {
            const matchesSearch =
                !query ||
                event.title.toLowerCase().includes(query) ||
                event.venue.toLowerCase().includes(query) ||
                event.description.toLowerCase().includes(query);

            const matchesCategory = category === 'ALL' || event.category === category;
            const matchesStatus = !isAdmin || status === 'ALL' || event.status === status;

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [events, search, category, status, isAdmin]);

    const stats = useMemo(
        () => ({
            total: events.length,
            published: events.filter((e) => e.status === 'PUBLISHED').length,
            draft: events.filter((e) => e.status === 'DRAFT').length,
            closed: events.filter((e) => e.status === 'CLOSED' || e.status === 'CANCELLED').length,
        }),
        [events]
    );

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
            const event = await eventsApi.getById(id);
            setEditingId(id);
            setForm(mapEventToForm(event));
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
                entryFees: Number(form.entryFees),
            };

            if (editingId !== null) {
                await eventsApi.update(editingId, payload as UpdateEventRequest);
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
        if (!window.confirm('Are you sure you want to permanently delete this event?')) return;

        setBusyId(id);
        setError('');
        setNotice('');

        try {
            await eventsApi.delete(id);
            setEvents((prev) => prev.filter((event) => event.id !== id));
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
            const updated = await eventsApi.update(id, {status: newStatus});
            setEvents((prev) => prev.map((event) => (event.id === id ? updated : event)));
            setNotice('Event status updated.');
        } catch (err) {
            setError(extractError(err, 'Could not update status.'));
        } finally {
            setBusyId(null);
        }
    };

    const handleRegister = async (id: number) => {
        if (!usercode) return;

        setBusyId(id);
        setError('');

        try {
            await registrationsApi.register({eventId: id, userCode: usercode});
            setRegisteredIds((prev) => new Set(prev).add(id));
            setRegistrationCounts((prev) => ({
                ...prev,
                [id]: prev[id] == null ? null : prev[id]! + 1,
            }));
            setNotice('Successfully registered for event.');
        } catch (err) {
            setError(extractError(err, 'Registration failed.'));
        } finally {
            setBusyId(null);
        }
    };

    const handleCancelRegistration = async (id: number) => {
        if (!usercode) return;

        setBusyId(id);
        setError('');

        try {
            await registrationsApi.cancel(usercode, id);
            setRegisteredIds((prev) => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
            setRegistrationCounts((prev) => ({
                ...prev,
                [id]: prev[id] == null ? null : Math.max(0, prev[id]! - 1),
            }));
            setNotice('Registration cancelled.');
        } catch (err) {
            setError(extractError(err, 'Could not cancel registration.'));
        } finally {
            setBusyId(null);
        }
    };

    const handleViewRegistered = async (event: EventResponse) => {
        setSelectedEvent(event);
        setViewingRegistrations(true);
        setRegistrationsLoading(true);
        setRegisteredStudents([]);

        try {
            const registrations = await registrationsApi.findRegistrationsForEvent(event.id);
            setRegisteredStudents(registrations);
        } catch (err) {
            setError(extractError(err, 'Failed to load registered students.'));
        } finally {
            setRegistrationsLoading(false);
        }
    };

    const updateField = (key: keyof EventForm, value: string) => {
        setForm((prev) => ({...prev, [key]: value}));
    };

    return {
        // Data
        filteredEvents,
        stats,
        registrationCounts,
        registeredIds,
        // Status
        loading,
        saving,
        busyId,
        error,
        notice,
        // Filters
        search,
        setSearch,
        category,
        setCategory,
        status,
        setStatus,
        // Create/Edit Modal
        modalOpen,
        setModalOpen,
        editingId,
        form,
        updateField,
        openCreate,
        openEdit,
        handleSave,
        // Actions
        loadEvents,
        handleDelete,
        handleStatusChange,
        handleRegister,
        handleCancelRegistration,
        // Registrations Modal
        viewingRegistrations,
        setViewingRegistrations,
        selectedEvent,
        registeredStudents,
        registrationsLoading,
        handleViewRegistered,
    };
}
