import React, { useEffect, useState } from 'react';
import * as Yup from 'yup';

import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { sendInvitations, resetInvitation } from '../../features/invitations/invitationSlice';
import Spinner from '../Spinner';
import helpers from "../../helpers/helpers";

function AddTeamMemberForm({ members, teamId }) {
    const number = 4 - (members.length || 0); // number of members to add
    const {
        isSuccess, isError, message, isLoading
    } = useSelector((state) => state.invitation);

    const [memberArray, setMemberArray] = useState(Array(number).fill('')); // empty strings array
    const [memberEmailError, setMemberEmailError] = useState(''); // empty strings array
    const [matchDetails, setMatchDetails] = useState('');
    const dispatch = useDispatch();

    const validationSchema = Yup.object().shape({ // schema for validating emails
        matchDetails: Yup.string().required('Invitation message is required'),
        memberArray: Yup.array()
            .of(
                Yup.string().email('Email must be valid')
            )
            .test('validateFirstEmail', 'Email is required and must be valid', (value) => {
                const firstEmail = value[0]?.trim();
                return firstEmail !== '' && Yup.string().email().isValidSync(firstEmail);
            })
    });

    const handleChange = (index, value) => {
        const newEmails = [...memberArray];
        newEmails[index] = value;
        setMemberArray(newEmails);
    };

    const sendInvitationsHandler = async (e) => {
        e.preventDefault();
        try {
            await validationSchema.validate({ memberArray, matchDetails }); // validate emails
            setMemberEmailError('');
            const filteredMembers = memberArray.filter((member) => member !== ''); // filter empty strings
            const data = {
                matchDetails,
                teamId,
                emails: filteredMembers,
            };
            dispatch(sendInvitations(data));
        } catch (e) {
            setMemberEmailError(e.message);
        }
    };

    useEffect(() => {
        if (isError && message) toast.error(message);
        if (isSuccess && message) toast.success(message);
        if (isSuccess || isError) dispatch(resetInvitation());
    }, [isSuccess, isError, message, dispatch]);

    if (isLoading) return <Spinner />;

    return (
        <div>
            <form data-testid='add-team-members-form'>
                {memberArray && memberArray.map((email, i) => (
                    <div key={helpers.generateStaticKey(i)} className='flex flex-col justify-start  items-start bg-white'>
                        <label className='block mb-2 text-start text-sm font-medium text-gray-900 dark:text-white'>
                            Team Member {i + (4 - number + 1)}
                        </label>
                        <div className='flex flex-col w-96'>
                            <div className='flex items-center border-2 py-2 px-3 mb-4'>
                                <input
                                    className='pl-2 outline-none w-96 border-none'
                                    name={`email${i}`}
                                    type='email'
                                    placeholder='Enter an email'
                                    value={email}
                                    onChange={(e) => handleChange(i, e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                ))}
                {members?.length < 4 && (
                    <div className='mx-auto mt-5'>
                        <div className='mb-6'>
                            <label
                                htmlFor='default-input'
                                className='block mb-2 text-sm font-medium '
                            >
                            Invitation Message
                            </label>
                            <textarea
                                rows={3}
                                id='match-details'
                                onChange={(e) => setMatchDetails(e.target.value)}
                                className='bg-gray-50 border border-gray-300 text-gray-900 text-sm  focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 '
                            />
                        </div>
                        <div className='mb-2'>
                            <p className='text-red-600'>{memberEmailError}</p>
                        </div>
                        <button
                            type='submit'
                            onClick={sendInvitationsHandler}
                            className='block mt-4 py-2 bg-blue-700 text-white font-semibold mb-2 p-4'
                        >
                        Send Invitations
                        </button>
                    </div>
                )}
            </form>
        </div>
    );
}

export default AddTeamMemberForm;
