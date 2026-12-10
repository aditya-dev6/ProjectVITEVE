import VITLogo from '../assets/vitLogo.jpg';
import {type FormEvent, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import axios from 'axios';
import {ArrowRight, Eye, EyeOff, Fingerprint, LockKeyhole, Mail, ShieldCheck, User,} from 'lucide-react';

import {authApi} from '../api/auth.api';
import {useAuth} from '../context/AuthContext';
import {validateUserRegistration} from '../utils/validation';
import {usersApi} from '../api/users.api';

type AuthMode = 'signin' | 'signup';

export default function AuthPage() {
    const [loginMode, setLoginMode] = useState<AuthMode>('signin');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [usercode, setUsercode] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const {loginSuccess} = useAuth();
    const navigate = useNavigate();

    const handleEmailChange = (value: string) => {
        setEmail(value);

        if (loginMode === 'signup' && value.includes('@')) {
            const localPart = value.split('@')[0];

            if (localPart.includes('.')) {
                const extracted = localPart.substring(localPart.lastIndexOf('.') + 1);

                if (extracted) {
                    setUsercode(extracted.toUpperCase());
                }
            }
        }
    };

    const extractApiError = (err: unknown): string => {
        if (axios.isAxiosError(err)) {
            return (err.response?.data?.detail || err.response?.data?.message || 'Request failed. Please try again.');
        }

        return 'Something went wrong. Please try again.';
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);

        if (loginMode === 'signup') {
            const validationError = validateUserRegistration(usercode, email);

            if (validationError) {
                setError(validationError);
                return;
            }
        }

        setLoading(true);

        try {
            if (loginMode === 'signin') {
                const res = await authApi.login({
                    usercode: usercode.trim(), password,
                });

                loginSuccess(res.accessToken, res.user);

                navigate(res.user.role === 'ADMIN' || res.user.role === 'SUPERADMIN' ? '/admin' : '/events');
            } else {
                await usersApi.createUser({
                    fullname: fullName.trim(), email: email.trim(), usercode: usercode.trim(), password,
                });

                setSuccessMsg('Account created successfully. You can now sign in.');

                setLoginMode('signin');
                setPassword('');
            }
        } catch (err) {
            setError(extractApiError(err));
        } finally {
            setLoading(false);
        }
    };

    const switchMode = (mode: AuthMode) => {
        setLoginMode(mode);
        setError(null);
        setSuccessMsg(null);
    };

    const isSignup = loginMode === 'signup';

    const inputClass = 'w-full rounded-xl border border-zinc-200 bg-white py-3 pl-11 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-all duration-200 focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/5';

    return (<div className="min-h-screen bg-black flex items-center justify-center p-4 sm:p-6">

        <div
            className="w-full max-w-6xl min-h-[680px] overflow-hidden rounded-3xl bg-black shadow-[0_20px_80px_-25px_rgba(0,0,0,0.16)] border border-zinc-200/70 grid lg:grid-cols-2">

            {/* LEFT BRANDING PANEL */}
            <div
                className="hidden lg:flex relative flex-col justify-between overflow-hidden bg-white p-12 text-black">

                {/* Background decoration */}
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full border border-white/20"/>
                    <div className="absolute -top-20 -right-12 h-72 w-72 rounded-full border border-white/20"/>
                    <div
                        className="absolute bottom-[-150px] left-[-100px] h-[450px] w-[450px] rounded-full bg-white/5 blur-3xl"/>
                </div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-zinc-950">
                            <img src={VITLogo} alt="logo"/>
                        </div>

                        <div className="flex items-start flex-col">
                            <h2 className="text-lg font-semibold tracking-tight !text-black">
                                VIT Bhopal
                            </h2>
                            <p className="text-xs text-zinc-800">
                                Event Management System
                            </p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 max-w-md">
                    <div
                        className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-800">
                        <span className="h-2 w-2 rounded-full bg-emerald-400"/>
                        Your campus, connected.
                    </div>

                    <h1 className="text-5xl font-semibold leading-[1.15] tracking-tight !text-gray-300">
                        Everything
                        <br/>
                        campus.
                        <br/>
                        <span className="text-zinc-500">
                                One place.
                            </span>
                    </h1>

                    <p className="mt-6 max-w-sm text-sm leading-7 text-zinc-400">
                        Access your university experience through one
                        centralized platform. Stay connected with events,
                        and your campus community.
                    </p>

                    <div className="mt-10 flex items-center gap-4 border-t border-white/10 pt-7">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                            <ShieldCheck size={20}/>
                        </div>

                        <div className="flex flex-col items-start">
                            <p className="text-sm font-medium">
                                Secure campus access
                            </p>
                            <p className="mt-1 text-xs text-zinc-500">
                                University account authentication
                            </p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 flex items-center justify-between text-xs text-zinc-500">
                    <span>Event Management System</span>
                    <span>Built for students. By a student.</span>
                </div>
            </div>

            {/* RIGHT AUTHENTICATION PANEL */}
            <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">

                {/* Mobile Branding */}
                <div className="mb-10 flex items-center gap-3 lg:hidden">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-950 text-white">
                        <img src={VITLogo} alt="logo"/>
                    </div>

                    <div className="flex flex-col items-start">
                        <h2 className="text-lg font-semibold text-zinc-900">
                            VIT Bhopal
                        </h2>
                        <p className="text-xs text-zinc-500">
                            Event Management System
                        </p>
                    </div>
                </div>

                <div className="mb-8">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                        Welcome {isSignup ? '' : 'back'}
                    </p>

                    <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
                        {isSignup ? 'Create your account' : 'Sign in to Campus'}
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-zinc-500">
                        {isSignup ? 'Register using your official university email address.' : 'Enter your registration number and password to continue.'}
                    </p>
                </div>

                {/* Mode Switcher */}
                <div className="mb-7 grid grid-cols-2 rounded-xl bg-zinc-100 p-1">
                    <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className={`rounded-lg py-2.5 text-sm font-medium transition-all ${!isSignup ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'}`}
                    >
                        Sign In
                    </button>

                    <button
                        type="button"
                        onClick={() => switchMode('signup')}
                        className={`rounded-lg py-2.5 text-sm font-medium transition-all ${isSignup ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'}`}
                    >
                        Create Account
                    </button>
                </div>

                {/* Feedback */}
                {error && (<div
                    role="alert"
                    className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {error}
                </div>)}

                {successMsg && (<div
                    role="status"
                    className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                >
                    {successMsg}
                </div>)}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {isSignup && (<>
                        <div>
                            <label className="text-start mb-2 block text-xs font-semibold text-zinc-300">
                                Full Name
                            </label>

                            <div className="relative">
                                <User
                                    size={17}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                                />

                                <input
                                    type="text"
                                    required
                                    autoComplete="name"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Enter your full name"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-start mb-2 block text-xs font-semibold text-zinc-300">
                                University Email
                            </label>

                            <div className="relative">
                                <Mail
                                    size={17}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                                />

                                <input
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={email}
                                    onChange={(e) => handleEmailChange(e.target.value)}
                                    placeholder="name.26bce1001@vitbhopal.ac.in"
                                    className={inputClass}
                                />
                            </div>

                            <p className="text-start mt-2 text-xs text-zinc-300">
                                Use your official university email.
                            </p>
                        </div>
                    </>)}

                    <div>
                        <label className="text-start mb-2 block text-xs font-semibold text-zinc-850">
                            Registration Number
                        </label>

                        <div className="relative">
                            <Fingerprint
                                size={17}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                            />

                            <input
                                type="text"
                                required
                                autoComplete="username"
                                value={usercode}
                                onChange={(e) => setUsercode(e.target.value.toUpperCase())}
                                placeholder="26BCE1001"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label className="text-xs font-semibold text-zinc-850">
                                Password
                            </label>
                        </div>

                        <div className="relative">
                            <LockKeyhole
                                size={17}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                            />

                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                minLength={6}
                                autoComplete={isSignup ? 'new-password' : 'current-password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                className={`${inputClass} pr-12`}
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-500"
                            >
                                {showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="group mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 py-3.5 text-sm font-semibold text-white transition-all hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? (<>
                                    <span
                                        className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"/>
                            Please wait...
                        </>) : (<>
                            {isSignup ? 'Create Account' : 'Sign In'}
                            <ArrowRight
                                size={17}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </>)}
                    </button>
                </form>

                <div className="mt-8 border-t border-zinc-100 pt-6">
                    <div className="flex items-center justify-center gap-2 text-xs text-zinc-400">
                        <ShieldCheck size={15}/>
                        Secure university account access
                    </div>

                    <p className="mt-5 text-center text-xs text-zinc-400">
                        © {new Date().getFullYear()} Event Management System | VIT Bhopal
                    </p>
                </div>
            </div>
        </div>
    </div>);
}
