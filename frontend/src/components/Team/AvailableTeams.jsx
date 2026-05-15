import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import helpers from "../../helpers/helpers";
import { registerTeamInTournament, resetTournament } from "../../features/tournament/tournamentSlice";
import { scheduleMatches } from "../../features/match/matchSlice";

function AvailableTeams({ allTeams, currentTournament }) {
    const {
        tournament,
        isSuccess,
        isError,
    } = useSelector((state) => state.tournament);
    const dispatch = useDispatch();
    const [availableTeams, setAvailableTeams] = useState([]);
    const [registeredTeamsState, setRegisteredTeamsState] = useState(currentTournament.registeredTeams);
    const { user } = useSelector((state) => state.auth);
    const userId = user?._id || '';

    async function inviteTeams(tournamentId, teamId) {
        const data = {
            tournamentId,
            teamId,
        };
        dispatch(registerTeamInTournament(data));
        dispatch(scheduleMatches(tournamentId));
    }

    useEffect(() => {
        if (registeredTeamsState) setAvailableTeams(helpers.getAvailableTeams(registeredTeamsState, allTeams));
    }, [registeredTeamsState, allTeams]);

    useEffect(() => {
        if (tournament && currentTournament._id === tournament._id) setRegisteredTeamsState(tournament.registeredTeams);
    }, [currentTournament, tournament]);

    useEffect(() => {
        if (isSuccess || isError) dispatch(resetTournament());
    }, [dispatch, isError, isSuccess]);

    // eslint-disable-next-line no-nested-ternary
    return (currentTournament.host === userId ? (
        helpers.compareFromStartTime(currentTournament.startTime) ? (
            <div>
                {availableTeams.length > 0 && availableTeams.map((currentTeam) => (
                    <div
                        className='w-full mb-4 max-w-md p-4 bg-white border border-gray-200 rounded-lg shadow sm:p-8'
                        key={currentTeam._id}
                    >
                        <div className='flow-root'>
                            <ul className='divide-y divide-gray-200 dark:divide-gray-700'>
                                <li className='py-3 sm:py-4 gap-y-2'>
                                    <div className='flex items-center space-x-4'>
                                        <div className='flex-1 min-w-0'>
                                            <p className='text-sm font-medium text-gray-900 truncate dark:text-white'>
                                                {`Team: ${currentTeam.name}`}
                                            </p>
                                            <p className='text-sm text-gray-500 truncate dark:text-gray-400'>
                                                {`Members: ${currentTeam.members.length}`}
                                            </p>
                                            <p className='text-sm text-gray-500 truncate dark:text-gray-400'>
                                                {`Participating in ${currentTeam.tournaments.length} Tournaments`}
                                            </p>
                                        </div>
                                        <div className='inline-flex items-center text-base font-semibold text-gray-900 dark:text-white'>
                                            <Link
                                                state={{ quiz: true }}
                                                onClick={() => inviteTeams(currentTournament._id, currentTeam._id)}
                                                className='inline-flex items-center px-4 py-2 text-sm font-medium text-center text-white bg-blue-700 hover:bg-blue-800'
                                            >
                                                        Invite Team
                                            </Link>
                                        </div>

                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>
                ))}
                {availableTeams.length === 0 &&
                    <div className='text-sm font-thin text-center'>No more teams available.</div>}
            </div>
        )
            :
            <div className='text-sm font-thin text-center'>Tournament has started, you cannot add more teams.</div>
    ) : <div className='text-sm font-thin text-center'>You are not the host of this tournament.</div>);
}
export default AvailableTeams;
