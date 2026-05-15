import './App.css';
import 'react-toastify/dist/ReactToastify.css';
import React, {
    useState, Suspense, lazy, useEffect
} from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import Spinner from './components/Spinner';
// const DeathMatch = lazy(() => import('./pages/DeathMatch'));
import DeathMatch from './pages/DeathMatch';
import TeamQuiz from './pages/TeamQuiz';
import MatchWinner from './pages/MatchWinner';
import socket from './config/socket';
import AdminDashboard from './pages/AdminDashboard';
import CreateQuestion from './pages/CreateQuestion';
import EditQuestion from './pages/EditQuestion';
import RegisterHR from './pages/RegisterHR';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Quiz = lazy(() => import('./pages/Quiz'));
// const TeamQuiz = lazy(() => import('./pages/TeamQuiz'));
const CreateQuiz = lazy(() => import('./pages/CreateQuiz'));
const QuizList = lazy(() => import('./pages/QuizList'));
const Unknown = lazy(() => import('./pages/Unknown'));
const Protected = lazy(() => import('./components/Protected'));
const TeamsDashboard = lazy(() => import('./pages/TeamsDashboard'));
const CreateTournament = lazy(() => import('./pages/CreateTournament/CreateTournament'));
const ViewTournaments = lazy(() => import('./pages/ViewTournaments'));
const ViewSchedule = lazy(() => import('./pages/ViewSchedule'));
const CreateTeam = lazy(() => import('./pages/CreateTeam'));
const AddTeamMembers = lazy(() => import('./pages/AddTeamMembers'));
const Invitations = lazy(() => import('./pages/Invitations'));
const ViewTournamentStandings = lazy(() => import('./pages/ViewTournamentStandings'));
const Team = lazy(() => import('./pages/Team'));
// const MatchWinner = lazy(() => import('./pages/MatchWinner'));
const Navbar = lazy(() => import('./components/Navbar/Navbar'));
const Dashboard = lazy(() => import('./pages/Dashboard'));

const serverBaseUrl = process.env.REACT_APP_API_URL;

function App() {
    const location = useLocation();
    const navbarRoutes = [`/quiz/${location.state?.quiz?._id}`, `/tournament/${location.state?.tournamentId}`];
    const shouldRenderNavbar = navbarRoutes.includes(location.pathname);
    const [connect, setConnect] = useState(false);

    useEffect(() => {
        if (!connect) {
            if (socket.connected) {
                setConnect(true);
            }
        }
    }, [connect]);

    return (
        <div data-testid='app'>
            <div>
                {!shouldRenderNavbar && <Navbar />}
                <Suspense fallback={<Spinner />}>
                    <Routes>
                        <Route path='/' element={<Dashboard />} />
                        <Route path='/login' element={<Login />} />
                        <Route path='/teams' element={<TeamsDashboard />} />
                        <Route path='/register' element={<Register />} />
                        <Route path='quiz/:quizId' element={<Quiz />} />
                        <Route
                            path='tournament/:quizId'
                            element={<Protected Component={TeamQuiz} />}
                        />
                        <Route
                            path='api/tournament/:tournamentId/:quizId'
                            element={<TeamQuiz socket={socket} />}
                        />
                        <Route
                            path='/quiz/new'
                            element={<Protected Component={CreateQuiz} />}
                        />
                        <Route
                            path='/tournament/new/:quizId'
                            element={<Protected Component={CreateTournament} />}
                        />
                        <Route
                            path='/tournament/schedule/:tournamentId'
                            element={<Protected Component={ViewSchedule} />}
                        />

                        <Route path='/quizzes' element={<QuizList />} />
                        <Route path='questions' element={<Protected Component={AdminDashboard} />} />
                        <Route path='/library/new' element={<CreateQuestion />} />
                        <Route path='/questions/:questionId' element={<EditQuestion />} />
                        <Route path='/registerHR' element={<RegisterHR />} />
                        <Route
                            path='/team/new'
                            element={<Protected Component={CreateTeam} />}
                        />
                        <Route path='/team/:teamId' element={<Team />} />
                        <Route path='/team/:teamId/add' element={<AddTeamMembers />} />

                        <Route
                            path='/invitations'
                            element={<Protected Component={Invitations} />}
                        />
                        <Route
                            path='/tournament/view'
                            element={<Protected Component={ViewTournaments} />}
                        />
                        <Route
                            path='/tournament/standings/:tournamentId'
                            element={<Protected Component={ViewTournamentStandings} />}
                        />
                        <Route
                            path='/match/winner/:matchId'
                            element={<Protected Component={MatchWinner} />}
                        />
                        <Route
                            path='/deathMatch/:deathMatchId'
                            element={<Protected Component={DeathMatch} />}
                        />
                        <Route path='*' element={<Unknown />} />
                    </Routes>
                </Suspense>
            </div>
            <ToastContainer />
        </div>
    );
}

export default App;
