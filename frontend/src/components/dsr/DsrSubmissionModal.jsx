import React, { useState, useEffect } from 'react';
import DsrTaskRow from './DsrTaskRow';
import dsrService from '../../../services/dsrService';

const emptyTask = () => ({ projectId: '', taskTitle: '', taskDescription: '', hoursWorked: '' });

const DsrSubmissionModal = ({ show, submission, onClose, onSaved }) => {
  const [projects, setProjects] = useState([]);
  const [dsrDate, setDsrDate] = useState('');
  const [tasks, setTasks] = useState([emptyTask()]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dsrService.getProjects().then(setProjects).catch(() => setError('Failed to load projects. Please close and try again.'));
  }, []);

  useEffect(() => {
    if (!show) return;
    setError('');
    if (submission) {
      setDsrDate(submission.dsrDate ? submission.dsrDate.substring(0, 10) : '');
      setTasks(
        submission.tasks && submission.tasks.length > 0
          ? submission.tasks.map(t => ({
              projectId: t.projectId,
              taskTitle: t.taskTitle,
              taskDescription: t.taskDescription || '',
              hoursWorked: t.hoursWorked,
            }))
          : [emptyTask()]
      );
    } else {
      setDsrDate('');
      setTasks([emptyTask()]);
    }
  }, [show, submission]);

  const handleTaskChange = (index, updated) => {
    setTasks(prev => prev.map((t, i) => (i === index ? updated : t)));
  };

  const handleTaskRemove = (index) => {
    setTasks(prev => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    if (!dsrDate) return 'Please select a date.';
    if (tasks.length === 0) return 'Please add at least one task.';
    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      if (!t.projectId) return `Task ${i + 1}: Please select a project.`;
      if (!t.taskTitle?.trim()) return `Task ${i + 1}: Task title is required.`;
      if (!t.hoursWorked || Number(t.hoursWorked) < 0.5) return `Task ${i + 1}: Hours must be at least 0.5.`;
    }
    return null;
  };

  const buildPayload = () => ({
    dsrDate,
    tasks: tasks.map(t => ({
      projectId: Number(t.projectId),
      taskTitle: t.taskTitle,
      taskDescription: t.taskDescription || null,
      hoursWorked: Number(t.hoursWorked),
    })),
  });

  const handleSaveDraft = async () => {
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    setSaving(true);
    setError('');
    try {
      let saved;
      if (submission) {
        saved = await dsrService.updateSubmission(submission.id, buildPayload());
      } else {
        saved = await dsrService.createSubmission(buildPayload());
      }
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save DSR.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForApproval = async () => {
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    setSaving(true);
    setError('');
    try {
      let saved;
      if (submission) {
        await dsrService.updateSubmission(submission.id, buildPayload());
        saved = await dsrService.submitForApproval(submission.id);
      } else {
        const created = await dsrService.createSubmission(buildPayload());
        saved = await dsrService.submitForApproval(created.id);
      }
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to submit DSR.');
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              {submission ? 'Edit DSR Submission' : 'New DSR Submission'}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {error && <div className="alert alert-danger py-2">{error}</div>}

            <div className="mb-3">
              <label htmlFor="dsr-date-input" className="form-label fw-semibold">
                Date <span className="text-danger">*</span>
              </label>
              <input
                id="dsr-date-input"
                type="date"
                className="form-control"
                value={dsrDate}
                onChange={e => setDsrDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="mb-2 d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Tasks</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={() => setTasks(prev => [...prev, emptyTask()])}
              >
                + Add Task
              </button>
            </div>

            {tasks.map((task, i) => (
              <DsrTaskRow
                key={i}
                index={i}
                task={task}
                projects={projects}
                onChange={handleTaskChange}
                onRemove={handleTaskRemove}
                readOnly={false}
              />
            ))}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="button" className="btn btn-outline-primary" onClick={handleSaveDraft} disabled={saving}>
              {saving ? 'Saving...' : 'Save as Draft'}
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSubmitForApproval} disabled={saving}>
              {saving ? 'Submitting...' : 'Submit for Approval'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DsrSubmissionModal;
