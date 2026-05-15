import React from 'react';
import {
    render, fireEvent, screen, waitFor
} from '@testing-library/react';
import { Provider } from 'react-redux';
import * as router from 'react-router';
import { MemoryRouter } from 'react-router';
import configureStore from 'redux-mock-store';
import * as authSlice from '../../features/auth/authSlice';
import Login from '../Login';

const mockStore = configureStore([]);
const navigate = jest.fn();
describe('Login component', () => {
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
        });
    });

    it('renders without crashing', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Login />
                </MemoryRouter>
            </Provider>,
        );

        expect(screen.getByText('Hello Again!')).toBeInTheDocument();
        expect(screen.getByText('Welcome Back')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter an email')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
        expect(screen.getByText('Login')).toBeInTheDocument();
    });

    it('submits the login form with valid input', async () => {
        const email = 'test@example.com';
        const password = 'password';
        const loginSpy = jest.spyOn(authSlice, 'login');

        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Login />
                </MemoryRouter>
            </Provider>,
        );

        fireEvent.change(screen.getByPlaceholderText('Enter an email'), {
            target: { value: email },
        });
        fireEvent.change(screen.getByPlaceholderText('Password'), {
            target: { value: password },
        });

        fireEvent.click(screen.getByText('Login'));

        await waitFor(() => expect(loginSpy).toHaveBeenCalledTimes(1));
        expect(loginSpy).toHaveBeenCalledWith({ email, password });
    });

    it('displays an error message if no email is entered', async () => {
        const error = 'Email is required';
        jest.spyOn(authSlice, 'login').mockImplementation(() => {
            throw new Error(error);
        });

        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Login />
                </MemoryRouter>
            </Provider>,
        );

        fireEvent.click(screen.getByText('Login'));

        await screen.findByText(error);
    });

    it('displays an error message if no password is entered', async () => {
        const error = 'Password is required';
        const email = 'test@example.com';
        jest.spyOn(authSlice, 'login').mockImplementation(() => {
            throw new Error(error);
        });

        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Login />
                </MemoryRouter>
            </Provider>,
        );
        fireEvent.change(screen.getByPlaceholderText('Enter an email'), {
            target: { value: email },
        });
        fireEvent.click(screen.getByText('Login'));

        await screen.findByText(error);
    });

    it('resets auth slice after successful login', async () => {
        store = mockStore({
            auth: {
                user: { id: 1, email: 'test@example.com' },
                isLoading: false,
                isError: false,
                isSuccess: true,
                message: 'Login successful.',
            },
        });
        const navigateSpy = jest.spyOn(authSlice, 'resetAuth');

        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Login navigate={navigateSpy} />
                </MemoryRouter>
            </Provider>,
        );

        await waitFor(() => expect(navigateSpy).toHaveBeenCalledTimes(1));
        expect(authSlice.resetAuth).toHaveBeenCalledTimes(1);
    });
    // it('navigates after login', async () => {
    //     store = mockStore({
    //         auth: {
    //             user: { id: 1, email: 'test@example.com' },
    //             isLoading: false,
    //             isError: false,
    //             isSuccess: true,
    //             message: 'Login successful.',
    //         },
    //     });
    //     jest.spyOn(router, 'useNavigate').mockImplementation(() => navigate);
    //     render(
    //         <Provider store={store}>
    //             <MemoryRouter>
    //                 <Login />
    //             </MemoryRouter>
    //         </Provider>,
    //     );
    //     expect(navigate).toHaveBeenCalledWith('/');
    // });
});
