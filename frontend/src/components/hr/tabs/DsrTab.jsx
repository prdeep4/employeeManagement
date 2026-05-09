import React, { useEffect, useState } from 'react';
import dsrService from '../../../services/dsrService';
import DsrStatusBadge from '../../dsr/DsrStatusBadge';
import DsrTaskRow from '../../dsr/DsrTaskRow';

const DsrTab = ({ employee }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (!employee) return;
    setLoading(true);
    setLoadError('');
    dsrService.getAdminSubmissions({ userId: employee.id })
      .then(data => setSubmissions(Array.isArray(data) ? data : []))
      .catch(() => setLoadError('Failed to load DSR history for this employee.'))
      .finally(() => setLoading(false));
  }, [employee]);

  if (!employee) return null;

  const toggleExpand = (id) => setExpandedId(prev => prev === id ? null : id);

  return (
    <div className="card card-body shadow-sm">
      <h6>Daily Status Reports</h6>
      {loadError && <div className="alert alert-danger py-2">{loadError}</div>}
      {loading ? (
        <div className="text-center py-3"><div className="spinner-border spinner-border-sm" /></div>
      ) : submissions.length === 0 ? (
        <p className="text-muted">No DSR submissions for this employee.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-sm">
            <thead>
              <tr>
                <th></th>
                <th>Date</th>
                <th>Status</th>
                <th>Total Hours</th>
                <th>Reviewed By</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map(sub => (
                <React.Fragment key={sub.id}>
                  <tr>
                    <td>
                      <button
                        className="btn btn-sm btn-link p-0"
                        onClick={() => toggleExpand(sub.id)}
                        aria-label={expandedId === sub.id ? 'Collapse tasks' : 'Expand tasks'}
                        aria-expanded={expandedId === sub.id}
                      >
                        {expandedId === sub.id ? '▲' : '▼'}
                      </button>
                    </td>
                    <td>{sub.dsrDate ? sub.dsrDate.substring(0, 10) : '—'}</td>
                    <td><DsrStatusBadge status={sub.status} /></td>
                    <td>{sub.totalHours}h</td>
                    <td className="small text-muted">{sub.reviewedByName || '—'}</td>
                  </tr>
                  {expandedId === sub.id && (
                    <tr>
                      <td colSpan={5} className="p-0">
                        <div className="px-3 py-2 bg-light border-top">
                          {sub.managerRemarks && (
                            <div className="alert alert-secondary py-1 small mb-2">
                              <strong>Remarks:</strong> {sub.managerRemarks}
                            </div>
                          )}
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
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DsrTab;
