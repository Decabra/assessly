import * as yup from 'yup';

const librarySchema = yup.object({
    statement: yup
        .string()
        .max(100, 'Length should be less than 100')
        .required('Question Statement is Required'),
    imageUrl: yup.string(),
    options: yup
        .array()
        .optional()
        .test('options-check', 'Invalid Options', (options) => {
            if (!Array.isArray(options)) {
                return false;
            }

            if (options.length > 4) {
                return false;
            }

            const trueCount = options.filter((option) => option.status === true).length;
            console.log('trueCount', trueCount);
            // if (trueCount !== 1) {
            //     return false;
            // }

            return options.every((option) => (
                (typeof option.value === 'string' || typeof option.value === 'number') &&
            (typeof option.status === 'boolean' || option.status === undefined)
            ));
        }),
    difficulty: yup.string().oneOf(['E', 'M', 'H']).required('Difficulty Level is required'),
    time: yup.number(),
    category: yup.string().required('Category is required'),
});

export default librarySchema;
