import {Search} from 'lucide-react';
import {CATEGORIES, STATUSES} from '../../utils/eventForm';

type EventFiltersProps = {
    search: string;
    onSearchChange: (value: string) => void;
    category: string;
    onCategoryChange: (value: string) => void;
    status: string;
    onStatusChange: (value: string) => void;
    isAdmin: boolean;
};

export function EventFilters({
                                 search,
                                 onSearchChange,
                                 category,
                                 onCategoryChange,
                                 status,
                                 onStatusChange,
                                 isAdmin,
                             }: EventFiltersProps) {
    return (
        <div className="border rounded-2xl p-4 mb-6 flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={17}/>
                <input
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search events, venues..."
                    className="w-full rounded-xl border bg-zinc-50 pl-10 pr-4 py-3 text-sm outline-none focus:border-zinc-900"
                />
            </div>

            <select
                value={category}
                onChange={(e) => onCategoryChange(e.target.value)}
                className="rounded-xl border bg-white px-4 py-3 text-sm"
            >
                <option value="ALL">All categories</option>
                {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                        {c}
                    </option>
                ))}
            </select>

            {isAdmin && (
                <select
                    value={status}
                    onChange={(e) => onStatusChange(e.target.value)}
                    className="rounded-xl border bg-white px-4 py-3 text-sm"
                >
                    <option value="ALL">All statuses</option>
                    {STATUSES.map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </select>
            )}
        </div>
    );
}
