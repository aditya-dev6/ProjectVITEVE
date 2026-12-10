import {Calendar, RefreshCw} from 'lucide-react';
import {useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {useEventsPage} from '../hooks/useEventsPage';
import {EventsHeader} from '../components/events/EventsHeader';
import {EventStatsGrid} from '../components/events/EventStatsGrid';
import {EventFilters} from '../components/events/EventFilters';
import {EventCard} from '../components/events/EventCard';
import {EventFormModal} from '../components/events/EventFormModal';
import {RegisteredStudentsModal} from '../components/events/RegisteredStudentsModal';

export default function EventsPage() {
    const {user, isAdmin, logout} = useAuth();
    const navigate = useNavigate();

    const {
        filteredEvents,
        stats,
        registrationCounts,
        registeredIds,
        loading,
        saving,
        busyId,
        error,
        notice,
        search,
        setSearch,
        category,
        setCategory,
        status,
        setStatus,
        modalOpen,
        setModalOpen,
        editingId,
        form,
        updateField,
        openCreate,
        openEdit,
        handleSave,
        loadEvents,
        handleDelete,
        handleStatusChange,
        handleRegister,
        handleCancelRegistration,
        viewingRegistrations,
        setViewingRegistrations,
        selectedEvent,
        registeredStudents,
        registrationsLoading,
        handleViewRegistered,
    } = useEventsPage({
        isAdmin,
        usercode: user?.usercode,
    });

    return (
        <div className="min-h-screen bg-black text-zinc-900">
            <EventsHeader
                isAdmin={isAdmin}
                usercode={user?.usercode}
                role={user?.role}
                onOpenCreate={openCreate}
                onLogout={logout}
            />

            <main className="max-w-7xl mx-auto px-5 py-8">
                {/* PAGE TITLE */}
                <div className="flex text-start flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                            {isAdmin ? 'Administration' : 'Campus community'}
                        </p>
                        {isAdmin && (
                            <button
                                type="button"
                                onClick={() => navigate('/admin')}
                                className="mt-1 rounded-lg border border-zinc-600 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition"
                            >
                                Admin Console
                            </button>
                        )}
                        <h2 className="text-3xl font-bold tracking-tight text-white mt-2">
                            {isAdmin ? 'Event Management' : 'Explore Events'}
                        </h2>
                        <p className="text-sm text-zinc-500 mt-2">
                            {isAdmin
                                ? 'Create, manage and monitor campus events.'
                                : 'Find events, workshops and activities happening on campus.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadEvents}
                        disabled={loading}
                        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200"
                    >
                        <RefreshCw size={15}/>
                        Refresh
                    </button>
                </div>

                {isAdmin && <EventStatsGrid stats={stats}/>}

                <EventFilters
                    search={search}
                    onSearchChange={setSearch}
                    category={category}
                    onCategoryChange={setCategory}
                    status={status}
                    onStatusChange={setStatus}
                    isAdmin={isAdmin}
                />

                {error && (
                    <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {notice && (
                    <div
                        className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                        {notice}
                    </div>
                )}

                {loading ? (
                    <div className="text-center py-20 text-sm text-zinc-400">
                        Loading events...
                    </div>
                ) : filteredEvents.length === 0 ? (
                    <div className="rounded-2xl border bg-white p-16 text-center">
                        <Calendar className="mx-auto mb-4 text-zinc-300" size={35}/>
                        <h3 className="font-semibold">No events found</h3>
                        <p className="text-sm text-zinc-500 mt-2">
                            Try changing your filters or search.
                        </p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {filteredEvents.map((event) => (
                            <EventCard
                                key={event.id}
                                event={event}
                                isAdmin={isAdmin}
                                isRegistered={registeredIds.has(event.id)}
                                isBusy={busyId === event.id}
                                isSaving={saving}
                                registeredCount={registrationCounts[event.id]}
                                onStatusChange={handleStatusChange}
                                onEdit={openEdit}
                                onDelete={handleDelete}
                                onViewRegistered={handleViewRegistered}
                                onRegister={handleRegister}
                                onCancelRegistration={handleCancelRegistration}
                            />
                        ))}
                    </div>
                )}
            </main>

            <EventFormModal
                open={modalOpen && isAdmin}
                editingId={editingId}
                form={form}
                saving={saving}
                onUpdateField={updateField}
                onSubmit={handleSave}
                onClose={() => setModalOpen(false)}
            />

            <RegisteredStudentsModal
                open={viewingRegistrations}
                event={selectedEvent}
                students={registeredStudents}
                loading={registrationsLoading}
                onClose={() => setViewingRegistrations(false)}
            />
        </div>
    );
}
