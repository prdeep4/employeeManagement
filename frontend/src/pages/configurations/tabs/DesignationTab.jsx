import React, { useState, useEffect } from 'react';
import configurationService from '../../../services/configurationService';
import { Button, Table, Modal, Form } from 'react-bootstrap';

const DesignationTab = () => {
    const [designations, setDesignations] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [currentDesig, setCurrentDesig] = useState({ designationName: '', description: '' });
    const [isEdit, setIsEdit] = useState(false);

    useEffect(() => {
        fetchDesignations();
    }, []);

    const fetchDesignations = async () => {
        try {
            const data = await configurationService.getDesignations();
            setDesignations(data);
        } catch (error) {
            console.error('Error fetching designations', error);
        }
    };

    const handleShow = (desig = { designationName: '', description: '' }, edit = false) => {
        setCurrentDesig(desig);
        setIsEdit(edit);
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (isEdit) {
                await configurationService.updateDesignation(currentDesig.id, currentDesig);
            } else {
                await configurationService.createDesignation(currentDesig);
            }
            setShowModal(false);
            fetchDesignations();
        } catch (error) {
            console.error('Error saving designation', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this designation?')) {
            try {
                await configurationService.deleteDesignation(id);
                fetchDesignations();
            } catch (error) {
                console.error('Error deleting designation', error);
            }
        }
    };

    return (
        <div className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>Designations</h3>
                <Button variant="primary" onClick={() => handleShow()}>Add Designation</Button>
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
                    {designations.map(desig => (
                        <tr key={desig.id}>
                            <td>{desig.id}</td>
                            <td>{desig.designationName}</td>
                            <td>{desig.description}</td>
                            <td>
                                <Button variant="info" size="sm" className="me-2" onClick={() => handleShow(desig, true)}>Edit</Button>
                                <Button variant="danger" size="sm" onClick={() => handleDelete(desig.id)}>Delete</Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{isEdit ? 'Edit Designation' : 'Add Designation'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Designation Name</Form.Label>
                            <Form.Control 
                                type="text" 
                                value={currentDesig.designationName} 
                                onChange={(e) => setCurrentDesig({...currentDesig, designationName: e.target.value})} 
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control 
                                as="textarea" 
                                rows={3} 
                                value={currentDesig.description} 
                                onChange={(e) => setCurrentDesig({...currentDesig, description: e.target.value})} 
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

export default DesignationTab;
