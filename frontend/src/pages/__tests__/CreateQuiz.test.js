import React from 'react';
import {
    render,
    fireEvent,
    screen,
    waitFor
} from '@testing-library/react';
import configureStore from "redux-mock-store";
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { toast } from 'react-toastify';
import CreateQuiz from '../CreateQuiz';
import { createQuiz } from '../../features/quiz/quizSlice';
import { resetCategory, getCategories } from '../../features/category/categorySlice';

jest.mock('../../features/quiz/quizSlice');
jest.mock('../../features/category/categorySlice');
jest.mock('react-toastify');
// jest.mock('react-use');

const mockStore = configureStore([]);
let store;
const initialState = {
    category: { categories: [{ _id: 123, name: "helo" }] },
    quiz: { createSuccess: false, message: "", isError: false },
    auth: { user: '' },
    journey: {
        journey: {
            isTourOpen: null,
            run: null,
            stepIndex: null,
        }
    },
};

describe('Create Quiz', () => {
    beforeEach(() => {
        jest.resetAllMocks();
        store = mockStore(initialState);
    });

    test('renders form elements', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <CreateQuiz />
                </MemoryRouter>
            </Provider>
        );
        expect(screen.getByText(/Quiz Name/i)).toBeInTheDocument();
        expect(screen.getByText(/Total Questions/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Category/i)).toBeInTheDocument();
        expect(screen.getByText(/Percentage/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Submit/i })).toBeInTheDocument();
    });

    // test('should add a category to the quiz', async () => {
    //     getCategories.mockResolvedValueOnce([{ _id: '1', name: 'Category 1' }]);
    //     fireEvent.change(screen.getByLabelText(/Category/i), { target: { value: '1' } });
    //     fireEvent.change(screen.getByLabelText(/Percentage/i), { target: { value: '20' } });
    //     fireEvent.click(screen.getByRole('button', { name: /Add Category/i }));
    //     await waitFor(() => {
    //         expect(screen.getByText(/Category 1/)).toBeInTheDocument();
    //         expect(screen.getByText(/20%/)).toBeInTheDocument();
    //     });
    // });

    // test('should reset selected categories', async () => {
    //     getCategories.mockResolvedValueOnce([{ _id: '1', name: 'Category 1' }]);
    //     fireEvent.change(screen.getByLabelText(/Category/i), { target: { value: '1' } });
    //     fireEvent.change(screen.getByLabelText(/Percentage/i), { target: { value: '20' } });
    //     fireEvent.click(screen.getByRole('button', { name: /Add Category/i }));
    //     fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    //     await waitFor(() => {
    //         expect(screen.queryByText(/Category 1/)).not.toBeInTheDocument();
    //         expect(screen.queryByText(/20%/)).not.toBeInTheDocument();
    //     });
    // });

    // test('should submit the quiz', async () => {
    // // mock the createQuiz API call to resolve with a success message
    //     createQuiz.mockResolvedValueOnce({ message: 'Quiz created successfully' });

    //     // mock the getCategories API call to resolve with a single category
    //     getCategories.mockResolvedValueOnce([{ _id: '1', name: 'Category 1' }]);

    //     // fill in the quiz form with test values
    //     fireEvent.change(screen.getByLabelText(/Quiz Name/i), { target: { value: 'Test Quiz' } });
    //     fireEvent.change(screen.getByLabelText(/Total Questions/i), { target: { value: '10' } });
    //     fireEvent.change(screen.getByLabelText(/Category/i), { target: { value: '1' } });
    //     fireEvent.change(screen.getByLabelText(/Percentage/i), { target: { value: '100' } });
    //     fireEvent.click(screen.getByRole('button', { name: /Add Category/i }));

    //     // submit the quiz form
    //     fireEvent.click(screen.getByRole('button', { name: /Submit/i }));

    //     // wait for the createQuiz API call to complete
    //     await waitFor(() => {
    //         // assert that the createQuiz API was called with the correct data
    //         expect(createQuiz).toHaveBeenCalledWith({
    //             name: 'Test Quiz',
    //             totalQuestions: '10',
    //             description: 'This is a test quiz',
    //             categories: [{ category: '1', percentage: '100' }],
    //         });

    //         // assert that a success message was displayed to the user
    //         expect(screen.getByText(/Quiz created successfully/i)).toBeInTheDocument();
    //     });
    // });
});
