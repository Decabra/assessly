import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { useParams } from 'react-router-dom';
import { Provider } from 'react-redux';
import configureMockStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import MatchWinner from '../MatchWinner';

jest.mock('react-router-dom', () => ({
    useParams: jest.fn(),
}));

const middlewares = [thunk];
const mockStore = configureMockStore(middlewares);

describe('MatchWinner component', () => {
    let store;

    beforeEach(() => {
        store = mockStore({
            match: {
                matchWinner: {
                    teams: [
                        {
                            name: 'Team A',
                            isWinner: true,
                            score: 4
                        },
                        {
                            name: 'Team B',
                            isWinner: false,
                            score: 3
                        }
                    ]
                },
                isLoading: false,
                isSuccess: false,
                isError: false,
                message: '',
            },
        });
        useParams.mockReturnValue({ matchId: '1' });
    });

    afterEach(() => {
        jest.resetAllMocks();
    });

    it('should render spinner when loading', async () => {
        store = mockStore({
            match: {
                matchDetails: {},
                isLoading: true,
                isSuccess: false,
                isError: false,
                message: '',
            },
        });
        const { findByTestId } = render(
            <Provider store={store}>
                <MatchWinner />
            </Provider>
        );

        await findByTestId('spinner');
    });

    it('should render winner team name', async () => {
        const { findByText } = render(
            <Provider store={store}>
                <MatchWinner />
            </Provider>
        );

        await findByText('Team A');
        await findByText('Winner');
        await findByText('Team B');
        await findByText('Loser');
    });
});
