import { React, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useFormik } from 'formik';
import { createQuestion, resetLibrary } from '../features/library/librarySlice';
import { getCategories, resetCategory } from '../features/category/categorySlice';
import librarySchema from '../validations/librarySchema';
import Library from '../components/Library';

function CreateQuestion() {
    return (
        <Library />
    );
}

export default CreateQuestion;
