import { React, useState } from "react";
import { LazyLoadImage } from 'react-lazy-load-image-component';

function Question({ question, handleAnswer }) {
    const [value, setValue] = useState("");
    const handleSubmit = (e) => {
        e.preventDefault();
        const answer = {
            value,
            question: question._id,
        };

        handleAnswer(answer);
    };
    return (
        <div>
            <form onSubmit={handleSubmit}>
                <h6>{question.statement}</h6>
                <br />
                {question.imageUrl && (
                    <LazyLoadImage
                        width="300"
                        height="200"
                        src={question.imageUrl}
                        alt="loading"
                        effect='blur'
                    />
                )}
                {question.options?.map((option) => (
                    <div key={option._id} className="flex items-center mb-4">
                        <input
                            type="radio"
                            // name={`${option._id}`}
                            name="options"
                            id={`${option._id}`}
                            value={option._id}
                            onChange={(e) => {
                                setValue(e.target.value);
                            }}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                        />
                        <label htmlFor={`${option._id}`} className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">{option.value}</label>
                    </div>
                ))}
                <button
                    type="submit"
                    data-testid="submit-answer"
                    className=' text-white bg-blue-700 hover:bg-blue-800 focus:ring-4focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-[200px] px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800'
                >
          Submit Answer
                </button>
            </form>
        </div>
    );
}

export default Question;
