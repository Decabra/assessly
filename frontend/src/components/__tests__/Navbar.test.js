import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import Navbar from '../Navbar/Navbar';
import { logout, resetAuth } from '../../features/auth/authSlice';

const mockStore = configureStore([thunk]);

describe('Navbar', () => {
    let store;
    let initialState;
    beforeEach(() => {
        initialState = {
            auth: {
                user: { name: 'test', email: 'test@example.com' },
                isLoading: false,
            },
            invitation: {
                invitations: [
                    { id: 1, status: 'pending' },
                    { id: 2, status: 'accepted' },
                ],
                accepted: true,
                isSuccess: false,
                isError: false,
                message: '',
            },
        };
        store = mockStore(initialState);
        store.dispatch = jest.fn();
    });

    test('renders the Navbar component', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            </Provider>
        );
        expect(screen.getByText('TRIVIA APP')).toBeInTheDocument();
        expect(screen.getByText('Home')).toBeInTheDocument();
        expect(screen.getByText('Teams')).toBeInTheDocument();
        expect(screen.getByText('Quizzes')).toBeInTheDocument();
        expect(screen.getByText('Invitations')).toBeInTheDocument();
        expect(screen.getByText('test')).toBeInTheDocument();
        expect(screen.getByText('test@example.com')).toBeInTheDocument();
        expect(screen.getByText('Log out')).toBeInTheDocument();
    });

    test('handles click on hamburger menu', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            </Provider>
        );
        fireEvent.click(screen.getByRole('button', { name: 'Open main menu' }));
        expect(screen.getByText('Home')).toBeVisible();
        expect(screen.getByText('Teams')).toBeVisible();
        expect(screen.getByText('Quizzes')).toBeVisible();
        expect(screen.getByText('Invitations')).toBeVisible();
    });

    test('handles click on user dropdown', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            </Provider>
        );
        fireEvent.click(screen.getByText('test').parentElement);
        expect(screen.getByText('test')).toBeVisible();
        expect(screen.getByText('test@example.com')).toBeVisible();
        expect(screen.getByText('Log out')).toBeVisible();
        fireEvent.click(screen.getByText('Log out'));
        // expect(store.dispatch).toHaveBeenCalledWith(logout());
        expect(store.dispatch).toHaveBeenCalledWith(resetAuth());
    });
});
