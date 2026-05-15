import React from 'react';
import { render, screen } from '@testing-library/react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Protected from '../Protected';
import Login from '../../pages/Login';

jest.mock('react-redux', () => ({
    useSelector: jest.fn(),
}));

jest.mock('react-router-dom', () => ({
    Navigate: jest.fn(),
}));

jest.mock('../../pages/Login', () => {
    function Login() {
        return <div>Login Component</div>;
    }

    return Login;
});
describe('Protected component', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should redirect to home page if user is authenticated and Component is Login', () => {
        useSelector.mockImplementation((selector) => selector({
            auth: {
                user: {
                    name: 'test',
                },
            },
        }));
        render(<Protected Component={Login} />);
        expect(Navigate).toHaveBeenCalled();
        expect(screen.queryByText('Login Component')).not.toBeInTheDocument();
    });

    it('should redirect to login page if user is not authenticated and Component is not Login', () => {
        useSelector.mockImplementation((selector) => selector({
            auth: {
                user: null,
            },
        }));
        function Dashboard() {
            return <div>Dashboard Component</div>;
        }
        render(<Protected Component={Dashboard} />);
        expect(Navigate).toHaveBeenCalled();
        expect(screen.queryByText('Dashboard Component')).not.toBeInTheDocument();
    });

    it('should render the component if user is authenticated and Component is not Login', () => {
        useSelector.mockImplementation((selector) => selector({
            auth: {
                user: {
                    name: 'test',
                },
            },
        }));
        function Dashboard() {
            return <div>Dashboard Component</div>;
        }
        render(<Protected Component={Dashboard} />);
        expect(Navigate).not.toHaveBeenCalled();
        expect(screen.getByText('Dashboard Component')).toBeInTheDocument();
    });

    it('should render the component if user is not authenticated and Component is Login', () => {
        useSelector.mockImplementation((selector) => selector({
            auth: {
                user: null,
            },
        }));
        render(<Protected Component={Login} />);
        expect(Navigate).not.toHaveBeenCalled();
        expect(screen.getByText('Login Component')).toBeInTheDocument();
    });
});
