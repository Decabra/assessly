import React from 'react';
import { render } from '@testing-library/react';
import DisabledInputs from '../../Team/ExistingMembers';

describe('ExistingMembers', () => {
    it('should render each member', () => {
        const members = [
            { _id: '1', email: 'member1@example.com' },
            { _id: '2', email: 'member2@example.com' },
            { _id: '3', email: 'member3@example.com' },
        ];
        const { getAllByText } = render(<DisabledInputs members={members} />);
        const inputs = getAllByText((content, element) => element.tagName.toLowerCase() === 'span');
        expect(inputs).toHaveLength(3);
        expect(inputs[0].textContent).toBe(members[0].email);
        expect(inputs[1].textContent).toBe(members[1].email);
        expect(inputs[2].textContent).toBe(members[2].email);
    });
});
