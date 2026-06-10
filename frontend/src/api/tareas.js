import api from './axios';

export const getTareas = (params) => api.get('/tareas', { params });
export const getTarea = (id) => api.get(`/tareas/${id}`);
export const getHistorial = (id) => api.get(`/tareas/${id}/historial`);
export const getResumen = () => api.get('/tareas/resumen');
export const crearTarea = (data) => api.post('/tareas', data);
export const editarTarea = (id, data) => api.put(`/tareas/${id}`, data);
export const iniciarTarea = (id) => api.patch(`/tareas/${id}/iniciar`);
export const bloquearTarea = (id) => api.patch(`/tareas/${id}/bloquear`);
export const cancelarTarea = (id) => api.patch(`/tareas/${id}/cancelar`);
export const finalizarTarea = (id) => api.patch(`/tareas/${id}/finalizar`);
