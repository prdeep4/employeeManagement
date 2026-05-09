import React, { useState, useEffect } from 'react';
import userService from '../../services/userService';
import Pagination from '../../components/pagination/Pagination';
import Loader from '../../components/loader/Loader';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import './Users.css';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const navigate = useNavigate();

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getAllUsers({ page: currentPage, search: searchTerm });
      const list = Array.isArray(data) ? data : (data.data || []);
      setUsers(list);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, searchTerm]);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const data = await userService.getRoles();
        setRoles(data || []);
      } catch (error) {
        console.error('Error fetching roles:', error);
      }
    };
    fetchRoles();
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleCreate = () => {
    setEditingUser(null);
    reset();
    setShowForm(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setValue('firstName', user.firstName);
    setValue('surname', user.surname);
    setValue('userTypeId', user.userTypeId);
    setValue('emailId', user.emailId);
    setValue('emailId', user.emailId);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await userService.deleteUser(id);
        fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const onSubmitForm = async (data) => {
    try {
      const selectedRole = roles.find(r => String(r.id) === String(data.userTypeId));
      const payload = {
        ...data,
        userTypeId: Number(data.userTypeId),
        role: selectedRole ? selectedRole.typeName : ''
      };

      if (editingUser) {
        await userService.updateUser(editingUser.id, payload);
      } else {
        await userService.createUser(payload);
      }
      setShowForm(false);
      reset();
      fetchUsers();
    } catch (error) {
      console.error('Error saving user:', error);
    }
  };

  return (
    <div className="users-page">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Users Management</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          Add New User
        </button>
      </div>

      <div className="row mb-4">
        <div className="col-md-4">
          <input
            type="text"
            className="form-control"
            placeholder="Search users..."
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
      </div>

      {showForm && (
        <div className="card mb-4 shadow-sm">
          <div className="card-body">
            <h5 className="card-title">{editingUser ? 'Edit User' : 'Create User'}</h5>
            <form onSubmit={handleSubmit(onSubmitForm)}>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">First Name</label>
                  <input
                    type="text"
                    className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                    {...register('firstName', { required: 'First name is required' })}
                  />
                  {errors.firstName && <div className="invalid-feedback">{errors.firstName.message}</div>}
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Surname</label>
                  <input
                    type="text"
                    className={`form-control ${errors.surname ? 'is-invalid' : ''}`}
                    {...register('surname', { required: 'Surname is required' })}
                  />
                  {errors.surname && <div className="invalid-feedback">{errors.surname.message}</div>}
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Role</label>
                  <select
                    className={`form-select ${errors.userTypeId ? 'is-invalid' : ''}`}
                    {...register('userTypeId', { required: 'Role is required' })}
                  >
                    <option value="">-- Select Role --</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>{r.typeName}</option>
                    ))}
                  </select>
                  {errors.userTypeId && <div className="invalid-feedback">{errors.userTypeId.message}</div>}
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className={`form-control ${errors.emailId ? 'is-invalid' : ''}`}
                    {...register('emailId', { required: 'Email is required' })}
                  />
                  {errors.emailId && <div className="invalid-feedback">{errors.emailId.message}</div>}
                </div>
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-success">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <Loader />
      ) : (
        <div className="table-responsive bg-white shadow-sm rounded">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.firstName} {user.surname}</td>
                    <td>{user.emailId}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-info me-2" onClick={() => navigate(`/profile/${user.id}`)}>
                        View Profile
                      </button>
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(user)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(user.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-4">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {!loading && totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      )}
    </div>
  );
};

export default Users;
