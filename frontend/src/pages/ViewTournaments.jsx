import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import { useMount } from 'react-use';
import Joyride from 'react-joyride';
import Strings from '../config/strings';

import { setJourney } from '../features/journey/journeySlice';
import {
    getUserTournaments,
    registerTeamInTournament,
    resetTournament,
} from '../features/tournament/tournamentSlice';
import Spinner from '../components/Spinner';
import { getAllTeams, resetTeam } from '../features/team/teamSlice';
import { resetMatch, scheduleMatches } from '../features/match/matchSlice';
import steps from '../constants/steps';
import helpers from '../helpers/helpers';
import AvailableTeams from "../components/Team/AvailableTeams";

function ViewTournaments() {
    const {
        tournaments,
        isSuccess,
        isError,
        isLoading,
        message,
        actionType
    } = useSelector((state) => state.tournament);
    const team = useSelector((state) => state.team);
    const matchScheduleState = useSelector((state) => state.match);
    const [loader, setLoader] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [clicked, setClicked] = useState(false);
    const [id, setId] = useState();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { run, isTourActive, stepIndex } = useSelector((state) => state.journey);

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
                dispatch(setJourney({ run: false }));
            } else {
                navigate('/');
                dispatch(setJourney({ run: true, stepIndex: 0 }));
            }
        } else if (type === 'step:after' && index === 2) {
            if (action === 'next') {
                setTimeout(() => navigate('/quizzes'), 0);
                dispatch(setJourney({ run: false }));
            } else {
                navigate('/');
                dispatch(setJourney({ run: true, stepIndex: 0 }));
            }
        } else if (type === 'step:after' && index === 3) {
            if (action === 'next') {
                setTimeout(() => navigate('/tournament/view'), 0);
                dispatch(setJourney({ run: false }));
            } else {
                navigate('/');
                dispatch(setJourney({ run: true, stepIndex: 0 }));
            }
        } else if (type === 'step:after' && index === 6) {
            if (action === 'next') {
                setTimeout(() => navigate('/quiz/new'), 0);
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
                dispatch(setJourney({ run: true, stepIndex: 6, isTourActive: true }));
            }, 0);
        }
    });

    useEffect(() => {
        dispatch(getAllTeams());
        dispatch(getUserTournaments());
    }, [dispatch]);

    useEffect(() => {
        if (!tournaments && isError && message) setErrorMessage(message);
        if (tournaments && isError && message && Array.isArray(message)) {
            message.forEach((item) => {
                toast.error(item);
            });
        }
        if (tournaments && isError && message && !Array.isArray(message)) {
            toast.error(message);
        }
        if (isSuccess && message && !actionType.startsWith('tournament/user/allTournaments/')) toast.success(message);
        if (isSuccess || isError) dispatch(resetTournament());
        if (team.isSuccess || team.isError) dispatch(resetTeam());
        if (matchScheduleState.isSuccess || matchScheduleState.isError) dispatch(resetMatch());
    }, [isSuccess, isError, message, dispatch, tournaments, team, matchScheduleState, actionType]);

    if (isLoading) return <Spinner />;
    return (
        <div id="tournaments" className='padding p-4'>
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
            {!errorMessage && <h1 className='text-3xl text-start mb-4 mt-8'> View tournaments </h1>}
            {!tournaments && errorMessage && <div className='text-center text-red-600 mt-14'>{errorMessage}</div>}
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                {tournaments && tournaments.length > 0 &&
            tournaments.map((currentTournament) => (
                <div
                    key={currentTournament._id}
                    className='bg-white border border-gray-200  shadow-xl'
                >
                    <div className='flex justify-between px-4 pt-4'>
                        <h5 className='mb-1 text-xl font-medium text-gray-900 dark:text-white'>
                            {`Tournament: ${currentTournament.name}`}
                        </h5>
                        <div className='flex justify-start h-[40px]'>

                            <button
                                id='dropdownButton'
                                data-dropdown-toggle='dropdown'
                                className='inline-block text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:ring-4 focus:outline-none focus:ring-gray-200 dark:focus:ring-gray-700 rounded-lg text-sm p-1.5'
                                type='button'
                                onClick={() => {
                                    setClicked(!clicked);
                                    setId(currentTournament._id);
                                }}
                            >
                                <span className='sr-only'>Open dropdown</span>
                                <svg
                                    className='w-6 h-6'
                                    aria-hidden='true'
                                    fill='currentColor'
                                    viewBox='0 0 20 20'
                                    xmlns='http://www.w3.org/2000/svg'
                                >
                                    <path d='M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z' />
                                </svg>
                            </button>
                            <div
                                id='dropdown'
                                className={`z-10  ${
                                    clicked && id === currentTournament._id ? 'block' : 'hidden'
                                } fixed top-20 text-base list-none bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700`}
                            >
                                <ul className='py-2' aria-labelledby='dropdownButton'>
                                    <li>
                                        <a
                                            href='#'
                                            className='block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white'
                                        >
                            Edit
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href='#'
                                            className='block px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white'
                                        >
                            Delete
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className='p-3'>

                        <div className='py-4'>
                            <div className='flex space-x-3'>
                                <Link
                                    to={`/tournament/schedule/${currentTournament._id}`}
                                    state={{ quiz: true }}
                                    className='inline-flex items-center px-4 py-2 text-sm font-medium text-center text-white bg-blue-700 hover:bg-blue-800'
                                >
                            View Tournament Schedule
                                </Link>
                            </div>
                            <div className='flex mt-4 space-x-3 md:mt-6'>
                                <Link
                                    to={`/tournament/standings/${currentTournament._id}`}
                                    state={{ quiz: true }}
                                    className='inline-flex items-center px-4 py-2 text-sm font-medium text-center text-black border-gray-400 border-2  shadow-md hover:bg-blue-700 hover:text-white'
                                >
                            View Tournament Standings
                                </Link>
                            </div>
                        </div>
                        <div className='h-96 overflow-scroll'>
                            <div className='flex items-center justify-between mb-4 mt-4'>
                                <h5 className='text-xl font-bold leading-none text-gray-900 dark:text-white'>
                            Teams Available
                                </h5>
                            </div>
                            <AvailableTeams allTeams={team.teams} currentTournament={currentTournament} />
                        </div>
                    </div>
                </div>
            ))}
            </div>
        </div>
    );
}
export default ViewTournaments;
