import React, { useState, useEffect } from 'react';
import holidayService from '../../../services/holidayService';
import { Button, Table, Modal, Form, Alert } from 'react-bootstrap';

function timeSpanToInput(value) {
  if (value === undefined || value === null || value === '') return '';
  const s = typeof value === 'string' ? value : String(value);
  return s.length >= 5 ? s.slice(0, 5) : s;
}

function inputToTimePayload(value) {
  if (!value || value.trim() === '') return null;
  return `${value}:00`;
}

const ShiftTab = () => {
  const [shifts, setShifts] = useState([]);
  const [calendars, setCalendars] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [error, setError] = useState('');
  const [current, setCurrent] = useState({
    id: null,
    holidayCalendarId: '',
    shiftName: '',
    startTime: '',
    endTime: '',
    description: '',
    isActive: true,
  });

  const fetchAll = async () => {
    try {
      setError('');
      const [shiftData, calData] = await Promise.all([
        holidayService.getShifts(),
        holidayService.getCalendars(),
      ]);
      setShifts(shiftData || []);
      setCalendars(calData || []);
    } catch (e) {
      console.error(e);
      setError(e.response?.data?.message || e.message || 'Failed to load shifts.');
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleShow = (row, edit) => {
    setError('');
    if (edit && row) {
      setCurrent({
        id: row.id,
        holidayCalendarId: row.holidayCalendarId,
        shiftName: row.shiftName || '',
        startTime: timeSpanToInput(row.startTime),
        endTime: timeSpanToInput(row.endTime),
        description: row.description || '',
        isActive: row.isActive,
      });
      setIsEdit(true);
    } else {
      const firstActive = calendars.find((c) => c.isActive);
      setCurrent({
        id: null,
        holidayCalendarId: firstActive ? firstActive.id : '',
        shiftName: '',
        startTime: '',
        endTime: '',
        description: '',
        isActive: true,
      });
      setIsEdit(false);
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      setError('');
      const body = {
        holidayCalendarId: Number(current.holidayCalendarId),
        shiftName: current.shiftName.trim(),
        startTime: inputToTimePayload(current.startTime || ''),
        endTime: inputToTimePayload(current.endTime || ''),
        description: current.description?.trim() || null,
        isActive: current.isActive,
      };
      if (!body.holidayCalendarId) {
        setError('Select a holiday calendar.');
        return;
      }
      if (isEdit) {
        await holidayService.updateShift(current.id, body);
      } else {
        await holidayService.createShift(body);
      }
      setShowModal(false);
      fetchAll();
    } catch (e) {
      console.error(e);
      const msg = e.response?.data?.message || 'Failed to save shift.';
      setError(msg);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this shift? Employees must not be assigned.')) return;
    try {
      setError('');
      await holidayService.deleteShift(id);
      fetchAll();
    } catch (e) {
      console.error(e);
      alert(e.response?.data?.message || 'Cannot delete shift.');
    }
  };

  return (
    <div className="mt-4">
      {error && !showModal && <Alert variant="danger">{error}</Alert>}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Shifts</h3>
        <Button
          variant="primary"
          onClick={() => handleShow(null, false)}
          disabled={calendars.filter((c) => c.isActive).length === 0}
        >
          Add Shift
        </Button>
      </div>
      {calendars.filter((c) => c.isActive).length === 0 && (
        <Alert variant="warning">Create at least one active holiday calendar before defining shifts.</Alert>
      )}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Calendar</th>
            <th>Start</th>
            <th>End</th>
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {(shifts || []).map((s) => (
            <tr key={s.id}>
              <td>{s.id}</td>
              <td>{s.shiftName}</td>
              <td>{s.holidayCalendarName || s.holidayCalendarId}</td>
              <td>{timeSpanToInput(s.startTime) || '—'}</td>
              <td>{timeSpanToInput(s.endTime) || '—'}</td>
              <td>{s.isActive ? 'Yes' : 'No'}</td>
              <td>
                <Button variant="info" size="sm" className="me-2" onClick={() => handleShow(s, true)}>
                  Edit
                </Button>
                <Button variant="outline-danger" size="sm" onClick={() => handleDelete(s.id)}>
                  Deactivate
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{isEdit ? 'Edit Shift' : 'Add Shift'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Holiday calendar</Form.Label>
              <Form.Select
                value={current.holidayCalendarId}
                onChange={(e) => setCurrent({ ...current, holidayCalendarId: e.target.value })}
              >
                <option value="">Select calendar…</option>
                {calendars.map((c) => (
                  <option key={c.id} value={c.id} disabled={!c.isActive && Number(current.holidayCalendarId) !== c.id}>
                    {c.calendarName}
                    {!c.isActive ? ' (inactive)' : ''}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Shift name</Form.Label>
              <Form.Control
                value={current.shiftName}
                onChange={(e) => setCurrent({ ...current, shiftName: e.target.value })}
              />
            </Form.Group>
            <div className="row">
              <Form.Group className="mb-3 col-md-6">
                <Form.Label>Start time</Form.Label>
                <Form.Control
                  type="time"
                  value={current.startTime}
                  onChange={(e) => setCurrent({ ...current, startTime: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3 col-md-6">
                <Form.Label>End time</Form.Label>
                <Form.Control type="time" value={current.endTime} onChange={(e) => setCurrent({ ...current, endTime: e.target.value })} />
              </Form.Group>
            </div>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={current.description}
                onChange={(e) => setCurrent({ ...current, description: e.target.value })}
              />
            </Form.Group>
            <Form.Check
              type="checkbox"
              label="Active"
              checked={current.isActive}
              onChange={(e) => setCurrent({ ...current, isActive: e.target.checked })}
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ShiftTab;
