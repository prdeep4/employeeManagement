import React from 'react';

const DsrTaskRow = ({ index, task, projects, onChange, onRemove, readOnly }) => {
  const handle = (field, value) => onChange(index, { ...task, [field]: value });

  return (
    <div className="border rounded p-2 mb-2 bg-light position-relative">
      {!readOnly && (
        <button
          type="button"
          className="btn-close position-absolute top-0 end-0 m-1"
          aria-label="Remove task"
          onClick={() => onRemove(index)}
        />
      )}
      <div className="row g-2">
        <div className="col-md-4">
          <label htmlFor={`task-${index}-project`} className="form-label fw-semibold">Project <span className="text-danger">*</span></label>
          {readOnly ? (
            <div className="form-control-plaintext">{task.projectName || task.projectId}</div>
          ) : (
            <select
              id={`task-${index}-project`}
              className="form-select form-select-sm"
              value={task.projectId || ''}
              onChange={e => handle('projectId', Number(e.target.value))}
              required
            >
              <option value="">-- Select Project --</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.projectName}</option>
              ))}
            </select>
          )}
        </div>
        <div className="col-md-5">
          <label htmlFor={`task-${index}-title`} className="form-label fw-semibold">Task Title <span className="text-danger">*</span></label>
          {readOnly ? (
            <div className="form-control-plaintext">{task.taskTitle}</div>
          ) : (
            <input
              id={`task-${index}-title`}
              type="text"
              className="form-control form-control-sm"
              value={task.taskTitle || ''}
              onChange={e => handle('taskTitle', e.target.value)}
              placeholder="e.g. Implemented login API"
              required
            />
          )}
        </div>
        <div className="col-md-3">
          <label htmlFor={`task-${index}-hours`} className="form-label fw-semibold">Hours <span className="text-danger">*</span></label>
          {readOnly ? (
            <div className="form-control-plaintext">{task.hoursWorked}h</div>
          ) : (
            <input
              id={`task-${index}-hours`}
              type="number"
              className="form-control form-control-sm"
              value={task.hoursWorked || ''}
              onChange={e => {
                const raw = e.target.value;
                handle('hoursWorked', raw === '' ? '' : parseFloat(raw));
              }}
              step="0.5"
              min="0.5"
              max="24"
              required
            />
          )}
        </div>
        <div className="col-12">
          <label htmlFor={`task-${index}-desc`} className="form-label fw-semibold">Description</label>
          {readOnly ? (
            <div className="form-control-plaintext text-muted small">{task.taskDescription || '—'}</div>
          ) : (
            <textarea
              id={`task-${index}-desc`}
              className="form-control form-control-sm"
              rows={2}
              value={task.taskDescription || ''}
              onChange={e => handle('taskDescription', e.target.value)}
              placeholder="Optional: describe what you did"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default DsrTaskRow;
