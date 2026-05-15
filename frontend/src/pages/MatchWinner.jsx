import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Spinner from '../components/Spinner/Spinner';
import { getMatchWinner, resetMatch } from '../features/match/matchSlice';

function MatchWinner() {
    const dispatch = useDispatch();
    const { matchId } = useParams();
    const {
        matchWinner,
        isLoading,
        isSuccess,
        isError,
        message
    } = useSelector((state) => state.match);

    useEffect(() => {
        dispatch(getMatchWinner(matchId));
    }, [dispatch]);

    useEffect(() => {
        if (isError && message) toast.error(message);
        if (isSuccess || isError) dispatch(resetMatch());
    }, [isSuccess, isError, message, dispatch]);

    if (isLoading) return <Spinner />;
    return (
        <div className="w-screen h-screen flex justify-center items-center">
            {matchWinner?.teams?.map((team) => (
                <div class='padding'>
                    <span class='font-medium inline-flex justify-between items-center  text-3xl text-blue-700 bg-blue-100
                    p-2 dark:bg-blue-900 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800'
                    >
                        {team?.isWinner ? 'Winner' : 'Loser'}
                    </span>
                    <h1 class='mb-4 text-3xl font-extrabold tracking-tight leading-none text-gray-900 dark:text-white'>
                        {team?.name}
                    </h1>
                    <p class='mb-8 text-3xl font-normal text-gray-500 dark:text-gray-200'>
            Score obtained: {team?.score}
                    </p>
                </div>
            ))}
        </div>
    );
}

export default MatchWinner;
