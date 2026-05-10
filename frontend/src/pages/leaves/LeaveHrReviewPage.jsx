import React, { useCallback, useEffect, useState } from 'react';
import leaveService from '../../services/leaveService';

const emptyFilters = {
  status: '',
  employee: '',
  leaveTypeId: '',
  fromDate: '',
  toDate: '',
};

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

function formatApiDate(value) {
  if (!value) return '-';
  if (typeof value === 'string') return value.split('T')[0].split(' ')[0] || '-';

  try {
    return value.toISOString().split('T')[0];
  } catch {
    return '-';
  }
}

function formatApiDateTime(value) {
  if (!value) return '-';
  if (typeof value === 'string') {
    const [datePart, timePart] = value.replace('T', ' ').split(' ');
    if (!timePart) return datePart || '-';
    return `${datePart} ${timePart.split('.')[0].replace(/Z$/, '').substring(0, 5)}`;
  }

  try {
    return value.toLocaleString();
  } catch {
    return '-';
  }
}

function formatDays(value) {
  if (value === undefined || value === null || value === '') return '-';
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function statusClass(status) {
  switch (status) {
    case 'APPROVED':
      return 'bg-success';
    case 'REJECTED':
      return 'bg-danger';
    case 'CANCELLED':
      return 'bg-secondary';
    case 'PENDING_MANAGER':
      return 'bg-warning text-dark';
    default:
      return 'bg-light text-dark';
  }
}

function buildParams(filters) {
  const params = {};
  if (filters.status) params.status = filters.status;
  if (filters.employee.trim()) params.employee = filters.employee.trim();
  if (filters.leaveTypeId) params.leaveTypeId = Number(filters.leaveTypeId);
  if (filters.fromDate) params.fromDate = filters.fromDate;
  if (filters.toDate) params.toDate = filters.toDate;
  return params;
}

function employeeLabel(request) {
  return request.employeeName || `User #${request.userId}`;
}

const LeaveHrReviewPage = () => {
  const [requests, setRequests] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [typeLoadError, setTypeLoadError] = useState('');

  const loadRequests = useCallback(async (params = {}) => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await leaveService.getAllRequests(params);
      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      setRequests([]);
      setLoadError(getErrorMessage(error, 'Failed to load leave requests. Please refresh the page.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadInitialData = async () => {
      loadRequests();
      try {
        const data = await leaveService.getLeaveTypes();
        if (!cancelled) {
          setLeaveTypes(Array.isArray(data) ? data : []);
          setTypeLoadError('');
        }
      } catch (error) {
        if (!cancelled) {
          setLeaveTypes([]);
          setTypeLoadError(getErrorMessage(error, 'Leave type filters are unavailable.'));
        }
      }
    };

    loadInitialData();
    return () => {
      cancelled = true;
    };
  }, [loadRequests]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleFilterSubmit = (event) => {
    event.preventDefault();
    loadRequests(buildParams(filters));
  };

  const clearFilters = () => {
    setFilters(emptyFilters);
    loadRequests();
  };

  return (
    <React.Fragment>
      <div>
      <div className="mb-4">
        <h1 className="mb-1">Leave Review (HR)</h1>
        <p className="text-muted mb-0">Review leave requests across employees.</p>
      </div>

      {loadError && <div className="alert alert-danger">{loadError}</div>}
      {typeLoadError && <div className="alert alert-warning">{typeLoadError}</div>}

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title">Filters</h5>
          <form onSubmit={handleFilterSubmit}>
            <div className="row g-3">
              <div className="col-md-2">
                <label htmlFor="status" className="form-label">Status</label>
                <select
                  id="status"
                  name="status"
                  className="form-select"
                  value={filters.status}
                  onChange={handleFilterChange}
                >
                  <option value="">All statuses</option>
                  <option value="PENDING_MANAGER">Pending Manager</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div className="col-md-3">
                <label htmlFor="employee" className="form-label">Employee</label>
                <input
                  id="employee"
                  name="employee"
                  type="search"
                  className="form-control"
                  value={filters.employee}
                  onChange={handleFilterChange}
                  placeholder="Employee name or ID"
                />
              </div>
              <div className="col-md-3">
                <label htmlFor="leaveTypeId" className="form-label">Leave type</label>
                <select
                  id="leaveTypeId"
                  name="leaveTypeId"
                  className="form-select"
                  value={filters.leaveTypeId}
                  onChange={handleFilterChange}
                >
                  <option value="">All leave types</option>
                  {leaveTypes.map(type => (
                    <option key={type.id} value={type.id}>{type.leaveTypeName}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-2">
                <label htmlFor="startDate" className="form-label">Start date</label>
                <input
                  id="startDate"
                  name="fromDate"
                  type="date"
                  className="form-control"
                  value={filters.fromDate}
                  onChange={handleFilterChange}
                />
              </div>
              <div className="col-md-2">
                <label htmlFor="endDate" className="form-label">End date</label>
                <input
                  id="endDate"
                  name="toDate"
                  type="date"
                  className="form-control"
                  value={filters.toDate}
                  onChange={handleFilterChange}
                />
              </div>
            </div>
            <div className="mt-3 d-flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                Apply Filters
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={clearFilters} disabled={loading}>
                Clear Filters
              </button>
            </div>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading leave requests...</span>
          </div>
        </div>
      ) : loadError ? null : requests.length === 0 ? (
        <div className="card card-body text-center text-muted py-5">
          No leave requests match the selected filters.
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Employee</th>
                  <th>Type</th>
                  <th>Dates</th>
                  <th>Total Days</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th>Manager Remarks</th>
                  <th>Reviewed By</th>
                  <th>Reviewed Date</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(request => (
                  <tr key={request.id}>
                    <td className="fw-semibold">{employeeLabel(request)}</td>
                    <td>{request.leaveTypeName || '-'}</td>
                    <td>{formatApiDate(request.startDate)} - {formatApiDate(request.endDate)}</td>
                    <td>{formatDays(request.totalDays)}</td>
                    <td>
                      <span className={`badge ${statusClass(request.status)}`}>
                        {request.status || '-'}
                      </span>
                    </td>
                    <td>{request.reason || '-'}</td>
                    <td>{request.managerRemarks || '-'}</td>
                    <td>{request.reviewedByName || '-'}</td>
                    <td className="small text-muted">{formatApiDateTime(request.reviewedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      </div>
    </React.Fragment>
  );
};

export default LeaveHrReviewPage;
