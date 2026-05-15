import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import * as router from 'react-router';
import { MemoryRouter } from 'react-router';
import { createTeam } from '../../features/team/teamSlice';
import CreateTeam from '../CreateTeam';
import * as teamSlice from '../../features/team/teamSlice';

const mockStore = configureStore([]);
const navigate = jest.fn();

describe('CreateTeam component', () => {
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
            team: {
                teams: [],
            }
        });
    });

    it('should render the component without errors', () => {
        const { getByText, getByPlaceholderText } = render(
            <Provider store={store}>
                <MemoryRouter>
                    <CreateTeam />
                </MemoryRouter>
            </Provider>
        );

        expect(getByText('Team')).toBeInTheDocument();
        expect(getByPlaceholderText('Enter team name')).toBeInTheDocument();
        expect(getByText('Submit')).toBeInTheDocument();
    });

    it('should display an error message when the user submits an empty form', async () => {
        const { getByText, findByText } = render(
            <Provider store={store}>
                <MemoryRouter>
                    <CreateTeam />
                </MemoryRouter>
            </Provider>
        );

        fireEvent.click(getByText('Submit'));

        await findByText('Name is required');
    });

    it('should display an error message when the user submits a form with a name longer than 20 characters', async () => {
        const { getByText, getByPlaceholderText, findByText } = render(
            <Provider store={store}>
                <MemoryRouter>
                    <CreateTeam />
                </MemoryRouter>
            </Provider>
        );

        const input = getByPlaceholderText('Enter team name');
        fireEvent.change(input, { target: { value: 'a'.repeat(21) } });
        fireEvent.blur(input);

        fireEvent.click(getByText('Submit'));

        await findByText('Use 20 chars or less');
    });

    it('should dispatch the createTeam action when the user submits a valid form', async () => {
        const teamSpy = jest.spyOn(teamSlice, 'createTeam');

        const { getByText, getByPlaceholderText } = render(
            <Provider store={store}>
                <MemoryRouter>
                    <CreateTeam />
                </MemoryRouter>
            </Provider>
        );

        const input = getByPlaceholderText('Enter team name');
        fireEvent.change(input, { target: { value: 'My Team' } });
        fireEvent.blur(input);

        fireEvent.click(getByText('Submit'));

        await waitFor(() => expect(createTeam).toHaveBeenCalledWith({ name: "My Team" }));
    });

    it('navigates after creation of team', async () => {
        jest.spyOn(router, 'useNavigate').mockImplementation(() => navigate);
        store = mockStore({
            team: {
                teamData: {
                    _id: '123'
                }
            },
        });

        render(
            <Provider store={store}>
                <MemoryRouter>
                    <CreateTeam />
                </MemoryRouter>
            </Provider>,
        );
        expect(navigate).toHaveBeenCalledWith('/team/123/add');
    });
});
