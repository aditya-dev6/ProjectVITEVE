import {Calendar, Check, Clock, Edit2} from 'lucide-react';

type EventStatsGridProps = {
    stats: {
        total: number;
        published: number;
        draft: number;
        closed: number;
    };
};

export function EventStatsGrid({stats}: EventStatsGridProps) {
    const items = [
        {label: 'Total Events', value: stats.total, icon: Calendar},
        {label: 'Published', value: stats.published, icon: Check},
        {label: 'Drafts', value: stats.draft, icon: Edit2},
        {label: 'Closed / Cancelled', value: stats.closed, icon: Clock},
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {items.map((item) => (
                <div key={item.label} className="rounded-2xl border bg-white p-5">
                    <div className="flex justify-between items-center">
                        <span className="text-xs text-zinc-500">{item.label}</span>
                        <item.icon size={17} className="text-zinc-400"/>
                    </div>
                    <p className="text-3xl font-bold mt-3">{item.value}</p>
                </div>
            ))}
        </div>
    );
}
