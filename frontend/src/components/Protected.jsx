import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import Login from '../pages/Login';
import Register from '../pages/Register';

function Protected({ Component }) {
    const { user } = useSelector((state) => state.auth);
    if (user && (Component === Login || Component === Register)) {
        return <Navigate to='/' />;
    }
    if (!user && Component !== Login) {
        return <Navigate to='/login' />;
    }
    return <Component />;
}

export default Protected;
