import React, { useEffect, useMemo, useState } from 'react';
import leaveService from '../../services/leaveService';

const pendingStatus = 'PENDING_MANAGER';

const emptyForm = {
  leaveTypeId: '',
  startDate: '',
  endDate: '',
  reason: '',
};

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

function formatDate(value) {
  if (!value) return '-';
  if (typeof value === 'string') return value.split('T')[0];

  try {
    return value.toISOString().split('T')[0];
  } catch {
    return '-';
  }
}

function toInputDate(value) {
  if (!value) return '';
  return String(value).substring(0, 10);
}

function formatDays(value) {
  if (value === undefined || value === null || value === '') return '0';
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

/** Parse YYYY-MM-DD as a local calendar date (no UTC shift). */
function parseLocalDate(yyyyMmDd) {
  const s = String(yyyyMmDd).substring(0, 10);
  const parts = s.split('-');
  if (parts.length !== 3) return null;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

/** Inclusive calendar days from start through end (same day = 1). */
function computeInclusiveCalendarDays(startStr, endStr) {
  const start = parseLocalDate(startStr);
  const end = parseLocalDate(endStr);
  if (!start || !end) return null;
  if (end < start) return null;
  const a = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const b = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  const diff = Math.round((b - a) / 86400000);
  return diff + 1;
}

function statusClass(status) {
  switch (status) {
    case 'APPROVED':
      return 'bg-success';
    case 'REJECTED':
      return 'bg-danger';
    case 'CANCELLED':
      return 'bg-secondary';
    case pendingStatus:
      return 'bg-warning text-dark';
    default:
      return 'bg-light text-dark';
  }
}

async function fetchLeavePageData(year) {
  const [balancesData, requestsData] = await Promise.all([
    leaveService.getMyBalances({ year }),
    leaveService.getMyRequests(),
  ]);

  return {
    balances: Array.isArray(balancesData) ? balancesData : [],
    requests: Array.isArray(requestsData) ? requestsData : [],
  };
}

const MyLeavesPage = () => {
  const currentYear = new Date().getFullYear();
  const [balances, setBalances] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [editingRequest, setEditingRequest] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const applyPageData = (data) => {
    setBalances(data.balances);
    setRequests(data.requests);
  };

  const clearPageData = () => {
    setBalances([]);
    setRequests([]);
  };

  /** Leave types the employee has an HR-configured balance for this year (plus current request type when editing). */
  const leaveTypeOptions = useMemo(() => {
    const map = new Map();
    balances.forEach((b) => {
      if (b.leaveTypeId != null && !map.has(b.leaveTypeId)) {
        map.set(b.leaveTypeId, {
          id: b.leaveTypeId,
          name: b.leaveTypeName || `Leave #${b.leaveTypeId}`,
        });
      }
    });
    if (editingRequest?.leaveTypeId != null && !map.has(editingRequest.leaveTypeId)) {
      map.set(editingRequest.leaveTypeId, {
        id: editingRequest.leaveTypeId,
        name: editingRequest.leaveTypeName || `Leave #${editingRequest.leaveTypeId}`,
      });
    }
    return Array.from(map.values());
  }, [balances, editingRequest]);

  const computedTotalDays = useMemo(
    () => computeInclusiveCalendarDays(form.startDate, form.endDate),
    [form.startDate, form.endDate],
  );

  const refreshData = async () => {
    setLoading(true);
    setLoadError('');
    try {
      applyPageData(await fetchLeavePageData(currentYear));
    } catch (error) {
      clearPageData();
      setLoadError(getErrorMessage(error, 'Failed to load your leave information. Please refresh the page.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadInitialData = async () => {
      try {
        const data = await fetchLeavePageData(currentYear);
        if (!cancelled) applyPageData(data);
      } catch (error) {
        if (!cancelled) {
          clearPageData();
          setLoadError(getErrorMessage(error, 'Failed to load your leave information. Please refresh the page.'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadInitialData();
    return () => {
      cancelled = true;
    };
  }, [currentYear]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setEditingRequest(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setActionError('');
    if (computedTotalDays == null || computedTotalDays <= 0) {
      setActionError('Choose a valid date range (end date must be on or after start date).');
      return;
    }

    setSubmitting(true);

    const body = {
      leaveTypeId: Number(form.leaveTypeId),
      startDate: form.startDate,
      endDate: form.endDate,
      totalDays: computedTotalDays,
      reason: form.reason.trim() || null,
    };

    try {
      if (editingRequest) {
        await leaveService.updateMyRequest(editingRequest.id, body);
      } else {
        await leaveService.createMyRequest(body);
      }
      resetForm();
      await refreshData();
    } catch (error) {
      setActionError(getErrorMessage(error, 'Failed to save leave request.'));
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (request) => {
    setActionError('');
    setEditingRequest(request);
    setForm({
      leaveTypeId: String(request.leaveTypeId || ''),
      startDate: toInputDate(request.startDate),
      endDate: toInputDate(request.endDate),
      reason: request.reason || '',
    });
  };

  const handleCancelRequest = async (request) => {
    if (!window.confirm('Cancel this pending leave request?')) return;

    setActionError('');
    try {
      await leaveService.cancelMyRequest(request.id);
      if (editingRequest?.id === request.id) resetForm();
      await refreshData();
    } catch (error) {
      setActionError(getErrorMessage(error, 'Failed to cancel leave request.'));
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="mb-1">My Leaves</h1>
          <p className="text-muted mb-0">View balances and manage your leave requests for {currentYear}.</p>
        </div>
      </div>

      {loadError && <div className="alert alert-danger">{loadError}</div>}

      {actionError && (
        <div className="alert alert-danger alert-dismissible">
          {actionError}
          <button
            type="button"
            className="btn-close"
            aria-label="Dismiss error"
            onClick={() => setActionError('')}
          />
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading leaves...</span>
          </div>
        </div>
      ) : (
        <React.Fragment>
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title">Leave balances</h5>
              {balances.length === 0 ? (
                <p className="text-muted mb-0">No leave balances are available for {currentYear}.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Leave Type</th>
                        <th>Opening</th>
                        <th>Used</th>
                        <th>Pending</th>
                        <th>Available</th>
                      </tr>
                    </thead>
                    <tbody>
                      {balances.map(balance => (
                        <tr key={balance.id || `${balance.leaveTypeId}-${balance.balanceYear}`}>
                          <td className="fw-semibold">{balance.leaveTypeName || 'Leave'}</td>
                          <td>{formatDays(balance.openingDays)}</td>
                          <td>{formatDays(balance.usedDays)}</td>
                          <td>{formatDays(balance.pendingDays)}</td>
                          <td>{formatDays(balance.availableDays)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="card-title mb-0">{editingRequest ? 'Edit leave request' : 'Apply for leave'}</h5>
                {editingRequest && (
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={resetForm}>
                    Clear edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="leaveTypeId">Leave type</label>
                    <select
                      id="leaveTypeId"
                      name="leaveTypeId"
                      className="form-select"
                      value={form.leaveTypeId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select leave type</option>
                      {leaveTypeOptions.map(type => (
                        <option key={type.id} value={type.id}>{type.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="startDate">Start date</label>
                    <input
                      id="startDate"
                      name="startDate"
                      type="date"
                      className="form-control"
                      value={form.startDate}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="endDate">End date</label>
                    <input
                      id="endDate"
                      name="endDate"
                      type="date"
                      className="form-control"
                      value={form.endDate}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-2">
                    <label className="form-label" htmlFor="totalDays">Total days</label>
                    <input
                      id="totalDays"
                      name="totalDays"
                      type="text"
                      readOnly
                      className="form-control bg-light"
                      value={computedTotalDays == null ? '' : String(computedTotalDays)}
                      title="Calendar days from start through end date (inclusive)"
                      aria-describedby="total-days-help"
                    />
                    <div id="total-days-help" className="form-text">
                      Inclusive calendar days (auto).
                    </div>
                  </div>
                  <div className="col-12">
                    <label className="form-label" htmlFor="reason">Reason</label>
                    <textarea
                      id="reason"
                      name="reason"
                      className="form-control"
                      rows="3"
                      value={form.reason}
                      onChange={handleChange}
                      placeholder="Add any details your manager should know"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Saving...' : editingRequest ? 'Update Leave' : 'Apply Leave'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Request history</h5>
              {requests.length === 0 ? (
                <p className="text-muted mb-0">No leave requests yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Leave Type</th>
                        <th>Dates</th>
                        <th>Total Days</th>
                        <th>Status</th>
                        <th>Reason</th>
                        <th>Manager Remarks</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map(request => {
                        const isPending = request.status === pendingStatus;
                        const actionLabel = `${request.leaveTypeName || 'leave'} request`;

                        return (
                          <tr key={request.id}>
                            <td>{request.leaveTypeName || '-'}</td>
                            <td>{formatDate(request.startDate)} - {formatDate(request.endDate)}</td>
                            <td>{formatDays(request.totalDays)}</td>
                            <td>
                              <span className={`badge ${statusClass(request.status)}`}>
                                {request.status || '-'}
                              </span>
                            </td>
                            <td>{request.reason || '-'}</td>
                            <td>{request.managerRemarks || '-'}</td>
                            <td>
                              {isPending ? (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-primary me-2"
                                    onClick={() => startEdit(request)}
                                    aria-label={`Edit ${actionLabel}`}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleCancelRequest(request)}
                                    aria-label={`Cancel ${actionLabel}`}
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <span className="text-muted small">-</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </React.Fragment>
      )}
    </div>
  );
};

export default MyLeavesPage;
