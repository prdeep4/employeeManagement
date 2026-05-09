import api from '../api/api';

const configurationService = {
    // Departments
    getDepartments: async () => {
        const response = await api.get('/configurations/departments');
        return response.data;
    },
    createDepartment: async (dept) => {
        const response = await api.post('/configurations/departments', dept);
        return response.data;
    },
    updateDepartment: async (id, dept) => {
        const response = await api.put(`/configurations/departments/${id}`, dept);
        return response.data;
    },
    deleteDepartment: async (id) => {
        const response = await api.delete(`/configurations/departments/${id}`);
        return response.data;
    },

    // Designations
    getDesignations: async () => {
        const response = await api.get('/configurations/designations');
        return response.data;
    },
    createDesignation: async (desig) => {
        const response = await api.post('/configurations/designations', desig);
        return response.data;
    },
    updateDesignation: async (id, desig) => {
        const response = await api.put(`/configurations/designations/${id}`, desig);
        return response.data;
    },
    deleteDesignation: async (id) => {
        const response = await api.delete(`/configurations/designations/${id}`);
        return response.data;
    },

    // Projects
    getProjects: async () => {
        const response = await api.get('/configurations/projects');
        return response.data;
    },
    createProject: async (proj) => {
        const response = await api.post('/configurations/projects', proj);
        return response.data;
    },
    updateProject: async (id, proj) => {
        const response = await api.put(`/configurations/projects/${id}`, proj);
        return response.data;
    },
    deleteProject: async (id) => {
        const response = await api.delete(`/configurations/projects/${id}`);
        return response.data;
    },

    // Reporting
    getReportingMappings: async () => {
        const response = await api.get('/configurations/reporting');
        return response.data;
    },
    assignEmployees: async (mapping) => {
        const response = await api.post('/configurations/reporting/assign', mapping);
        return response.data;
    },
    deleteReportingMapping: async (id) => {
        const response = await api.delete(`/configurations/reporting/${id}`);
        return response.data;
    }
};

export default configurationService;
