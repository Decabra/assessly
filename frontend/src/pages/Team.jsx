import { React, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { LazyLoadImage } from 'react-lazy-load-image-component';

import { getTeam } from '../features/team/teamSlice';
import { getUserDetails } from '../features/user/userSlice';

export default function Team() {
    const dispatch = useDispatch();
    const { teamId } = useParams();
    const { teamData } = useSelector((state) => state.team);
    const members = teamData?.members || [];
    const { fetchedUser } = useSelector((state) => state.user);
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        dispatch(getTeam(teamId));
    }, []);

    useEffect(() => {
        if (teamData?.teamLead) {
            dispatch(getUserDetails(teamData.teamLead));
        }
    }, [teamData]);

    const teamLead = fetchedUser?.data || null;

    return (
        <div>
            <div className="padding flex h-screen overflow-y-hidden bg-white">
                <div className="flex flex-col flex-1 h-full overflow-hidden">
                    <main className="flex-1 max-h-full p-5 overflow-hidden overflow-y-scroll">
                        <h1 className="text-3xl ">{teamData.name}</h1>
                        {teamData.teamLead === user._id && teamData?.members?.length < 4 && (
                            <div className="mt-0">
                                <Link to={`/team/${teamData._id}/add`} className='inline-flex items-center justify-center px-4 py-1 text-black border-gray-400 border-2 hover:bg-blue-600 hover:text-white hover:border-none mt-2 mb-6'>
                                    <svg aria-hidden='true' fill='none' viewBox='0 0 24 24' stroke='currentColor' className='flex-shrink-0 h-6 w-6 text-black hover:text-white -ml-1 mr-2'>
                                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M12 6v6m0 0v6m0-6h6m-6 0H6' />
                                    </svg>
                                Add New Member
                                </Link>
                            </div>
                        )}
                        <h3 className="mt-6 text-xl">Members</h3>
                        <div className="flex flex-col mt-6">
                            <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                                <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                                    <div className="overflow-hidden border-b border-gray-200 rounded-md shadow-md">
                                        <table className="min-w-full overflow-x-scroll divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th
                                                        scope="col"
                                                        className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase"
                                                    >
                            Name
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase"
                                                    >
                            Email
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase"
                                                    >
                            Role
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                <tr className="transition-all">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div className="flex-shrink-0 w-10 h-10">
                                                                <LazyLoadImage
                                                                    className="w-10 h-10 rounded-full"
                                                                    src="https://avatars0.githubusercontent.com/u/57622665?s=460&u=8f581f4c4acd4c18c33a87b3e6476112325e8b38&v=4"
                                                                    alt=""
                                                                    effect='blur'
                                                                />
                                                            </div>
                                                            <div className="ml-4">
                                                                <div className="text-sm font-medium text-gray-900">{teamLead?.name}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">{teamLead?.email}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">Team Lead</td>
                                                </tr>
                                                {members && members?.map((member) => (
                                                    <tr className="transition-all" key={member._id}>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center">
                                                                <div className="flex-shrink-0 w-10 h-10">
                                                                    <LazyLoadImage
                                                                        className="w-10 h-10 rounded-full"
                                                                        src="https://avatars0.githubusercontent.com/u/57622665?s=460&u=8f581f4c4acd4c18c33a87b3e6476112325e8b38&v=4"
                                                                        alt=""
                                                                        effect='blur'
                                                                    />
                                                                </div>
                                                                <div className="ml-4">
                                                                    <div className="text-sm font-medium text-gray-900">{member.name}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900">{member.email}</div>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">Member</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
