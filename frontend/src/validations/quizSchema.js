import * as yup from 'yup';

const quizSchema = yup.object({
    name: yup
        .string()
        .max(20, 'Length should be less than 20')
        .required('Quiz Name is Required'),
    totalQuestions: yup.number().required('Total Questions are required'),
    description: yup.string().required('Description is required'),
    categoryId: yup.string().required('Category is required'),
});

export default quizSchema;
