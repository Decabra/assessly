import React from 'react';
import { ThreeDots } from 'react-loader-spinner';

function Spinner() {
    return (
        <ThreeDots
            height="80"
            width="80"
            radius="9"
            color="#4900e0"
            ariaLabel="three-dots-loading"
            wrapperStyle={{
                position: 'absolute',
                top: '40%',
                left: '50%',
                width: '100px',
                color: '#7700f1',
            }}
            wrapperClassName=""
            visible
        />
    );
}

export default Spinner;
