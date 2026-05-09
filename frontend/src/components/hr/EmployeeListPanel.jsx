import React from 'react';
import { useEffect, useState } from 'react';
import userService from '../../services/userService';
import { parseApiError } from '../../services/hrErrorService';

const EmployeeListPanel = ({ onSelect, selectedEmployeeId }) => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setError('');
        const data = await userService.getAllUsers({ search });
        const list = Array.isArray(data) ? data : data?.data || [];
        setEmployees(list);
        if (!selectedEmployeeId && list.length > 0) {
          onSelect(list[0]);
        }
      } catch (err) {
        setError(parseApiError(err, 'Unable to load employees.'));
      }
    };
    load();
  }, [search, onSelect, selectedEmployeeId]);

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <h5 className="card-title">Employees</h5>
        <input
          className="form-control mb-3"
          value={search}
          placeholder="Search employee..."
          onChange={(e) => setSearch(e.target.value)}
        />
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <div className="list-group">
          {employees.map((employee) => (
            <button
              key={employee.id}
              type="button"
              onClick={() => onSelect(employee)}
              className={`list-group-item list-group-item-action ${selectedEmployeeId === employee.id ? 'active' : ''}`}
            >
              <div>{employee.firstName} {employee.surname}</div>
              <small>{employee.emailId}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmployeeListPanel;
