import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import Invitations from '../Invitations';

describe('Invitations component', () => {
    const setShowInvitations = jest.fn();
    const invitations = [
        {
            _id: '1',
            inviterName: 'John Doe',
        },
        {
            _id: '2',
            inviterName: 'Jane Doe',
        },
    ];

    it('should render the Invitations button', () => {
        const { getByText } = render(
            <Invitations setShowInvitations={setShowInvitations} showInvitations={false} invitations={[]} />
        );
        expect(getByText('Invitations')).toBeInTheDocument();
    });

    it('should render the list of invitations when showInvitations is true', () => {
        const { getByText } = render(
            <Invitations setShowInvitations={setShowInvitations} showInvitations invitations={invitations} />
        );
        expect(getByText('John Doe has invited you to join their team')).toBeInTheDocument();
        expect(getByText('Jane Doe has invited you to join their team')).toBeInTheDocument();
    });

    it('should call setShowInvitations when the Invitations button is clicked', () => {
        const { getByText } = render(
            <Invitations setShowInvitations={setShowInvitations} showInvitations={false} invitations={invitations} />
        );
        fireEvent.click(getByText('Invitations'));
        expect(setShowInvitations).toHaveBeenCalledTimes(1);
    });
});
