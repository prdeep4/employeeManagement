import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="container text-center my-5">
      <h1 className="display-1 text-secondary">404</h1>
      <h2 className="mb-4">Page Not Found</h2>
      <p className="lead">The page you are looking for does not exist or has been moved.</p>
      <Link to="/dashboard" className="btn btn-primary mt-3">
        Return to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
