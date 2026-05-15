import { React, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useLocation, Link } from "react-router-dom";
// import io from "socket.io-client";
import Countdown from "react-countdown";
import socket from '../config/socket';

import "react-confirm-alert/src/react-confirm-alert.css";
import Spinner from '../components/Spinner';
import { attemptMatch, getMatchWinner } from "../features/match/matchSlice";
import Question from "../components/Question";

// const endPoint = "http://localhost:5000";

function TeamQuiz() {
    const location = useLocation();
    const { fetchedUser } = useSelector((state) => state.user);
    const dispatch = useDispatch();

    const [end, setEnd] = useState(false);
    // const [vote, setVote] = useState(false);
    // const [socket, setSocket] = useState(
    //     io(endPoint, { transports: ["websocket"] })
    // );
    const [connectMember, setconnectMember] = useState(true);
    const [dispatchCheck, setDispatchCheck] = useState(true);
    const [connect, setConnect] = useState(socket?.connected);
    const [question, setQuestion] = useState(true);
    const [answer, setAnswer] = useState(true);
    const [voteList, setVoteList] = useState([]);
    const [step, setStep] = useState(0);
    const [socketConnected, setsocketConnected] = useState(false);
    const [score, setScore] = useState(0);
    const [correctAnswered, setGetQuestion] = useState(0);
    const { user } = useSelector((state) => state.auth);
    const { matchId } = location.state.matchId;
    const { matchDetails, isSuccess, matchWinner } = useSelector((state) => state.match);
    const match = matchDetails?.match;
    const quiz = matchDetails?.quiz;
    const team = matchDetails?.team;
    const tournament = matchDetails?.tournament;
    const [show, setShow] = useState(true);
    const [start, setStart] = useState(false);
    const [error, setError] = useState(null);
    const onStart = () => {
        setStart(true);
        setScore(0);
    };
    const isMember = () => {
        if (team?.members?.includes(user._id)) {
            return true;
        }
        return false;
    };
    const handleAnswer = (answerObject) => {
        setAnswer(answerObject);
    };
    useEffect(() => {
        if (dispatchCheck && connect) {
            dispatch(
                attemptMatch({
                    tournamentId: location.state.tournamentId,
                    matchId: location.state.matchId,

                    socketId: socket.id,
                })
            );
            console.log('socketId:', socket.id);
            setDispatchCheck(false);
        }

        // if (!connect) {
        //     // socket.on("connect", () => {
        //     //     setConnect(true);
        //     // });
        //     socket.connect();
        //     if (socket.connected) {
        //         setConnect(true);
        //     }
        //     console.log(socket);
        // }

        // return () => {
        //     socket.disconnect();
        // };
    }, [
        dispatch,
        socket,
        connect,
        dispatchCheck,
        quiz,
        isSuccess,
        location.state.tournamentId,
        location.state.matchId,
    ]);

    // eslint-disable-next-line consistent-return
    useEffect(() => {
        if (
            connect &&
      isSuccess &&
      !dispatchCheck &&
      team &&
      !socketConnected &&
      user._id.toString() === team?.teamLead?.toString()
        ) {
            const timeout = setTimeout(() => {
                socket.emit("setup", user, team);
                setsocketConnected(true);
            }, 1000);

            return () => {
                clearTimeout(timeout);
            };
        }
    }, [isSuccess, socket, user, team, connect, dispatchCheck, socketConnected]);

    useEffect(() => {
        if (isSuccess) {
            if (
                start &&
        socketConnected &&
        team &&
        user._id.toString() === team?.teamLead?.toString()
            ) {
                if (question && answer && step <= quiz?.totalQuestions) {
                    socket.emit(`send_question${user._id}`, {
                        answer,
                        step,
                        user,
                        score,
                        team,
                    });
                    setQuestion(false);
                    setAnswer(false);
                }

                if (!question && step < quiz?.totalQuestions) {
                    socket.on(`question${user._id}`, (q) => {
                        setQuestion(q.question);
                        setScore(q.score);
                        setStep(step + 1);
                        setVoteList([]);
                        if (!q.question) {
                            setEnd(true);
                        }
                    });
                }
            }
        }
    }, [
        question,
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
            socket.emit("memberSetup", user, team);
            setsocketConnected(true);
            setconnectMember(false);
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
        for (let i = 0; i < q.options.length; i += 1) {
            if (option === q.options[i]._id.toString()) {
                return optionsArray[i];
            }
        }
    };

    useEffect(() => {
        if (start && socketConnected && isSuccess && isMember()) {
            socket.on(`memberQuestion${team._id.toString()}`, (q) => {
                setQuestion(q.question);
                setScore(q.score);
                setStep(step + 1);
                setVoteList([]);
                if (!q.question) {
                    setEnd(true);
                }
            });
            if (question && answer && step <= quiz?.totalQuestions) {
                if (answer.value !== "") {
                    const questionCopy = question;
                    let response = true;
                    if (step > 0) {
                        response = getIndexOfOption(answer.value, questionCopy);
                    }
                    socket.emit(`memberVote${team._id}`, {
                        question: questionCopy._id,
                        response,
                        answer,
                        step,
                        user,
                        team,
                    });
                    setQuestion(false);
                    setAnswer(false);
                }
            }
        }
    });

    // recieve votes
    useEffect(() => {
        if (start && socketConnected && isSuccess) {
            socket.on(`sendMemberVote${team._id.toString()}`, (votes) => {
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
        console.log('matchWinner', matchWinner);
    }, [dispatch, end]);

    if (!quiz || !socketConnected) {
        return (
            <Spinner />
        );
    } if (!end) {
        return (
            <div className='w-screen h-screen justify-start flex items-center'>
                <div className="padding w-1/2 p-10 border-gray-300 border-2 ">
                    <div>
                        <li className="">Quiz Name</li>
                        <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
                            {`${quiz?.name}`}
                        </p>
                    </div>
                    <span className="ml-auto w-3/4">Total Questions</span>
                    <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
                        {quiz?.totalQuestions}
                    </p>
                    <span className="ml-auto w-1/4">Score </span>
                    <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
                        {score && score}
                    </p>

                    {!start && socketConnected && (
                        <div>
                            <button
                                type="button"
                                onClick={() => onStart()}
                                className=" text-white bg-blue-700 hover:bg-blue-800 focus:ring-4focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-[200px] px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
                            >
                    Start Quiz
                            </button>
                        </div>
                    )}
                </div>
                <div className='flex justify-between'>
                    {start && question && (
                        <div className="w-full max-w-md p-4 text-black bg-white border border-gray-200 rounded-lg shadow sm:p-8 dark:bg-gray-800 dark:border-gray-700">
                            <Countdown
                                className="mb-4"
                                date={Date.now() + Number(question.time) * 1000}
                                key={question._id}
                                daysInHours
                                onComplete={() => {
                                    const answer = {
                                        value: "",
                                        question: question._id,
                                    };
                                    handleAnswer(answer);
                                }}
                            />
                            <Question question={question} handleAnswer={handleAnswer} />
                        </div>
                    )}
                    <div className='w-96 p-8 '>
                        {voteList &&
                            voteList.map((votes) => (
                                <div key={votes.username}>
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
                </div>
            </div>
        );
    }
    return (
        <>
            <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
          Total Score: {`${score}`}
            </p>
            {console.log('matchWinner---matchDetails', matchDetails)}
            {matchDetails?.match?.teams[0]?.score === matchDetails?.match?.teams[1]?.score && <Link className="inline-flex px-5 py-3 text-white bg-blue-600 hover:bg-purple-700 focus:bg-blue-700 rounded-md ml-6 mb-3" to={`/deathMatch/${location.state.matchId}`} state={{ socketId: socket.id, matchId: location.state.matchId }}>Death Match</Link>}
            {matchDetails?.match?.teams[0]?.score !== matchDetails?.match?.teams[1]?.score && <Link className="inline-flex px-5 py-3 text-white bg-blue-600 hover:bg-purple-700 focus:bg-blue-700 rounded-md ml-6 mb-3" to={`/match/winner/${location.state.matchId}`}>Continue</Link>}
        </>
    );
}
export default TeamQuiz;
