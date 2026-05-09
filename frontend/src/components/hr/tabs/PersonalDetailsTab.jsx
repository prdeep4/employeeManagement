import React from 'react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import personalDetailService from '../../../services/personalDetailService';
import { parseApiError } from '../../../services/hrErrorService';

const PersonalDetailsTab = ({ employee }) => {
  const { register, handleSubmit, reset } = useForm();
  const [recordId, setRecordId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!employee) return;
    const load = async () => {
      setMessage('');
      try {
        const data = await personalDetailService.getByUserId(employee.id);
        setRecordId(data?.id || null);
        reset(data || {});
      } catch {
        setRecordId(null);
        reset({});
      }
    };
    load();
  }, [employee, reset]);

  const onSubmit = async (payload) => {
    if (!employee) return;
    try {
      const saved = recordId
        ? await personalDetailService.update({ id: recordId, userId: employee.id, payload: { ...payload, user: null } })
        : await personalDetailService.create({ userId: employee.id, payload: { ...payload, user: null } });
      setRecordId(saved?.id || recordId);
      setMessage('Personal details saved.');
    } catch (err) {
      setMessage(parseApiError(err, 'Unable to save personal details.'));
    }
  };

  if (!employee) return null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card card-body shadow-sm">
      <h6 className="mb-3">Personal Details</h6>
      {message && <div className="alert alert-info py-2">{message}</div>}
      <div className="row g-2">
        <div className="col-md-4"><input type="date" className="form-control" {...register('dateOfBirth')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Gender" {...register('gender')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Marital Status" {...register('maritalStatus')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Phone Number" {...register('phoneNumber')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Alternate Phone" {...register('alternatePhone')} /></div>
        <div className="col-md-4"><input className="form-control" placeholder="Blood Group" {...register('bloodGroup')} /></div>
        <div className="col-md-12"><textarea className="form-control" placeholder="Address" {...register('address')} /></div>
        <div className="col-md-3"><input className="form-control" placeholder="City" {...register('city')} /></div>
        <div className="col-md-3"><input className="form-control" placeholder="State" {...register('state')} /></div>
        <div className="col-md-3"><input className="form-control" placeholder="Country" {...register('country')} /></div>
        <div className="col-md-3"><input className="form-control" placeholder="Pincode" {...register('pincode')} /></div>
        <div className="col-md-6"><input className="form-control" placeholder="Emergency Contact Name" {...register('emergencyContactName')} /></div>
        <div className="col-md-6"><input className="form-control" placeholder="Emergency Contact Number" {...register('emergencyContactNumber')} /></div>
      </div>
      <div className="mt-3">
        <button type="submit" className="btn btn-primary">Save Personal Details</button>
      </div>
    </form>
  );
};

export default PersonalDetailsTab;
