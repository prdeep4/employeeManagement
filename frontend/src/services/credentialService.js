import api from '../api/api';

const createCredentials = async (payload) => (await api.post('/credentials/provision', payload)).data;

export default { createCredentials };
