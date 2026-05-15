import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import thunk from 'redux-thunk';
import { MemoryRouter, Route } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import { toast } from 'react-toastify';
import ViewTournamentStandings from '../ViewTournamentStandings';
import * as tournamentSlice from '../../features/tournament/tournamentSlice';

const mockStore = configureStore([thunk]);

describe('ViewTournamentStandings', () => {
    let store;

    beforeEach(() => {
        store = mockStore({
            tournament: {
                tournamentStandings: [
                    {
                        team: 'Team 1',
                        points: 10,
                        wins: 2,
                        losses: 1,
                        isWinner: true,
                    },
                    {
                        team: 'Team 2',
                        points: 5,
                        wins: 1,
                        losses: 2,
                        isWinner: false,
                    },
                ],
                isSuccess: true,
                isError: false,
                isLoading: false,
                message: 'Tournament standings retrieved successfully',
            },
        });

        // Mock the toast methods
        toast.success = jest.fn();
        toast.error = jest.fn();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('renders the tournament standings', async () => {
        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/tournament/1/standings']}>
                    <ViewTournamentStandings />
                </MemoryRouter>
            </Provider>
        );

        expect(screen.getByText('Team Name')).toBeInTheDocument();
        expect(screen.getByText('Team Name')).toBeInTheDocument();
        expect(screen.getByText('Points')).toBeInTheDocument();
        expect(screen.getByText('Won')).toBeInTheDocument();
        expect(screen.getByText('Lost')).toBeInTheDocument();
        expect(screen.getByText('Tournament Winner')).toBeInTheDocument();
        expect(screen.getByText('Team 1')).toBeInTheDocument();
        expect(screen.getByText('Winner')).toBeInTheDocument();
        expect(screen.getByText('Team 2')).toBeInTheDocument();
        expect(screen.getByText('Loser')).toBeInTheDocument();
    });

    it('displays a success toast message if isSuccess is true', async () => {
        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/tournament/1/standings']}>
             k         <ViewTournamentStandings />
                </MemoryRouter>
            </Provider>
        );

        await waitFor(() => {
            expect(toast.success).toHaveBeenCalledWith('Tournament standings retrieved successfully');
        });
    });

    it('displays a Error toast message if isError is true', async () => {
        store = mockStore({
            tournament: {
                tournamentStandings: [],
                isSuccess: false,
                isError: true,
                isLoading: false,
                message: 'Tournament standings not retrieved',
            },
        });
        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/tournament/1/standings']}>
                    <ViewTournamentStandings />
                </MemoryRouter>
            </Provider>
        );

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith('Tournament standings not retrieved');
        });
    });
    it('should render spinner when loading', async () => {
        store = mockStore({
            tournament: {
                tournamentStandings: [],
                isSuccess: false,
                isError: false,
                isLoading: true,
                message: 'Tournament standings not retrieved',
            },
        });
        const { getByLabelText } = render(
            <Provider store={store}>
                <ViewTournamentStandings />
            </Provider>
        );

        getByLabelText('three-dots-loading');
    });
    it('resets the tournament state if isSuccess or isError is true', async () => {
        // Mock the API request to immediately resolve with a successful response
        const originalImplementation = jest.requireActual('../../features/tournament/tournamentSlice').getTournamentStandings;
        jest.spyOn(tournamentSlice, 'getTournamentStandings').mockImplementation((data) => (dispatch) => {
            // Dispatch the success action immediately
            dispatch({ type: 'tournament/teams/standings/fulfilled', payload: { ...data, tournamentStandings: [], message: '' } });
        });

        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/tournament/1/standings']}>
                    <ViewTournamentStandings />
                </MemoryRouter>
            </Provider>
        );

        await waitFor(() => {
            expect(toast.success).toHaveBeenCalled();
        });

        expect(store.getActions()).toEqual([{
            payload: {
                message: "",
                tournamentId: undefined,
                tournamentStandings: []
            },
            type: 'tournament/teams/standings/fulfilled'
        }, { payload: undefined, type: 'tournament/resetTournament' }]);
    });

    // Add more tests for error cases and loading state if needed
});
