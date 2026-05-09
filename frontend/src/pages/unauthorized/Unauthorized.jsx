import React from 'react';
import { Link } from 'react-router-dom';

const Unauthorized = () => {
  return (
    <div className="container text-center my-5">
      <h1 className="display-4 text-danger">403</h1>
      <h2 className="mb-4">Unauthorized Access</h2>
      <p className="lead">You do not have the required permissions to view this page.</p>
      <Link to="/dashboard" className="btn btn-primary mt-3">
        Return to Dashboard
      </Link>
    </div>
  );
};

export default Unauthorized;
