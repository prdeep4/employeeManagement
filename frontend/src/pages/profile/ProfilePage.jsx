import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import profileService from '../../services/profileService';
import configurationService from '../../services/configurationService';
import userService from '../../services/userService';
import holidayService from '../../services/holidayService';
import { AuthContext } from '../../context/AuthContext';
import { PermissionContext } from '../../context/PermissionContext';
import { hasRelativePermission } from '../../utils/permission';
import Loader from '../../components/loader/Loader';

const ProfilePage = () => {
  const { userId: routeUserId } = useParams();
  const { user } = useContext(AuthContext);
  const { permissions } = useContext(PermissionContext);
  const navigate = useNavigate();

  const isHR = hasRelativePermission(permissions, 'MENU_USERS');
  
  // Use route param if HR is viewing, otherwise use logged-in user's ID
  const effectiveUserId = routeUserId || user?.userId;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('personal');
  const [message, setMessage] = useState('');
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [managers, setManagers] = useState([]);
  const [shiftsList, setShiftsList] = useState([]);

  // Form setups
  const personalForm = useForm();
  const presentForm = useForm({
    defaultValues: {
      departmentId: '',
      designationId: '',
      reportingManagerId: '',
      shiftId: '',
      status: ''
    }
  });
  
  const educationForm = useForm({
    defaultValues: { education: [] }
  });
  const { fields: eduFields, append: eduAppend, remove: eduRemove } = useFieldArray({
    control: educationForm.control,
    name: 'education'
  });

  const experienceForm = useForm({
    defaultValues: { experience: [] }
  });
  const { fields: expFields, append: expAppend, remove: expRemove } = useFieldArray({
    control: experienceForm.control,
    name: 'experience'
  });

  useEffect(() => {
    if (!effectiveUserId) {
      navigate('/dashboard');
      return;
    }

    const loadProfile = async () => {
      setLoading(true);
      try {
        const data = await profileService.getProfile(effectiveUserId);
        setProfile(data);
        
        // Populate personal form
        if (data.personalDetail) {
          const pd = data.personalDetail;
          if (pd.dateOfBirth) pd.dateOfBirth = pd.dateOfBirth.split('T')[0]; // Format date for input
          personalForm.reset(pd);
        }
        
        // Populate present form
        if (data.presentDetail) {
          const pr = { ...data.presentDetail };
          if (pr.joiningDate) pr.joiningDate = pr.joiningDate.split('T')[0];
          if (pr.appraisalDate) pr.appraisalDate = pr.appraisalDate.split('T')[0];
          if (pr.nextAppraisalDate) pr.nextAppraisalDate = pr.nextAppraisalDate.split('T')[0];
          
          pr.departmentId = pr.departmentId || '';
          pr.designationId = pr.designationId || '';
          pr.reportingManagerId = pr.reportingManagerId || '';
          pr.shiftId = pr.shiftId != null && pr.shiftId !== '' ? String(pr.shiftId) : '';

          presentForm.reset(pr);
        } else {
          presentForm.reset({
            departmentId: '',
            designationId: '',
            reportingManagerId: '',
            shiftId: '',
            status: ''
          });
        }

        // Populate education
        if (data.educationDetails && data.educationDetails.length > 0) {
          educationForm.reset({ education: data.educationDetails });
        }

        // Populate experience
        if (data.experiences && data.experiences.length > 0) {
          // format dates
          const exps = data.experiences.map(e => ({
            ...e,
            startDate: e.startDate ? e.startDate.split('T')[0] : '',
            endDate: e.endDate ? e.endDate.split('T')[0] : ''
          }));
          experienceForm.reset({ experience: exps });
        }

      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setLoading(false);
      }
    };

    const loadOptions = async () => {
      try {
        const [depts, desigs, usersData, shiftsData] = await Promise.all([
          configurationService.getDepartments(),
          configurationService.getDesignations(),
          userService.getAllUsers(),
          holidayService.getShiftsForProfile().catch(() => []),
        ]);
        setDepartments(depts || []);
        setDesignations(desigs || []);
        setShiftsList(Array.isArray(shiftsData) ? shiftsData : []);
        
        let allUsers = Array.isArray(usersData) ? usersData : usersData.users || [];
        setManagers(allUsers.filter(u => Number(u.id) !== Number(effectiveUserId)));
      } catch (err) {
        console.error('Failed to load options', err);
      }
    };

    loadOptions();
    loadProfile();
  }, [effectiveUserId, navigate]);

  const showSuccess = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const onSubmitPersonal = async (data) => {
    setSaving(true);
    try {
      await profileService.updatePersonalDetail(effectiveUserId, data);
      showSuccess('Personal details saved!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const onSubmitPresent = async (data) => {
    setSaving(true);
    try {
      // Ensure numeric IDs where necessary, default to null if empty
      const payload = {
        ...data,
        departmentId: data.departmentId ? Number(data.departmentId) : null,
        designationId: data.designationId ? Number(data.designationId) : null,
        projectId: data.projectId ? Number(data.projectId) : null,
        reportingManagerId: data.reportingManagerId ? Number(data.reportingManagerId) : null,
        shiftId: data.shiftId ? Number(data.shiftId) : null,
      };
      await profileService.updatePresentDetail(effectiveUserId, payload);
      showSuccess('Present details saved!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const onSubmitEducation = async (data) => {
    setSaving(true);
    try {
      const payload = data.education.map(e => ({
        ...e,
        passingYear: e.passingYear ? Number(e.passingYear) : null
      }));
      await profileService.updateEducationDetails(effectiveUserId, payload);
      showSuccess('Education details saved!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const onSubmitExperience = async (data) => {
    setSaving(true);
    try {
      await profileService.updateExperienceDetails(effectiveUserId, data.experience);
      showSuccess('Experience details saved!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="profile-page">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>{routeUserId ? `Employee Profile (ID: ${routeUserId})` : 'My Profile'}</h2>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'personal' ? 'active' : ''}`} onClick={() => setActiveTab('personal')}>
            Personal Details
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'present' ? 'active' : ''}`} onClick={() => setActiveTab('present')}>
            Present Details
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'education' ? 'active' : ''}`} onClick={() => setActiveTab('education')}>
            Education
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'experience' ? 'active' : ''}`} onClick={() => setActiveTab('experience')}>
            Experience
          </button>
        </li>
      </ul>

      <div className="card shadow-sm">
        <div className="card-body">
          {/* PERSONAL DETAILS TAB */}
          {activeTab === 'personal' && (
            <form onSubmit={personalForm.handleSubmit(onSubmitPersonal)}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Phone Number</label>
                  <input className="form-control" {...personalForm.register('phoneNumber')} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Alternate Phone</label>
                  <input className="form-control" {...personalForm.register('alternatePhone')} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Date of Birth</label>
                  <input type="date" className="form-control" {...personalForm.register('dateOfBirth')} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Gender</label>
                  <select className="form-select" {...personalForm.register('gender')}>
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Blood Group</label>
                  <input className="form-control" {...personalForm.register('bloodGroup')} />
                </div>
                <div className="col-md-12">
                  <label className="form-label">Address</label>
                  <input className="form-control" {...personalForm.register('address')} />
                </div>
                <div className="col-md-3">
                  <label className="form-label">City</label>
                  <input className="form-control" {...personalForm.register('city')} />
                </div>
                <div className="col-md-3">
                  <label className="form-label">State</label>
                  <input className="form-control" {...personalForm.register('state')} />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Country</label>
                  <input className="form-control" {...personalForm.register('country')} />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Pincode</label>
                  <input className="form-control" {...personalForm.register('pincode')} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Emergency Contact Name</label>
                  <input className="form-control" {...personalForm.register('emergencyContactName')} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Emergency Contact Number</label>
                  <input className="form-control" {...personalForm.register('emergencyContactNumber')} />
                </div>
              </div>
              <div className="mt-4 text-end">
                <button type="submit" className="btn btn-primary" disabled={saving}>Save Personal Details</button>
              </div>
            </form>
          )}

          {/* PRESENT DETAILS TAB */}
          {activeTab === 'present' && (
            <form onSubmit={presentForm.handleSubmit(onSubmitPresent)}>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Employee Code</label>
                  <input className="form-control" {...presentForm.register('employeeCode')} disabled={!isHR} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Joining Date</label>
                  <input type="date" className="form-control" {...presentForm.register('joiningDate')} disabled={!isHR} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Status</label>
                  <select className="form-select" {...presentForm.register('status')} disabled={!isHR}>
                    <option value="">Select...</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Official Email</label>
                  <input className="form-control" {...presentForm.register('officialEmail')} disabled={!isHR} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Official Phone</label>
                  <input className="form-control" {...presentForm.register('officialPhone')} disabled={!isHR} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Work Location</label>
                  <input className="form-control" {...presentForm.register('workLocation')} disabled={!isHR} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Employment Type</label>
                  <input className="form-control" {...presentForm.register('employmentType')} placeholder="e.g. Full Time, Contract" disabled={!isHR} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Appraisal Date</label>
                  <input type="date" className="form-control" {...presentForm.register('appraisalDate')} disabled={!isHR} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Next Appraisal Date</label>
                  <input type="date" className="form-control" {...presentForm.register('nextAppraisalDate')} disabled={!isHR} />
                </div>
                <div className="col-md-4 mt-4">
                  <label className="form-label">Department</label>
                  <select className="form-select" {...presentForm.register('departmentId')} disabled={!isHR}>
                    <option value="">Select Department...</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.departmentName}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 mt-4">
                  <label className="form-label">Designation</label>
                  <select className="form-select" {...presentForm.register('designationId')} disabled={!isHR}>
                    <option value="">Select Designation...</option>
                    {designations.map(d => (
                      <option key={d.id} value={d.id}>{d.designationName}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 mt-4">
                  <label className="form-label">Reporting Manager</label>
                  <select className="form-select" {...presentForm.register('reportingManagerId')} disabled={!isHR}>
                    <option value="">Select Manager...</option>
                    {managers.map(u => (
                      <option key={u.id} value={u.id}>{u.firstName} {u.surname}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 mt-4">
                  <label className="form-label" htmlFor="present-shift">Shift</label>
                  {isHR ? (
                    <select id="present-shift" className="form-select" {...presentForm.register('shiftId')}>
                      <option value="">No shift</option>
                      {shiftsList.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.shiftName}
                          {s.holidayCalendarName ? ` (${s.holidayCalendarName})` : ''}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="present-shift"
                      className="form-control"
                      disabled
                      readOnly
                      value={
                        profile?.presentDetail?.shift?.shiftName
                          ? `${profile.presentDetail.shift.shiftName}${
                              profile.presentDetail.shift.holidayCalendar?.calendarName
                                ? ` (${profile.presentDetail.shift.holidayCalendar.calendarName})`
                                : ''
                            }`
                          : 'Not assigned'
                      }
                    />
                  )}
                </div>
              </div>
              {isHR && (
                <div className="mt-4 text-end">
                  <button type="submit" className="btn btn-primary" disabled={saving}>Save Present Details</button>
                </div>
              )}
            </form>
          )}

          {/* EDUCATION DETAILS TAB */}
          {activeTab === 'education' && (
            <form onSubmit={educationForm.handleSubmit(onSubmitEducation)}>
              {eduFields.map((item, index) => (
                <div key={item.id} className="border p-3 mb-3 rounded position-relative">
                  <button type="button" className="btn btn-sm btn-outline-danger position-absolute top-0 end-0 m-2" onClick={() => eduRemove(index)}>X</button>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Qualification</label>
                      <input className="form-control" {...educationForm.register(`education.${index}.qualification`)} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Institute Name</label>
                      <input className="form-control" {...educationForm.register(`education.${index}.instituteName`)} />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Board / University</label>
                      <input className="form-control" {...educationForm.register(`education.${index}.boardUniversity`)} />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Passing Year</label>
                      <input type="number" className="form-control" {...educationForm.register(`education.${index}.passingYear`)} />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Percentage / CGPA</label>
                      <input className="form-control" {...educationForm.register(`education.${index}.percentageOrCgpa`)} />
                    </div>
                  </div>
                </div>
              ))}
              <div className="d-flex justify-content-between mt-3">
                <button type="button" className="btn btn-outline-secondary" onClick={() => eduAppend({})}>+ Add Education</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>Save Education Details</button>
              </div>
            </form>
          )}

          {/* EXPERIENCE DETAILS TAB */}
          {activeTab === 'experience' && (
            <form onSubmit={experienceForm.handleSubmit(onSubmitExperience)}>
              {expFields.map((item, index) => (
                <div key={item.id} className="border p-3 mb-3 rounded position-relative">
                  <button type="button" className="btn btn-sm btn-outline-danger position-absolute top-0 end-0 m-2" onClick={() => expRemove(index)}>X</button>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Company Name</label>
                      <input className="form-control" {...experienceForm.register(`experience.${index}.companyName`)} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Designation</label>
                      <input className="form-control" {...experienceForm.register(`experience.${index}.designation`)} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Start Date</label>
                      <input type="date" className="form-control" {...experienceForm.register(`experience.${index}.startDate`)} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">End Date</label>
                      <input type="date" className="form-control" {...experienceForm.register(`experience.${index}.endDate`)} />
                    </div>
                    <div className="col-md-12">
                      <label className="form-label">Responsibilities</label>
                      <textarea className="form-control" rows="2" {...experienceForm.register(`experience.${index}.responsibilities`)}></textarea>
                    </div>
                  </div>
                </div>
              ))}
              <div className="d-flex justify-content-between mt-3">
                <button type="button" className="btn btn-outline-secondary" onClick={() => expAppend({})}>+ Add Experience</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>Save Experience Details</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
