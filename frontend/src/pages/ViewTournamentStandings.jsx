import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import { getTournamentStandings, resetTournament } from '../features/tournament/tournamentSlice';
import Spinner from '../components/Spinner';

function ViewTournamentStandings() {
    const {
        tournamentStandings,
        isSuccess,
        isError,
        isLoading,
        message
    } = useSelector((state) => state.tournament);
    const { tournamentId } = useParams();
    const dispatch = useDispatch();

    useEffect(() => {
        const data = {
            tournamentId,
        };
        dispatch(getTournamentStandings(data));
    }, [dispatch, tournamentId]);

    useEffect(() => {
        if (isSuccess) toast.success(message);
        if (isError) toast.error(message);
        if (isSuccess || isError) dispatch(resetTournament());
    }, [dispatch, isSuccess, isError, message]);

    if (isLoading) return <Spinner />;

    return (
        <div className='relative overflow-x-auto w-screen h-screen p-4'>
            <table className='w-1/2 h-1/2 mt-20 text-sm text-left text-gray-500 dark:text-gray-400'>
                <thead className='text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400'>
                    <tr>
                        <th scope='col' className='px-6 py-3'>
              Team Name
                        </th>
                        <th scope='col' className='px-6 py-3'>
              Points
                        </th>
                        <th scope='col' className='px-6 py-3'>
              Won
                        </th>
                        <th scope='col' className='px-6 py-3'>
              Lost
                        </th>
                        <th scope='col' className='px-6 py-3'>
              Tournament Winner
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {tournamentStandings && tournamentStandings?.map((standing) => (
                        <tr key={standing.team} className='bg-white border-b dark:bg-gray-800 dark:border-gray-700'>
                            <th
                                scope='row'
                                className='px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white'
                            >
                                {standing.team}
                            </th>
                            <td className='px-6 py-4'>{standing?.points}</td>
                            <td className='px-6 py-4'>{standing?.wins}</td>
                            <td className='px-6 py-4'>{standing?.losses}</td>
                            <td className='px-6 py-4'>{(standing?.isWinner && standing?.points > 0) ? 'Winner' : 'Loser'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default ViewTournamentStandings;
