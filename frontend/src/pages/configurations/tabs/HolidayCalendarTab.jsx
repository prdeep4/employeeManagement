import React, { useState, useEffect } from 'react';
import holidayService from '../../../services/holidayService';
import { Button, Table, Modal, Form, Alert } from 'react-bootstrap';

const HolidayCalendarTab = () => {
  const [calendars, setCalendars] = useState([]);
  const [showCalModal, setShowCalModal] = useState(false);
  const [calEdit, setCalEdit] = useState(false);
  const [calForm, setCalForm] = useState({ id: null, calendarName: '', description: '', isActive: true });

  const [showDaysModal, setShowDaysModal] = useState(false);
  const [selectedCal, setSelectedCal] = useState(null);
  const [days, setDays] = useState([]);
  const [showDayModal, setShowDayModal] = useState(false);
  const [dayEdit, setDayEdit] = useState(false);
  const [dayForm, setDayForm] = useState({
    id: null,
    holidayDate: '',
    holidayName: '',
    description: '',
    isActive: true,
  });

  const [error, setError] = useState('');
  const [dayError, setDayError] = useState('');

  const fetchCalendars = async () => {
    try {
      setError('');
      const data = await holidayService.getCalendars();
      setCalendars(data || []);
    } catch (e) {
      console.error(e);
      setError('Failed to load holiday calendars.');
    }
  };

  useEffect(() => {
    fetchCalendars();
  }, []);

  const openCalModal = (cal, edit) => {
    setError('');
    if (edit && cal) {
      setCalForm({
        id: cal.id,
        calendarName: cal.calendarName || '',
        description: cal.description || '',
        isActive: cal.isActive,
      });
      setCalEdit(true);
    } else {
      setCalForm({ id: null, calendarName: '', description: '', isActive: true });
      setCalEdit(false);
    }
    setShowCalModal(true);
  };

  const saveCalendar = async () => {
    try {
      setError('');
      const body = {
        calendarName: calForm.calendarName.trim(),
        description: calForm.description?.trim() || null,
        isActive: calForm.isActive,
      };
      if (calEdit) {
        await holidayService.updateCalendar(calForm.id, body);
      } else {
        await holidayService.createCalendar(body);
      }
      setShowCalModal(false);
      fetchCalendars();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to save calendar.');
    }
  };

  const deleteCalendar = async (id) => {
    if (!window.confirm('Remove this calendar? It must not be used by any shift.')) return;
    try {
      await holidayService.deleteCalendar(id);
      fetchCalendars();
    } catch (e) {
      alert(e.response?.data?.message || 'Cannot delete calendar.');
    }
  };

  const openDaysFor = async (cal) => {
    setSelectedCal(cal);
    setDayError('');
    try {
      const list = await holidayService.getCalendarDays(cal.id);
      setDays(list || []);
      setShowDaysModal(true);
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to load holidays.');
    }
  };

  const refreshDays = async () => {
    if (!selectedCal) return;
    const list = await holidayService.getCalendarDays(selectedCal.id);
    setDays(list || []);
  };

  const openDayModal = (d, edit) => {
    setDayError('');
    if (edit && d) {
      const dateStr = d.holidayDate ? d.holidayDate.split('T')[0] : '';
      setDayForm({
        id: d.id,
        holidayDate: dateStr,
        holidayName: d.holidayName || '',
        description: d.description || '',
        isActive: d.isActive,
      });
      setDayEdit(true);
    } else {
      setDayForm({
        id: null,
        holidayDate: '',
        holidayName: '',
        description: '',
        isActive: true,
      });
      setDayEdit(false);
    }
    setShowDayModal(true);
  };

  const saveDay = async () => {
    try {
      setDayError('');
      const body = {
        holidayDate: dayForm.holidayDate,
        holidayName: dayForm.holidayName.trim(),
        description: dayForm.description?.trim() || null,
        isActive: dayForm.isActive,
      };
      if (!body.holidayDate || !body.holidayName) {
        setDayError('Date and holiday name are required.');
        return;
      }
      if (dayEdit) {
        await holidayService.updateCalendarDay(selectedCal.id, dayForm.id, body);
      } else {
        await holidayService.createCalendarDay(selectedCal.id, body);
      }
      setShowDayModal(false);
      await refreshDays();
    } catch (e) {
      setDayError(e.response?.data?.message || 'Failed to save holiday.');
    }
  };

  const deleteDay = async (dayId) => {
    if (!window.confirm('Remove this holiday entry?')) return;
    try {
      await holidayService.deleteCalendarDay(selectedCal.id, dayId);
      await refreshDays();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to delete.');
    }
  };

  return (
    <div className="mt-4">
      {error && !showCalModal && !showDaysModal && <Alert variant="danger">{error}</Alert>}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Holiday calendars</h3>
        <Button variant="primary" onClick={() => openCalModal(null, false)}>
          Add calendar
        </Button>
      </div>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {(calendars || []).map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.calendarName}</td>
              <td>{c.isActive ? 'Yes' : 'No'}</td>
              <td>
                <Button variant="secondary" size="sm" className="me-2" onClick={() => openDaysFor(c)}>
                  Holidays
                </Button>
                <Button variant="info" size="sm" className="me-2" onClick={() => openCalModal(c, true)}>
                  Edit
                </Button>
                <Button variant="outline-danger" size="sm" onClick={() => deleteCalendar(c.id)}>
                  Remove
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Calendar modal */}
      <Modal show={showCalModal} onHide={() => setShowCalModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{calEdit ? 'Edit calendar' : 'New calendar'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form.Group className="mb-3">
            <Form.Label>Calendar name</Form.Label>
            <Form.Control value={calForm.calendarName} onChange={(e) => setCalForm({ ...calForm, calendarName: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control as="textarea" rows={2} value={calForm.description} onChange={(e) => setCalForm({ ...calForm, description: e.target.value })} />
          </Form.Group>
          <Form.Check
            type="checkbox"
            label="Active"
            checked={calForm.isActive}
            onChange={(e) => setCalForm({ ...calForm, isActive: e.target.checked })}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCalModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveCalendar}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Days list modal */}
      <Modal show={showDaysModal} onHide={() => setShowDaysModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Holidays — {selectedCal?.calendarName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <Button variant="primary" size="sm" onClick={() => openDayModal(null, false)}>
              Add holiday
            </Button>
          </div>
          <Table striped bordered hover size="sm">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(days || []).map((d) => (
                <tr key={d.id}>
                  <td>{d.holidayDate ? new Date(d.holidayDate).toLocaleDateString() : ''}</td>
                  <td>{d.holidayName}</td>
                  <td>{d.isActive ? 'Yes' : 'No'}</td>
                  <td>
                    <Button variant="info" size="sm" className="me-2" onClick={() => openDayModal(d, true)}>
                      Edit
                    </Button>
                    <Button variant="outline-danger" size="sm" onClick={() => deleteDay(d.id)}>
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Modal.Body>
      </Modal>

      {/* Single day modal */}
      <Modal show={showDayModal} onHide={() => setShowDayModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{dayEdit ? 'Edit holiday' : 'Add holiday'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {dayError && <Alert variant="danger">{dayError}</Alert>}
          <Form.Group className="mb-3">
            <Form.Label>Date</Form.Label>
            <Form.Control type="date" value={dayForm.holidayDate} onChange={(e) => setDayForm({ ...dayForm, holidayDate: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Holiday name</Form.Label>
            <Form.Control value={dayForm.holidayName} onChange={(e) => setDayForm({ ...dayForm, holidayName: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control as="textarea" rows={2} value={dayForm.description} onChange={(e) => setDayForm({ ...dayForm, description: e.target.value })} />
          </Form.Group>
          <Form.Check
            type="checkbox"
            label="Active"
            checked={dayForm.isActive}
            onChange={(e) => setDayForm({ ...dayForm, isActive: e.target.checked })}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDayModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveDay}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default HolidayCalendarTab;
