import React from 'react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import educationService from '../../../services/educationService';
import { parseApiError } from '../../../services/hrErrorService';

const EducationTab = ({ employee }) => {
  const { register, handleSubmit, reset } = useForm();
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');

  const load = async () => {
    if (!employee) return;
    const data = await educationService.getByUserId(employee.id);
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
        await educationService.update({ id: editing.id, userId: employee.id, payload: { ...payload, user: null } });
      } else {
        await educationService.create({ userId: employee.id, payload: { ...payload, user: null } });
      }
      setMessage('Education entry saved.');
      setEditing(null);
      reset({});
      await load();
    } catch (err) {
      setMessage(parseApiError(err, 'Unable to save education details.'));
    }
  };

  const onEdit = (item) => {
    setEditing(item);
    reset(item);
  };

  const onDelete = async (id) => {
    await educationService.remove(id);
    await load();
  };

  if (!employee) return null;

  return (
    <div className="card card-body shadow-sm">
      <h6>Education</h6>
      {message && <div className="alert alert-info py-2">{message}</div>}
      <form className="row g-2 mb-3" onSubmit={handleSubmit(onSubmit)}>
        <div className="col-md-4"><input className="form-control" placeholder="Qualification" {...register('qualification')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Institute Name" {...register('instituteName')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Board/University" {...register('boardUniversity')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Passing Year" {...register('passingYear')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Percentage/CGPA" {...register('percentageOrCgpa')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Specialization" {...register('specialization')} /></div>
        <div className="col-12">
          <button type="submit" className="btn btn-primary me-2">{editing ? 'Update' : 'Add Education'}</button>
          {editing && <button type="button" className="btn btn-secondary" onClick={() => { setEditing(null); reset({}); }}>Cancel</button>}
        </div>
      </form>
      <div className="table-responsive">
        <table className="table table-sm">
          <thead><tr><th>Qualification</th><th>Institute</th><th>Year</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.qualification}</td>
                <td>{item.instituteName}</td>
                <td>{item.passingYear}</td>
                <td>
                  <button type="button" className="btn btn-sm btn-outline-primary me-2" onClick={() => onEdit(item)}>Edit</button>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onDelete(item.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EducationTab;
