import React from 'react';
import { useMemo, useState } from 'react';

const ReportingAssignmentPanel = ({ managerId, employees, assignments, onAssign, onRemove }) => {
  const [search, setSearch] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');

  const filtered = useMemo(
    () =>
      employees.filter((employee) => {
        const query = search.toLowerCase();
        return (
          `${employee.firstName || ''} ${employee.surname || ''}`.toLowerCase().includes(query) ||
          (employee.emailId || '').toLowerCase().includes(query)
        );
      }),
    [employees, search]
  );

  const handleAssign = async () => {
    if (!managerId || !selectedEmployeeId) return;
    await onAssign({ managerId, employeeId: Number(selectedEmployeeId) });
    setSelectedEmployeeId('');
  };

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <h5 className="card-title">Assignments</h5>
        {!managerId ? (
          <div className="alert alert-info">Select a manager to assign employees.</div>
        ) : (
          <>
            <div className="row g-2 mb-3">
              <div className="col-md-8">
                <input
                  className="form-control"
                  placeholder="Search employee"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <select
                  className="form-select"
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                >
                  <option value="">Select employee</option>
                  {filtered.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.surname}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary mb-3"
              onClick={handleAssign}
            >
              Assign Selected Employee
            </button>
            <div className="table-responsive">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((item) => (
                    <tr key={item.id}>
                      <td>
                        {item.employee?.firstName} {item.employee?.surname}
                      </td>
                      <td>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onRemove(item.id)}>
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                  {assignments.length === 0 && (
                    <tr>
                      <td colSpan="2" className="text-center text-muted">No assignments yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ReportingAssignmentPanel;
