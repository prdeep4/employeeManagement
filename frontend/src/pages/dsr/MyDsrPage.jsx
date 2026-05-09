import React, { useEffect, useState } from 'react';
import dsrService from '../../services/dsrService';
import DsrStatusBadge from '../../components/dsr/DsrStatusBadge';
import DsrSubmissionModal from '../../components/dsr/DsrSubmissionModal';
import DsrTaskRow from '../../components/dsr/DsrTaskRow';

const MyDsrPage = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubmission, setEditingSubmission] = useState(null);
  const [actionError, setActionError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await dsrService.getMySubmissions();
      setSubmissions(Array.isArray(data) ? data : []);
    } catch {
      setSubmissions([]);
      setLoadError('Failed to load your DSR submissions. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditingSubmission(null);
    setModalOpen(true);
  };

  const openEdit = (sub) => {
    setEditingSubmission(sub);
    setModalOpen(true);
  };

  const handleSaved = (saved) => {
    setSubmissions(prev => {
      const idx = prev.findIndex(s => s.id === saved.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = saved;
        return updated;
      }
      return [saved, ...prev];
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this draft DSR?')) return;
    setActionError('');
    try {
      await dsrService.deleteSubmission(id);
      setSubmissions(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to delete DSR.');
    }
  };

  const toggleExpand = (id) => setExpandedId(prev => prev === id ? null : id);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">My Daily Status Reports</h1>
        <button className="btn btn-primary" onClick={openNew}>+ New DSR</button>
      </div>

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
          No DSR submissions yet. Click <strong>+ New DSR</strong> to get started.
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 40 }}></th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Total Hours</th>
                  <th>Submitted At</th>
                  <th>Actions</th>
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
                      <td className="small text-muted">
                        {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        {sub.status === 'DRAFT' && (
                          <>
                            <button className="btn btn-sm btn-outline-primary me-1" onClick={() => openEdit(sub)}>Edit</button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(sub.id)}>Delete</button>
                          </>
                        )}
                        {sub.status === 'REJECTED' && (
                          <button className="btn btn-sm btn-outline-warning" onClick={() => openEdit(sub)}>
                            Edit &amp; Resubmit
                          </button>
                        )}
                        {(sub.status === 'PENDING' || sub.status === 'APPROVED') && (
                          <span className="text-muted small">—</span>
                        )}
                      </td>
                    </tr>
                    {expandedId === sub.id && (
                      <tr>
                        <td colSpan={6} className="p-0">
                          <div className="px-4 py-3 bg-white border-top">
                            {sub.status === 'REJECTED' && sub.managerRemarks && (
                              <div className="alert alert-danger py-2 mb-3">
                                <strong>Manager Remarks:</strong> {sub.managerRemarks}
                                {sub.reviewedByName && <span className="text-muted ms-2">— {sub.reviewedByName}</span>}
                              </div>
                            )}
                            {sub.status === 'APPROVED' && sub.managerRemarks && (
                              <div className="alert alert-success py-2 mb-3">
                                <strong>Manager Remarks:</strong> {sub.managerRemarks}
                              </div>
                            )}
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

      <DsrSubmissionModal
        show={modalOpen}
        submission={editingSubmission}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
};

export default MyDsrPage;
