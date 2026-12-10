import {Navigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';

export default function RoleHomeRedirect() {
    const {isAuthenticated, isAdmin} = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace/>;
    }

    return <Navigate to={isAdmin ? '/dashboard' : '/events'} replace/>;
}
