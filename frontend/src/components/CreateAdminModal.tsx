import {type FormEvent, useState} from 'react';
import {X} from 'lucide-react';
import axios from 'axios';
import {usersApi} from '../api/users.api';
import type {UserResponse} from '../types_dto/user';
import {validateUserRegistration} from '../utils/validation';

interface CreateAdminModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated: (admin: UserResponse) => void;
}

export default function CreateAdminModal({
                                             isOpen,
                                             onClose,
                                             onCreated,
                                         }: CreateAdminModalProps) {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [usercode, setUsercode] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    const extractError = (err: unknown): string => {
        if (axios.isAxiosError(err)) {
            return (
                err.response?.data?.detail ||
                err.response?.data?.message ||
                'Failed to create admin.'
            );
        }
        return 'Something went wrong.';
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);

        const validationError = validateUserRegistration(usercode, email);
        if (validationError) {
            setError(validationError);
            return;
        }

        setSubmitting(true);
        try {
            const created = await usersApi.createAdmin({
                fullname: fullName.trim(),
                email: email.trim(),
                usercode: usercode.trim(),
                password,
            });
            onCreated(created);
            setFullName('');
            setEmail('');
            setUsercode('');
            setPassword('');
            onClose();
        } catch (err) {
            setError(extractError(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-[1px] flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
                    <div>
                        <h2 className="text-lg font-semibold text-zinc-900">Add Admin</h2>
                        <p className="text-xs text-zinc-500 mt-0.5">
                            Requires SUPERADMIN privileges.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition"
                    >
                        <X className="w-4 h-4"/>
                    </button>
                </div>

                {error && (
                    <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1">
                            Full Name
                        </label>
                        <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Dr. Meera Nair"
                            className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1">
                            University Email
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="meera.adm01@vitbhopal.ac.in"
                            className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1">
                            Usercode
                        </label>
                        <input
                            type="text"
                            required
                            value={usercode}
                            onChange={(e) => setUsercode(e.target.value)}
                            placeholder="ADM01"
                            className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm uppercase outline-none focus:border-zinc-900"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1">
                            Temporary Password
                        </label>
                        <input
                            type="password"
                            required
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-600 hover:bg-zinc-100 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-4 py-2 rounded-xl text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-50 transition cursor-pointer"
                        >
                            {submitting ? 'Creating...' : 'Create Admin'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
