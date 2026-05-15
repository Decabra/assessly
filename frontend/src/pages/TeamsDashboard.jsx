/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { React, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { useMount } from 'react-use';

import Joyride from 'react-joyride';
import { setJourney } from '../features/journey/journeySlice';
import { resetTeam, userTeams } from '../features/team/teamSlice';
import { getUserTournaments, resetTournament } from '../features/tournament/tournamentSlice';
import Spinner from '../components/Spinner';
import teamIcon from '../assets/images/team-icon.png';
import trophy from '../assets/images/trophy2.jpeg';
import steps from '../constants/steps';

function TeamsDashboard() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [loader, setLoader] = useState(true);
    const { user } = useSelector((state) => state.auth);
    const team = useSelector((state) => state.team);
    const { run, isTourActive, stepIndex } = useSelector((state) => state.journey);
    const teams = team.teamStats?.teams || [];
    const tournament = useSelector((state) => state.tournament);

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
                dispatch(setJourney({ run: true, stepIndex: 3, isTourActive: true }));
            } else {
                navigate('/');
                dispatch(setJourney({ run: true, stepIndex: 0 }));
            }
        } else if (type === 'step:after' && index === 3) {
            if (action === 'next') {
                setTimeout(() => navigate('/quizzes'), 0);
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
                dispatch(setJourney({ run: true, stepIndex: 2, isTourActive: true }));
            }, 0);
        }
    });
    useEffect(() => {
        dispatch(userTeams(user?._id));
        dispatch(getUserTournaments(user?._id));
    }, [user, dispatch, run]);

    useEffect(() => {
        if (tournament.isError || tournament.isSuccess) dispatch(resetTournament());
        if (team.isError || team.isSuccess) dispatch(resetTeam());
    }, [tournament, team, dispatch]);

    const handleTeamClick = (team_id) => {
        navigate(`/team/${team_id}`);
    };

    const handleTournamentClick = (tournamentId) => {
        navigate(`/tournament/standings/${tournamentId}`);
    };

    if (loader && isTourActive) return <Spinner />;

    return (
        <div>
            <div id="teams" className='padding flex min-h-screen p-4'>
                <Joyride
                    continuous
                    run={run}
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
                <div className='flex-grow text-gray-800'>
                    <main className='space-y-6'>
                        <h1 className='text-3xl text-start mt-8 mb-2'>Team Dashboard</h1>
                        <Link
                            id="signup"
                            to='/team/new'
                            className='inline-flex px-5 py-3 text-black border-2 border-gray-400 mb-3 hover:bg-blue-600 hover:text-white hover:border-none hover:border-0 hover:border-gray-100'
                        >
                            Register Your Team
                        </Link>
                        <section className='grid md:grid-cols-2 xl:grid-cols-4 gap-6'>
                            <div className='flex items-center p-8 bg-white shadow rounded-lg'>
                                <div className='inline-flex flex-shrink-0 items-center justify-center h-16 w-16 text-yellow-600 bg-yellow-100 rounded-full mr-6'>
                                    <svg aria-hidden='true' fill='none' viewBox='0 0 24 24' stroke='currentColor' className='h-6 w-6'>
                                        <path fill='#fff' d='M12 14l9-5-9-5-9 5 9 5z' />
                                        <path fill='#fff' d='M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z' />
                                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222' />
                                    </svg>
                                </div>
                                <div>
                                    <span className='block text-2xl font-bold'>{team.teamStats?.tournamentsAttempted}</span>
                                    <span className='block text-gray-500'>Tournaments Played</span>
                                </div>
                            </div>
                            <div className='flex items-center p-8 bg-white shadow rounded-lg'>
                                <div className='inline-flex flex-shrink-0 items-center justify-center h-16 w-16 text-green-600 bg-green-100 rounded-full mr-6'>
                                    <svg aria-hidden='true' fill='none' viewBox='0 0 24 24' stroke='currentColor' className='h-6 w-6'>
                                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' />
                                    </svg>
                                </div>
                                <div>
                                    <span className='block text-2xl font-bold'>{team.teamStats?.tournamentsWon}</span>
                                    <span className='block text-gray-500'>Tournaments Won</span>
                                </div>
                            </div>
                            <div className='flex items-center p-8 bg-white shadow rounded-lg'>
                                <div className='inline-flex flex-shrink-0 items-center justify-center h-16 w-16 text-red-600 bg-red-100 rounded-full mr-6'>
                                    <svg aria-hidden='true' fill='none' viewBox='0 0 24 24' stroke='currentColor' className='h-6 w-6'>
                                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M13 17h8m0 0V9m0 8l-8-8-4 4-6-6' />
                                    </svg>
                                </div>
                                <div>
                                    <span className='inline-block text-2xl font-bold'>{team.teamStats?.tournamentsLost}</span>
                                    <span className='block text-gray-500'>Tournaments Lost</span>
                                </div>
                            </div>
                            <div className='flex items-center p-8 bg-white shadow rounded-lg'>
                                <div className='inline-flex flex-shrink-0 items-center justify-center h-16 w-16 text-blue-600 bg-blue-100 rounded-full mr-6'>
                                    <svg aria-hidden='true' fill='none' viewBox='0 0 24 24' stroke='currentColor' className='h-6 w-6'>
                                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' />
                                    </svg>
                                </div>
                                <div>
                                    <span className='block text-2xl font-bold'>{team.teamStats?.totalMinutes}</span>
                                    <span className='block text-gray-500'>Minutes spent on Tournaments</span>
                                </div>
                            </div>
                        </section>
                        <section className='grid md:grid-cols-2 xl:grid-cols-4 xl:grid-rows-3 xl:grid-flow-col gap-6'>
                            {teams ? (
                                <div className='row-span-3 col-span-2 bg-white shadow rounded-lg'>
                                    <div className='flex items-center justify-between px-6 py-5 font-semibold border-b border-gray-100'>
                                        <span>Your Teams</span>
                                    </div>
                                    <div className='h-96 overflow-y-scroll'>
                                        <ul className='p-6 space-y-6'>
                                            <li className='flex items-center'>
                                                <span className='ml-auto font-semibold w-3/5'>Team</span>
                                                <span className='ml-auto font-semibold w-2/5'>Team Lead</span>
                                            </li>
                                            {teams.map((team) => (
                                                <li className='flex items-center hover:bg-gray-200 rounded-lg' key={team._id} onClick={() => handleTeamClick(team._id)}>
                                                    <div className='h-10 w-10 mr-3 bg-gray-100 rounded-full overflow-hidden'>
                                                        <LazyLoadImage
                                                            src={teamIcon}
                                                            alt='Team Icon'
                                                            effect='blur'
                                                        />
                                                    </div>
                                                    <span className='ml-0 font-semibold'>{team?.name}</span>
                                                    <span className='ml-auto text-gray-600 w-2/5'>{team?.teamLead?.name}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ) : <Spinner />}

                            {tournament.tournaments && (
                                <div className='row-span-3 col-span-2 bg-white shadow rounded-lg'>
                                    <div className='flex items-center justify-between px-6 py-5 font-semibold border-b border-gray-100'>
                                        <span>Tournaments Played</span>
                                    </div>
                                    <div className='h-96 overflow-y-scroll'>
                                        <ul className='p-6 space-y-6'>
                                            {tournament.tournaments.map((tournament) => (
                                                <li className='flex items-center hover:bg-gray-200 rounded-lg' key={tournament._id} onClick={() => handleTournamentClick(tournament._id)}>
                                                    <div className='h-10 w-10 mr-3 bg-gray-100 rounded-full overflow-hidden'>
                                                        <LazyLoadImage
                                                            src={trophy}
                                                            alt='Trophy Icon'
                                                            effect='blur'
                                                        />
                                                    </div>
                                                    <span className=''>{tournament.name}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </section>
                    </main>
                </div>
            </div>
        </div>
    );
}

export default TeamsDashboard;
