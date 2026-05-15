import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import categoryReducer from '../features/category/categorySlice';
import searchReducer from '../features/search/searchSlice';
import libraryReducer from '../features/library/librarySlice';
import quizReducer from '../features/quiz/quizSlice';
import tournamentReducer from '../features/tournament/tournamentSlice';
import userReducer from '../features/user/userSlice';
import teamReducer from '../features/team/teamSlice';
import invitationReducer from '../features/invitations/invitationSlice';
import matchReducer from '../features/match/matchSlice';
import redisReducer from '../features/redis/redisSlice';
import journeyReducer from '../features/journey/journeySlice';
import deathMatchReducer from '../features/deathMatch/deathMatchSlice';

const app = configureStore(
    {
        reducer: {
            auth: authReducer,
            quiz: quizReducer,
            library: libraryReducer,
            category: categoryReducer,
            search: searchReducer,
            tournament: tournamentReducer,
            user: userReducer,
            team: teamReducer,
            invitation: invitationReducer,
            match: matchReducer,
            redis: redisReducer,
            journey: journeyReducer,
            deathMatch: deathMatchReducer
        },
    },
    window.__REDUX_DEVTOOLS_EXTENSION__ && window.__REDUX_DEVTOOLS_EXTENSION__()
);

export default app;
