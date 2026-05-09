import React from 'react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import previousWorkExperienceService from '../../../services/previousWorkExperienceService';
import { parseApiError } from '../../../services/hrErrorService';

const ExperienceTab = ({ employee }) => {
  const { register, handleSubmit, reset } = useForm();
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');

  const load = async () => {
    if (!employee) return;
    const data = await previousWorkExperienceService.getByUserId(employee.id);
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
        await previousWorkExperienceService.update({ id: editing.id, userId: employee.id, payload: { ...payload, user: null } });
      } else {
        await previousWorkExperienceService.create({ userId: employee.id, payload: { ...payload, user: null } });
      }
      setMessage('Experience entry saved.');
      setEditing(null);
      reset({});
      await load();
    } catch (err) {
      setMessage(parseApiError(err, 'Unable to save experience details.'));
    }
  };

  if (!employee) return null;

  return (
    <div className="card card-body shadow-sm">
      <h6>Previous Experience</h6>
      {message && <div className="alert alert-info py-2">{message}</div>}
      <form className="row g-2 mb-3" onSubmit={handleSubmit(onSubmit)}>
        <div className="col-md-4"><input className="form-control" placeholder="Company Name" {...register('companyName')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Designation" {...register('designation')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Total Experience" {...register('totalExperience')} /></div>
        <div className="col-md-6"><input type="date" className="form-control" {...register('startDate')} /></div>
        <div className="col-md-6"><input type="date" className="form-control" {...register('endDate')} /></div>
        <div className="col-12"><textarea className="form-control" placeholder="Responsibilities" {...register('responsibilities')} /></div>
        <div className="col-12">
          <button type="submit" className="btn btn-primary me-2">{editing ? 'Update' : 'Add Experience'}</button>
          {editing && <button type="button" className="btn btn-secondary" onClick={() => { setEditing(null); reset({}); }}>Cancel</button>}
        </div>
      </form>
      <div className="table-responsive">
        <table className="table table-sm">
          <thead><tr><th>Company</th><th>Designation</th><th>Experience</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.companyName}</td>
                <td>{item.designation}</td>
                <td>{item.totalExperience}</td>
                <td>
                  <button type="button" className="btn btn-sm btn-outline-primary me-2" onClick={() => { setEditing(item); reset(item); }}>Edit</button>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={async () => { await previousWorkExperienceService.remove(item.id); await load(); }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExperienceTab;
