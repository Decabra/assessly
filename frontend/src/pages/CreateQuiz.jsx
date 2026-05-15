import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useFormik } from 'formik';
import { useNavigate } from 'react-router-dom';
import { useMount } from 'react-use';
import Joyride from 'react-joyride';

import { setJourney } from '../features/journey/journeySlice';
import quizSchema from '../validations/quizSchema';
import { getCategories, resetCategory } from '../features/category/categorySlice';
import { createQuiz, resetQuiz } from '../features/quiz/quizSlice';
import { updateUserDetails } from '../features/user/userSlice';
import steps from '../constants/steps';
import Spinner from "../components/Spinner";

function CreateQuiz() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [quizFormState, setQuizFormState] = useState({
        name: '',
        totalQuestions: 0,
        description: '',
        visibility: 'public',
        categories: [], // contains id and percentage
    });

    const [submitQuiz, setSubmitQuiz] = useState(false);
    const [categoriesArray, setCategoriesArray] = useState([]); // Selected categories and percentages
    const [percent, setPercent] = useState(
        [...Array(10).keys()].map((x) => x * 10 + 10) // creates % array in multiples of 10
    );

    const [start, setStart] = useState(10); // starting position for % array
    const { categories } = useSelector((state) => state.category);
    const {
        createSuccess, message, isError, isLoading
    } = useSelector((state) => state.quiz);
    const { user } = useSelector((state) => state.auth);
    const [loader, setLoader] = useState(true);
    const { run, isTourActive, stepIndex } = useSelector((state) => state.journey);
    const [accumulativePercentage, setAccumulativePercentage] = useState(0);
    const [categoryError, setCategoryError] = useState('');
    const [pageFirstLoad, setPageFirstLoad] = useState(true);
    const getUpdatedDropdownOptions = (selectedPercentage) => {
        const maxAllowedPercentage = 100 - selectedPercentage;
        return [...Array(10).keys()].map((x) => x * 10 + 10).filter(
            (option) => option <= maxAllowedPercentage
        );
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
        } else if (type === 'step:after' && index === 4) {
            if (action === 'next') {
                setTimeout(() => navigate('/quiz/new'), 0);
                dispatch(setJourney({ run: false, isTourActive: true }));
            } else {
                navigate('/');
                dispatch(setJourney({ run: true, stepIndex: 0 }));
            }
        } else if (type === 'error:target_not_found') {
            console.error('error');
        } else if (action === "reset" && index === 0) {
            navigate('/');
            dispatch(setJourney({ run: false, stepIndex: 7, isTourActive: false }));
        }
    };

    useMount(() => {
        if (isTourActive) {
            setTimeout(() => {
                setLoader(false);
                dispatch(setJourney({ run: true, stepIndex: 7, isTourActive: true }));
                dispatch(updateUserDetails(user._id));
            }, 0);
        }
    });

    const formik = useFormik({
        initialValues: {
            name: '',
            totalQuestions: '',
            description: '',
            categoryId: '',
            percent: 10,
            categories: [],
        },
        validationSchema: quizSchema,
        onSubmit: (values) => {
            if (accumulativePercentage < 100) {
                return;
            }
            setSubmitQuiz(true);
            setQuizFormState({
                ...quizFormState,
                name: values.name,
                totalQuestions: values.totalQuestions,
                description: values.description,
                categories: categoriesArray.map((cat) =>
                // eslint-disable-next-line implicit-arrow-linebreak
                    (({ categoryId, percentage }) => ({ categoryId, percentage }))(cat)), // removes name
            });
        },
    });

    const handleAddCategory = () => {
        const alreadyExists = categoriesArray.some((item) => item.categoryId === formik.values.categoryId);
        if (!alreadyExists) {
            const { _id, name } = categories.find(
                (item) => item?._id === formik.values.categoryId // get name and id of category
            );

            const cat = {
                categoryId: _id,
                name,
                percentage: Number(formik.values.percent),
            };
            setCategoriesArray([...categoriesArray, cat]); // set array of categories

            setAccumulativePercentage(accumulativePercentage + Number(formik.values.percent));
        } else {
            setCategoryError('You cannot select same category multiple times.');
        }
    };
    const handleDeleteCategory = (id) => {
        const deletedCategory = categoriesArray.filter((item) => item.categoryId === id)[0];
        const updatedCategories = categoriesArray.filter((item) => item.categoryId !== id);
        setCategoriesArray(updatedCategories);
        setAccumulativePercentage(accumulativePercentage - deletedCategory.percentage);
    };
    const resetSelectedCategories = () => {
        setCategoriesArray([]);
        setAccumulativePercentage(0);
    };

    useEffect(() => {
        if (submitQuiz) {
            dispatch(createQuiz(quizFormState));
        }
    }, [submitQuiz, dispatch, quizFormState, user?._id]);

    useEffect(() => {
        if (createSuccess && message) {
            navigate('/quizzes');
            toast.success(message);
        }
        if (isError && message) {
            toast.error(message);
            setSubmitQuiz(false);
        }
        if (createSuccess || isError) {
            dispatch(resetQuiz());
            dispatch(resetCategory());
        }
        if (categories.length === 0 && !createSuccess && !submitQuiz) {
            dispatch(getCategories());
        }
    }, [createSuccess, navigate, dispatch, message, categories.length, submitQuiz, isError]);

    useEffect(() => {
        if (pageFirstLoad) {
            setPageFirstLoad(false);
            return;
        }
        if (accumulativePercentage < 100) {
            setCategoryError(`Accumulative percentage should be 100. Current: ${accumulativePercentage}`);
        } else {
            setCategoryError('');
        }
        if (accumulativePercentage === 100) {
            setPercent([...Array(10).keys()].map((x) => x * 10 + 10));
        } else {
            setPercent(getUpdatedDropdownOptions(accumulativePercentage));
        }
    }, [accumulativePercentage]);

    if (isLoading) {
        return <Spinner />;
    }

    return (
        <div id="createquiz" data-testid='createquiz-1' className='padding p-4'>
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
            <h1 className=' text-start text-3xl mt-8'> Create a Quiz </h1>
            <form onSubmit={formik.handleSubmit} className='flex m-auto justify-start mt-10'>
                <div className='w-1/2'>
                    <div>
                        <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>
                Quiz Name
                        </label>
                        <input
                            type='text'
                            name='name'
                            placeholder='Science Quiz'
                            onChange={formik.handleChange}
                            value={formik.values.name}
                            className='mb-4 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500
                                  block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                        />
                        {formik.errors.name && <p className='text-danger'>{formik.errors.name}</p>}
                    </div>
                    <div>
                        <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>
                Total Questions
                        </label>
                        <input
                            type='number'
                            placeholder='60'
                            name='totalQuestions'
                            onChange={formik.handleChange}
                            value={formik.values.totalQuestions}
                            className='mb-4 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5
                                 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                        />
                        {formik.errors.totalQuestions && (
                            <p className='text-danger'>{formik.errors.totalQuestions}</p>
                        )}
                    </div>
                    <div>
                        <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>
                Description
                        </label>
                        <input
                            type='text'
                            placeholder='Description'
                            name='description'
                            onChange={formik.handleChange}
                            value={formik.values.description}
                            className='mb-4 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500
                                  block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                        />
                        {formik.errors.description && <p className='text-danger'>{formik.errors.description}</p>}
                    </div>
                    <div className="flex justify-between align-items-end">
                        <div className="w-[260px]">
                            <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>
                Category
                            </label>
                            <select
                                className='bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500
                                  block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                                aria-label='Default select example'
                                onChange={formik.handleChange}
                                name='categoryId'
                            >
                                <option>Please select a category</option>
                                {categories &&
                  categories.map((category) => (
                      <option value={category._id} key={category._id}>
                          {category.name}
                      </option>
                  ))}
                            </select>
                        </div>
                        <div className="w-[260px]">
                            <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>
                Percentage
                            </label>
                            <select
                                className='bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500
                                  block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                                aria-label='Default select example'
                                name='percent'
                                onChange={formik.handleChange}
                            >
                                {percent.map(
                                    (
                                        per // show percentages to be selected
                                    ) => (
                                        <option value={per} key={per} className='text-black'>
                                            {per}
                                        </option>
                                    )
                                )}
                            </select>
                        </div>
                        <div>
                            {accumulativePercentage < 100 && (
                                <button
                                    className='text-white bg-blue-700 hover:bg-blue-800 focus:ring-4focus:outline-none focus:ring-blue-300 font-medium rounded-lg
                                            w-[120px] text-4xl px-3 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800'
                                    type='button'
                                    onClick={handleAddCategory}
                                >
                                +
                                </button>
                            )}
                        </div>
                    </div>
                    {formik.errors.categoryId && <p className='text-danger'>{formik.errors.categoryId}</p>}

                    <div className="w-100 py-6 px-2">
                        {categoriesArray.length > 0 &&
                            categoriesArray.map(
                                (
                                    category // show category names and their percentages
                                ) => (
                                    <div className="flex" key={category?.categoryId}>
                                        <div className="w-[260px] col mb-2 font-bold tracking-tight text-gray-900 dark:text-white">{category?.name}</div>
                                        <div className="w-[260px] mb-3 font-normal text-gray-700 dark:text-gray-400"> {category?.percentage}% </div>
                                        <div className="w-[24px] mb-3 font-normal text-gray-700 dark:text-gray-400 cursor-pointer" onClick={() => handleDeleteCategory(category?.categoryId)}>
                                            <svg
                                                className="w-6 h-6 text-red-800 dark:text-white"
                                                aria-hidden="true"
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 18 20"
                                            >
                                                <path
                                                    stroke="currentColor"
                                                    d="M1 5h16M7 8v8m4-8v8M7 1h4a1 1 0 0 1 1 1v3H6V2a1 1 0 0 1 1-1ZM3 5h12v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5Z"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                )
                            )}

                        <button
                            type='button'
                            onClick={resetSelectedCategories}
                            className={`text-white bg-blue-700 hover:bg-blue-800 focus:ring-4focus:outline-none focus:ring-blue-300 font-medium rounded-lg
                        text-sm w-[120px] px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800
                        ${categoriesArray.length === 0 ? 'hidden' : ''}`}
                        >
                            Reset
                        </button>
                        {categoryError && <p className='py-3 text-red-600'>{categoryError}</p>}
                        {/* {(percent.length !== 0 && percent.length !== 10) && <p className='py-3 text-red-600'>Add categories to 100%</p>} */}
                    </div>
                    <button
                        type='submit'
                        className='text-white bg-blue-700 hover:bg-blue-800 font-medium
                              text-sm w-[120px] px-5 py-2.5 text-center'
                    >
              Create Quiz
                    </button>
                </div>
            </form>
        </div>
    );
}

export default CreateQuiz;
