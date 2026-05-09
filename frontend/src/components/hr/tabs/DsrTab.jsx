import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import dsrService from '../../../services/dsrService';
import { parseApiError } from '../../../services/hrErrorService';

const DsrTab = ({ employee }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');

  const load = async () => {
    if (!employee) return;
    const data = await dsrService.getByUserId(employee.id);
    setItems(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    // Keep local form in sync when switching selected employee.
    reset({});
    if (employee) load();
  }, [employee]);

  const onSubmit = async (payload) => {
    if (!employee) return;
    try {
      if (editing) {
        await dsrService.update({ id: editing.id, userId: employee.id, payload: { ...payload, user: null } });
      } else {
        await dsrService.create({ userId: employee.id, payload: { ...payload, user: null } });
      }
      setMessage('DSR entry saved.');
      setEditing(null);
      reset({});
      await load();
    } catch (err) {
      setMessage(parseApiError(err, 'Unable to save DSR entry.'));
    }
  };

  if (!employee) return null;

  return (
    <div className="card card-body shadow-sm">
      <h6>DSR</h6>
      {message && <div className="alert alert-info py-2">{message}</div>}
      <form className="row g-2 mb-3" onSubmit={handleSubmit(onSubmit)}>
        <div className="col-md-4">
          <input
            type="date"
            className={`form-control${errors.workDate ? ' is-invalid' : ''}`}
            {...register('workDate', { required: 'Work date is required.' })}
          />
          {errors.workDate && <div className="invalid-feedback">{errors.workDate.message}</div>}
        </div>
        <div className="col-md-4">
          <input
            className={`form-control${errors.taskTitle ? ' is-invalid' : ''}`}
            placeholder="Task Title"
            {...register('taskTitle', { required: 'Task title is required.' })}
          />
          {errors.taskTitle && <div className="invalid-feedback">{errors.taskTitle.message}</div>}
        </div>
        <div className="col-md-4"><input className="form-control" placeholder="Hours Worked" type="number" step="0.5" {...register('hoursWorked')} /></div>
        <div className="col-md-4">
          <select className="form-select" {...register('status')}>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <div className="col-md-8"><input className="form-control" placeholder="Remarks" {...register('remarks')} /></div>
        <div className="col-12"><textarea className="form-control" placeholder="Task Description" {...register('taskDescription')} /></div>
        <div className="col-12">
          <button type="submit" className="btn btn-primary me-2">{editing ? 'Update' : 'Add DSR'}</button>
          {editing && <button type="button" className="btn btn-secondary" onClick={() => { setEditing(null); reset({}); }}>Cancel</button>}
        </div>
      </form>
      <div className="table-responsive">
        <table className="table table-sm">
          <thead><tr><th>Date</th><th>Task</th><th>Hours</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.workDate}</td>
                <td>{item.taskTitle}</td>
                <td>{item.hoursWorked}</td>
                <td>
                  <button type="button" className="btn btn-sm btn-outline-primary me-2" onClick={() => { setEditing(item); reset(item); }}>Edit</button>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={async () => { await dsrService.remove(item.id); await load(); }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DsrTab;
