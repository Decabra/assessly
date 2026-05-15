import * as yup from 'yup';

const tournamentSchema = yup.object({
    name: yup
        .string()
        .max(20, 'Length should be less than 20')
        .required('Please enter a name'),
    registeredTeams: yup.array().min(2, 'Please select at least two teams').required(),
    startTime: yup.date().typeError(`Please enter a date`).min(new Date(), 'Start time is in past').required(),
});

export default tournamentSchema;
