import React from 'react';

function ExistingMembers({ members }) {
    return (
        members &&
    members.map((member) => (
        <div key={member._id} className='flex justify-start items-center mb-10 bg-white'>
            <div className='flex flex-col'>
                <span className='bg-gray-400 text-gray-800  text-sm font-medium mr-2 px-2.5 py-0.5'>
                    {member.email}
                </span>
            </div>
        </div>
    ))
    );
}

export default ExistingMembers;
