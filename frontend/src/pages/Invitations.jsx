import React, { useEffect, useState } from 'react';
import { useMount } from 'react-use';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from "react-toastify";
import Joyride from 'react-joyride';
import { acceptInvitation, getUserInvitations, resetInvitation, } from '../features/invitations/invitationSlice';
import { setJourney } from '../features/journey/journeySlice';
import Spinner from "../components/Spinner";
import steps from '../constants/steps';
import helpers from '../helpers/helpers';

function Invitations() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [loader, setLoader] = useState(true);
    const { run, isTourActive, stepIndex } = useSelector((state) => state.journey);
    const {
        invitations, accepted, isSuccess, isError, message, isLoading
    } = useSelector((state) => state.invitation);

    const handleAcceptInvitation = (invite) => {
        dispatch(acceptInvitation(invite));
    };

    const handleCallback = (data) => {
        const {
            action, index, lifecycle, type
        } = data;

        if (type === 'step:after' && index === 0 /* or step.target === '#home' */) {
            dispatch(setJourney({ run: false, isTourActive: true }));
            setTimeout(() => navigate('/invitations'), 0);
        } else if (type === 'step:after' && index === 1) {
            if (action === 'next') {
                setTimeout(() => navigate('/teams'), 0);
                dispatch(setJourney({ run: false, isTourActive: true }));
            } else {
                navigate('/');
                dispatch(setJourney({ run: true, stepIndex: 0 }));
            }
        }
    };

    useMount(() => {
        if (isTourActive) {
            setTimeout(() => {
                setLoader(false);
                dispatch(setJourney({ run: true, stepIndex: 1, isTourActive: true }));
            }, 0);
        }
    });

    useEffect(() => {
        dispatch(getUserInvitations());
    }, [accepted, dispatch, run]);

    useEffect(() => {
        if (isSuccess && accepted && message) toast.success(message);
        if (isError && !accepted && message) toast.error(message);
        if (isSuccess || isError) dispatch(resetInvitation());
    }, [isSuccess, isError, message, dispatch, accepted]);

    const humanizeDate = (dateTime) => {
        const date = new Date(dateTime);
        const options = {
            weekday: 'short',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
        };
        return date.toLocaleDateString('en-US', options);
    };

    if (isTourActive && loader) return <Spinner />;

    return (
        <div id='invitations' className=' padding p-4'>
            <Joyride
                continuous
                run={run}
                disableScrolling
                disableOverlay={false}
                steps={steps}
                stepIndex={stepIndex}
                showProgress
                callback={handleCallback}
                styles={{
                    options: {
                        arrowColor: 'black',
                        backgroundColor: '#fff',
                        overlayColor: 'gray',
                        primaryColor: '#000',
                        textColor: '#000',
                        width: 900,
                        zIndex: 1000,
                    }
                }}
            />
            <h1 className='text-3xl text-start mt-8'>{ invitations.length > 0 ? 'Invitations' : 'You do not have any invitations' }</h1>
            {invitations &&
                        invitations.map((invitation) => (
                            <div key={invitation._id} data-testid='invitations' className='flex justify-between w-full p-6 bg-white border border-gray-200 shadow my-7'>
                                <div className='w-1/6'>
                                    <h3 className='mb-2 text-md font-bold tracking-tight text-gray-900'>
                                        Inviter:
                                    </h3>
                                    {invitation?.inviterName}
                                </div>
                                <div className='w-1/6'>
                                    <h3 className='mb-2 text-md font-bold tracking-tight text-gray-900'>
                                        Team:
                                    </h3>
                                    {invitation?.teamName}
                                </div>
                                <div className='w-1/6'>
                                    <h3 className='mb-2 text-md font-bold tracking-tight text-gray-900'>
                                        Sent at:
                                    </h3>
                                    {humanizeDate(invitation?.createdAt)}
                                </div>
                                <div className='w-1/6'>
                                    <h3 className='mb-2 text-md font-bold tracking-tight text-gray-900'>
                                        Expires at:
                                    </h3>
                                    {humanizeDate(invitation?.expiresAt)}
                                </div>
                                <div className='w-1/6 contents'>
                                    {invitation?.status === 'pending' ? (
                                        <button
                                            onClick={() => handleAcceptInvitation(invitation?._id)}
                                            type='button'
                                            className={`pending-color inline-flex h-fit my-auto items-center px-3 py-2 text-sm
                                            font-medium text-center text-white focus:ring-4 focus:outline-none `}
                                        >
                                            Accept
                                        </button>
                                    ) : (
                                        <span className={`${invitation?.status}-color`}>

                                            {helpers.capitalizeWord(invitation?.status)}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
        </div>
    );
}

export default Invitations;
