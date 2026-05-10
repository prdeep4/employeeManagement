import React, { useEffect, useState } from 'react';
import dsrService from '../../services/dsrService';
import DsrStatusBadge from '../../components/dsr/DsrStatusBadge';
import DsrTaskRow from '../../components/dsr/DsrTaskRow';

const DsrHrReviewPage = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [remarks, setRemarks] = useState({});
  const [actionMsg, setActionMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const [processing, setProcessing] = useState(null);

  const load = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await dsrService.getAdminSubmissions({ status: 'PENDING' });
      setSubmissions(Array.isArray(data) ? data : []);
    } catch {
      setSubmissions([]);
      setLoadError('Failed to load the HR review queue. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleExpand = (id) => setExpandedId((prev) => (prev === id ? null : id));

  const handleReview = async (id, action) => {
    setActionMsg('');
    setActionError('');
    setProcessing(`${id}-${action}`);
    try {
      await dsrService.reviewSubmissionAsAdmin(id, {
        action,
        managerRemarks: remarks[id] || null,
      });
      setActionMsg(`DSR ${action === 'APPROVE' ? 'approved' : 'rejected'} successfully.`);
      await load();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Action failed.');
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div>
      <h1 className="mb-4">DSR Review (HR/Admin)</h1>

      {actionMsg && (
        <div className="alert alert-info alert-dismissible">
          {actionMsg}
          <button type="button" className="btn-close" onClick={() => setActionMsg('')} />
        </div>
      )}

      {actionError && (
        <div className="alert alert-danger alert-dismissible">
          {actionError}
          <button type="button" className="btn-close" onClick={() => setActionError('')} />
        </div>
      )}

      {loadError && (
        <div className="alert alert-danger">{loadError}</div>
      )}

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border" /></div>
      ) : submissions.length === 0 ? (
        <div className="card card-body text-center text-muted py-5">
          No pending DSR submissions.
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 40 }}></th>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Total Hours</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <React.Fragment key={sub.id}>
                    <tr className="align-middle">
                      <td>
                        <button
                          className="btn btn-sm btn-link p-0"
                          onClick={() => toggleExpand(sub.id)}
                          aria-label={expandedId === sub.id ? 'Collapse tasks' : 'View tasks'}
                          aria-expanded={expandedId === sub.id}
                        >
                          {expandedId === sub.id ? '▲' : '▼'}
                        </button>
                      </td>
                      <td className="fw-semibold">{sub.employeeName || `User #${sub.userId}`}</td>
                      <td>{sub.dsrDate ? sub.dsrDate.substring(0, 10) : '—'}</td>
                      <td>{sub.totalHours}h</td>
                      <td><DsrStatusBadge status={sub.status} /></td>
                      <td className="small text-muted">
                        {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : '—'}
                      </td>
                    </tr>
                    {expandedId === sub.id && (
                      <tr>
                        <td colSpan={6} className="p-0">
                          <div className="px-4 py-3 bg-light border-top">
                            <div className="mb-1 fw-semibold text-muted small">TASKS</div>
                            {sub.tasks && sub.tasks.map((task, i) => (
                              <DsrTaskRow
                                key={task.id}
                                index={i}
                                task={task}
                                projects={[]}
                                onChange={() => {}}
                                onRemove={() => {}}
                                readOnly
                              />
                            ))}

                            <div className="mt-3">
                              <label
                                htmlFor={`remarks-${sub.id}`}
                                className="form-label fw-semibold"
                              >
                                Remarks (optional)
                              </label>
                              <textarea
                                id={`remarks-${sub.id}`}
                                className="form-control mb-2"
                                rows={2}
                                value={remarks[sub.id] || ''}
                                onChange={(e) => setRemarks((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                                placeholder="Add remarks for the employee..."
                              />
                              <div className="d-flex gap-2">
                                <button
                                  className="btn btn-success"
                                  disabled={!!processing}
                                  onClick={() => handleReview(sub.id, 'APPROVE')}
                                >
                                  {processing === `${sub.id}-APPROVE` ? 'Approving...' : 'Approve'}
                                </button>
                                <button
                                  className="btn btn-danger"
                                  disabled={!!processing}
                                  onClick={() => handleReview(sub.id, 'REJECT')}
                                >
                                  {processing === `${sub.id}-REJECT` ? 'Rejecting...' : 'Reject'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DsrHrReviewPage;
