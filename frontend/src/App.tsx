import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import {AuthProvider, useAuth} from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import AdminDashboard from './pages/AdminDashboard';
import EventsPage from './pages/EventsPage';
import ProtectedRoute from './components/ProtectedRoute';

function DefaultRedirect() {
    const {isAuthenticated, isAdmin} = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace/>;
    }

    return <Navigate to={isAdmin ? '/admin' : '/events'} replace/>;
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<DefaultRedirect/>}/>
                    <Route path="/login" element={<AuthPage/>}/>
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute requireAdmin>
                                <AdminDashboard/>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/events"
                        element={
                            <ProtectedRoute>
                                <EventsPage/>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="*" element={<DefaultRedirect/>}/>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}
