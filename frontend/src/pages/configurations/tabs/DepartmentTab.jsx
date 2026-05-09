import React, { useState, useEffect } from 'react';
import configurationService from '../../../services/configurationService';
import { Button, Table, Modal, Form } from 'react-bootstrap';

const DepartmentTab = () => {
    const [departments, setDepartments] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [currentDept, setCurrentDept] = useState({ departmentName: '', description: '' });
    const [isEdit, setIsEdit] = useState(false);

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            const data = await configurationService.getDepartments();
            setDepartments(data);
        } catch (error) {
            console.error('Error fetching departments', error);
        }
    };

    const handleShow = (dept = { departmentName: '', description: '' }, edit = false) => {
        setCurrentDept(dept);
        setIsEdit(edit);
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (isEdit) {
                await configurationService.updateDepartment(currentDept.id, currentDept);
            } else {
                await configurationService.createDepartment(currentDept);
            }
            setShowModal(false);
            fetchDepartments();
        } catch (error) {
            console.error('Error saving department', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this department?')) {
            try {
                await configurationService.deleteDepartment(id);
                fetchDepartments();
            } catch (error) {
                console.error('Error deleting department', error);
            }
        }
    };

    return (
        <div className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>Departments</h3>
                <Button variant="primary" onClick={() => handleShow()}>Add Department</Button>
            </div>

            <Table striped bordered hover>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {departments.map(dept => (
                        <tr key={dept.id}>
                            <td>{dept.id}</td>
                            <td>{dept.departmentName}</td>
                            <td>{dept.description}</td>
                            <td>
                                <Button variant="info" size="sm" className="me-2" onClick={() => handleShow(dept, true)}>Edit</Button>
                                <Button variant="danger" size="sm" onClick={() => handleDelete(dept.id)}>Delete</Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{isEdit ? 'Edit Department' : 'Add Department'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Department Name</Form.Label>
                            <Form.Control 
                                type="text" 
                                value={currentDept.departmentName} 
                                onChange={(e) => setCurrentDept({...currentDept, departmentName: e.target.value})} 
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control 
                                as="textarea" 
                                rows={3} 
                                value={currentDept.description} 
                                onChange={(e) => setCurrentDept({...currentDept, description: e.target.value})} 
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleSave}>Save</Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default DepartmentTab;
