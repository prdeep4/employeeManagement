import React, { useState, useEffect } from 'react';
import configurationService from '../../../services/configurationService';
import userService from '../../../services/userService';
import { Button, Table, Modal, Form, Row, Col, Badge } from 'react-bootstrap';

const ReportingMappingTab = () => {
    const [mappings, setMappings] = useState([]);
    const [users, setUsers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [selection, setSelection] = useState({ managerId: '', employeeIds: [] });

    useEffect(() => {
        fetchMappings();
        fetchUsers();
    }, []);

    const fetchMappings = async () => {
        try {
            const data = await configurationService.getReportingMappings();
            setMappings(data);
        } catch (error) {
            console.error('Error fetching mappings', error);
        }
    };

    const fetchUsers = async () => {
        try {
            const data = await userService.getAllUsers();
            // userService.getAllUsers seems to return paginated data or an array depending on implementation
            // Let's assume it returns an array for now based on the previous context
            setUsers(Array.isArray(data) ? data : data.users || []);
        } catch (error) {
            console.error('Error fetching users', error);
        }
    };

    const handleSave = async () => {
        if (!selection.managerId || selection.employeeIds.length === 0) {
            alert('Please select a manager and at least one employee.');
            return;
        }
        try {
            await configurationService.assignEmployees({
                managerId: parseInt(selection.managerId),
                employeeIds: selection.employeeIds.map(id => parseInt(id))
            });
            setShowModal(false);
            setSelection({ managerId: '', employeeIds: [] });
            fetchMappings();
        } catch (error) {
            console.error('Error saving mapping', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this reporting mapping?')) {
            try {
                await configurationService.deleteReportingMapping(id);
                fetchMappings();
            } catch (error) {
                console.error('Error deleting mapping', error);
            }
        }
    };

    const handleEmployeeToggle = (empId) => {
        const currentIds = [...selection.employeeIds];
        const index = currentIds.indexOf(empId);
        if (index > -1) {
            currentIds.splice(index, 1);
        } else {
            currentIds.push(empId);
        }
        setSelection({ ...selection, employeeIds: currentIds });
    };

    return (
        <div className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>Reporting Mappings</h3>
                <Button variant="primary" onClick={() => setShowModal(true)}>Assign Manager</Button>
            </div>

            <Table striped bordered hover>
                <thead>
                    <tr>
                        <th>Manager</th>
                        <th>Employee</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {mappings.map(m => (
                        <tr key={m.id}>
                            <td>{m.managerName} <Badge bg="secondary">ID: {m.managerId}</Badge></td>
                            <td>{m.employeeName} <Badge bg="info">ID: {m.employeeId}</Badge></td>
                            <td>
                                <Button variant="danger" size="sm" onClick={() => handleDelete(m.id)}>Remove</Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Assign Manager to Employees</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-4">
                            <Form.Label><strong>Select Reporting Manager</strong></Form.Label>
                            <Form.Select 
                                value={selection.managerId} 
                                onChange={(e) => setSelection({...selection, managerId: e.target.value})}
                            >
                                <option value="">-- Select Manager --</option>
                                {users.map(u => (
                                    <option key={u.id} value={u.id}>{u.firstName} {u.surname} ({u.emailId})</option>
                                ))}
                            </Form.Select>
                        </Form.Group>

                        <Form.Label><strong>Select Employees to Report to this Manager</strong></Form.Label>
                        <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #dee2e6', padding: '10px', borderRadius: '4px' }}>
                            <Row>
                                {users.filter(u => u.id != selection.managerId).map(u => (
                                    <Col md={6} key={u.id}>
                                        <Form.Check 
                                            type="checkbox"
                                            id={`emp-${u.id}`}
                                            label={`${u.firstName} ${u.surname} (${u.emailId})`}
                                            checked={selection.employeeIds.includes(u.id.toString()) || selection.employeeIds.includes(u.id)}
                                            onChange={() => handleEmployeeToggle(u.id)}
                                        />
                                    </Col>
                                ))}
                            </Row>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleSave}>Save Mappings</Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default ReportingMappingTab;
