import moment from "moment";
import { v4 as uniqueId } from 'uuid';

const checkValidationError = (e, thunkAPI) => {
    let validationErrors = e?.response?.data?.validationErrors;
    validationErrors = validationErrors.map((validationError) => validationError.replace('Path', '').trim());
    return thunkAPI.rejectWithValue(validationErrors);
};

const filterTournamentTeams = (registeredTeams, currentTeam) => !registeredTeams.some(((regTeam) => (
    regTeam.team.teamLead === currentTeam.teamLead ||
    regTeam.team._id === currentTeam._id ||
    regTeam.team.members.some((value) => currentTeam.members.includes(value)) ||
    currentTeam.members.includes(regTeam.team.teamLead) ||
    regTeam.team.members.includes(currentTeam.teamLead)
)));
const getAvailableTeams = (registeredTeams, allTeams) => allTeams.filter((currentTeam) => !registeredTeams.some(((regTeam) => (
    regTeam.team.teamLead === currentTeam.teamLead ||
    regTeam.team._id === currentTeam._id ||
    regTeam.team.members.some((value) => currentTeam.members.includes(value)) ||
    currentTeam.members.includes(regTeam.team.teamLead) ||
    regTeam.team.members.includes(currentTeam.teamLead)
))));

const compareBetweenStartAndEndTime = (startTime, endTime) => {
    const current = moment();
    const start = moment(startTime);
    const end = moment(endTime);
    return current.isBetween(start, end);
};

const compareFromStartTime = (startTime) => {
    const current = moment();
    const start = moment(startTime);
    return current.isBefore(start);
};
const updateArrayValue = (originalArray, value) => {
    const objectIndex = originalArray.findIndex((obj) => obj._id === value._id);
    originalArray[objectIndex] = value;
    return originalArray;
};
const capitalizeWord = (word) => word.charAt(0).toUpperCase() + word.slice(1);

const generateRandomKey = (index) => `${index}-${uniqueId()}`;
const generateStaticKey = (index) => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const keyLength = 8;
    let key = '';
    for (let i = 0; i < keyLength; i += 1) {
        const charIndex = (index + i) % chars.length;
        key += chars[charIndex];
    }
    return `key_${index}_${key}`;
};
const helpers = {
    checkValidationError,
    getAvailableTeams,
    compareBetweenStartAndEndTime,
    updateArrayValue,
    compareFromStartTime,
    capitalizeWord,
    generateRandomKey,
    generateStaticKey
};
export default helpers;
