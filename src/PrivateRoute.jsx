import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    // Jika tidak ada token atau user, redirect ke halaman login
    if (!token || !user) {
        return <Navigate to="/" replace />;
    }

    // Jika ada token, tampilkan halaman yang diminta
    return children;
};

export default PrivateRoute;