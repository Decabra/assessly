import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { register, resetAuth } from '../features/auth/authSlice';
import { getInvitation, resetInvitation } from '../features/invitations/invitationSlice';
import Spinner from "../components/Spinner/Spinner";

export default function Register() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const inviteId = queryParams.get('invite');

    const invite = useSelector((state) => state.invitation); // checks message
    const {
        user, isLoading, isError, isSuccess, message
    } = useSelector((state) => state.auth);

    const formik = useFormik({
        initialValues: {
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
        },
        validationSchema: Yup.object({
            name: Yup.string().required('Name is required'),
            email: Yup.string()
                .required('Email is required')
                .email('Invalid email address'),
            password: Yup.string()
                .required('Password is required')
                .min(6, 'Password must be at least 6 characters'),
            confirmPassword: Yup.string()
                .oneOf([Yup.ref('password')], 'Passwords must match')
                .required('Please confirm your password'),
        }),
        onSubmit: async (values) => {
            const user = {
                name: values.name,
                email: values.email,
                password: values.password,
            };
            if (inviteId) {
                user.invite = inviteId;
            }
            try {
                dispatch(register(user));
            } catch (err) {
                // handle error
            }
        },
    });

    useEffect(() => { // gets invitation
        if (inviteId) {
            dispatch(getInvitation(inviteId));
        }
    }, [inviteId, dispatch]);

    useEffect(() => { // sets values for email when invitation is valid
        if (invite?.isError) {
            toast.error(invite?.message);
        }
        if (invite?.invitation?.inviteeEmail) {
            formik.setValues({ ...formik.values, email: invite?.invitation?.inviteeEmail });
        }
        if (invite?.message === 'User already exists') {
            navigate(`/login?invite=${inviteId}`);
        }
        if (invite?.message === 'Invitation is expired') {
            navigate('/register');
        }
        if (invite?.isSuccess || invite?.isError) dispatch(resetInvitation());
    }, [invite]);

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

    if (isLoading || invite?.isLoading) return <Spinner />;

    return (
        <div className='h-screen'>
            <div className='h-screen flex'>
                <div
                    className='flex w-1/2 bg-gradient-to-tr from-blue-800 to-purple-700 i justify-around items-center'
                >
                    <div>
                        <h1 className='text-white font-bold text-4xl font-sans'>
                                Trivia App
                        </h1>
                        <p className='text-white mt-1'>
                                Looking to play quizzes with your friends? You have come to the
                                right place
                        </p>
                        <button
                            type='submit'
                            className='block w-28 bg-white text-indigo-800 mt-4 py-2 rounded-2xl font-bold mb-2'
                        >
                                Read More
                        </button>
                    </div>
                </div>
                <div className='flex w-1/2 justify-center items-center bg-white'>
                    <form onSubmit={formik.handleSubmit} className='bg-white'>
                        <h1 className='text-gray-800 font-bold text-2xl mb-1'>
                                Register here!
                        </h1>
                        <div className='flex flex-col'>
                            <div className='flex items-center border-2 py-2 px-3 rounded-[0.2rem] mb-2'>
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
                                    name='name'
                                    type='text'
                                    placeholder='Name'
                                    value={formik.values.name}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                />
                            </div>
                            <div className='mb-2'>
                                {formik.touched.name && formik.errors.name ? (
                                    <p className='text-red-600'>{formik.errors.name}</p>
                                ) : null}
                            </div>
                        </div>
                        <div className='flex flex-col'>
                            <div className='flex items-center border-2 py-2 px-3 rounded-[0.2rem] mb-2'>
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
                                    autoComplete="username"
                                    placeholder='Enter an email'
                                    value={formik.values.email}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    disabled={!!inviteId}
                                />
                            </div>
                            <div className='mb-2'>
                                {formik.touched.email && formik.errors.email ? (
                                    <p className='text-red-600'>{formik.errors.email}</p>
                                ) : null}
                            </div>
                        </div>
                        <div className='flex flex-col'>
                            <div className='flex items-center border-2 py-2 px-3 rounded-[0.2rem] mb-2'>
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
                                    className='pl-2 outline-none border-none'
                                    type='password'
                                    name='password'
                                    placeholder='password'
                                    autoComplete="password"
                                    value={formik.values.password}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                />
                            </div>
                            <div className='mb-2'>
                                {formik.touched.password && formik.errors.password ? (
                                    <p className='text-red-600'>{formik.errors.password}</p>
                                ) : null}
                            </div>
                        </div>
                        <div className='flex flex-col'>
                            <div className='flex items-center border-2 py-2 px-3 rounded-[0.2rem] mb-2'>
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
                                    className='pl-2 outline-none border-none'
                                    type='password'
                                    name='confirmPassword'
                                    autoComplete="password"
                                    placeholder='confirm password'
                                    value={formik.values.confirmPassword}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                />
                            </div>
                            <div className='mb-2'>
                                {formik.touched.confirmPassword &&
                                    formik.errors.confirmPassword ? (
                                        <p className='text-red-600'>
                                            {formik.errors.confirmPassword}
                                        </p>
                                    ) : null}
                            </div>
                        </div>
                        <button
                            data-testid='submit-button'
                            type='submit'
                            className='block w-full bg-indigo-600 mt-4 py-2 rounded-2xl text-white font-semibold mb-2'
                        >
                                Register
                        </button>
                        <span className='text-sm ml-2 hover:text-blue-500 cursor-pointer'>
                            <Link to='/login'>Already a user? Click here to login</Link>
                        </span>
                    </form>
                </div>
            </div>
        </div>
    );
}
