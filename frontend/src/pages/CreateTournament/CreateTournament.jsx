import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import DateTimePicker from 'react-datetime-picker';
import 'react-datetime-picker/dist/DateTimePicker.css';
import 'react-calendar/dist/Calendar.css';
import 'react-clock/dist/Clock.css';
import './CreateTournament.css';
import Select from 'react-select';
import tournamentSchema from '../../validations/tournamentSchema';
import { getAllTeams } from '../../features/team/teamSlice';
import { createTournament, resetTournament } from '../../features/tournament/tournamentSlice';
import Spinner from '../../components/Spinner';

function CreateTournament() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { quizId } = useParams();
    const teamOne = useRef();

    const { teams } = useSelector((state) => state.team);
    const {
        message, isError, isSuccess, isLoading
    } = useSelector((state) => state.tournament);

    // const [dateTimePickerValue, setDateTimePickerValue] = useState(new Date());

    const teamOptions =
    teams &&
    teams.map((team) => ({
        label: team.name,
        value: team._id,
    }));

    const formik = useFormik({
        initialValues: {
            name: '',
            startTime: new Date(),
            registeredTeams: [],
            quizId,
        },
        validationSchema: tournamentSchema,
        onSubmit: (values) => {
            const data = {
                name: values.name,
                registeredTeams: values.registeredTeams,
                quizId,
                startTime: values.startTime,
            };
            dispatch(createTournament(data));
        },
    });

    const handleSelectChange = (selected) => {
        formik.setFieldValue('registeredTeams', selected.map((team) => ({ team: team.value })));
    };

    const handleDateTimePickerChange = (startTime) => {
        formik.setFieldValue('startTime', startTime);
    };

    useEffect(() => {
        dispatch(getAllTeams());
    }, [dispatch]);

    useEffect(() => {
        if (isSuccess) {
            navigate('/tournament/view');
            toast.success(`${message || 'success'}`);
        }
        if (isError && message && Array.isArray(message)) {
            message.forEach((item) => {
                toast.error(item);
            });
        }
        if (isError && message && !Array.isArray(message)) {
            toast.error(message);
        }
        if (isSuccess || isError) dispatch(resetTournament());
    }, [isSuccess, isError, message, dispatch, navigate]);

    if (isLoading) return <Spinner />;

    return (
        <div className='padding p-4' data-testid='createtournament-1'>
            <h1 className='w-full text-start text-3xl mt-8'> Create a Tournament </h1>
            <form onSubmit={formik.handleSubmit} className='w-96 mt-10'>
                <div className=''>
                    <div className='mb-8'>
                        <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>Tournament Name</label>
                        <input
                            type='text'
                            data-testid='tournament-name'
                            name='name'
                            placeholder='Tournament'
                            onChange={formik.handleChange}
                            value={formik.values.name}
                            className='bg-gray-50 border border-gray-300 text-gray-900 text-sm  focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 '
                        />
                        {formik.errors.name && <p className='text-red-600'>{formik.errors.name}</p>}
                    </div>
                    <div className='mb-8'>
                        <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>Select Teams</label>
                        <Select
                            isMulti
                            className=' text-gray-900 text-sm  focus:ring-blue-500 focus:border-blue-500 block w-ful'
                            aria-label='Default select example'
                            onChange={handleSelectChange}
                            name='teams'
                            ref={teamOne}
                            options={teamOptions}
                        />
                    </div>
                    {formik.errors.registeredTeams && <p className='text-red-600'>{formik.errors.registeredTeams}</p>}
                    <div className='mb-8'>
                        <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-white'>Pick a Date</label>
                        <div>
                            <DateTimePicker
                                onChange={handleDateTimePickerChange}
                                value={formik.values.startTime}
                                format="dd-MM-yyyy hh:mm a"
                                className='custom-date-picker'
                            />
                        </div>
                        {formik.errors.startTime && <p className='text-red-600'>{formik.errors.startTime}</p>}
                    </div>
                </div>
                <button
                    type='submit'
                    className='mt-8 text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium  text-sm w-[200px] px-5 py-2.5 text-center'
                >
        Create Tournament
                </button>
            </form>
        </div>
    );
}

export default CreateTournament;
