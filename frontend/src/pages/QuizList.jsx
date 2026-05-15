import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { useMount } from 'react-use';
import Joyride from 'react-joyride';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from "react-toastify";
import { setJourney } from '../features/journey/journeySlice';
import Spinner from "../components/Spinner";
import { getQuizzes, deleteQuiz, sendQuizForAssessment } from "../features/quiz/quizSlice";
import steps from '../constants/steps';
import { getUserDetails } from '../features/user/userSlice';

function QuizList() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [clicked, setClicked] = useState(false);
    const [checkedItem, setCheckedItem] = useState([]);
    const [loader, setLoader] = useState(true);
    const [id, setId] = useState();

    const { deleteSuccess, message, isError } = useSelector((state) => state.quiz);
    const quizState = useSelector((state) => state.quiz);
    const { user } = useSelector((state) => state.auth);
    const { fetchedUser } = useSelector((state) => state.user);
    const { run, isTourActive, stepIndex } = useSelector((state) => state.journey);
    const userDetails = fetchedUser?.data || [];
    const { quizList, isLoading } = quizState;

    useEffect(() => {
        dispatch(getQuizzes());
        dispatch(getUserDetails(user._id));
    }, [dispatch, user._id]);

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
        } else if (type === 'step:after' && index === 4) {
            if (action === 'next') {
                dispatch(setJourney({ run: true, stepIndex: 5, isTourActive: true }));
            } else {
                navigate('/');
                dispatch(setJourney({ run: true, stepIndex: 0 }));
            }
        } else if (type === 'step:after' && index === 5) {
            if (action === 'next') {
                setTimeout(() => navigate('/tournament/view'), 0);
                dispatch(setJourney({ run: false, isTourActive: true }));
            } else {
                navigate('/');
                dispatch(setJourney({ run: true, stepIndex: 0 }));
            }
        }
    };

    const handleCheckboxChange = (event) => {
        setCheckedItem(event.target.id);
    };

    const isCheckboxChecked = (name) => checkedItem.includes(name);

    const handleDeleteQuiz = () => {
        dispatch(deleteQuiz(id));
    };

    const formik = useFormik({
        initialValues: {
            email: '',
        },
        validationSchema: Yup.object({
            email: Yup.string()
                .required('Email is required')
                .email('Invalid email address'),
        }),
        onSubmit: async (values) => {
            const data = {
                email: values.email,
                quizId: checkedItem,
            };
            console.log(data);
            try {
                dispatch(sendQuizForAssessment(data));
            } catch (err) {
                // handle error
            }
        },
    });

    useEffect(() => {
        if (deleteSuccess && message) {
            toast.success(message);
        }
        if (isError && message) {
            toast.error(message);
        }
    }, [deleteSuccess, message, isError, navigate]);

    useMount(() => {
        if (isTourActive) {
            setTimeout(() => {
                setLoader(false);
                dispatch(setJourney({ run: true, stepIndex: 4, isTourActive: true }));
            }, 0);
        }
    });

    const bgColors = ['blue', 'green', 'red'];
    if (isLoading) return <Spinner />;

    return (
        <div id="quizzes" data-testid='quizlist' className='padding mt-10 p-4'>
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
            <div className=' dark:bg-gray-800 dark:border-gray-700'>
                <h1 className="text-start text-3xl mt-8">Quiz List</h1>
                <div className='flex flex-row flex-wrap items-center justify-start pb-10'>
                    {quizList &&
                        quizList?.map((quiz) => (
                            <div key={quiz._id} className="bg-white border border-gray-200 rounded-lg shadow ml-0 m-4">
                                <div className='flex justify-between px-4 pt-4'>
                                    <h5 className="mb-1 text-xl font-medium text-gray-900">
                                        {quiz.name}
                                    </h5>
                                    {user.role[0] === 'HR' && (
                                        <input
                                            type="checkbox"
                                            id={quiz._id}
                                            checked={isCheckboxChecked(quiz._id)}
                                            onChange={handleCheckboxChange}
                                        />
                                    )}
                                    {userDetails?.roles?.includes('admin') && (
                                        <div className='flex justify-start h-[40px]'>
                                            <button
                                                id='dropdownButton'
                                                data-dropdown-toggle='dropdown'
                                                className='inline-block text-gray-500 hover:bg-gray-100 text-sm p-1.5'
                                                type='button'
                                                onClick={() => {
                                                    setClicked(!clicked);
                                                    setId(quiz?._id);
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
                                                    <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
                                                </svg>
                                            </button>
                                            <div
                                                id='dropdown'
                                                className={`z-10 ${clicked && id === quiz._id ? 'block' : 'hidden'} fixed top-[165px] text-base list-none bg-white divide-y divide-gray-100 rounded-lg shadow w-44`}
                                            >
                                                <ul className='py-2' aria-labelledby='dropdownButton'>
                                                    <li>
                                                        <a
                                                            href=''
                                                            className='block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white'
                                                        >
                                                            Edit
                                                        </a>
                                                    </li>
                                                    <li>
                                                        <a
                                                            href=''
                                                            className='block px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white'
                                                            onClick={handleDeleteQuiz}
                                                        >
                                                            Delete
                                                        </a>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div key={quiz._id} className="p-3">
                                    <div>
                                        <p>
                                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                                {quiz.description}
                                            </span>
                                            <p>
                                                {quiz.totalQuestions} Questions
                                            </p>
                                        </p>
                                        <div>
                                            {quiz.categories.map((category, index) => (
                                                <span className={`bg-${bgColors[index]}-200 text-${bgColors[index]}-800  text-sm font-medium mr-2 px-2.5 py-0.5`}>
                                                    {category.categoryId.name}
                                                </span>
                                            ))}
                                        </div>
                                        {user.role[0] !== 'HR' && (
                                            <div className="flex mt-4 space-x-3 md:mt-6">
                                                <Link
                                                    to={`/quiz/${quiz._id}`}
                                                    state={{ quiz }}
                                                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-center shadow-md border-gray-400 border-2 text-black hover:bg-blue-600 hover:text-white hover:border-none"
                                                >
                                                    Start Quiz
                                                </Link>

                                                <Link
                                                    id="createtournament"
                                                    to={`/tournament/new/${quiz._id}`}
                                                    state={{ quiz: true }}
                                                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-center text-white bg-blue-700 hover:bg-blue-800 "
                                                >
                                                    Create Tournament
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                </div>
                {user.role[0] === 'HR' && (
                    <form onSubmit={formik.handleSubmit} className='flex flex-col m-auto justify-start mt-10'>
                        <div>
                            <input
                                className='pl-2 outline-none border-black'
                                name='email'
                                type='text'
                                placeholder='Enter an email'
                                value={formik.values.email}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                            />
                            <div className='mb-2'>
                                {formik.touched.email && formik.errors.email ? (
                                    <p className='text-danger'>{formik.errors.email}</p>
                                ) : null}
                            </div>
                        </div>

                        <div className="flex mt-4 space-x-3 md:mt-6">
                            <button
                                type="submit"
                                className="inline-flex items-center px-4 py-2 text-sm font-medium text-center shadow-md border-gray-400 border-2 text-black hover:bg-blue-600 hover:text-white hover:border-none"
                            >
                                Send Quiz
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default QuizList;
