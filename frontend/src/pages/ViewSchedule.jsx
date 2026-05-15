import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, Link } from 'react-router-dom';
import moment from 'moment';
import { toast } from 'react-toastify';
import Spinner from '../components/Spinner';
import { getAllMatches, resetMatch } from '../features/match/matchSlice';
import { userTeams } from '../features/team/teamSlice';
import helpers from '../helpers/helpers';

function ViewSchedule() {
    const { user } = useSelector((state) => state.auth);
    const userId = user?._id || '';

    const {
        schedules,
        isSuccess,
        isError,
        isLoading,
        message
    } = useSelector((state) => state.match);

    const { teamStats } = useSelector((state) => state.team);
    const [userTeamsIds, setUserTeamsIds] = useState([]);
    const { tournamentId } = useParams();

    const dispatch = useDispatch();

    function enterLobby() {
        return null;
    }

    useEffect(() => {
        dispatch(getAllMatches(tournamentId));
        dispatch(userTeams(userId));
    }, [dispatch, tournamentId, userId]);

    useEffect(() => {
        setUserTeamsIds(teamStats?.teams && teamStats?.teams?.map((team) => team._id));
    }, [teamStats]);

    useEffect(() => {
        if (isError) toast.error(message);
        if (isSuccess || isError) dispatch(resetMatch());
    }, [isSuccess, isError, message, dispatch]);

    if (isLoading) return <Spinner />;

    return (
        <div className='p-4'>
            <div className='flex items-center justify-between mb-4 w-1/4'>
                <h5 className='text-xl font-bold leading-none text-gray-900 dark:text-white'>
            Schedules
                </h5>
                <a
                    href='#'
                    className='text-sm font-medium text-blue-600 hover:underline dark:text-blue-500'
                >
            View all
                </a>
            </div>
            {schedules &&
            schedules?.map((schedule) => (
                <div
                    key={schedule._id}
                    className='w-full max-w-md p-4 bg-white border border-gray-200 rounded-lg shadow sm:p-8 dark:bg-gray-800 dark:border-gray-700'
                >
                    <div className='flow-root'>
                        <ul className='divide-y divide-gray-200 dark:divide-gray-700'>
                            <li className='py-3 sm:py-4'>
                                <div className='flex items-center space-x-4'>
                                    <div className='flex-1 min-w-0'>
                                        <p className='text-sm font-medium text-gray-900 truncate dark:text-white'>
                                            {schedule?.teams[0]?.team?.name } VS {schedule?.teams[1]?.team?.name}
                                        </p>
                                        {
                                            `Date: ${moment(schedule.startTime).format('D MMM YYYY')}`
                                        }
                                        <p className='text-sm text-gray-500 truncate dark:text-gray-400'>
                                            {
                                                `Start Time: ${moment(schedule.startTime).format('h:mm A')}`
                                            }
                                        </p>
                                        <p className='text-sm text-gray-500 truncate dark:text-gray-400'>
                                            {
                                                `End Time: ${moment(schedule.endTime).format('h:mm A')}`
                                            }
                                        </p>
                                    </div>
                                    <div className='inline-flex items-center text-base font-semibold text-gray-900 dark:text-white'>
                                        {helpers.compareBetweenStartAndEndTime(schedule?.startTime, schedule?.endTime) && (userTeamsIds?.includes(schedule?.teams[0]?.team?._id) ||
                          userTeamsIds?.includes(schedule?.teams[1]?.team?._id)) ? (
                                                <Link
                                                    to={`/tournament/${schedule.tournament}`}
                                                    state={{
                                                        tournament: true,
                                                        tournamentId: schedule.tournament,
                                                        matchId: schedule._id,
                                                    }}
                                                    onClick={() => enterLobby()}
                                                    className='inline-flex items-center px-4 py-2 text-sm font-medium text-center
                                                     text-white bg-blue-700 rounded-lg hover:bg-blue-800 focus:ring-4 focus:outline-none
                                                     focus:ring-blue-300 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800'
                                                >
                              Enter Lobby
                                                </Link>
                                            ) : (
                                                ''
                                            )}
                                    </div>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ViewSchedule;
