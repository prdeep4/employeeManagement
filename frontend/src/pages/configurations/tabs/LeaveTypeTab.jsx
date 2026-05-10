import React, { useEffect, useState } from 'react';
import { Alert, Button, Form, Modal, Table } from 'react-bootstrap';
import leaveService from '../../../services/leaveService';

const emptyForm = {
  id: null,
  leaveTypeName: '',
  annualAllowanceDays: 0,
  isPaid: true,
  isActive: true,
  description: '',
};

const LeaveTypeTab = () => {
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const loadLeaveTypes = async () => {
    try {
      setError('');
      const data = await leaveService.getLeaveTypes({ includeInactive: true });
      setLeaveTypes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leave types.');
    }
  };

  useEffect(() => {
    loadLeaveTypes();
  }, []);

  const openModal = (type = emptyForm, edit = false) => {
    setError('');
    setIsEdit(edit);
    setForm({
      id: type.id ?? null,
      leaveTypeName: type.leaveTypeName || '',
      annualAllowanceDays: type.annualAllowanceDays ?? 0,
      isPaid: type.isPaid ?? true,
      isActive: type.isActive ?? true,
      description: type.description || '',
    });
    setShowModal(true);
  };

  const saveLeaveType = async () => {
    try {
      setError('');
      const payload = {
        leaveTypeName: form.leaveTypeName.trim(),
        annualAllowanceDays: Number(form.annualAllowanceDays || 0),
        isPaid: form.isPaid,
        isActive: form.isActive,
        description: form.description?.trim() || null,
      };
      if (!payload.leaveTypeName) {
        setError('Leave type name is required.');
        return;
      }
      if (isEdit) {
        await leaveService.updateLeaveType(form.id, payload);
      } else {
        await leaveService.createLeaveType(payload);
      }
      setShowModal(false);
      await loadLeaveTypes();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save leave type.');
    }
  };

  const deactivateLeaveType = async (id) => {
    if (!window.confirm('Deactivate this leave type?')) return;
    try {
      setError('');
      await leaveService.deleteLeaveType(id);
      await loadLeaveTypes();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to deactivate leave type.');
    }
  };

  return (
    <div className="mt-4">
      {error && !showModal && <Alert variant="danger">{error}</Alert>}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Leave Types</h3>
        <Button variant="primary" onClick={() => openModal()}>
          Add Leave Type
        </Button>
      </div>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Annual Allowance</th>
            <th>Paid</th>
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leaveTypes.map(type => (
            <tr key={type.id}>
              <td>{type.id}</td>
              <td>{type.leaveTypeName}</td>
              <td>{type.annualAllowanceDays}</td>
              <td>{type.isPaid ? 'Yes' : 'No'}</td>
              <td>{type.isActive ? 'Yes' : 'No'}</td>
              <td>
                <Button variant="info" size="sm" className="me-2" onClick={() => openModal(type, true)}>
                  Edit
                </Button>
                <Button variant="outline-danger" size="sm" onClick={() => deactivateLeaveType(type.id)}>
                  Deactivate
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{isEdit ? 'Edit Leave Type' : 'Add Leave Type'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label htmlFor="leave-type-name">Name</Form.Label>
              <Form.Control
                id="leave-type-name"
                value={form.leaveTypeName}
                onChange={e => setForm({ ...form, leaveTypeName: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label htmlFor="leave-type-allowance">Annual Allowance Days</Form.Label>
              <Form.Control
                id="leave-type-allowance"
                type="number"
                min="0"
                step="0.5"
                value={form.annualAllowanceDays}
                onChange={e => setForm({ ...form, annualAllowanceDays: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label htmlFor="leave-type-description">Description</Form.Label>
              <Form.Control
                id="leave-type-description"
                as="textarea"
                rows={2}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </Form.Group>
            <Form.Check
              className="mb-2"
              type="checkbox"
              label="Paid leave"
              checked={form.isPaid}
              onChange={e => setForm({ ...form, isPaid: e.target.checked })}
            />
            <Form.Check
              type="checkbox"
              label="Active"
              checked={form.isActive}
              onChange={e => setForm({ ...form, isActive: e.target.checked })}
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveLeaveType}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default LeaveTypeTab;
