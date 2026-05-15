import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout, resetAuth } from '../features/auth/authSlice';

import Spinner from '../components/Spinner/Spinner';

function Logout() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isLoading } = useSelector((state) => state.auth);

    useEffect(() => {
        (async function logoutUser() {
            try {
                dispatch(logout());
                dispatch(resetAuth());
                navigate('/login');
            } catch (err) {
                // handle error
            }
        }());
    }, [dispatch, navigate]);

    return (isLoading && <Spinner />);
}

export default Logout;
