import type {EventResponse} from '../../types_dto/event';
import type {EventRegistrationResponse} from '../../types_dto/event_registration';

type RegisteredStudentsModalProps = {
    open: boolean;
    event: EventResponse | null;
    students: EventRegistrationResponse[];
    loading: boolean;
    onClose: () => void;
};

export function RegisteredStudentsModal({
                                            open,
                                            event,
                                            students,
                                            loading,
                                            onClose,
                                        }: RegisteredStudentsModalProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-2xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-zinc-200 p-5">
                    <div>
                        <h2 className="text-lg font-semibold text-zinc-900">Registered Students</h2>
                        <p className="mt-1 text-sm text-zinc-500">{event?.title}</p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg px-3 py-2 text-sm text-zinc-500 hover:bg-zinc-100"
                    >
                        Close
                    </button>
                </div>

                <div className="max-h-[60vh] overflow-y-auto p-5">
                    {loading ? (
                        <p className="py-8 text-center text-sm text-zinc-500">
                            Loading registrations...
                        </p>
                    ) : students.length === 0 ? (
                        <p className="py-8 text-center text-sm text-zinc-500">
                            No students registered for this event yet.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                <tr className="border-b border-zinc-200 text-xs text-zinc-500">
                                    <th className="px-3 py-3">#</th>
                                    <th className="px-3 py-3">User Code</th>
                                    <th className="px-3 py-3">Event ID</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100">
                                {students.map((registration, index) => (
                                    <tr key={registration.id ?? index}>
                                        <td className="px-3 py-3 text-zinc-500">{index + 1}</td>
                                        <td className="px-3 py-3 font-medium text-zinc-900">
                                            {registration.userCode ?? 'N/A'}
                                        </td>
                                        <td className="px-3 py-3 font-mono text-zinc-600">
                                            {registration.eventId ?? 'N/A'}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between border-t border-zinc-200 p-5">
                    <span className="text-sm text-zinc-500">
                        Total registered: {students.length}
                    </span>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}
