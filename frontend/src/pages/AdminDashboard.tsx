import {useCallback, useEffect, useState} from 'react';

import {Link, useNavigate} from 'react-router-dom';
import {ArrowLeft, Calendar, Pencil, Plus, RefreshCw, Search, Shield, Trash2, Users,} from 'lucide-react';
import axios from 'axios';
import {usersApi} from '../api/users.api';
import {eventsApi} from '../api/events.api';
import type {UserResponse} from '../types_dto/user';
import type {EventResponse} from '../types_dto/event';
import {useAuth} from '../context/AuthContext';
import CreateAdminModal from '../components/CreateAdminModal';
import CreateEventModal from '../components/CreateEventModal';
import EditUserModal from '../components/EditUserModal';
import EditEventModal from '../components/EditEventModal';

type Tab = 'users' | 'admins' | 'events';

export default function AdminDashboard() {
    const {user, isSuperAdmin, logout} = useAuth();
    const [activeTab, setActiveTab] = useState<Tab>('users');
    const navigate = useNavigate()

    const [editingUser, setEditingUser] = useState<UserResponse | null>(null);
    const [editingEvent, setEditingEvent] = useState<EventResponse | null>(null);

    const [students, setStudents] = useState<UserResponse[]>([]);
    const [admins, setAdmins] = useState<UserResponse[]>([]);
    const [events, setEvents] = useState<EventResponse[]>([]);

    const [searchName, setSearchName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [adminModalOpen, setAdminModalOpen] = useState(false);
    const [eventModalOpen, setEventModalOpen] = useState(false);

    const extractError = (err: unknown, fallback: string): string => {
        if (axios.isAxiosError(err)) {
            return err.response?.data?.detail || err.response?.data?.message || fallback;
        }
        return fallback;
    };

    const loadTabData = useCallback(async (tab: Tab, query = '') => {
        setLoading(true);
        setError(null);

        try {
            if (tab === 'users') {
                const list = query.trim() ? (await usersApi.findByName(query.trim()))
                    .filter((u) => u.role === 'USER') : await usersApi.findAllUsers();

                setStudents(list);
            } else if (tab === 'admins') {
                const list = await usersApi.findAllAdmins();
                setAdmins(list);
            } else {
                const list = await eventsApi.getAllForAdmin();
                setEvents(list);
            }
        } catch (err) {
            setError(extractError(err, 'Failed to load dashboard data.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadTabData(activeTab, activeTab === 'users' ? searchName : '');
    }, [activeTab, loadTabData]);

    const handleRefresh = () => {
        loadTabData(activeTab, activeTab === 'users' ? searchName : '');
    };

    useEffect(() => {
        loadTabData(activeTab, searchName);
    }, [activeTab]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        loadTabData('users', searchName);
    };
    const handleDeleteUser = async (usercode: string) => {
        if (usercode === user?.usercode) {
            setError('You cannot delete your own account from this dashboard.');
            return;
        }

        const confirmed = window.confirm(`Delete student account ${usercode}? This action cannot be undone.`);

        if (!confirmed) return;

        setError(null);

        try {
            await usersApi.deleteUser(usercode);
            setStudents((prev) => prev.filter((u) => u.usercode !== usercode));
        } catch (err) {
            setError(extractError(err, `Failed to delete user ${usercode}.`));
        }
    };

    const handleDeleteAdmin = async (usercode: string) => {
        if (!isSuperAdmin) {
            setError('Only superadmins can delete admin accounts.');
            return;
        }

        if (usercode === user?.usercode) {
            setError('You cannot delete your own admin account.');
            return;
        }

        const confirmed = window.confirm(`Delete administrator ${usercode}? This action cannot be undone.`);

        if (!confirmed) return;

        setError(null);

        try {
            await usersApi.deleteAdmin(usercode);
            setAdmins((prev) => prev.filter((admin) => admin.usercode !== usercode));
        } catch (err) {
            setError(extractError(err, `Failed to delete admin ${usercode}.`));
        }
    };

    return (<div className="min-h-screen bg-black text-zinc-900">
        {/* Header */}
        <header className="bg-mist-800 border-b border-zinc-200 sticky top-0 z-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Link
                        to="/events"
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-zinc-200 hover:text-zinc-900 transition"
                    >
                        <ArrowLeft className="w-4 h-4"/>
                        Events Feed
                    </Link>
                    <span className="text-zinc-300">|</span>
                    <span className="font-semibold tracking-tight text-sm text-white sm:text-base">
                            Admin Console
                        </span>
                </div>

                <div className="flex items-center gap-2.5">
                    {user && (<span
                        className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-700">
                                {user.usercode.toUpperCase()} · {user.role}
                            </span>)}
                    <button
                        type="button"
                        onClick={logout}
                        className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs sm:text-sm font-medium text-zinc-200 hover:bg-zinc-100 transition cursor-pointer"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        </header>

        <main className="max-w-6xl mx-auto bg-black px-4 sm:px-6 py-8">
            {/* Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white border border-zinc-200 rounded-2xl p-4">
                    <p className="text-xs font-medium text-zinc-500">Students</p>
                    <p className="text-2xl font-semibold mt-1">{students.length}</p>
                </div>
                <div className="bg-white border border-zinc-200 rounded-2xl p-4">
                    <p className="text-xs font-medium text-zinc-500">Admins</p>
                    <p className="text-2xl font-semibold mt-1">{admins.length}</p>
                </div>
                <div className="bg-white border border-zinc-200 rounded-2xl p-4">
                    <p className="text-xs font-medium text-zinc-500">Events</p>
                    <p className="text-2xl font-semibold mt-1">{events.length}</p>
                </div>
            </div>

            {/* Tabs & Action Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="inline-flex bg-zinc-100 p-1 rounded-xl self-start">
                    <button
                        type="button"
                        onClick={() => setActiveTab('users')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${activeTab === 'users' ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'}`}
                    >
                        <Users className="w-4 h-4"/>
                        Users
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('admins')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${activeTab === 'admins' ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'}`}
                    >
                        <Shield className="w-4 h-4"/>
                        Admins
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('events')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${activeTab === 'events' ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'}`}
                    >
                        <Calendar className="w-4 h-4"/>
                        Events
                    </button>
                </div>

                <div className="gap-2 flex">
                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-xl border border-zinc-700
               bg-zinc-900 px-3.5 py-2 text-xs sm:text-sm font-medium
               text-zinc-300 hover:bg-zinc-800 hover:text-white
               disabled:opacity-50 transition"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}/>
                        Refresh
                    </button>

                    {activeTab === 'admins' && isSuperAdmin && (<button
                        type="button"
                        onClick={() => setAdminModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 text-white px-3.5 py-2 text-xs sm:text-sm font-medium hover:bg-zinc-800 transition cursor-pointer self-start sm:self-auto"
                    >
                        <Plus className="w-4 h-4"/>
                        New Admin
                    </button>)}

                    {activeTab === 'events' && (<button
                        type="button"
                        onClick={() => setEventModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 text-white px-3.5 py-2 text-xs sm:text-sm font-medium hover:bg-zinc-800 transition cursor-pointer self-start sm:self-auto"
                    >
                        <Plus className="w-4 h-4"/>
                        New Event
                    </button>)}</div>
            </div>

            {/* Name Search Bar on Users Tab */}
            {activeTab === 'users' && (<form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2 mb-4 max-w-md"
            >
                <div className="relative flex-1">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2"/>
                    <input
                        type="text"
                        value={searchName}
                        onChange={(e) => {
                            setSearchName(e.target.value);
                            if (!e.target.value.trim()) loadTabData('users', '');
                        }}
                        placeholder="Search student by name..."
                        className="w-full rounded-xl bg-white border border-zinc-200 pl-9 pr-3 py-2 text-sm outline-none"
                    />
                </div>
                <button
                    type="submit"
                    className="rounded-xl bg-white border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition cursor-pointer"
                >
                    Search
                </button>
            </form>)}

            {error && (<div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
            </div>)}

            {/* Table Content */}
            <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
                {loading ? (<div className="p-8 text-sm text-zinc-500">Loading...</div>) : activeTab === 'users' ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                            <tr className="border-b border-zinc-100 text-xs text-zinc-500 bg-zinc-50/60">
                                <th className="py-3 px-4 font-medium">Usercode</th>
                                <th className="py-3 px-4 font-medium">Full Name</th>
                                <th className="py-3 px-4 font-medium">Email</th>
                                <th className="py-3 px-4 font-medium text-right">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                            {students.length === 0 ? (<tr>
                                <td colSpan={4} className="py-8 text-center text-zinc-500">
                                    No student accounts found.
                                </td>
                            </tr>) : (students.map((u) => (<tr key={u.usercode} className="hover:bg-zinc-50/70">
                                <td className="py-3 px-4 font-mono text-xs font-medium">
                                    {u.usercode}
                                </td>
                                <td className="py-3 px-4">{u.fullname}</td>
                                <td className="py-3 px-4 text-zinc-600">{u.email}</td>
                                <td className="py-3 px-4 text-right space-x-1">
                                    <button
                                        type="button"
                                        onClick={() => setEditingUser(u)}
                                        title="Edit user"
                                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition cursor-pointer"
                                    >
                                        <Pencil className="w-4 h-4"/>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteUser(u.usercode)}
                                        title="Delete user"
                                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                    >
                                        <Trash2 className="w-4 h-4"/>
                                    </button>
                                </td>
                            </tr>)))}
                            </tbody>
                        </table>
                    </div>) : activeTab === 'admins' ? (<div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                        <tr className="border-b border-zinc-100 text-xs text-zinc-500 bg-zinc-50/60">
                            <th className="py-3 px-4 font-medium">Usercode</th>
                            <th className="py-3 px-4 font-medium">Full Name</th>
                            <th className="py-3 px-4 font-medium">Email</th>
                            <th className="py-3 px-4 font-medium text-right">Actions</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                        {admins.length === 0 ? (<tr>
                            <td colSpan={4} className="py-8 text-center text-zinc-500">
                                No admin accounts found.
                            </td>
                        </tr>) : (admins.map((a) => (<tr key={a.usercode} className="hover:bg-zinc-50/70">
                            <td className="py-3 px-4 font-mono text-xs font-medium">
                                {a.usercode}
                            </td>
                            <td className="py-3 px-4">{a.fullname}</td>
                            <td className="py-3 px-4 text-zinc-600">{a.email}</td>
                            <td className="py-3 px-4 text-right">
                                {isSuperAdmin ? (<button
                                    type="button"
                                    onClick={() => handleDeleteAdmin(a.usercode)}
                                    title="Delete admin"
                                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                >
                                    <Trash2 className="w-4 h-4"/>
                                </button>) : (<span className="text-xs text-zinc-400">
                                                        Superadmin only
                                                    </span>)}
                            </td>
                        </tr>)))}
                        </tbody>
                    </table>
                </div>) : (<div>
                    <button
                        type="button"
                        onClick={() => navigate('/events')}
                        className="rounded-lg border border-zinc-600 px-3 py-1.5
                       text-xs font-medium text-zinc-800
                       hover:bg-zinc-800 hover:text-white transition"
                    >Go to Event Section
                    </button>
                </div>)}
            </div>
        </main>

        <CreateAdminModal
            isOpen={adminModalOpen}
            onClose={() => setAdminModalOpen(false)}
            onCreated={(created) => setAdmins((prev) => [created, ...prev])}
        />

        <CreateEventModal
            isOpen={eventModalOpen}
            onClose={() => setEventModalOpen(false)}
            onCreated={(created) => setEvents((prev) => [created, ...prev])}
        />

        <EditUserModal
            targetUser={editingUser}
            onClose={() => setEditingUser(null)}
            onUpdated={(previousUsercode, updated) => setStudents((prev) => prev.map((u) => (u.usercode === previousUsercode ? updated : u)))}
        />

        <EditEventModal
            event={editingEvent}
            onClose={() => setEditingEvent(null)}
            onUpdated={(updated) => setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)))}
        />
    </div>);
}
