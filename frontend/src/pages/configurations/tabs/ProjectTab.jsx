import React, { useState, useEffect } from 'react';
import configurationService from '../../../services/configurationService';
import { Button, Table, Modal, Form } from 'react-bootstrap';

const ProjectTab = () => {
    const [projects, setProjects] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [currentProj, setCurrentProj] = useState({ projectName: '', clientName: '', description: '', status: 'Active' });
    const [isEdit, setIsEdit] = useState(false);

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const data = await configurationService.getProjects();
            setProjects(data);
        } catch (error) {
            console.error('Error fetching projects', error);
        }
    };

    const handleShow = (proj = { projectName: '', clientName: '', description: '', status: 'Active' }, edit = false) => {
        setCurrentProj(proj);
        setIsEdit(edit);
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (isEdit) {
                await configurationService.updateProject(currentProj.id, currentProj);
            } else {
                await configurationService.createProject(currentProj);
            }
            setShowModal(false);
            fetchProjects();
        } catch (error) {
            console.error('Error saving project', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this project?')) {
            try {
                await configurationService.deleteProject(id);
                fetchProjects();
            } catch (error) {
                console.error('Error deleting project', error);
            }
        }
    };

    return (
        <div className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>Projects</h3>
                <Button variant="primary" onClick={() => handleShow()}>Add Project</Button>
            </div>

            <Table striped bordered hover>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Project Name</th>
                        <th>Client</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {projects.map(proj => (
                        <tr key={proj.id}>
                            <td>{proj.id}</td>
                            <td>{proj.projectName}</td>
                            <td>{proj.clientName}</td>
                            <td>{proj.status}</td>
                            <td>
                                <Button variant="info" size="sm" className="me-2" onClick={() => handleShow(proj, true)}>Edit</Button>
                                <Button variant="danger" size="sm" onClick={() => handleDelete(proj.id)}>Delete</Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{isEdit ? 'Edit Project' : 'Add Project'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Project Name</Form.Label>
                            <Form.Control 
                                type="text" 
                                value={currentProj.projectName} 
                                onChange={(e) => setCurrentProj({...currentProj, projectName: e.target.value})} 
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Client Name</Form.Label>
                            <Form.Control 
                                type="text" 
                                value={currentProj.clientName} 
                                onChange={(e) => setCurrentProj({...currentProj, clientName: e.target.value})} 
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control 
                                as="textarea" 
                                rows={3} 
                                value={currentProj.description} 
                                onChange={(e) => setCurrentProj({...currentProj, description: e.target.value})} 
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Status</Form.Label>
                            <Form.Select 
                                value={currentProj.status} 
                                onChange={(e) => setCurrentProj({...currentProj, status: e.target.value})}
                            >
                                <option value="Active">Active</option>
                                <option value="Completed">Completed</option>
                                <option value="On Hold">On Hold</option>
                            </Form.Select>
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

export default ProjectTab;
