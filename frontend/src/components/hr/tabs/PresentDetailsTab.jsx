import React from 'react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import presentDetailService from '../../../services/presentDetailService';
import departmentService from '../../../services/departmentService';
import designationService from '../../../services/designationService';
import projectService from '../../../services/projectService';
import { parseApiError } from '../../../services/hrErrorService';

const PresentDetailsTab = ({ employee }) => {
  const { register, handleSubmit, reset } = useForm();
  const [recordId, setRecordId] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadMasters = async () => {
      const [dep, des, proj] = await Promise.all([departmentService.getAll(), designationService.getAll(), projectService.getAll()]);
      setDepartments(Array.isArray(dep) ? dep : []);
      setDesignations(Array.isArray(des) ? des : []);
      setProjects(Array.isArray(proj) ? proj : []);
    };
    loadMasters();
  }, []);

  useEffect(() => {
    if (!employee) return;
    const load = async () => {
      setMessage('');
      try {
        const data = await presentDetailService.getByUserId(employee.id);
        setRecordId(data?.id || null);
        reset(data || {});
      } catch {
        setRecordId(null);
        reset({});
      }
    };
    load();
  }, [employee, reset]);

  const onSubmit = async (formData) => {
    if (!employee) return;
    try {
      const payload = {
        ...formData,
        department: null,
        designation: null,
        project: null,
        reportingManager: null,
      };
      const params = {
        userId: employee.id,
        departmentId: formData.departmentId || null,
        designationId: formData.designationId || null,
        projectId: formData.projectId || null,
        reportingManagerId: formData.reportingManagerId || null,
        payload,
      };
      const saved = recordId
        ? await presentDetailService.update({ ...params, id: recordId })
        : await presentDetailService.create(params);
      setRecordId(saved?.id || recordId);
      setMessage('Present details saved.');
    } catch (err) {
      setMessage(parseApiError(err, 'Unable to save present details.'));
    }
  };

  if (!employee) return null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card card-body shadow-sm">
      <h6 className="mb-3">Present Details</h6>
      {message && <div className="alert alert-info py-2">{message}</div>}
      <div className="row g-2">
        <div className="col-md-6"><input className="form-control" placeholder="Employee Code" {...register('employeeCode')} /></div>
        <div className="col-md-6"><input className="form-control" type="date" {...register('joiningDate')} /></div>
        <div className="col-md-4">
          <select className="form-select" {...register('departmentId')}>
            <option value="">Department</option>
            {departments.map((item) => <option key={item.id} value={item.id}>{item.departmentName}</option>)}
          </select>
        </div>
        <div className="col-md-4">
          <select className="form-select" {...register('designationId')}>
            <option value="">Designation</option>
            {designations.map((item) => <option key={item.id} value={item.id}>{item.designationName}</option>)}
          </select>
        </div>
        <div className="col-md-4">
          <select className="form-select" {...register('projectId')}>
            <option value="">Project</option>
            {projects.map((item) => <option key={item.id} value={item.id}>{item.projectName}</option>)}
          </select>
        </div>
        <div className="col-md-6"><input className="form-control" placeholder="Work Location" {...register('workLocation')} /></div>
        <div className="col-md-6"><input className="form-control" placeholder="Employment Type" {...register('employmentType')} /></div>
        <div className="col-md-6"><input className="form-control" placeholder="Reporting Manager ID" {...register('reportingManagerId')} /></div>
        <div className="col-md-6"><input className="form-control" placeholder="Official Email" {...register('officialEmail')} /></div>
        <div className="col-md-6"><input className="form-control" placeholder="Official Phone" {...register('officialPhone')} /></div>
        <div className="col-md-6"><input className="form-control" placeholder="Status" {...register('status')} /></div>
      </div>
      <div className="mt-3">
        <button type="submit" className="btn btn-primary">Save Present Details</button>
      </div>
    </form>
  );
};

export default PresentDetailsTab;
