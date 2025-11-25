import api from './api';

const getTasks = async (page = 1, limit = 5) => {
  const response = await api.get(`/tasks?page=${page}&limit=${limit}`);
  return response.data;
};

const createTask = async (taskData) => {
  const response = await api.post('/tasks', taskData);
  return response.data;
};

const updateTask = async (id, taskData) => {
  const response = await api.put(`/tasks/${id}`, taskData);
  return response.data;
};

const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

export default {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
