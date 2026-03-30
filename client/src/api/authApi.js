import axiosInstance from "../utils/axiosInstance";

const API = axiosInstance;

export const getMyProfile = () => API.get("/users/me");

export const updateProfile = (data) =>
  API.put("/users/update-profile", data);

export const changePassword = (data) =>
  API.put("/users/change-password", data);

export const getAssistants = () =>
  API.get("/users/assistants");

export const createAssistant = (data) =>
  API.post("/users/assistant", data);

export const toggleAssistantStatus = (id) =>
  API.put(`/users/assistant/${id}/status`);

export const deleteAssistant = (id) =>
  API.delete(`/users/assistant/${id}`);
