import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import AddTeamMembers from '../AddTeamMembers';

const mockStore = configureStore([thunk]);

describe('AddTeamMembers', () => {
    let store;

    beforeEach(() => {
        jest.resetAllMocks();

        store = mockStore({
            team: {
                teamData: {
                    members: [
                        { id: 1, name: 'John Doe', email: 'john@example.com' },
                        { id: 2, name: 'Jane Doe', email: 'jane@example.com' },
                    ],
                },
            },
            invitation: {
                invitations: [],
                accepted: false,
                isSuccess: false,
                isError: false,
                message: '',
                isLoading: false,
            },
        });
    });
    it('renders the existing members', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <AddTeamMembers teamId='1' />
                </MemoryRouter>
            </Provider>
        );

        expect(screen.getByText('john@example.com')).toBeInTheDocument();
        expect(screen.getByText('jane@example.com')).toBeInTheDocument();
    });

    it('renders the form to add new members', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <AddTeamMembers teamId='1' />
                </MemoryRouter>
            </Provider>
        );

        expect(screen.getByTestId('add-team-members-form')).toBeInTheDocument();
    });
});
