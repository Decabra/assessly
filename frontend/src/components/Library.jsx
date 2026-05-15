import { React, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useFormik } from 'formik';
import { createQuestion, resetLibrary, updateQuestion } from '../features/library/librarySlice';
import { getCategories, resetCategory, getCategoryById } from '../features/category/categorySlice';
import librarySchema from '../validations/librarySchema';

function Library({ question }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [addQuestion, setAddQuestion] = useState(false);
    const [editQuestion, setEditQuestion] = useState(false);
    const [optionsArray, setOptionsArray] = useState([{ value: '', status: '' }]);
    const { categories, category } = useSelector((state) => state.category);
    const { createSuccess, message, isError } = useSelector((state) => state.library);
    const [questionFormState, setQuestionFormState] = useState({
        statement: question?.statement || '',
        imageUrl: question?.imageUrl || '',
        marks: question?.marks || 1,
        difficulty: question?.difficulty || '',
        time: question?.time || 60,
        options: question?.options || [],
        category: question?.category || ''
    });

    useEffect(() => {
        if (question) {
            setOptionsArray(question?.options);
            dispatch(getCategoryById(question?.category));
        }
    }, [question]);

    useEffect(() => {
        if (addQuestion) {
            dispatch(createQuestion(questionFormState));
        }
    }, [addQuestion, dispatch, questionFormState]);

    useEffect(() => {
        if (editQuestion) {
            console.log('edit data', questionFormState);
            dispatch(updateQuestion({ questionId: question?._id, data: questionFormState }));
        }
    }, [editQuestion, dispatch, questionFormState, question]);

    useEffect(() => {
        if (createSuccess && message) {
            navigate('/questions');
            toast.success(message);
        }
        if (isError && message) {
            toast.error(message);
            setAddQuestion(false);
            setEditQuestion(false);
        }
        if (createSuccess || isError) {
            // console.log('isError', isError, 'message', message);
            dispatch(resetLibrary());
            dispatch(resetCategory());
        }
        if (categories.length === 0 && !createSuccess && !addQuestion && !editQuestion) {
            dispatch(getCategories());
        }
    }, [createSuccess, navigate, dispatch, message, categories.length, addQuestion, isError]);

    const handleAddField = () => {
        if (optionsArray.length < 4) {
            setOptionsArray([...optionsArray, { value: '', status: '' }]);
        }
    };

    const handleRemoveField = (index) => {
        const updatedInputs = [...optionsArray];
        updatedInputs.splice(index, 1);
        setOptionsArray(updatedInputs);
    };

    const handleSetValue = (index, newValue) => {
        const updatedOptionsArray = optionsArray.map((option, optionIndex) => {
            if (optionIndex === index) {
                return { ...option, value: newValue };
            }
            return option;
        });
        setOptionsArray(updatedOptionsArray);
    };

    const handleSetStatus = (index, newStatus) => {
        const updatedOptionsArray = optionsArray.map((option, optionIndex) => {
            if (optionIndex === index) {
                return { ...option, status: newStatus };
            }
            return option;
        });
        setOptionsArray(updatedOptionsArray);
    };

    const formik = useFormik({
        initialValues: {
            statement: question?.statement || '',
            imageUrl: question?.imageUrl || '',
            marks: question?.marks || 1,
            difficulty: question?.difficulty || '',
            time: question?.time || 60,
            options: question?.options || [],
            category: question?.category || '',
        },
        validationSchema: librarySchema,
        onSubmit: (values) => {
            console.log('here');
            setQuestionFormState({
                ...questionFormState,
                statement: values.statement,
                imageUrl: values.imageUrl,
                difficulty: values.difficulty,
                time: values.time,
                options: optionsArray,
                marks: 1,
                category: values.category,
            });
            if (question) {
                setEditQuestion(true);
                console.log('edit', editQuestion);
            } else {
                setAddQuestion(true);
                console.log('create');
            }
        },
    });

    return (
        <div className='padding p-4'>
            {question && <h1 className=' text-start text-3xl mt-8'> Edit a Question </h1>}
            {!question && <h1 className=' text-start text-3xl mt-8'> Create a Question </h1>}
            <form onSubmit={formik.handleSubmit} className='flex m-auto justify-start mt-10'>
                <div className='w-3/4'>
                    <div>
                        <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>
              Question Statement
                        </label>
                        <input
                            type='text'
                            name='statement'
                            placeholder='Your question'
                            onChange={formik.handleChange}
                            value={formik.values.statement}
                            className='mb-4 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500
                                block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                        />
                        {formik.errors.statement && <p className='text-danger'>{formik.errors.statement}</p>}
                    </div>
                    {optionsArray?.length < 4 && (
                        <button
                            type='button'
                            onClick={handleAddField}
                            className='inline-flex items-center justify-center px-4 py-1 text-black border-gray-400 border-2 hover:bg-green-600 hover:text-white hover:border-none mt-2 mb-2'
                        >
                            <svg aria-hidden='true' fill='none' viewBox='0 0 24 24' stroke='currentColor' className='flex-shrink-0 h-6 w-6 text-black hover:text-white -ml-1 mr-2'>
                                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M12 6v6m0 0v6m0-6h6m-6 0H6' />
                            </svg>
                                Add Option
                        </button>
                    )}
                    {optionsArray?.map((option, index) => (
                        <span className='inline-flex w-full' key={index}>
                            <div className='flex flex-col justify-start items-start bg-white w-full'>
                                <label className='block mb-2 text-start text-sm font-medium text-gray-900 dark:text-white'>
                            Option {index + 1}
                                </label>
                                <div className='flex flex-col w-full'>
                                    <input
                                        className='mb-4 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5
                                        dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                                        name={`option${index}`}
                                        type='option'
                                        placeholder='Enter Option'
                                        onChange={(e) => handleSetValue(index, e.target.value)}
                                        value={option.value}
                                    />
                                </div>
                                {formik.errors.value && <p className='text-danger'>{formik.errors.value}</p>}
                            </div>
                            <div className='flex flex-col justify-start items-start bg-white w-1/6 ml-2'>
                                <label className='block mb-2 text-start text-sm font-medium text-gray-900 dark:text-white'>
                                Status
                                </label>
                                <div className='flex flex-col w-full'>
                                    <select
                                        className='mb-4 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500
                                        block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                                        name='status'
                                        onChange={(e) => handleSetStatus(index, e.target.value)}
                                        value={option.status}
                                    >
                                        <option>Status</option>
                                        <option>false</option>
                                        <option>true</option>
                                    </select>
                                    {formik.errors.status && <p className='text-danger'>{formik.errors.status}</p>}
                                </div>
                            </div>
                            <button
                                type='button'
                                onClick={() => handleRemoveField(index)}
                                className='inline-flex items-center justify-center px-4 py-1 text-black border-gray-400 border-2 hover:bg-red-600 hover:text-white hover:border-none mt-7 mb-5 ml-2'
                            >
                                <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className='flex-shrink-0 h-6 w-6 text-black hover:text-white -ml-1 mr-2'>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 12H6" />
                                </svg>
                                Remove
                            </button>
                        </span>
                    ))}
                    <div>
                        <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>
              Marks
                        </label>
                        <input
                            type='number'
                            placeholder='1'
                            name='marks'
                            onChange={formik.handleChange}
                            value={formik.values.marks}
                            className='mb-4 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5
                               dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                        />
                        {formik.errors.marks && (
                            <p className='text-danger'>{formik.errors.marks}</p>
                        )}
                    </div>
                    <div>
                        <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>
              Difficulty
                        </label>
                        <select
                            type='text'
                            placeholder='Difficulty can either be of "E", "M", "H"'
                            name='difficulty'
                            onChange={formik.handleChange}
                            value={formik.values.difficulty}
                            className='mb-4 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500
                                block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                        >
                            <option>Select Difficulty Level</option>
                            <option value='E'>Easy</option>
                            <option value='M'>Medium</option>
                            <option value='H'>Hard</option>
                        </select>
                        {formik.errors.difficulty && <p className='text-danger'>{formik.errors.difficulty}</p>}
                    </div>
                    <div>
                        <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>
              Category
                        </label>
                        <select
                            className='mb-4 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500
                                block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500'
                            aria-label='Default select example'
                            onChange={formik.handleChange}
                            name='category'
                            value={formik.values.category}
                        >
                            {!question?.category && <option>Please select a category</option>}
                            {categories &&
                categories.map((category) => (
                    <option value={category._id} key={category._id}>
                        {category.name}
                    </option>
                ))}
                        </select>
                        {formik.errors.category && <p className='text-danger'>{formik.errors.category}</p>}
                    </div>
                    <button
                        // disabled={percent.length !== 0}
                        type='submit'
                        className='mt-10 text-white bg-blue-700 hover:bg-blue-800 font-medium
                            text-sm w-[120px] px-5 py-2.5 text-center'
                    >
            Create Question
                    </button>
                </div>
            </form>
        </div>
    );
}

export default Library;
