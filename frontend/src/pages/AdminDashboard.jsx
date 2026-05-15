import { React, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from "react-toastify";
import { getCategories } from '../features/category/categorySlice';
import { getQuestionsByCategory, getAllQuestions, deleteQuestion } from '../features/library/librarySlice';
import Pagination from '../components/Pagination';

function AdminDashboard() {
    const dispatch = useDispatch();
    const { categories } = useSelector((state) => state.category);
    const {
        questions, deleteSuccess, message, isError
    } = useSelector((state) => state.library);
    const [categoryId, setCategoryId] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [questionsPerPage] = useState(8);
    const [clicked, setClicked] = useState(false);
    const [id, setId] = useState();

    const indexOfLastItem = currentPage * questionsPerPage;
    const indexOfFirstItem = indexOfLastItem - questionsPerPage;
    const currentQuestions = questions?.slice(indexOfFirstItem, indexOfLastItem);

    useEffect(() => {
        dispatch(getCategories());
    }, [dispatch]);

    useEffect(() => {
        localStorage.setItem('currentPage', currentPage);
        localStorage.setItem('categoryId', categoryId);
    }, [currentPage, categoryId, questions]);

    useEffect(() => {
        if (categoryId) {
            dispatch(getQuestionsByCategory(categoryId));
        }
    }, [categoryId, dispatch, questions]);

    const getQuestionsOfCurrentCategory = (event) => {
        setCategoryId(event.target.value);
    };

    const paginate = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const handleDeleteQuestion = () => {
        dispatch(deleteQuestion(id));
        console.log('deleting this question', id);
    };

    useEffect(() => {
        if (deleteSuccess && message) {
            toast.success('Question deleted successfully');
            const savedPage = localStorage.getItem('currentPage');
            const savedCategoryId = localStorage.getItem('categoryId');

            // Update the currentPage state only if it is greater than the last page after deletion
            if (savedPage && parseInt(savedPage, 10) > Math.ceil((questions.length - 1) / questionsPerPage)) {
                setCurrentPage(Math.max(1, parseInt(savedPage, 10) - 1));
            } else {
                setCurrentPage(savedPage ? parseInt(savedPage, 10) : 1);
            }
            setCategoryId(savedCategoryId);
            if (savedCategoryId) {
                dispatch(getQuestionsByCategory(savedCategoryId));
            } else {
                dispatch(getAllQuestions());
            }
            setClicked(false);
        }
        if (isError && message) {
            toast.error('Failed to delete question');
            console.error('Error deleting question:', message);
        }
    }, [deleteSuccess, message, isError]);

    return (
        <div className='h-screen'>
            <div className="flex items-center">
                <div className="flex-1 space-x-1">
                    <select
                        className="block w-full px-4 py-2 text-blue-700 bg-white border rounded-full focus:border-blue-400 focus:ring-blue-300 focus:outline-none focus:ring focus:ring-opacity-40"
                        onChange={getQuestionsOfCurrentCategory}
                    >
                        <option>Filter Category</option>
                        {categories && categories?.map((category) => (
                            <option value={category._id} key={category._id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className='flex-1 text-right mr-5'>
                    <Link to='/library/new' className='inline-flex items-center justify-center px-4 py-1 text-black border-gray-400 border-2 hover:bg-blue-600 hover:text-white hover:border-none mt-2 mb-6'>
                        <svg aria-hidden='true' fill='none' viewBox='0 0 24 24' stroke='currentColor' className='flex-shrink-0 h-6 w-6 text-black hover:text-white -ml-1 mr-2'>
                            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M12 6v6m0 0v6m0-6h6m-6 0H6' />
                        </svg>
                                Add Question
                    </Link>
                    <Link to='/registerHR' className='inline-flex items-center justify-center px-4 py-1 text-black border-gray-400 border-2 hover:bg-blue-600 hover:text-white hover:border-none mt-2 mb-6'>
                        <svg aria-hidden='true' fill='none' viewBox='0 0 24 24' stroke='currentColor' className='flex-shrink-0 h-6 w-6 text-black hover:text-white -ml-1 mr-2'>
                            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M12 6v6m0 0v6m0-6h6m-6 0H6' />
                        </svg>
                                Register HR
                    </Link>
                </div>
            </div>
            <div>
                {currentQuestions?.length > 0 && (
                    <table className="table-fixed divide-y divide-gray-200 divide-x-8">
                        <thead className="bg-gray-50 text-center">
                            <tr>
                                <td />
                                <th
                                    scope="col"
                                    className="px-3 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase"
                                >
                        Question
                                </th>
                                <th
                                    scope="col"
                                    className="px-3 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase"
                                    colSpan='4'
                                >
                        Options
                                </th>
                                <th
                                    scope="col"
                                    className="px-3 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase"
                                >
                        Difficulty
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200 divide-x divide-gray-200">
                            {currentQuestions && currentQuestions?.map((question) => (
                                <tr key={question._id}>
                                    <td className='text-left overflow-visible'>
                                        <button
                                            id='dropdownRightEndButton'
                                            data-dropdown-toggle='dropdownRightEnd'
                                            data-dropdown-placement="right"
                                            // data-dropdown-offset-skidding="100"
                                            className='mr-3 mb-3 md:mb-0 inline-block text-gray-500 hover:bg-gray-100 text-sm p-1.5'
                                            type='button'
                                            onClick={() => {
                                                setClicked(!clicked);
                                                setId(question._id);
                                            }}
                                        >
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
                                            id='dropdownRightEnd'
                                            className={`z-20 ${clicked && id === question._id ? 'block' : 'hidden'} text-base list-none bg-white divide-y divide-gray-100 rounded-lg shadow w-44`}
                                        >
                                            <ul className='py-2' aria-labelledby='dropdownRightEndButton'>
                                                <li>
                                                    <Link
                                                        to={`/questions/${question._id}`}
                                                        className='block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white'
                                                    >
                            Edit
                                                    </Link>
                                                </li>
                                                <li>
                                                    <Link
                                                        href=''
                                                        className='block px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white'
                                                        onClick={handleDeleteQuestion}
                                                    >
                            Delete
                                                    </Link>
                                                </li>
                                            </ul>
                                        </div>
                                    </td>
                                    <td className="text-sm font-medium text-gray-900">
                                        {question.statement}
                                    </td>
                                    {question?.options && question?.options?.map((option) => (
                                        (option.status === true && <td className="text-sm text-green-500">{option.value}</td>) ||
                                (option.status === false && <td className="text-sm text-gray-900">{option.value}</td>)
                                    ))}
                                    {question?.options?.length === 2 && (<><td /><td /></>)}
                                    {question?.options?.length === 3 && (<td />)}
                                    <td className="text-center text-sm font-medium text-gray-900">
                                        {question.difficulty}
                                    </td>

                                </tr>
                            ))}
                            <tr>
                                <td colSpan='6'>
                                    <Pagination itemsPerPage={questionsPerPage} totalItems={questions?.length} currentPage={currentPage} setCurrentPage={setCurrentPage} paginate={paginate} />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default AdminDashboard;
