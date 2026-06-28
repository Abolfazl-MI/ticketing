import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:3000" });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export default api;

export const authApi = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  register: (name, fname, email, password) =>
    api.post("/auth/signup", { name, fname, email, password }),
};

export const ticketApi = {
  getAllTickets: () => api.get("/ticketing"),
};

export const messageApi = {
  getTicketMessages: (ticketId, filterMe) =>
    api.get(`/messaging/${ticketId}`, {
      params: {
        me: filterMe ? true : undefined,
      },
    }),
};
