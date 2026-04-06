import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';

const api = axios.create({
    baseURL: API_BASE_URL
});

api.interceptors.request.use(
    (config) => {
        const auth = localStorage.getItem('auth');
        if(auth){
            config.headers.Authorization = `Basic ${auth}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if(error.response && error.response.status === 401){
            if(!error.config.url.includes('/api/login')){
                localStorage.removeItem('auth');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const login = async (username, password) => {
    const credentials = btoa(`${username}:${password}`);
    try{
        const response = await api.post('/api/login', {}, {
            headers: {'Authorization': `Basic ${credentials}`}
        });
        localStorage.setItem('auth', credentials);
        return response.data;
    }catch(error){
        throw error;
    }
};

export const logout = () => {
    localStorage.removeItem('auth');
};

export const isAuth = () => {
    return !!localStorage.getItem('auth');
};

export const getAllIncidents = async () => {
    const response = await api.get('/api/incidents');
    return response.data;
};

export const getIncidentById = async (id) => {
    const response = await api.get(`/api/incidents/${id}`);
    return response.data;
};

export const addIncident = async (incident) => {
    const response = await api.post(`/api/incidents`, incident);
    return response.data;
};

export const putIncident = async (id, incident) => {
    const response = await api.put(`/api/incidents/${id}`, incident);
    return response.data;
};

// export const patchIncident = async (id, updates) => {
//     const response = await api.patch(`/api/incidents/${id}`, updates);
//     return response.data;
// };

export const deleteIncident = async (id) => {
    const response = await api.delete(`/api/incidents/${id}`);
    return response.data;
};

export default api;