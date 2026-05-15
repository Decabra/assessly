import React from 'react';
import { Link } from "react-router-dom";

export default function Unknown() {
    return (
        <div>
            <h1 data-testid='unknown'>Oops! You seem to be lost.</h1>
            <p>Here are some helpful links:</p>
            <ul>
                <ul><Link to='/'>Dashboard</Link></ul>
                <ul><Link to='/quizzes'>Quiz List</Link></ul>
            </ul>
        </div>
    );
}
