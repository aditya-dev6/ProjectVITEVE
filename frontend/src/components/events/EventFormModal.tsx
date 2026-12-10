import {X} from 'lucide-react';
import {CATEGORIES, type EventForm, STATUSES} from '../../utils/eventForm';

type EventFormModalProps = {
    open: boolean;
    editingId: number | null;
    form: EventForm;
    saving: boolean;
    onUpdateField: (key: keyof EventForm, value: string) => void;
    onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    onClose: () => void;
};

export function EventFormModal({
                                   open,
                                   editingId,
                                   form,
                                   saving,
                                   onUpdateField,
                                   onSubmit,
                                   onClose,
                               }: EventFormModalProps) {
    if (!open) return null;

    return (
        <div className="fixed text-start inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div
                className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 text-white shadow-2xl">
                <div
                    className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-800 bg-mist-800 px-6 py-5">
                    <div>
                        <h2 className="text-xl font-bold !text-white">
                            {editingId !== null ? 'Edit Event' : 'Create Event'}
                        </h2>
                        <p className="text-xs text-zinc-400 mt-1">
                            Configure event information and registration.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 bg-zinc-400 text-black hover:bg-zinc-200"
                        aria-label="Close modal"
                    >
                        <X size={20}/>
                    </button>
                </div>

                <form onSubmit={onSubmit} className="p-6 space-y-5 text-sm">
                    <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                            Event Title
                        </label>
                        <input
                            required
                            value={form.title}
                            onChange={(e) => onUpdateField('title', e.target.value)}
                            placeholder="e.g., Annual Campus Hackathon"
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white outline-none focus:border-zinc-400"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                            Description
                        </label>
                        <textarea
                            required
                            rows={3}
                            value={form.description}
                            onChange={(e) => onUpdateField('description', e.target.value)}
                            placeholder="Describe the event schedule, eligibility, and highlights..."
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white outline-none focus:border-zinc-400"
                        />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Category
                            </label>
                            <select
                                value={form.category}
                                onChange={(e) => onUpdateField('category', e.target.value)}
                                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white outline-none focus:border-zinc-400"
                            >
                                {CATEGORIES.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Status
                            </label>
                            <select
                                value={form.status}
                                onChange={(e) => onUpdateField('status', e.target.value)}
                                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white outline-none focus:border-zinc-400"
                            >
                                {STATUSES.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                            Venue
                        </label>
                        <input
                            required
                            value={form.venue}
                            onChange={(e) => onUpdateField('venue', e.target.value)}
                            placeholder="e.g., Main Auditorium, Block A"
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white outline-none focus:border-zinc-400"
                        />
                    </div>

                    <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Start Date & Time
                            </label>
                            <input
                                required
                                type="datetime-local"
                                value={form.startAt}
                                onChange={(e) => onUpdateField('startAt', e.target.value)}
                                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white outline-none focus:border-zinc-400"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                End Date & Time
                            </label>
                            <input
                                required
                                type="datetime-local"
                                value={form.endAt}
                                onChange={(e) => onUpdateField('endAt', e.target.value)}
                                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white outline-none focus:border-zinc-400"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Registration Deadline
                            </label>
                            <input
                                required
                                type="datetime-local"
                                value={form.registrationDeadline}
                                onChange={(e) =>
                                    onUpdateField('registrationDeadline', e.target.value)
                                }
                                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white outline-none focus:border-zinc-400"
                            />
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Total Capacity
                            </label>
                            <input
                                required
                                type="number"
                                min={1}
                                value={form.totalCapacity}
                                onChange={(e) => onUpdateField('totalCapacity', e.target.value)}
                                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white outline-none focus:border-zinc-400"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Entry Fees
                            </label>
                            <input
                                required
                                type="number"
                                min={0}
                                step="0.01"
                                value={form.entryFees}
                                onChange={(e) => onUpdateField('entryFees', e.target.value)}
                                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white outline-none focus:border-zinc-400"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-900 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200 disabled:opacity-50"
                        >
                            {saving
                                ? 'Saving...'
                                : editingId !== null
                                    ? 'Update Event'
                                    : 'Create Event'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
