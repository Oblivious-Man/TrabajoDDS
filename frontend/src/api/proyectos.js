import api from './axios';

export const getProyectos = () => api.get('/proyectos');
export const getProyecto = (id) => api.get(`/proyectos/${id}`);
