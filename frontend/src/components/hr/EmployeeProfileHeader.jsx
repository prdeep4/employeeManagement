import React from 'react';

const EmployeeProfileHeader = ({ employee }) => {
  if (!employee) {
    return <div className="alert alert-info">Select an employee to manage details.</div>;
  }

  return (
    <div className="card mb-3 shadow-sm">
      <div className="card-body">
        <h5 className="mb-1">{employee.firstName} {employee.surname}</h5>
        <p className="mb-1 text-muted">{employee.emailId}</p>
        <small className="text-muted">Role: {employee.role || 'N/A'}</small>
      </div>
    </div>
  );
};

export default EmployeeProfileHeader;
