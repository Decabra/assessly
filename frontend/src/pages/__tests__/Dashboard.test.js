import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import Dashboard from '../Dashboard';

const mockStore = configureStore([thunk]);

describe('Dashboard', () => {
    let store;

    beforeEach(() => {
        jest.resetAllMocks();
        store = mockStore({
            auth: {
                user: null,
                isLoading: false,
                isError: false,
                isSuccess: false,
                message: '',
            },
            journey: {
                journey: {
                    isTourOpen: null,
                    run: null,
                    stepIndex: null,
                }
            },
            quiz: {
                quizList: null,
                attemptedQuizzes: null,
                isLoading: false,
            }
        });
    });
    test('renders correctly', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Dashboard />
                </MemoryRouter>
            </Provider>
        );

        expect(screen.getByText('Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Trending Quizzes')).toBeInTheDocument();
        // expect(screen.getByText('Quizzes Attempted')).toBeInTheDocument();
        expect(screen.getByText('Total Attempted Quizzes')).toBeInTheDocument();
        expect(screen.getByText('Highest Score')).toBeInTheDocument();
        expect(screen.getByText('Lowest Score')).toBeInTheDocument();
        expect(screen.getByText('Average Score')).toBeInTheDocument();
        expect(screen.getByText('Correct Answers')).toBeInTheDocument();
        expect(screen.getByText('Minutes Spent on Quizzes')).toBeInTheDocument();
    });
});
