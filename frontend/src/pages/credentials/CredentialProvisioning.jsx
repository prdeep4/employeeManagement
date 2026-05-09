import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import credentialService from '../../services/credentialService';
import userService from '../../services/userService';
import CrudModal from '../../components/common/CrudModal';
import Loader from '../../components/loader/Loader';

const CredentialProvisioning = () => {
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [actionType, setActionType] = useState('Generate'); // Generate or Regenerate
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      try {
        const data = await userService.getAllUsers();
        setUsers(Array.isArray(data) ? data : []);
      } catch {
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  const openModal = (user, type) => {
    setSelectedUser(user);
    setActionType(type);
    reset({
      userId: user.id,
      password: '',
      selectedUserEmail: user.emailId,
      selectedUserRole: user.role,
    });
    setError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
    setError('');
  };

  const onSave = handleSubmit(async (data) => {
    setSubmitting(true);
    setError('');
    try {
      await credentialService.createCredentials({
        userId: Number(data.userId),
        password: data.password,
      });
      setMessage(`Credentials ${actionType.toLowerCase()}d successfully for ${selectedUser.firstName}.`);
      setShowModal(false);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${actionType.toLowerCase()} credentials.`);
    } finally {
      setSubmitting(false);
    }
  });

  if (loading) return <Loader />;

  return (
    <div className="users-page">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="mb-0">Credential Provisioning</h1>
          <p className="text-muted mb-0">Generate or regenerate secure login access for employees.</p>
        </div>
      </div>

      {message && (
        <div className="alert alert-success alert-dismissible fade show">
          {message}
          <button type="button" className="btn-close" onClick={() => setMessage('')} />
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">Employee ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? (
                  users.map((u) => (
                    <tr key={u.id}>
                      <td className="ps-4 text-muted">#{u.id}</td>
                      <td className="fw-medium">{u.firstName} {u.surname}</td>
                      <td>{u.emailId}</td>
                      <td><span className="badge bg-secondary">{u.userType?.typeName || u.role}</span></td>
                      <td className="text-end pe-4">
                        <button 
                          className="btn btn-sm btn-outline-success me-2"
                          onClick={() => openModal(u, 'Generate')}
                        >
                          Generate
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-warning"
                          onClick={() => openModal(u, 'Regenerate')}
                        >
                          Regenerate
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      No users found. Please create a user first.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      <CrudModal
        show={showModal}
        title={`${actionType} Credentials`}
        onClose={closeModal}
        onSubmit={onSave}
        submitting={submitting}
      >
        {error && <div className="alert alert-danger py-2">{error}</div>}

        {selectedUser && (
          <div className="alert alert-info py-2 mb-3">
            Setting password for <strong>{selectedUser.firstName} {selectedUser.surname}</strong>
          </div>
        )}

        <input type="hidden" {...register('userId')} />

        <div className="mb-3">
          <label className="form-label">Email (from user record)</label>
          <input
            className="form-control bg-light"
            {...register('selectedUserEmail')}
            disabled
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Role (from user record)</label>
          <input
            className="form-control bg-light"
            {...register('selectedUserRole')}
            disabled
          />
        </div>

        <div className="mb-3">
          <label htmlFor="password" className="form-label">
            New Password <span className="text-danger">*</span>
          </label>
          <input
            id="password"
            type="password"
            className={`form-control${errors.password ? ' is-invalid' : ''}`}
            placeholder="Minimum 8 characters"
            {...register('password', {
              required: 'Password is required.',
              minLength: { value: 8, message: 'Password must be at least 8 characters.' },
            })}
          />
          {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
        </div>
      </CrudModal>
    </div>
  );
};

export default CredentialProvisioning;
