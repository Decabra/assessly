import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import Invitations from '../Invitations';

const mockStore = configureStore([thunk]);

describe('Invitations', () => {
    let store;
    beforeEach(() => {
        jest.resetAllMocks();

        store = mockStore({
            journey: {
                journey: {
                    run: false,
                    isTourActive: false,
                    stepIndex: 0,
                }
            },
            invitation: {
                invitations: [
                    {
                        _id: '123',
                        inviterName: 'John',
                        teamName: 'Team A',
                        createdAt: '2022-05-10T13:14:15Z',
                        expiresAt: '2022-05-20T13:14:15Z',
                        status: 'pending',
                    },
                    {
                        _id: '456',
                        inviterName: 'Mary',
                        teamName: 'Team B',
                        createdAt: '2022-05-11T13:14:15Z',
                        expiresAt: '2022-05-21T13:14:15Z',
                        status: 'accepted',
                    },
                ],
                accepted: false,
                isSuccess: false,
                isError: false,
                message: '',
                isLoading: false,
            },
        });
    });

    it('renders the Invitations page with the correct title', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Invitations />
                </MemoryRouter>
            </Provider>
        );
        expect(screen.getByText('Invitations')).toBeInTheDocument();
    });

    it('renders a list of invitations with the correct details', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Invitations />
                </MemoryRouter>
            </Provider>
        );
        const invitations = screen.getAllByTestId('invitations');
        expect(invitations.length).toBe(2);
        expect(screen.getByText('John')).toBeInTheDocument();
        expect(screen.getByText('Team A')).toBeInTheDocument();
        expect(screen.getByText('Tue, May 10, 2022 at 6:14 PM')).toBeInTheDocument();
        expect(screen.getByText('Fri, May 20, 2022 at 6:14 PM')).toBeInTheDocument();
        expect(screen.getByText('Accept')).toBeInTheDocument();
        expect(screen.getByText('Mary')).toBeInTheDocument();
        expect(screen.getByText('Team B')).toBeInTheDocument();
        expect(screen.getByText('Wed, May 11, 2022 at 6:14 PM')).toBeInTheDocument();
        expect(screen.getByText('Sat, May 21, 2022 at 6:14 PM')).toBeInTheDocument();
        expect(screen.getByText('accepted')).toBeInTheDocument();
    });

    it('dispatches acceptInvitation action when the Accept button is clicked', () => {
        store.dispatch = jest.fn();
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Invitations />
                </MemoryRouter>
            </Provider>
        );
        const acceptButton = screen.getByText('Accept');
        fireEvent.click(acceptButton);
        expect(store.dispatch).toHaveBeenCalled();
    });
});
