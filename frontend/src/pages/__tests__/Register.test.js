import React from 'react';
import {
    render, fireEvent, screen, waitFor
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import * as authSlice from '../../features/auth/authSlice';
import Register from '../Register';

const mockStore = configureStore([]);

describe('Register component', () => {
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
            invite: {
                isLoading: false,
            }
        });
    });

    it('renders without crashing', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Register />
                </MemoryRouter>
            </Provider>,
        );

        expect(screen.getByText('Register here!')).toBeInTheDocument();
        expect(screen.getByText('Already a user? Click here to login')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Name')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter an email')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('password')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('confirm password')).toBeInTheDocument();
        expect(screen.getByText('Register')).toBeInTheDocument();
    });

    it('submits the register form with valid input', async () => {
        const email = 'test@example.com';
        const password = 'password';
        const name = 'hehe';
        const registerSpy = jest.spyOn(authSlice, 'register');

        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Register />
                </MemoryRouter>
            </Provider>,
        );
        fireEvent.change(screen.getByPlaceholderText('Name'), {
            target: { value: name },
        });
        fireEvent.change(screen.getByPlaceholderText('Enter an email'), {
            target: { value: email },
        });
        fireEvent.change(screen.getByPlaceholderText('password'), {
            target: { value: password },
        });
        fireEvent.change(screen.getByPlaceholderText('confirm password'), {
            target: { value: password },
        });

        fireEvent.click(screen.getByText('Register'));

        await waitFor(() => expect(registerSpy).toHaveBeenCalledTimes(1));
        expect(registerSpy).toHaveBeenCalledWith({ email, name, password });
    });

    it('displays an error message if Register fails', async () => {
        const error = 'Email is required';
        jest.spyOn(authSlice, 'register').mockImplementation(() => {
            throw new Error(error);
        });

        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Register />
                </MemoryRouter>
            </Provider>,
        );

        fireEvent.click(screen.getByText('Register'));

        await screen.findByText(error);
    });
});
