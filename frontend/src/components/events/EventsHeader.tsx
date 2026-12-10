import {Plus} from 'lucide-react';

type EventsHeaderProps = {
    isAdmin: boolean;
    usercode?: string;
    role?: string;
    onOpenCreate: () => void;
    onLogout: () => void;
};

export function EventsHeader({
                                 isAdmin,
                                 usercode,
                                 role,
                                 onOpenCreate,
                                 onLogout,
                             }: EventsHeaderProps) {
    return (
        <header className="sticky top-0 z-30 border-b bg-mist-800">
            <div className="max-w-7xl mx-auto h-16 px-5 flex items-center justify-between">
                <div>
                    <span className="font-bold tracking-tight !text-gray-200">
                        Campus Events | {isAdmin ? 'Event Management Console' : 'Discover campus events'}
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    {usercode && (
                        <span className="hidden sm:block text-xs text-zinc-200">
                            {usercode.toUpperCase()} · {role}
                        </span>
                    )}

                    {isAdmin && (
                        <button
                            type="button"
                            onClick={onOpenCreate}
                            className="flex items-center gap-2 rounded-xl bg-zinc-300 px-4 py-2.5 text-sm text-black hover:bg-zinc-200"
                        >
                            <Plus size={16} color="black"/>
                            Create Event
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={onLogout}
                        className="bg-zinc-300 rounded-xl border px-3 py-2 text-sm hover:bg-zinc-100"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        </header>
    );
}
