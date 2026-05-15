import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { login, resetAuth } from '../features/auth/authSlice';
import Spinner from "../components/Spinner";

export default function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const {
        user, isLoading, isError, isSuccess, message
    } = useSelector((state) => state.auth);

    const queryParams = new URLSearchParams(location.search);
    const inviteId = queryParams.get('invite');

    useEffect(() => {
        if (isError) {
            toast.error(message);
        }
        if (!inviteId && (isSuccess || user)) {
            navigate('/');
        } else if (!!inviteId && (isSuccess || user)) {
            navigate('/invitations');
        }
        if (isSuccess && message) {
            toast.success(message);
        }
        if (isSuccess || isError) dispatch(resetAuth());
    }, [user, isSuccess, isError, message, navigate, dispatch]);

    const formik = useFormik({
        initialValues: {
            email: '',
            password: '',
        },
        validationSchema: Yup.object({
            email: Yup.string()
                .required('Email is required')
                .email('Invalid email address'),
            password: Yup.string().required('Password is required'),
        }),
        onSubmit: async (values) => {
            const user = {
                email: values.email,
                password: values.password,
            };
            try {
                dispatch(login(user));
            } catch (err) {
                // handle error
            }
        },
    });

    if (isLoading) return <Spinner />;

    return (
        <div className='h-screen'>
            <div className='padding h-screen flex'>
                <div className='flex justify-center items-center bg-white w-full'>
                    <form onSubmit={formik.handleSubmit} className='bg-white w-96'>
                        <h1 className='text-gray-800 font-bold text-2xl mb-1'>
                                Hello Again!
                        </h1>
                        <p className='text-sm font-normal text-gray-600 mb-7'>
                                Welcome Back
                        </p>
                        <div className='flex flex-col'>
                            <div className='flex items-center border-2 py-2 px-3 mb-4'>
                                <svg
                                    xmlns='http://www.w3.org/2000/svg'
                                    className='h-5 w-5 text-gray-400'
                                    fill='none'
                                    viewBox='0 0 24 24'
                                    stroke='currentColor'
                                >
                                    <path
                                        strokeLinecap='round'
                                        strokeLinejoin='round'
                                        strokeWidth='2'
                                        d='M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207'
                                    />
                                </svg>
                                <input
                                    className='pl-2 outline-none border-none'
                                    name='email'
                                    type='text'
                                    placeholder='Enter an email'
                                    value={formik.values.email}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                />
                            </div>
                            <div className='mb-2'>
                                {formik.touched.email && formik.errors.email ? (
                                    <p className='text-danger'>{formik.errors.email}</p>
                                ) : null}
                            </div>
                        </div>
                        <div className='flex flex-col'>
                            <div className='flex items-center border-2 py-2 px-3 '>
                                <svg
                                    xmlns='http://www.w3.org/2000/svg'
                                    className='h-5 w-5 text-gray-400'
                                    viewBox='0 0 20 20'
                                    fill='currentColor'
                                >
                                    <path
                                        fillRule='evenodd'
                                        d='M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z'
                                        clipRule='evenodd'
                                    />
                                </svg>
                                <input
                                    className='pl-2 border-none '
                                    type='password'
                                    name='password'
                                    placeholder='Password'
                                    value={formik.values.password}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                />
                            </div>
                            <div className='mb-2'>
                                {formik.touched.password && formik.errors.password ? (
                                    <p className='text-danger'>{formik.errors.password}</p>
                                ) : null}
                            </div>
                        </div>
                        <button
                            disabled={isLoading}
                            type='submit'
                            className='block w-full bg-indigo-600 mt-4 py-2 text-white mb-2 hover:bg-blue-600'
                        >
                                Login
                        </button>
                        <span className='text-sm ml-2 text-underline cursor-pointer'>
                            <Link to='/register'>Not a user? Click here to register</Link>
                        </span>
                    </form>
                </div>
            </div>
        </div>
    );
}
