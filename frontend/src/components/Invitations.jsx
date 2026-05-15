import React from 'react';

function Invitations({ setShowInvitations, showInvitations, invitations }) {
    return (
        <div className='relative top-24'>
            <button
                id='dropdownDividerButton'
                data-dropdown-toggle='dropdownDivider'
                className='text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-4 py-2.5 text-center inline-flex items-center'
                type='button'
                onClick={() => setShowInvitations(!showInvitations)}
            >
                { invitations.length > 0 ? 'Invitations' : 'You do not have any invitations' }
            </button>

            <div
                id='dropdownDivider'
                className={`z-10 ${
                    showInvitations ? 'block' : 'hidden'
                } absolute bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700 dark:divide-gray-600`}
            >
                <ul
                    className='py-2 text-sm text-gray-700 dark:text-gray-200'
                    aria-labelledby='dropdownDividerButton'
                >
                    {invitations &&
            invitations.map((invitation) => (
                <div className='py-2' key={invitation._id}>
                    <a
                        href='#'
                        className='block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white'
                    >
                        {invitation.inviterName} has invited you to join their team
                    </a>
                </div>
            ))}
                </ul>
            </div>
        </div>
    );
}

export default Invitations;
