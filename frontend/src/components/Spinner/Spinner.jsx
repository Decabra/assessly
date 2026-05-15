import React from "react";

function Spinner() {
    return (
        <div data-testid='spinner' className='loadingSpinnerContainer'>
            <div className='loadingSpinner' />
        </div>
    );
}

export default Spinner;
