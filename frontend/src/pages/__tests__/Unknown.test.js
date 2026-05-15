import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Unknown from '../Unknown';

describe('Unknown', () => {
    test('renders the error message and links', () => {
        render(
            <MemoryRouter>
                <Unknown />
            </MemoryRouter>
        );

        const errorMessage = screen.getByTestId('unknown');
        expect(errorMessage).toBeInTheDocument();

        const dashboardLink = screen.getByRole('link', { name: /Dashboard/i });
        expect(dashboardLink).toBeInTheDocument();
        expect(dashboardLink.href).toContain('/');

        const quizListLink = screen.getByRole('link', { name: /Quiz List/i });
        expect(quizListLink).toBeInTheDocument();
        expect(quizListLink.href).toContain('/quizzes');
    });
});
