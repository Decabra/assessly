import React from 'react';

function Pagination({
    itemsPerPage, totalItems, currentPage, setCurrentPage, paginate
}) {
    const pageNumbers = [];

    for (let i = 1; i <= Math.ceil(totalItems / itemsPerPage); i += 1) {
        pageNumbers.push(i);
    }

    const renderPageNumbers = () => {
        const visiblePageNumbers = [];
        const totalPages = pageNumbers.length;

        if (currentPage <= 1) {
            visiblePageNumbers.push(1, 2, 3);
        } else if (currentPage === 2) {
            visiblePageNumbers.push(1, 2, 3, 4);
        } else if (currentPage === totalPages - 1) {
            visiblePageNumbers.push(currentPage - 2, currentPage - 1, currentPage, currentPage + 1);
        } else if (currentPage >= totalPages) {
            visiblePageNumbers.push(totalPages - 2, totalPages - 1, totalPages);
        } else {
            visiblePageNumbers.push(currentPage - 2, currentPage - 1, currentPage, currentPage + 1, currentPage + 2);
        }

        return visiblePageNumbers.map((number) => (
            <li key={number}>
                <button
                    className={number === currentPage ? 'mr-4 md:mr-6 font-extrabold' : 'mr-4 md:mr-6 test-gray-500'}
                    onClick={() => paginate(number)}
                    type='button'
                >
                    {number}
                </button>
            </li>
        ));
    };

    return (
        <div>
            <ul className="flex flex-wrap items-center justify-center mb-6">
                <li className='mr-4 hover:underline md:mr-6'>
                    <button
                        type='button'
                        className="px-4 text-white bg-blue-600 rounded-full disabled:opacity-50 h-9"
                        disabled={(currentPage - 1 < 1)}
                        onClick={() => {
                            setCurrentPage(currentPage - 1);
                            paginate(currentPage - 1);
                        }}
                    >Prev
                    </button>
                </li>
                {/* {pageNumbers.map((number) => (
                    <li key={number}>
                        <button className={number === currentPage ? 'mr-4 md:mr-6 font-extrabold' : 'mr-4 md:mr-6 text-gray-500'} onClick={() => paginate(number)} type='button'>
                            {number}
                        </button>
                    </li>
                ))} */}
                {renderPageNumbers()}
                <li className='mr-4 hover:underline md:mr-6 '>
                    <button
                        type='button'
                        className="px-4 text-white bg-blue-600 rounded-full disabled:opacity-50 h-9"
                        disabled={!(pageNumbers.includes(currentPage + 1))}
                        onClick={() => {
                            setCurrentPage(currentPage + 1);
                            paginate(currentPage + 1);
                        }}
                    >Next
                    </button>
                </li>
            </ul>
        </div>
    );
}

export default Pagination;
