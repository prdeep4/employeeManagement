import React, { useCallback, useEffect, useState } from 'react';
import leaveService from '../../services/leaveService';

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

function employeeLabel(request) {
  return request.employeeName || `User #${request.userId}`;
}

const LeaveReviewPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const [processing, setProcessing] = useState(null);
  const [remarks, setRemarks] = useState({});

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await leaveService.getReviewQueue();
      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      setRequests([]);
      setLoadError(getErrorMessage(error, 'Failed to load the leave review queue. Please refresh the page.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadInitialQueue = async () => {
      try {
        const data = await leaveService.getReviewQueue();
        if (!cancelled) {
          setRequests(Array.isArray(data) ? data : []);
          setLoadError('');
        }
      } catch (error) {
        if (!cancelled) {
          setRequests([]);
          setLoadError(getErrorMessage(error, 'Failed to load the leave review queue. Please refresh the page.'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadInitialQueue();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRemarkChange = (id, value) => {
    setRemarks(prev => ({ ...prev, [id]: value }));
  };

  const handleReview = async (request, action) => {
    setActionMsg('');
    setActionError('');
    setProcessing(`${request.id}-${action}`);

    try {
      await leaveService.reviewRequest(request.id, {
        action,
        managerRemarks: remarks[request.id]?.trim() || null,
      });
      setActionMsg(`Leave request ${action === 'APPROVE' ? 'approved' : 'rejected'} successfully.`);
      setRemarks(prev => {
        const next = { ...prev };
        delete next[request.id];
        return next;
      });
      await loadQueue();
    } catch (error) {
      setActionError(getErrorMessage(error, 'Failed to review leave request.'));
    } finally {
      setProcessing(null);
    }
  };

  return (
    <React.Fragment>
      <div>
      <div className="mb-4">
        <h1 className="mb-1">Leave Review Queue</h1>
        <p className="text-muted mb-0">Review pending leave requests from your direct reports.</p>
      </div>

      {actionMsg && (
        <div className="alert alert-info alert-dismissible">
          {actionMsg}
          <button
            type="button"
            className="btn-close"
            aria-label="Dismiss message"
            onClick={() => setActionMsg('')}
          />
        </div>
      )}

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

      {loadError && <div className="alert alert-danger">{loadError}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading leave requests...</span>
          </div>
        </div>
      ) : loadError ? null : requests.length === 0 ? (
        <div className="card card-body text-center text-muted py-5">
          No pending leave requests from your team.
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Dates</th>
                  <th>Total Days</th>
                  <th>Reason</th>
                  <th>Submitted</th>
                  <th>Remarks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(request => {
                  const employee = employeeLabel(request);
                  const actionLabel = `${employee} leave request`;

                  return (
                    <tr key={request.id}>
                      <td className="fw-semibold">{employee}</td>
                      <td>{request.leaveTypeName || '-'}</td>
                      <td>{formatApiDate(request.startDate)} - {formatApiDate(request.endDate)}</td>
                      <td>{formatDays(request.totalDays)}</td>
                      <td>{request.reason || '-'}</td>
                      <td className="small text-muted">
                        {formatApiDateTime(request.submittedAt || request.createdAt)}
                      </td>
                      <td style={{ minWidth: 220 }}>
                        <label htmlFor={`leave-remarks-${request.id}`} className="visually-hidden">
                          Remarks for {employee}
                        </label>
                        <textarea
                          id={`leave-remarks-${request.id}`}
                          className="form-control"
                          rows={2}
                          value={remarks[request.id] || ''}
                          onChange={event => handleRemarkChange(request.id, event.target.value)}
                          placeholder="Optional manager remarks"
                        />
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-success"
                            disabled={!!processing}
                            onClick={() => handleReview(request, 'APPROVE')}
                            aria-label={`Approve ${actionLabel}`}
                          >
                            {processing === `${request.id}-APPROVE` ? 'Approving...' : 'Approve'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            disabled={!!processing}
                            onClick={() => handleReview(request, 'REJECT')}
                            aria-label={`Reject ${actionLabel}`}
                          >
                            {processing === `${request.id}-REJECT` ? 'Rejecting...' : 'Reject'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      </div>
    </React.Fragment>
  );
};

export default LeaveReviewPage;
