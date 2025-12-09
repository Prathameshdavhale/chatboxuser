import axios from "axios";

// Axios instance
const API = axios.create({
  baseURL: "http://localhost:5000",
});

// Automatically attach token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default API;

// ============================
//       CHANNEL API
// ============================

export const getChannels = () => API.get("/channels");
export const createChannel = (data) => API.post("/channels", data);
export const joinChannel = (id) => API.post(`/channels/${id}/join`);
export const leaveChannel = (id) => API.post(`/channels/${id}/leave`);
export const getMembers = (id) => API.get(`/channels/${id}/members`);
