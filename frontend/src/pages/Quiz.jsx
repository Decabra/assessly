import { React, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, Link } from "react-router-dom";
// import io from "socket.io-client";
import Countdown from "react-countdown";
import socket from '../config/socket';

import "react-confirm-alert/src/react-confirm-alert.css";
import Question from "../components/Question";
import Navbar from '../components/Navbar/Navbar';
import { takeQuiz } from "../features/quiz/quizSlice";
import Spinner from '../components/Spinner';

const endPoint = "http://localhost:5000";

function Quiz() {
    const location = useLocation();
    const { fetchedUser } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const [end, setEnd] = useState(false);
    const [dispatchCheck, setDispatchCheck] = useState(true);
    const [connect, setConnect] = useState(socket?.connected);
    const [question, setQuestion] = useState(true);
    const [answer, setAnswer] = useState(true);
    const [step, setStep] = useState(0);
    const [socketConnected, setsocketConnected] = useState(false);
    const [score, setScore] = useState(0);
    const [correctAnswered, setGetQuestion] = useState(0);
    const { user } = useSelector((state) => state.auth);
    const { quiz, isSuccess } = useSelector((state) => state.quiz);
    const { data } = quiz;
    const [show, setShow] = useState(true);
    const [start, setStart] = useState(false);
    const [error, setError] = useState(null);
    const onStart = () => {
        setStart(true);
        setScore(0);
    };
    const handleAnswer = (answerObject) => {
        setAnswer(answerObject);
    };

    useEffect(() => {
        if (dispatchCheck && connect) {
            dispatch(
                takeQuiz({
                    quizId: location.state.quiz._id,
                    socketId: socket.id,
                })
            );
            if (isSuccess) {
                setDispatchCheck(false);
            }
        }

        // if (!connect) {
        //     socket.on("connect", () => {
        //         setConnect(true);
        //     });
        // }
    }, [dispatch, socket, connect, dispatchCheck, isSuccess]);

    useEffect(() => {
        let timeout;
        if (connect && !socketConnected && isSuccess && !dispatchCheck) {
            timeout = setTimeout(() => {
                socket.emit(`individualQuizSetup${socket.id}`, user);
                setsocketConnected(true);
            }, 1000);
        }
        return () => {
            clearTimeout(timeout);
        };
    }, [isSuccess, socket, connect, socketConnected, user, dispatchCheck]);

    useEffect(() => {
        if (isSuccess) {
            if (start && socketConnected) {
                if (question && answer && step <= data?.totalQuestions) {
                    socket.emit(`send_question${user._id}${socket.id}`, {
                        answer,
                        step,
                        user,
                        score,
                    });
                    setQuestion(false);
                    setAnswer(false);
                }

                if (!question && step < data?.totalQuestions) {
                    socket.on(`question${user._id}${socket.id}`, (q) => {
                        setQuestion(q.question);
                        setScore(q.score);
                        setStep(step + 1);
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
        data?.totalQuestion,
        isSuccess,
        socketConnected,
        socket,
        score,
        correctAnswered,
    ]);

    useEffect(() => {
        if (fetchedUser) setShow(false);
        if (!fetchedUser) {
            setShow(true);
            setError("User not found");
        }
    }, [dispatch, show, fetchedUser]);

    if (!data || !socketConnected) return <Spinner />;
    if (!end) {
        return (
            <div className='w-screen h-screen justify-start flex items-center'>
                <div className="padding p-10 w-1/2 border-gray-300 border-2">
                    <div>
                        <ul>
                            <li className="">Quiz Name</li>
                            <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
                                {`${data?.name}`}
                            </p>

                            <span className="ml-auto w-3/4">Total Questions</span>
                            <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
                                {data?.totalQuestions}
                            </p>
                            <span className="ml-auto w-1/4">Score </span>
                            <p className="text-sm text-gray-500 truncate dark:text-gray-400 mb-4">
                                {score && score}
                            </p>
                        </ul>
                    </div>

                    {(!start && socketConnected) && (
                        <div>
                            <button
                                type="button"
                                onClick={() => onStart()}
                                className=" text-white bg-blue-700 hover:bg-blue-800 focus:ring-4focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-[200px] px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
                            >
                Start Quiz
                            </button>
                        </div>
                    ) }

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
                </div>
            </div>
        );
    }
    return (
        <>
            <Navbar />
            <div className="w-screen h-screen flex items-center justify-center">
                <p className="text-3xl mb-4">
            Total Score: {`${score}`}
                </p>
            </div>
        </>
    );
}
export default Quiz;
