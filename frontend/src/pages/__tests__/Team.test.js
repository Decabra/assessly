import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, useParams } from 'react-router-dom';
import configureMockStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import Team from '../Team';

// jest.mock('react-router-dom', () => ({
//     useParams: jest.fn(),
// }));

const middlewares = [thunk];
const mockStore = configureMockStore(middlewares);

describe('Team', () => {
    let store;

    beforeEach(() => {
        store = mockStore({
            team: {
                teamData: {
                    name: 'Test Team',
                    teamLead: 'team_lead_id',
                    members: [
                        { name: 'Member 1', email: 'member1@example.com' },
                        { name: 'Member 2', email: 'member2@example.com' },
                    ],
                },
                isLoading: false,
                isSuccess: false,
                isError: false,
                message: '',
            },
            user: {
                fetchedUser: {
                    name: 'Test Lead',
                    email: 'teamlead@example.com',
                },
                isLoading: false,
                isSuccess: false,
                isError: false,
                message: '',
            },
            auth: {
                user: { _id: 'team_lead_id' },
                isLoading: false,
                isError: false,
                isSuccess: false,
                message: '',
            },
        });
        // useParams.mockReturnValue({ teamId: '1' });
    });

    afterEach(() => {
        jest.resetAllMocks();
    });

    test('renders team', () => {
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <Team />
                </MemoryRouter>
            </Provider>
        );

        // Assert that the team name is rendered
        expect(screen.getByText('Test Team')).toBeInTheDocument();
        // Assert that the team lead name and email are rendered
        expect(screen.getByText('Team Lead')).toBeInTheDocument();
        // expect(screen.getByText('teamlead@example.com')).toBeInTheDocument();
        // Assert that the team members' names and emails are rendered
        expect(screen.getByText('Member 1')).toBeInTheDocument();
        expect(screen.getByText('member1@example.com')).toBeInTheDocument();
        expect(screen.getByText('Member 2')).toBeInTheDocument();
        expect(screen.getByText('member2@example.com')).toBeInTheDocument();
    });

    // test('dispatches getTeam action on mount', () => {
    // // Mock useParams to return the teamId
    //     useParams.mockReturnValue({ teamId: 'team_id' });

    //     // Render the component
    //     render(<Team />);

    //     // Assert that the getTeam action is dispatched with the correct teamId
    //     expect(useDispatch).toHaveBeenCalledWith(getTeam('team_id'));
    // });

    // test('dispatches getUserDetails action when teamData changes', () => {
    // // Mock useSelector to return teamData and fetchedUser
    //     useSelector.mockReturnValueOnce({
    //         teamData: {
    //             name: 'Test Team',
    //             teamLead: 'team_lead_id',
    //             members: [],
    //         },
    //     });
    //     useSelector.mockReturnValueOnce({
    //         fetchedUser: {
    //             data: {
    //                 name: 'Team Lead',
    //                 email: 'teamlead@example.com',
    //             },
    //         },
    //     });

    //     // Render the component
    //     render(<Team />);

    //     // Assert that the getUserDetails action is dispatched with the correct teamLead id
    //     expect(useDispatch).toHaveBeenCalledWith(getUserDetails('team_lead_id'));
    // });
});
