import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Form, Modal, Table } from 'react-bootstrap';
import leaveService from '../../../services/leaveService';
import userService from '../../../services/userService';

const currentYear = new Date().getFullYear();

const emptyForm = {
  id: null,
  userId: '',
  leaveTypeId: '',
  balanceYear: currentYear,
  usedDays: 0,
  pendingDays: 0,
};

const LeaveBalanceTab = () => {
  const [balances, setBalances] = useState([]);
  const [users, setUsers] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const selectedLeaveType = useMemo(
    () => leaveTypes.find(t => String(t.id) === String(form.leaveTypeId)),
    [leaveTypes, form.leaveTypeId],
  );

  const displayOpening =
    selectedLeaveType != null ? Number(selectedLeaveType.annualAllowanceDays ?? 0) : null;

  const computedAvailable = useMemo(() => {
    if (displayOpening === null) return null;
    const used = Number(form.usedDays || 0);
    const pending = Number(form.pendingDays || 0);
    return displayOpening - used - pending;
  }, [displayOpening, form.usedDays, form.pendingDays]);

  const loadAll = async () => {
    try {
      setError('');
      const [balanceData, leaveTypeData, usersData] = await Promise.all([
        leaveService.getBalances({ year: currentYear }),
        leaveService.getLeaveTypes(),
        userService.getAllUsers(),
      ]);
      setBalances(Array.isArray(balanceData) ? balanceData : []);
      setLeaveTypes(Array.isArray(leaveTypeData) ? leaveTypeData : []);
      const userList = Array.isArray(usersData) ? usersData : usersData?.users || [];
      setUsers(userList);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leave balances.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openModal = (row = emptyForm, edit = false) => {
    setError('');
    setIsEdit(edit);
    setForm({
      id: row.id ?? null,
      userId: row.userId ? String(row.userId) : '',
      leaveTypeId: row.leaveTypeId ? String(row.leaveTypeId) : '',
      balanceYear: row.balanceYear || currentYear,
      usedDays: row.usedDays ?? 0,
      pendingDays: row.pendingDays ?? 0,
    });
    setShowModal(true);
  };

  const saveBalance = async () => {
    try {
      setError('');
      if (!form.leaveTypeId) {
        setError('Select a leave type.');
        return;
      }
      if (computedAvailable !== null && computedAvailable < 0) {
        setError(
          'Available days would be negative (used plus pending exceed this leave type allowance). Fix data or the leave type before saving.',
        );
        return;
      }
      const payload = {
        userId: Number(form.userId),
        leaveTypeId: Number(form.leaveTypeId),
        balanceYear: Number(form.balanceYear),
      };
      if (!payload.userId || !payload.leaveTypeId) {
        setError('Employee and leave type are required.');
        return;
      }
      if (isEdit) {
        await leaveService.updateBalance(form.id, payload);
      } else {
        await leaveService.createBalance(payload);
      }
      setShowModal(false);
      await loadAll();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.details;
      setError(msg || 'Failed to save leave balance.');
    }
  };

  const userName = (user) => {
    if (!user) return '';
    return `${user.firstName || ''} ${user.surname || ''}`.trim() || user.emailId || user.email || `User #${user.id}`;
  };

  return (
    <div className="mt-4">
      {error && !showModal && <Alert variant="danger">{error}</Alert>}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Leave Balances</h3>
        <Button variant="primary" onClick={() => openModal()}>
          Add Balance
        </Button>
      </div>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Employee</th>
            <th>Leave Type</th>
            <th>Year</th>
            <th>Opening</th>
            <th>Used</th>
            <th>Pending</th>
            <th>Available</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {balances.map(balance => (
            <tr key={balance.id}>
              <td>{balance.employeeName || `User #${balance.userId}`}</td>
              <td>{balance.leaveTypeName || balance.leaveTypeId}</td>
              <td>{balance.balanceYear}</td>
              <td>{balance.openingDays}</td>
              <td>{balance.usedDays}</td>
              <td>{balance.pendingDays}</td>
              <td>{balance.availableDays}</td>
              <td>
                <Button variant="info" size="sm" onClick={() => openModal(balance, true)}>
                  Edit
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{isEdit ? 'Edit Leave Balance' : 'Add Leave Balance'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form>
            <div className="row">
              <Form.Group className="mb-3 col-md-6">
                <Form.Label htmlFor="leave-balance-user">Employee</Form.Label>
                <Form.Select
                  id="leave-balance-user"
                  value={form.userId}
                  onChange={e => setForm({ ...form, userId: e.target.value })}
                  disabled={isEdit}
                >
                  <option value="">Select employee...</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {userName(user)}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3 col-md-6">
                <Form.Label htmlFor="leave-balance-type">Leave Type</Form.Label>
                <Form.Select
                  id="leave-balance-type"
                  value={form.leaveTypeId}
                  onChange={e => setForm({ ...form, leaveTypeId: e.target.value })}
                  disabled={isEdit}
                >
                  <option value="">Select leave type...</option>
                  {leaveTypes.map(type => (
                    <option key={type.id} value={type.id}>
                      {type.leaveTypeName}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>
            <div className="row">
              <Form.Group className="mb-3 col-md-3">
                <Form.Label htmlFor="leave-balance-year">Year</Form.Label>
                <Form.Control
                  id="leave-balance-year"
                  type="number"
                  value={form.balanceYear}
                  onChange={e => setForm({ ...form, balanceYear: e.target.value })}
                  disabled={isEdit}
                  readOnly={isEdit}
                  className={isEdit ? 'bg-light' : undefined}
                />
              </Form.Group>
              <Form.Group className="mb-3 col-md-3">
                <Form.Label htmlFor="leave-balance-opening">Opening</Form.Label>
                <Form.Control
                  id="leave-balance-opening"
                  type="text"
                  readOnly
                  className="bg-light"
                  value={displayOpening === null ? '' : String(displayOpening)}
                  title="Annual allowance from the selected leave type"
                />
              </Form.Group>
              <Form.Group className="mb-3 col-md-3">
                <Form.Label htmlFor="leave-balance-used">Used</Form.Label>
                <Form.Control
                  id="leave-balance-used"
                  type="text"
                  readOnly
                  className="bg-light"
                  value={String(form.usedDays ?? 0)}
                  title="Updated automatically from approved leave"
                />
              </Form.Group>
              <Form.Group className="mb-3 col-md-3">
                <Form.Label htmlFor="leave-balance-pending">Pending</Form.Label>
                <Form.Control
                  id="leave-balance-pending"
                  type="text"
                  readOnly
                  className="bg-light"
                  value={String(form.pendingDays ?? 0)}
                  title="Updated automatically from leave requests awaiting approval"
                />
              </Form.Group>
            </div>
            <Alert variant="secondary" className="mb-2">
              HR only picks the employee, leave type, and year. Opening comes from the leave type&apos;s annual
              allowance. Used and pending are maintained by the system when employees submit and resolve leave
              requests.
            </Alert>
            {computedAvailable !== null && (
              <Alert variant={computedAvailable < 0 ? 'danger' : 'info'}>
                Available days will be <strong>{computedAvailable}</strong>.
              </Alert>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveBalance} disabled={!form.leaveTypeId}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default LeaveBalanceTab;
