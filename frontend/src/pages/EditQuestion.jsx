import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import Library from '../components/Library';
import { getQuestionById } from '../features/library/librarySlice';
import { getCategoryById } from '../features/category/categorySlice';

function EditQuestion() {
    const dispatch = useDispatch();
    const { questionId } = useParams();
    const { question } = useSelector((state) => state.library);
    const { category } = useSelector((state) => state.category);

    console.log(questionId);

    useEffect(() => {
        dispatch(getQuestionById(questionId));
    }, [questionId]);

    // useEffect(() => {
    //     dispatch(getCategoryById(question?.category));
    // }, [question]);

    // useEffect(() => {
    //     console.log(question);
    //     console.log(category);
    // }, [question, category]);

    return (
        question && <Library question={question} />
    );
}

export default EditQuestion;
