import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <div>
      <h1 className="mb-4">Dashboard</h1>
      <div className="card">
        <div className="card-body">
          <h5 className="card-title">Welcome to Employee Management System</h5>
          <p className="card-text">
            You are logged in as <strong>{user?.email}</strong>.
          </p>
          <p className="card-text">
            Use the navigation bar to manage system resources based on your permissions.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
