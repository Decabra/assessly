import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { React, useEffect, useState } from 'react';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import Joyride from 'react-joyride';

import { setJourney } from '../features/journey/journeySlice';
import { getAttemptedQuizzes, getQuizzes } from '../features/quiz/quizSlice';
import Spinner from '../components/Spinner';
import quizz from '../assets/images/quiz.png';
import steps from '../constants/steps';

function Dashboard() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isTourOpen, run, stepIndex } = useSelector((state) => state.journey);
    const { user } = useSelector((state) => state.auth);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        dispatch(getQuizzes());
        dispatch(getAttemptedQuizzes(user));
        setLoading(false);
    }, [dispatch, user, run]);

    const { quizList, attemptedQuizzes, isLoading } = useSelector((state) => state.quiz);
    const quizzes = attemptedQuizzes?.quizzes;

    const handleCallback = (data) => {
        const {
            action, index, lifecycle, type
        } = data;

        if (type === 'step:after' && index === 0 /* or step.target === '#home' */) {
            dispatch(setJourney({ run: false, isTourActive: true }));
            setTimeout(() => navigate('/invitations'), 0);
        } else if (type === 'step:after' && index === 1) {
            if (action === 'next') {
                navigate('/team');
                dispatch(setJourney({ run: false }));
            } else {
                navigate('/');
                dispatch(setJourney({ run: true, stepIndex: 0 }));
            }
        }
    };

    if (isLoading) return <Spinner />;

    return (
        <div>
            {run &&
            (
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
            )}
            <div id="dashboard" className='dashboard padding flex min-h-screen'>
                <div className='flex-grow text-gray-800'>
                    <main className=' space-y-6 p-4'>
                        {!run && !user?.journeyCompleted && (
                            <div id="sticky-banner" tabIndex="-1" className=" top-20 z-50 flex justify-between w-full p-4 border-b border-gray-200 bg-gray-200 dark:bg-gray-700 dark:border-gray-600">
                                <div className="flex items-center w-full">
                                    <p className="flex items-center text-sm font-normal text-gray-500 dark:text-gray-400">
                                        <span className="inline-flex p-1 mr-3 bg-gray-200 rounded-full dark:bg-gray-600">
                                            <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" />
                                            </svg>
                                            <span className="sr-only">Light bulb</span>
                                        </span>
                                        <span>Walk through the website
                                            <button type="button" onClick={() => dispatch(setJourney({ run: true, isTourActive: true }))} className=" ml-4 inline font-medium text-white bg-blue-700 p-4">
                                            Get Started
                                            </button>
                                        </span>
                                    </p>
                                </div>
                                <div className="flex items-center ml-4">
                                    <button data-dismiss-target="#sticky-banner" type="button" className="flex-shrink-0 inline-flex justify-center items-center text-gray-400 hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 dark:hover:bg-gray-600 dark:hover:text-white">
                                        <svg aria-hidden="true" className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                        <span className="sr-only">Close banner</span>
                                    </button>
                                </div>
                            </div>
                        )}
                        <h1 className='dash text-3xl text-start mt-8 mb-2'>Dashboard</h1>
                        <section className='grid md:grid-cols-2 xl:grid-cols-4 gap-6'>
                            <div className='flex items-center p-8 bg-white shadow rounded-lg'>
                                <div
                                    className='inline-flex flex-shrink-0 items-center justify-center h-16 w-16 text-blue-600 bg-blue-100 rounded-full mr-6'
                                >
                                    <svg
                                        aria-hidden='true'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                        className='h-6 w-6'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth='2'
                                            d='M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z'
                                        />
                                    </svg>
                                </div>
                                <div>
                                    <span className='block text-2xl font-bold'>{attemptedQuizzes?.attemptedQuizzes || 0}</span>
                                    <span className='block text-gray-500'>Total Attempted Quizzes</span>
                                </div>
                            </div>
                            <div className='flex items-center p-8 bg-white shadow rounded-lg'>
                                <div
                                    className='inline-flex flex-shrink-0 items-center justify-center h-16 w-16 text-green-600 bg-green-100 rounded-full mr-6'
                                >
                                    <svg
                                        aria-hidden='true'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                        className='h-6 w-6'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth='2'
                                            d='M13 7h8m0 0v8m0-8l-8 8-4-4-6 6'
                                        />
                                    </svg>
                                </div>
                                <div>
                                    <span className='block text-2xl font-bold'>{attemptedQuizzes?.highestScore || 0}</span>
                                    <span className='block text-gray-500'>Highest Score</span>
                                </div>
                            </div>
                            <div className='flex items-center p-8 bg-white shadow rounded-lg'>
                                <div
                                    className='inline-flex flex-shrink-0 items-center justify-center h-16 w-16 text-red-600 bg-red-100 rounded-full mr-6'
                                >
                                    <svg
                                        aria-hidden='true'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                        className='h-6 w-6'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth='2'
                                            d='M13 17h8m0 0V9m0 8l-8-8-4 4-6-6'
                                        />
                                    </svg>
                                </div>
                                <div>
                                    <span className='inline-block text-2xl font-bold'>{attemptedQuizzes?.lowestScore || 0}</span>
                                    <span className='block text-gray-500'>Lowest Score</span>
                                </div>
                            </div>
                            <div className='flex items-center p-8 bg-white shadow rounded-lg'>
                                <div
                                    className='inline-flex flex-shrink-0 items-center justify-center h-16 w-16 text-blue-600 bg-blue-100 rounded-full mr-6'
                                >
                                    <svg
                                        aria-hidden='true'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                        className='h-6 w-6'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth='2'
                                            d='M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253'
                                        />
                                    </svg>
                                </div>
                                <div>
                                    <span className='block text-2xl font-bold'>{attemptedQuizzes?.averageScore?.toPrecision(3) || 0}</span>
                                    <span className='block text-gray-500'>Average Score</span>
                                </div>
                            </div>
                        </section>
                        <section className='grid md:grid-cols-2 xl:grid-cols-4 xl:grid-rows-3 xl:grid-flow-col gap-6'>
                            <div className='row-span-3 col-span-2 bg-white shadow rounded-lg'>
                                <div
                                    className='flex items-center justify-between px-6 py-5 font-semibold border-b border-gray-100'
                                >
                                    <span>Trending Quizzes</span>
                                </div>
                                <div className='h-96 overflow-y-scroll'>
                                    <ul className='p-6 space-y-6'>
                                        {quizList &&
                                            quizList?.map((quiz) => (
                                                <li className='flex items-center' key={quiz._id}>
                                                    <div
                                                        className='h-10 w-10 mr-3 bg-gray-100 rounded-full overflow-hidden'
                                                    >
                                                        <LazyLoadImage
                                                            src={quizz}
                                                            alt='Annette Watson'
                                                            effect='blur'
                                                        />
                                                    </div>
                                                    <span className='text-gray-600'>{quiz.name}</span>
                                                    <span className='ml-auto font-semibold'>{quiz.totalQuestions}</span>
                                                </li>
                                            ))}
                                    </ul>
                                </div>
                            </div>
                            {quizzes && (
                                <div className='row-span-3 bg-white shadow rounded-lg'>
                                    <div
                                        className='flex items-center justify-between px-6 py-5 font-semibold border-b border-gray-100'
                                    >
                                        <span>Quizzes Attempted</span>
                                    </div>
                                    <div className='h-96 overflow-y-scroll'>
                                        <ul className='p-6 space-y-6'>
                                            {typeof quizzes !== 'string' && quizzes?.map((quiz) => (
                                                <li className='flex items-center' key={quiz._id}>
                                                    <div
                                                        className='h-10 w-10 mr-3 bg-gray-100 rounded-full overflow-hidden'
                                                    >
                                                        <LazyLoadImage
                                                            src={quizz}
                                                            alt='Annette Watson'
                                                            effect='blur'
                                                        />
                                                    </div>
                                                    <span className='text-gray-600'>{quiz.name}</span>
                                                    {quiz.attempted_by && quiz.attempted_by.map((userDetails) => (
                                                        userDetails.user === user?._id && <span className='ml-auto font-semibold' key={userDetails.user}>{userDetails.score}</span>
                                                    ))}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}
                            <div className='flex items-center p-8 bg-white shadow rounded-lg'>
                                <div
                                    className='inline-flex flex-shrink-0 items-center justify-center h-16 w-16 text-yellow-600 bg-yellow-100 rounded-full mr-6'
                                >
                                    <svg
                                        aria-hidden='true'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                        className='h-6 w-6'
                                    >
                                        <path fill='#fff' d='M12 14l9-5-9-5-9 5 9 5z' />
                                        <path
                                            fill='#fff'
                                            d='M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z'
                                        />
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth='2'
                                            d='M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222'
                                        />
                                    </svg>
                                </div>
                                <div>
                                    <span className='block text-2xl font-bold'>{attemptedQuizzes?.percentageCorrect?.toPrecision(3) || 0}%</span>
                                    <span className='block text-gray-500'>Correct Answers</span>
                                </div>
                            </div>
                            <div className='flex items-center p-8 bg-white shadow rounded-lg'>
                                <div
                                    className='inline-flex flex-shrink-0 items-center justify-center h-16 w-16 text-teal-600 bg-teal-100 rounded-full mr-6'
                                >
                                    <svg
                                        aria-hidden='true'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                        className='h-6 w-6'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth='2'
                                            d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                                        />
                                    </svg>
                                </div>
                                <div>
                                    <span className='block text-2xl font-bold'>{attemptedQuizzes?.totalMinutes || 0}</span>
                                    <span className='block text-gray-500'>Minutes Spent on Quizzes</span>
                                </div>
                            </div>
                        </section>
                    </main>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
