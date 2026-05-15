import { useFormik } from 'formik';
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { toast } from "react-toastify";
import { createTeam, resetTeam } from '../features/team/teamSlice';
import Spinner from "../components/Spinner";

function CreateTeam() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const {
        teamData, isError, message, isSuccess, isLoading
    } = useSelector((state) => state.team);

    const formik = useFormik({
        initialValues: {
            name: '',
        },
        validationSchema: Yup.object({
            name: Yup.string()
                .required('Name is required')
                .max(20, 'Use 20 chars or less'),
        }),
        onSubmit: async (values) => {
            const team = {
                name: values.name,
            };
            try {
                dispatch(createTeam(team));
            } catch (err) {
                // handle error
            }
        },
    });

    useEffect(() => {
        if (isSuccess) {
            navigate(`/team/${teamData._id}/add`);
        }
    }, [isSuccess, navigate, teamData]);

    useEffect(() => {
        if (isError && message) toast.error(message);
        if (isSuccess && message) toast.success(message);
        if (isSuccess || isError) dispatch(resetTeam());
    }, [isSuccess, isError, message, dispatch]);

    if (isLoading) return <Spinner />;

    return (
        <div className='h-[calc(100vh-92px)] flex w-full justify-center items-center bg-white mt-20'>
            <form onSubmit={formik.handleSubmit} className='bg-white'>
                <h1 className='text-gray-800 font-bold text-2xl mb-1'>Team</h1>
                <p className='text-sm font-normal text-gray-600 mb-7'>
            Enter team name
                </p>
                <div className='flex flex-col'>
                    <div className='flex items-center border-2 py-2 px-3  mb-4'>
                        <input
                            className='pl-2 outline-none border-none'
                            name='name'
                            type='text'
                            placeholder='Enter team name'
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        />
                    </div>
                    <div className='mb-2'>
                        {formik.touched.name && formik.errors.name ? (
                            <p className='text-red-600'>{formik.errors.name}</p>
                        ) : null}
                    </div>
                </div>
                <button
                    type='submit'
                    className='block w-full bg-blue-700 mt-4 py-2 text-white font-semibold mb-2'
                >
            Submit
                </button>
            </form>
        </div>
    );
}

export default CreateTeam;
