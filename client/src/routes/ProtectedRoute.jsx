import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { isAuthenticated, user, loading } = useAuth();
    
    if (loading) {
        return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"></div>
            <span className="ml-4 text-gray-600 font-medium">Loading authentication...</span>
          </div>
        );
    }

    if (!isAuthenticated) {
        // User not logged in, redirect to login
        return <Navigate to="/login" replace />;
    }

    if (user && !allowedRoles.includes(user.role)) {
        // User logged in but unauthorized, redirect to their dashboard
        return <Navigate to={`/${user.role}/dashboard`} replace />;
    }
    
    // User is logged in and authorized
    return <Outlet />;
};
export default ProtectedRoute;