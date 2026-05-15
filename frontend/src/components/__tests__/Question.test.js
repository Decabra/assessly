import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import Question from '../Question';

const question = {
    _id: '1',
    statement: 'What is your favorite color?',
    options: [
        { _id: '1', value: 'Red' },
        { _id: '2', value: 'Blue' },
        { _id: '3', value: 'Green' },
    ],
};
describe('Question component', () => {
    it('should render the statement and options', () => {
        const { getByText } = render(<Question question={question} />);
        expect(getByText(question.statement)).toBeInTheDocument();
        question.options.forEach((option) => {
            expect(getByText(option.value)).toBeInTheDocument();
        });
    });

    it('should call handleAnswer when an option is selected and form is submitted', () => {
        const handleAnswer = jest.fn();
        const { getByTestId, getByLabelText } = render(
            <Question question={question} handleAnswer={handleAnswer} />
        );
        fireEvent.click(getByLabelText('Green'));
        fireEvent.submit(getByTestId('submit-answer'));
        expect(handleAnswer).toHaveBeenCalledWith({ value: '3', question: question._id });
    });
});
