import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import AddTeamMemberForm from '../components/Team/AddTeamMemberForm';
import ExistingMembers from '../components/Team/ExistingMembers';
import { getTeam, resetTeam } from '../features/team/teamSlice';

function AddTeamMembers() {
    const dispatch = useDispatch();
    const { teamId } = useParams();
    const { teamData, isSuccess, isError } = useSelector((state) => state.team);
    const members = teamData?.members;

    useEffect(() => {
        dispatch(getTeam(teamId));
    }, [dispatch, teamId]);

    useEffect(() => {
        if (isSuccess || isError) dispatch(resetTeam());
    }, [isSuccess, isError, dispatch]);

    return (
        <div className='p-8'>
            <h1 className=' text-gray-800 mb-2 font-bold text-2xl text-start'>
            Team Members (4 members max)
            </h1>
            {members && <ExistingMembers members={members} />}
            {members && <AddTeamMemberForm members={members} teamId={teamId} />}
        </div>
    );
}

export default AddTeamMembers;
