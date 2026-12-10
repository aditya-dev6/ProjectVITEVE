import type {JSX} from "react";
import {useAuth} from "../context/AuthContext.tsx";
import {Navigate} from "react-router-dom";

export default function ProtectedRoute({
                                           children, requireAdmin = false,
                                       }: {
    children: JSX.Element; requireAdmin?: boolean;
}) {
    const {isAuthenticated, isAdmin} = useAuth();

    if (!isAuthenticated) return <Navigate to="/login" replace/>;
    if (requireAdmin && !isAdmin) return <Navigate to="/events" replace/>;
    return children;
}
