import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate } from 'react-router-dom';

import Spinner from '../Spinner';
import { getUserInvitations, resetInvitation } from '../../features/invitations/invitationSlice';
import { logout, resetAuth } from '../../features/auth/authSlice';
import { getUserDetails } from '../../features/user/userSlice';

import './Navbar.css';

function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [openMenu, setOpenMenu] = useState(false);
    const auth = useSelector((state) => state.auth);
    const [clicked, setClicked] = useState(false);
    const { fetchedUser } = useSelector((state) => state.user);
    const userDetails = fetchedUser?.data || [];
    const invitation = useSelector((state) => state.invitation);
    const pendingInvites = invitation.invitations.filter((invites) => (
        invites.status === 'pending'
    ));

    const handleLogout = () => {
        dispatch(logout());
        dispatch(resetAuth());
        navigate('/');
    };

    useEffect(() => {
        if (auth.user) {
            dispatch(getUserInvitations());
            dispatch(getUserDetails(auth.user?._id));
        }
    }, [dispatch, auth.user]);

    useEffect(() => {
        if (invitation.isError || invitation.isSuccess) dispatch(resetInvitation());
    }, [invitation.isError, invitation.isSuccess, dispatch]);

    return (
        <div className='w-full gray'>
            <nav className="padding">
                <div className=" w-full flex flex-wrap items-center justify-between p-4">
                    <NavLink to='/'>
                        TRIVIA APP
                    </NavLink>
                    <div className="flex items-center md:order-2 relative w-10 h-10">
                        {auth.user && (
                            <>
                                <button
                                    onClick={() => setClicked(!clicked)}
                                    type="button"
                                    data-dropdown-toggle="language-dropdown-menu"
                                    className="bg-black w-12 h-12 rounded-3xl text-white absolute top-0 lg:right-0 right-10  inline-flex items-center font-medium justify-center px-4 py-2 text-sm
                                                cursor-pointer "
                                >
                                    {auth.user?.name.slice(0, 2)}
                                </button>
                                <div className={`z-50 ${clicked ? 'flex' : 'hidden'} relative top-28 right-40 my-4 text-base list-none bg-white shadow-xl p-4`} id="language-dropdown-menu">
                                    <ul className="py-2 font-medium" role="none">
                                        <p>{auth.user?.name}</p>
                                        <p>{auth.user?.email}</p>
                                        <button
                                            type='button'
                                            onClick={handleLogout}
                                            className='mt-4 mr-8 inline-flex items-center justify-center whitespace-nowrap border border-transparent bg-blue-700 px-4 py-2 text-white hover:bg-blue-600'
                                        >
                                            Log out
                                        </button>
                                    </ul>
                                </div>
                            </>
                        )}
                        <button
                            data-collapse-toggle="mobile-menu-language-select"
                            type="button"
                            onClick={() => setOpenMenu(!openMenu)}
                            className="inline-flex items-center p-2 ml-1 mt-2 text-sm text-gray-500 md:hidden  "
                            aria-controls="mobile-menu-language-select"
                            aria-expanded="false"
                        >
                            <span className="sr-only">Open main menu</span>
                            <svg
                                className={`${openMenu ? 'w-0' : 'w-8'}  h-8 w-0 transition-width duration-500`}
                                fill="black"
                                aria-hidden="true"
                                viewBox="0 0 20 20"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                            </svg>
                            <svg className={`${openMenu ? 'w-8' : 'w-0'}  h-8 w-0 transition-width duration-500`} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>

                        </button>
                    </div>
                    <div className={`items-center justify-between ${openMenu ? 'flex' : 'hidden'} w-full md:flex md:w-auto md:order-1 `}>
                        <ul
                            className="flex flex-col font-medium p-4 md:p-0 mt-4  rounded-lg
                                     md:flex-row md:space-x-8 md:mt-0 md:border-0  "
                        >
                            {auth.user && (
                                <>
                                    <NavLink
                                        to='/'
                                        className='text-underline'
                                    >
                                        Home
                                    </NavLink>
                                    <NavLink
                                        to='/teams'
                                        className='text-underline'
                                    >
                                        Teams
                                    </NavLink>
                                    <NavLink
                                        to='/quizzes'
                                        className='text-underline'
                                    >
                                        Quizzes
                                    </NavLink>
                                    <NavLink
                                        to='/tournament/view'
                                        className='text-underline'
                                    >
                                        Tournaments
                                    </NavLink>
                                    <NavLink
                                        to='/invitations'
                                        className='text-underline'
                                    >
                                        Invitations
                                        {pendingInvites?.length > 0 && (
                                            <span
                                                className="inline-flex items-center justify-center px-1 py-1 mr-2 relative -top-2 text-xs font-bold leading-none text-red-100 bg-red-600"
                                            >{pendingInvites.length}
                                            </span>
                                        )}
                                    </NavLink>
                                    <NavLink
                                        to='/quiz/new'
                                        className='text-underline'
                                    >
                                        Create Quiz
                                    </NavLink>
                                    {userDetails?.roles?.includes('admin') && (
                                        <NavLink
                                            to='/questions'
                                            className='text-underline'
                                        >
                                            Questions
                                        </NavLink>
                                    )}
                                </>
                            )}

                        </ul>
                    </div>
                </div>
            </nav>
        </div>
    );
}

export default Navbar;
