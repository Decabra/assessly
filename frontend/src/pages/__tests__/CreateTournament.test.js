import React from 'react';
import {
    render, screen, waitFor, fireEvent
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter as Router } from 'react-router-dom';
import store from '../../app/app';
import CreateTournament from '../CreateTournament/CreateTournament';

HTMLCanvasElement.prototype.getContext = jest.fn();
describe('CreateTournament', () => {
    it('should render the form correctly', async () => {
        render(
            <Provider store={store}>
                <Router>
                    <CreateTournament />
                </Router>
            </Provider>
        );
        expect(screen.getByText('Create a Tournament')).toBeInTheDocument();

        expect(screen.getByText('Tournament Name')).toBeInTheDocument();

        expect(
            screen.getByLabelText('Default select example')
        ).toBeInTheDocument();

        expect(screen.getByText('Create Tournament')).toBeInTheDocument();
    });

    // it('should enable the submit button when a tournament name is entered', async () => {
    //     const tournamentNameInput = screen.getByPlaceholderText('Tournament');
    //     fireEvent.change(tournamentNameInput, { target: { value: 'Test Tournament' } });

    //     await waitFor(() => expect(
    //         screen.getByText('Create Tournament').closest('button')
    //     ).toBeEnabled());
    // });

    it('should submit the form when valid data is entered', async () => {
        render(
            <Provider store={store}>
                <Router>
                    <CreateTournament />
                </Router>
            </Provider>
        );
        const tournamentNameInput = screen.getByTestId('tournament-name');
        // fireEvent.change(tournamentNameInput, { target: { value: 'Test Tournament' } });

        const teamSelect = screen.getByLabelText('Default select example');
        fireEvent.change(teamSelect, { target: { value: 'team1' } });

        fireEvent.click(screen.getByText('Create Tournament'));

        await screen.findByTestId('createtournament-1');
    });
});
