import { React, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useLocation, Link } from "react-router-dom";
import Countdown from "react-countdown";
import socket from '../config/socket';

import "react-confirm-alert/src/react-confirm-alert.css";

import { attemptDeathMatch } from "../features/deathMatch/deathMatchSlice";
import { getMatchWinner } from "../features/match/matchSlice";
import Question from "../components/Question";

function DeathMatch() {
    const location = useLocation();
    const { fetchedUser } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const { matchId, socketId } = location.state;

    const [end, setEnd] = useState(false);
    const [connectMember, setconnectMember] = useState(true);
    const [dispatchCheck, setDispatchCheck] = useState(true);
    const [connect, setConnect] = useState(socket?.connected);
    const [deathMatchQuestion, setDeathMatchQuestion] = useState(true);
    const [answer, setAnswer] = useState(true);
    const [voteList, setVoteList] = useState([]);
    const [step, setStep] = useState(0);
    const [socketConnected, setsocketConnected] = useState(false);
    const [score, setScore] = useState(0);
    const [correctAnswered, setGetQuestion] = useState(0);
    const { user } = useSelector((state) => state.auth);
    const { deathMatchDetails, isSuccess, message } = useSelector((state) => state.deathMatch);
    const match = deathMatchDetails?.match;
    const quiz = deathMatchDetails?.quiz;
    const team = deathMatchDetails?.team;
    const [question, setQuestion] = useState(false);
    const [answered, setAnswered] = useState(false);
    const [show, setShow] = useState(true);
    const [start, setStart] = useState(false);
    const [error, setError] = useState(null);
    const onStart = () => {
        setStart(true);
        setScore(0);
    };

    const isMember = () => {
        if (deathMatchDetails?.team?.members?.includes(user._id)) {
            return true;
        }
        return false;
    };
    const handleAnswer = (answerObject) => {
        setAnswer(answerObject);
        setAnswered(true);
    };

    useEffect(() => {
        if (dispatchCheck && connect) {
            dispatch(
                attemptDeathMatch({
                    matchId,
                    socketId: socket?.id
                })
            );

            if (isSuccess) {
                setDispatchCheck(false);
            }

            // console.log('matchId', matchId);
            // console.log('death match details', deathMatchDetails);
            // console.log('message', message);
        }
    }, [
        dispatch,
        socket,
        connect,
        dispatchCheck,
        quiz,
        isSuccess,
        matchId,
        socketId,
    ]);

    // eslint-disable-next-line consistent-return
    useEffect(() => {
        if (
            connect &&
            isSuccess &&
            !dispatchCheck &&
            team &&
            !socketConnected &&
            user?._id?.toString() === team?.teamLead?.toString()
        ) {
            const timeout = setTimeout(() => {
                socket.emit("setup", { user, team });
                setsocketConnected(true);
            }, 1000);

            return () => {
                clearTimeout(timeout);
            };
        }
    }, [isSuccess, user, team, dispatchCheck, socketConnected, socket]);

    useEffect(() => {
        if (isSuccess) {
            if (
                start &&
        socketConnected &&
        team &&
        user?._id?.toString() === team?.teamLead?.toString()
            ) {
                if (deathMatchQuestion && answer) {
                    socket.emit(`send_question${user._id}`, {
                        answer,
                        user,
                        score,
                        team,
                    });
                    setDeathMatchQuestion(false);
                    setAnswer(false);
                }

                if (!deathMatchQuestion) {
                    socket.on(`question${user?._id}`, (q) => {
                        // console.log('INSIDE socket.on for deathMatchQuestion');
                        setQuestion(q.question);
                        setDeathMatchQuestion(true);
                        setScore(q.score);
                        setVoteList([]);
                    });
                }

                if (answered) {
                    setEnd(true);
                }
            }
        }
    }, [
        deathMatchQuestion,
        answer,
        start,
        step,
        user,
        quiz?.totalQuestion,
        isSuccess,
        socketConnected,
        socket,
        score,
        correctAnswered,
        team,
        question,
    ]);
    // for voting
    useEffect(() => {
        if (
            connect &&
      isSuccess &&
      !dispatchCheck &&
      team &&
      isMember() &&
      connectMember
        ) {
            socket.emit("deathMatchMemberSetup", user, team);
            setsocketConnected(true);
            setconnectMember(false);
            // console.log('MEMBER SETUPPPPP');
        }
    }, [
        socket,
        team,
        connect,
        dispatchCheck,
        isSuccess,
        isMember,
        connectMember,
    ]);

    // eslint-disable-next-line consistent-return
    const getIndexOfOption = (option, q) => {
        const optionsArray = ["A", "B", "C", "D", "E", "F"];
        for (let i = 0; i < q?.options?.length; i += 1) {
            if (option === q.options[i]._id.toString()) {
                return optionsArray[i];
            }
        }
    };

    useEffect(() => {
        if (start && socketConnected && isSuccess && isMember()) {
            socket.on(`deathMatchMemberQuestion${team?._id?.toString()}`, (q) => {
                setQuestion(q.question);
                setScore(q.score);
                setVoteList([]);
                // console.log('INSIDE MEMBER QUESTION:', q.question);
            });
            if (question && answer && answered) {
                if (answer.value !== "") {
                    const questionCopy = question;
                    let response = true;
                    response = getIndexOfOption(answer?.value, questionCopy);
                    socket.emit(`deathMatchMemberVote${team._id}`, {
                        question: questionCopy._id,
                        response,
                        answer,
                        user,
                        team,
                    });
                    setDeathMatchQuestion(false);
                    setAnswer(false);
                }
            }
        }
    });

    // recieve votes
    useEffect(() => {
        if (start && socketConnected && isSuccess) {
            socket.on(`sendDeathMatchMemberVote${team._id.toString()}`, (votes) => {
                setVoteList([...voteList, votes]);
            });
        }
    });

    useEffect(() => {
        if (fetchedUser) setShow(false);
        if (!fetchedUser) {
            setShow(true);
            setError("User not found");
        }
    }, [dispatch, show, fetchedUser]);

    useEffect(() => {
        dispatch(getMatchWinner(location.state.matchId));
        console.log('matchDetailss', deathMatchDetails);
    }, [dispatch]);

    if (!quiz || !socketConnected) {
        return (
            <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
        Loading
            </p>
        );
    }
    if (!end && !answered) {
        return (
            <div className="m-auto w-3/4 h-1/2 pt-10 ">
                <div>
                    <ul>
                        <li className="">Quiz Name</li>
                        <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
                            {`${quiz?.name}`}
                        </p>

                        <span className="ml-auto w-3/4">Total Questions</span>
                        <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
                            {quiz?.totalQuestions}
                        </p>
                        <span className="ml-auto w-1/4">Score </span>
                        <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
                            {score && score}
                        </p>
                    </ul>
                </div>
                {!start && (
                    <div>
                        <button
                            type="button"
                            onClick={() => onStart()}
                            className=" text-white bg-blue-700 hover:bg-blue-800 focus:ring-4focus:outline-none
                            focus:ring-blue-300 font-medium rounded-lg text-sm w-[200px] px-5 py-2.5 text-center dark:bg-blue-600
                            dark:hover:bg-blue-700 dark:focus:ring-blue-800"
                        >
              Start Quiz
                        </button>
                    </div>
                )}

                {start && question && (
                    <div className="w-full max-w-md p-4 text-black bg-white border border-gray-200 rounded-lg shadow sm:p-8 dark:bg-gray-800 dark:border-gray-700">
                        <Countdown
                            className="mb-4"
                            date={Date.now() + Number(question.time) * 1000}
                            key={question?._id}
                            daysInHours
                            onComplete={() => {
                                const answer = {
                                    value: "",
                                    question: question?._id,
                                };
                                handleAnswer(answer);
                            }}
                        />
                        <Question question={question} handleAnswer={handleAnswer} />

                    </div>
                )}
                {voteList &&
                voteList.map((votes) => (
                    <div>
                        <p className="text-md font-medium text-gray-500 dark:text-gray-400">
                        Team Votes
                        </p>
                        <div className="flex items-center mt-4">
                            <span className="text-sm font-medium text-blue-600 dark:text-blue-500">
                                {votes.userName}
                            </span>
                            <div className="w-2/4 h-5 mx-4 bg-gray-200 rounded dark:bg-gray-700">
                                <div
                                    className="h-5 bg-yellow-400 rounded"
                                    style={{ width: "100%" }}
                                />
                            </div>
                            <span className="text-sm font-medium text-blue-600 dark:text-blue-500">
                                {votes.response}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        );
    }
    return (
        <>
            <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
        Total Score: {`${score}`}
            </p>
            <Link
                className="inline-flex px-5 py-3 text-white bg-blue-600 hover:bg-purple-700 focus:bg-blue-700 rounded-md ml-6 mb-3"
                to={`/match/winner/${location.state.matchId}`}
            >
        Continue
            </Link>
        </>
    );
}

export default DeathMatch;
